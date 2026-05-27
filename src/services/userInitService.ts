import { prisma } from '../infrastructure/db/prismaClient';
import { defaultPreferences } from '../domain/rules/defaultPreferences';
import { logger } from '../infrastructure/logging/logger';

export class UserInitService {
    async initializeNewUser(userId: string): Promise<void> {
        const existingPrefs = await prisma.userPreference.findMany({
            where: { userId },
        });

        if (existingPrefs.length > 0) {
            logger.debug('User already has preferences', { userId });
            return;
        }

        const preferencesToCreate = defaultPreferences.map(pref => ({
            userId,
            notificationType: pref.notificationType,
            channel: pref.channel,
            enabled: pref.enabled,
        }));

        await prisma.userPreference.createMany({
            data: preferencesToCreate,
        });

        logger.info('Initialized default preferences for user', { userId });
    }
}
