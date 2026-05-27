import { Router } from 'express';
import { PreferenceService } from '../../services/preferenceService';
import { PreferenceRepository } from '../../infrastructure/repositories/preferenceRepository';
import { UserRepository } from '../../infrastructure/repositories/userRepository';
import { UserInitService } from '../../services/userInitService';
import { withIdempotency } from '../../infrastructure/idempotency/idempotencyGuard';
import { logger } from '../../infrastructure/logging/logger';
import { InvalidPreferenceError } from '../../domain/errors/domainErrors';

const router = Router();

// Инициализация зависимостей
const preferenceRepo = new PreferenceRepository();
const userRepo = new UserRepository();
const userInitService = new UserInitService();
const preferenceService = new PreferenceService(preferenceRepo, userRepo, userInitService);

// GET /users/:id/preferences
router.get('/users/:id/preferences', async (req, res, next) => {
    try {
        const preferences = await preferenceService.getUserPreferences(req.params.id);
        res.json(preferences);
    } catch (error) {
        next(error);
    }
});

// POST /users/:id/preferences
router.post('/users/:id/preferences', async (req, res, next) => {
    try {
        const { idempotencyKey, ...updateData } = req.body;

        if (!updateData.notificationType || !updateData.channel || updateData.enabled === undefined) {
            throw new InvalidPreferenceError('Missing required fields: notificationType, channel, enabled');
        }

        const operation = () => preferenceService.updatePreference(req.params.id, updateData);

        let result;
        if (idempotencyKey) {
            const idempotencyResult = await withIdempotency(
                `pref_update:${req.params.id}:${idempotencyKey}`,
                operation
            );
            result = idempotencyResult.result;
            if (idempotencyResult.wasCached) {
                res.setHeader('X-Idempotent-Cached', 'true');
            }
        } else {
            result = await operation();
        }

        logger.info('User preferences updated', {
            userId: req.params.id,
            notificationType: updateData.notificationType,
            channel: updateData.channel,
            enabled: updateData.enabled,
        });

        res.json(result);
    } catch (error) {
        next(error);
    }
});

// PATCH /users/:id/preferences/batch
router.patch('/users/:id/preferences/batch', async (req, res, next) => {
    try {
        const { updates, idempotencyKey } = req.body;

        if (!updates || !Array.isArray(updates)) {
            throw new InvalidPreferenceError('Missing or invalid "updates" array');
        }

        const operation = () => preferenceService.batchUpdatePreferences(req.params.id, updates);

        let result;
        if (idempotencyKey) {
            const idempotencyResult = await withIdempotency(
                `pref_batch:${req.params.id}:${idempotencyKey}`,
                operation
            );
            result = idempotencyResult.result;
        } else {
            result = await operation();
        }

        res.json(result);
    } catch (error) {
        next(error);
    }
});

export { router as userPreferencesRouter };
