import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { userPreferencesRouter } from './routes/userPreferences';
import { evaluateRouter } from './routes/evaluate';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

export function createServer() {
    const app = express();

    app.use(helmet());
    app.use(cors());
    app.use(express.json());
    app.use(requestLogger);

    app.get('/health', (_req, res) => {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    app.use('/', userPreferencesRouter);
    app.use('/', evaluateRouter);

    app.use(errorHandler);

    return app;
}
