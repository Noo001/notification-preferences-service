export const Region = {
    EU: 'EU',
    US: 'US',
    APAC: 'APAC',
} as const;

export type Region = typeof Region[keyof typeof Region];

export const allRegions: Region[] = Object.values(Region);
