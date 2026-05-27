import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EvaluationService } from '../../services/evaluationService';
import { NotificationType } from '../../domain/types/notificationType';
import { Channel } from '../../domain/types/channel';
import { Region } from '../../domain/types/region';

describe('EvaluationService', () => {
    let evaluationService: EvaluationService;
    let mockPreferenceRepo: any;
    let mockPolicyRepo: any;

    beforeEach(() => {
        mockPreferenceRepo = {
            findByUserAndTypeAndChannel: vi.fn(),
        };
        mockPolicyRepo = {
            find: vi.fn(),
        };
        evaluationService = new EvaluationService(mockPreferenceRepo, mockPolicyRepo);
    });

    it('should deny when global policy forbids', async () => {
        mockPolicyRepo.find.mockResolvedValue({
            allowed: false,
            reason: 'GDPR restriction',
        });

        const result = await evaluationService.evaluate({
            userId: 'user1',
            notificationType: NotificationType.MARKETING_EMAIL,
            channel: Channel.EMAIL,
            region: Region.EU,
            datetime: new Date(),
        });

        expect(result.decision).toBe('deny');
        expect(result.reason).toContain('global_policy');
    });

    it('should use default preference when no user preference exists', async () => {
        mockPolicyRepo.find.mockResolvedValue(null);
        mockPreferenceRepo.findByUserAndTypeAndChannel.mockResolvedValue(null);

        const result = await evaluationService.evaluate({
            userId: 'new-user',
            notificationType: NotificationType.TRANSACTIONAL_EMAIL,
            channel: Channel.EMAIL,
            region: Region.US,
            datetime: new Date(),
        });

        expect(result.decision).toBe('allow');
    });

    it('should deny marketing email by default', async () => {
        mockPolicyRepo.find.mockResolvedValue(null);
        mockPreferenceRepo.findByUserAndTypeAndChannel.mockResolvedValue(null);

        const result = await evaluationService.evaluate({
            userId: 'new-user',
            notificationType: NotificationType.MARKETING_EMAIL,
            channel: Channel.EMAIL,
            region: Region.US,
            datetime: new Date(),
        });

        expect(result.decision).toBe('deny');
        expect(result.reason).toBe('user_disabled');
    });

    it('should respect user disabled preference', async () => {
        mockPolicyRepo.find.mockResolvedValue(null);
        mockPreferenceRepo.findByUserAndTypeAndChannel.mockResolvedValue({
            enabled: false,
            quietHoursStart: null,
            quietHoursEnd: null,
            quietHoursTz: null,
        });

        const result = await evaluationService.evaluate({
            userId: 'user1',
            notificationType: NotificationType.TRANSACTIONAL_EMAIL,
            channel: Channel.EMAIL,
            region: Region.US,
            datetime: new Date(),
        });

        expect(result.decision).toBe('deny');
        expect(result.reason).toBe('user_disabled');
    });

    it('should allow when user enabled preference exists', async () => {
        mockPolicyRepo.find.mockResolvedValue(null);
        mockPreferenceRepo.findByUserAndTypeAndChannel.mockResolvedValue({
            enabled: true,
            quietHoursStart: null,
            quietHoursEnd: null,
            quietHoursTz: null,
        });

        const result = await evaluationService.evaluate({
            userId: 'user1',
            notificationType: NotificationType.MARKETING_EMAIL,
            channel: Channel.EMAIL,
            region: Region.US,
            datetime: new Date(),
        });

        expect(result.decision).toBe('allow');
    });
});
