import { PreferenceRepository } from '../infrastructure/repositories/preferenceRepository';
import { GlobalPolicyRepository } from '../infrastructure/repositories/globalPolicyRepository';
import { getDefaultPreference } from '../domain/rules/defaultPreferences';
import { isWithinQuietHours } from '../domain/rules/quietHoursChecker';
import { isMarketingType } from '../domain/types/notificationType';
import { logger } from '../infrastructure/logging/logger';
import type { NotificationType } from '../domain/types/notificationType';
import type { Channel } from '../domain/types/channel';
import type { Region } from '../domain/types/region';

export interface EvaluateInput {
    userId: string;
    notificationType: NotificationType;
    channel: Channel;
    region: Region;
    datetime: Date;
}

export interface EvaluateResult {
    decision: 'allow' | 'deny';
    reason: string;
}

export class EvaluationService {
    constructor(
        private preferenceRepo: PreferenceRepository,
        private policyRepo: GlobalPolicyRepository
    ) {}

    async evaluate(input: EvaluateInput): Promise<EvaluateResult> {
        const { userId, notificationType, channel, region, datetime } = input;

        // 1. Глобальная политика (наивысший приоритет)
        const policy = await this.policyRepo.find(notificationType, channel, region);
        if (policy && !policy.allowed) {
            logger.info('Notification blocked by global policy', {
                userId,
                notificationType,
                channel,
                region,
                reason: policy.reason,
            });
            return { decision: 'deny', reason: `global_policy:${policy.reason}` };
        }

        // 2. Индивидуальная настройка пользователя
        let userPref = await this.preferenceRepo.findByUserAndTypeAndChannel(
            userId,
            notificationType,
            channel
        );

        let effectiveEnabled: boolean;
        let quietHoursConfig: { start: string; end: string; timezone: string } | null = null;

        if (userPref) {
            effectiveEnabled = userPref.enabled;
            if (userPref.quietHoursStart && userPref.quietHoursEnd && userPref.quietHoursTz) {
                quietHoursConfig = {
                    start: userPref.quietHoursStart,
                    end: userPref.quietHoursEnd,
                    timezone: userPref.quietHoursTz,
                };
            }
        } else {
            // 3. Нет индивидуальной настройки — используем дефолт
            const defaultPref = getDefaultPreference(notificationType, channel);
            if (!defaultPref) {
                logger.warn('No default preference found', { notificationType, channel });
                return { decision: 'deny', reason: 'no_default_preference' };
            }
            effectiveEnabled = defaultPref.enabled;
        }

        // 4. Проверка enabled
        if (!effectiveEnabled) {
            logger.info('Notification blocked by user preference (disabled)', {
                userId,
                notificationType,
                channel,
            });
            return { decision: 'deny', reason: 'user_disabled' };
        }

        // 5. Quiet hours (только для маркетинговых уведомлений)
        if (isMarketingType(notificationType) && quietHoursConfig) {
            const inQuiet = isWithinQuietHours(
                datetime,
                quietHoursConfig.start,
                quietHoursConfig.end,
                quietHoursConfig.timezone
            );
            if (inQuiet) {
                logger.info('Notification blocked by quiet hours', {
                    userId,
                    notificationType,
                    channel,
                    quietHours: quietHoursConfig,
                });
                return { decision: 'deny', reason: 'quiet_hours' };
            }
        }

        logger.info('Notification allowed', {
            userId,
            notificationType,
            channel,
            region,
        });
        return { decision: 'allow', reason: 'allowed' };
    }
}
