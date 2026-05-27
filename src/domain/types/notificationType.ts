export const NotificationType = {
    MARKETING_EMAIL: 'marketing_email',
    TRANSACTIONAL_EMAIL: 'transactional_email',
    MARKETING_SMS: 'marketing_sms',
    TRANSACTIONAL_SMS: 'transactional_sms',
    MARKETING_PUSH: 'marketing_push',
    TRANSACTIONAL_PUSH: 'transactional_push',
} as const;

export type NotificationType = typeof NotificationType[keyof typeof NotificationType];

export const allNotificationTypes: NotificationType[] = Object.values(NotificationType);

export function isMarketingType(type: NotificationType): boolean {
    return type.startsWith('marketing_');
}

export function isTransactionalType(type: NotificationType): boolean {
    return type.startsWith('transactional_');
}
