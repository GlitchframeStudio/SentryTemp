export const apiInfo = {
    name: 'SentryTemp Enterprise API',
    version: '1.0.0',
    endpoints: {
        auth: {
            login: 'POST /api/auth/login',
            register: 'POST /api/auth/register',
            logout: 'POST /api/auth/logout',
            verify: 'GET /api/auth/verify',
            profile: 'GET /api/auth/profile'
        },
        monitoring: {
            metrics: 'GET /api/monitoring/metrics',
            systemHealth: 'GET /api/monitoring/system-health',
            networkActivity: 'GET /api/monitoring/network-activity',
            networkStats: 'GET /api/monitoring/network/stats',
            breachStats: 'GET /api/monitoring/breaches/stats',
            breachTrends: 'GET /api/monitoring/breaches/trends'
        },
        security: {
            recentThreats: 'GET /api/security/threats/recent',
            activeThreat: 'GET /api/security/threats/active',
            threatQueue: 'GET /api/security/threats/queue',
            createThreat: 'POST /api/security/threats',
            updateThreatStatus: 'PATCH /api/security/threats/:id/status',
            breaches: 'GET /api/security/breaches',
            activeBreaches: 'GET /api/security/breaches/active',
            createBreach: 'POST /api/security/breaches',
            updateBreachStatus: 'PATCH /api/security/breaches/:id/status',
            dlpStats: 'GET /api/security/dlp/stats',
            dlpViolations: 'GET /api/security/dlp/violations',
            surveillanceStats: 'GET /api/security/data/surveillance'
        },
        websocket: 'ws://localhost:5003'
    }
};


