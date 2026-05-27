export const Channel = {
    EMAIL: 'email',
    SMS: 'sms',
    PUSH: 'push',
} as const;

export type Channel = typeof Channel[keyof typeof Channel];

export const allChannels: Channel[] = Object.values(Channel);
