import { NotificationType } from '../types/notificationType';
import { Channel } from '../types/channel';

export interface DefaultPreference {
    notificationType: NotificationType;
    channel: Channel;
    enabled: boolean;
}

export const defaultPreferences: DefaultPreference[] = [
    // Транзакционные — всегда включены по умолчанию
    { notificationType: NotificationType.TRANSACTIONAL_EMAIL, channel: Channel.EMAIL, enabled: true },
    { notificationType: NotificationType.TRANSACTIONAL_SMS, channel: Channel.SMS, enabled: true },
    { notificationType: NotificationType.TRANSACTIONAL_PUSH, channel: Channel.PUSH, enabled: true },

    // Маркетинговые — выключены по умолчанию (opt-in)
    { notificationType: NotificationType.MARKETING_EMAIL, channel: Channel.EMAIL, enabled: false },
    { notificationType: NotificationType.MARKETING_SMS, channel: Channel.SMS, enabled: false },
    { notificationType: NotificationType.MARKETING_PUSH, channel: Channel.PUSH, enabled: false },
];

export function getDefaultPreference(notificationType: NotificationType, channel: Channel): DefaultPreference | undefined {
    return defaultPreferences.find(p => p.notificationType === notificationType && p.channel === channel);
}
