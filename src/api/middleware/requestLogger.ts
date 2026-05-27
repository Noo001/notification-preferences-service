import { Request, Response, NextFunction } from 'express';
import { logger } from '../../infrastructure/logging/logger';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - start;
        logger.info(`${req.method} ${req.path}`, {
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            durationMs: duration,
            ip: req.ip,
        });
    });

    next();
}
