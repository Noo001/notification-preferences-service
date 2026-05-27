import { describe, it, expect } from 'vitest';
import { isWithinQuietHours } from '../../domain/rules/quietHoursChecker';

describe('quietHoursChecker', () => {
    it('should return true for time within quiet hours (no midnight cross)', () => {
        const result = isWithinQuietHours(
            new Date('2026-05-21T23:30:00Z'),
            '22:00',
            '06:00',
            'Europe/Moscow'
        );
        expect(result).toBe(true);
    });

    it('should return false for time outside quiet hours', () => {
        const result = isWithinQuietHours(
            new Date('2026-05-21T12:00:00Z'),
            '22:00',
            '08:00',
            'Europe/Moscow'
        );
        expect(result).toBe(false);
    });

    it('should handle midnight crossing correctly', () => {
        // 01:00 AM MSK = 22:00 UTC предыдущего дня
        const result = isWithinQuietHours(
            new Date('2026-05-21T22:00:00Z'),
            '22:00',
            '08:00',
            'Europe/Moscow'
        );
        expect(result).toBe(true);
    });
});
