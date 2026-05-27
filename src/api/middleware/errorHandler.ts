import { Request, Response } from 'express';
import { logger } from '../../infrastructure/logging/logger';
import { UserNotFoundError, InvalidPreferenceError, InvalidQuietHoursError } from '../../domain/errors/domainErrors';

export function errorHandler(err: Error, req: Request, res: Response) {
    logger.error('Request error', {
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
    });

    // Domain errors
    if (err instanceof UserNotFoundError) {
        res.status(404).json({ error: err.message, code: err.code });
        return;
    }

    if (err instanceof InvalidPreferenceError || err instanceof InvalidQuietHoursError) {
        res.status(400).json({ error: err.message, code: err.code });
        return;
    }

    // Default
    res.status(500).json({ error: 'Internal server error' });
}
