export function getCorsOptions(nodeEnvironment, configuredOrigins = '') {
    const origins = configuredOrigins
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
    return {
        origin: nodeEnvironment === 'production' ? origins : true,
        methods: ['GET', 'POST', 'PATCH', 'DELETE'],
        credentials: true,
    };
}
//# sourceMappingURL=cors.config.js.map