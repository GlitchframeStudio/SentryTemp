export const ROUTES = {
    SETUP: '/setup',
    DASHBOARD: '/',
    THREATS: '/threats',
    NETWORK: '/network',
    DATA_PROTECTION: '/data-protection',
    ASSETS: '/assets',
    LOGS: '/logs',
    ADMIN: '/admin',
    AI: '/ai',
    SETTINGS: '/settings',
    NOTIFICATIONS: '/notifications',
    PROFILE: '/profile',
} as const;

export type RouteKey = keyof typeof ROUTES;

