import dotenv from 'dotenv';
dotenv.config();

import { createServer } from './api/server';
import { logger } from './infrastructure/logging/logger';

const PORT = parseInt(process.env.PORT || '3000', 10);

async function main() {
    const app = createServer();

    app.listen(PORT, () => {
        logger.info(`Server started`, { port: PORT });
    });
}

main().catch((error) => {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
});