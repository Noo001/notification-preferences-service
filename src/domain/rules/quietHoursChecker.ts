import { DateTime } from 'luxon';

export function isWithinQuietHours(
    datetime: Date,
    quietStart: string,
    quietEnd: string,
    timezone: string
): boolean {
    const dt = DateTime.fromJSDate(datetime).setZone(timezone);
    const currentTime = dt.toFormat('HH:mm');

    // Преобразуем строки времени в минуты для сравнения
    const currentMinutes = timeToMinutes(currentTime);
    const startMinutes = timeToMinutes(quietStart);
    const endMinutes = timeToMinutes(quietEnd);

    if (startMinutes < endMinutes) {
        // Обычный интервал, не пересекающий полночь (например, 22:00-08:00 такого не бывает, но на всякий случай)
        return currentMinutes >= startMinutes && currentMinutes < endMinutes;
    } else {
        // Интервал, пересекающий полночь (22:00 -> 08:00)
        return currentMinutes >= startMinutes || currentMinutes < endMinutes;
    }
}

function timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}
