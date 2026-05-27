import { prisma } from '../db/prismaClient';
import type { NotificationType } from '../../domain/types/notificationType';
import type { Channel } from '../../domain/types/channel';
import type { QuietHoursConfig } from '../../domain/types/quietHours';

export interface UserPreferenceRecord {
    id: string;
    userId: string;
    notificationType: string;
    channel: string;
    enabled: boolean;
    quietHoursStart: string | null;
    quietHoursEnd: string | null;
    quietHoursTz: string | null;
}

export class PreferenceRepository {
    async findByUserAndTypeAndChannel(
        userId: string,
        notificationType: NotificationType,
        channel: Channel
    ): Promise<UserPreferenceRecord | null> {
        return prisma.userPreference.findUnique({
            where: {
                userId_notificationType_channel: {
                    userId,
                    notificationType,
                    channel,
                },
            },
        });
    }

    async findAllByUser(userId: string): Promise<UserPreferenceRecord[]> {
        return prisma.userPreference.findMany({
            where: { userId },
        });
    }

    async upsertPreference(
        userId: string,
        notificationType: NotificationType,
        channel: Channel,
        enabled: boolean,
        quietHours?: QuietHoursConfig
    ): Promise<UserPreferenceRecord> {
        return prisma.userPreference.upsert({
            where: {
                userId_notificationType_channel: {
                    userId,
                    notificationType,
                    channel,
                },
            },
            update: {
                enabled,
                quietHoursStart: quietHours?.start ?? null,
                quietHoursEnd: quietHours?.end ?? null,
                quietHoursTz: quietHours?.timezone ?? null,
            },
            create: {
                userId,
                notificationType,
                channel,
                enabled,
                quietHoursStart: quietHours?.start ?? null,
                quietHoursEnd: quietHours?.end ?? null,
                quietHoursTz: quietHours?.timezone ?? null,
            },
        });
    }

    async updateQuietHours(
        userId: string,
        notificationType: NotificationType,
        channel: Channel,
        quietHours: QuietHoursConfig | null
    ): Promise<UserPreferenceRecord | null> {
        const existing = await this.findByUserAndTypeAndChannel(userId, notificationType, channel);
        if (!existing) {
            return null;
        }

        return prisma.userPreference.update({
            where: { id: existing.id },
            data: {
                quietHoursStart: quietHours?.start ?? null,
                quietHoursEnd: quietHours?.end ?? null,
                quietHoursTz: quietHours?.timezone ?? null,
            },
        });
    }
}

