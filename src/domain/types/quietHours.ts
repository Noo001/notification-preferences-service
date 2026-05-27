export interface QuietHoursConfig {
    start: string; // "22:00"
    end: string;   // "08:00"
    timezone: string; // "Europe/Moscow"
}

export function isValidQuietHoursConfig(config: QuietHoursConfig): boolean {
    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(config.start) && timeRegex.test(config.end) && config.timezone.length > 0;
}
