import { Router } from 'express';
import { EvaluationService } from '../../services/evaluationService';
import { PreferenceRepository } from '../../infrastructure/repositories/preferenceRepository';
import { GlobalPolicyRepository } from '../../infrastructure/repositories/globalPolicyRepository';

const router = Router();

const preferenceRepo = new PreferenceRepository();
const policyRepo = new GlobalPolicyRepository();
const evaluationService = new EvaluationService(preferenceRepo, policyRepo);

// POST /evaluate
router.post('/evaluate', async (req, res, next) => {
    try {
        const { userId, notificationType, channel, region, datetime } = req.body;

        // Валидация входных данных
        if (!userId || !notificationType || !channel || !region) {
            res.status(400).json({
                error: 'Missing required fields',
                required: ['userId', 'notificationType', 'channel', 'region'],
            });
            return;
        }

        const datetimeObj = datetime ? new Date(datetime) : new Date();

        if (isNaN(datetimeObj.getTime())) {
            res.status(400).json({ error: 'Invalid datetime format' });
            return;
        }

        const result = await evaluationService.evaluate({
            userId,
            notificationType,
            channel,
            region,
            datetime: datetimeObj,
        });

        // Логирование решения уже внутри evaluateService
        res.json(result);
    } catch (error) {
        next(error);
    }
});

export { router as evaluateRouter };
