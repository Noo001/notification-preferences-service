const LOG_LEVEL = process.env.LOG_LEVEL || 'info';

const levels = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

const currentLevel = levels[LOG_LEVEL as keyof typeof levels] ?? levels.info;

function log(level: keyof typeof levels, message: string, meta?: Record<string, unknown>) {
    if (levels[level] < currentLevel) return;

    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        level,
        message,
        ...meta,
    };

    if (level === 'error') {
        console.error(JSON.stringify(logEntry));
    } else {
        console.log(JSON.stringify(logEntry));
    }
}

export const logger = {
    debug: (message: string, meta?: Record<string, unknown>) => log('debug', message, meta),
    info: (message: string, meta?: Record<string, unknown>) => log('info', message, meta),
    warn: (message: string, meta?: Record<string, unknown>) => log('warn', message, meta),
    error: (message: string, meta?: Record<string, unknown>) => log('error', message, meta),
};
