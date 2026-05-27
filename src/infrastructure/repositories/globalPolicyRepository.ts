import { prisma } from '../db/prismaClient';
import type { NotificationType } from '../../domain/types/notificationType';
import type { Channel } from '../../domain/types/channel';
import type { Region } from '../../domain/types/region';

export interface GlobalPolicyRecord {
    id: string;
    notificationType: string;
    channel: string;
    region: string;
    allowed: boolean;
    reason: string;
}

export class GlobalPolicyRepository {
    async find(
        notificationType: NotificationType,
        channel: Channel,
        region: Region
    ): Promise<GlobalPolicyRecord | null> {
        return prisma.globalPolicy.findUnique({
            where: {
                notificationType_channel_region: {
                    notificationType,
                    channel,
                    region,
                },
            },
        });
    }

    async createOrUpdate(
        notificationType: NotificationType,
        channel: Channel,
        region: Region,
        allowed: boolean,
        reason: string
    ): Promise<GlobalPolicyRecord> {
        return prisma.globalPolicy.upsert({
            where: {
                notificationType_channel_region: {
                    notificationType,
                    channel,
                    region,
                },
            },
            update: { allowed, reason },
            create: {
                notificationType,
                channel,
                region,
                allowed,
                reason,
            },
        });
    }
}
