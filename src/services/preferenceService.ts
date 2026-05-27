import { PreferenceRepository } from '../infrastructure/repositories/preferenceRepository';
import { UserRepository } from '../infrastructure/repositories/userRepository';
import { UserInitService } from './userInitService';
import { isValidQuietHoursConfig, type QuietHoursConfig } from '../domain/types/quietHours';
import { InvalidQuietHoursError, UserNotFoundError } from '../domain/errors/domainErrors';
import type { NotificationType } from '../domain/types/notificationType';
import type { Channel } from '../domain/types/channel';
import { allNotificationTypes } from '../domain/types/notificationType';
import { allChannels } from '../domain/types/channel';

export interface UpdatePreferenceInput {
    notificationType: NotificationType;
    channel: Channel;
    enabled: boolean;
    quietHours?: QuietHoursConfig;
}

export interface UserPreferencesResponse {
    userId: string;
    preferences: Array<{
        notificationType: string;
        channel: string;
        enabled: boolean;
        quietHours: QuietHoursConfig | null;
    }>;
}

export class PreferenceService {
    constructor(
        private preferenceRepo: PreferenceRepository,
        private userRepo: UserRepository,
        private userInitService: UserInitService
    ) {}

    async getUserPreferences(userId: string): Promise<UserPreferencesResponse> {
        const user = await this.userRepo.findById(userId);
        if (!user) {
            throw new UserNotFoundError(userId);
        }

        const prefs = await this.preferenceRepo.findAllByUser(userId);

        // Если нет ни одной настройки, инициализируем дефолтные
        if (prefs.length === 0) {
            await this.userInitService.initializeNewUser(userId);
            const refreshedPrefs = await this.preferenceRepo.findAllByUser(userId);
            return this.formatResponse(userId, refreshedPrefs);
        }

        return this.formatResponse(userId, prefs);
    }

    async updatePreference(
        userId: string,
        input: UpdatePreferenceInput
    ): Promise<UserPreferencesResponse> {
        const user = await this.userRepo.findById(userId);
        if (!user) {
            throw new UserNotFoundError(userId);
        }

        // Валидация quiet hours
        if (input.quietHours) {
            if (!isValidQuietHoursConfig(input.quietHours)) {
                throw new InvalidQuietHoursError('Invalid quiet hours format. Expected start/end as "HH:MM"');
            }
        }

        // Обновляем настройку
        await this.preferenceRepo.upsertPreference(
            userId,
            input.notificationType,
            input.channel,
            input.enabled,
            input.quietHours
        );

        // Возвращаем обновлённые предпочтения
        return this.getUserPreferences(userId);
    }

    async batchUpdatePreferences(
        userId: string,
        updates: UpdatePreferenceInput[]
    ): Promise<UserPreferencesResponse> {
        for (const update of updates) {
            await this.updatePreference(userId, update);
        }
        return this.getUserPreferences(userId);
    }

    private formatResponse(userId: string, prefs: any[]): UserPreferencesResponse {
        // Создаём карту всех возможных комбинаций с дефолтными значениями
        const allCombinations = new Map<string, any>();

        for (const nt of allNotificationTypes) {
            for (const ch of allChannels) {
                allCombinations.set(`${nt}|${ch}`, {
                    notificationType: nt,
                    channel: ch,
                    enabled: false,
                    quietHours: null,
                });
            }
        }

        // Заполняем существующими настройками
        for (const pref of prefs) {
            allCombinations.set(`${pref.notificationType}|${pref.channel}`, {
                notificationType: pref.notificationType,
                channel: pref.channel,
                enabled: pref.enabled,
                quietHours: pref.quietHoursStart && pref.quietHoursEnd && pref.quietHoursTz
                    ? {
                        start: pref.quietHoursStart,
                        end: pref.quietHoursEnd,
                        timezone: pref.quietHoursTz,
                    }
                    : null,
            });
        }

        return {
            userId,
            preferences: Array.from(allCombinations.values()),
        };
    }
}