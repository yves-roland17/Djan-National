export function getCorsOptions(
  nodeEnvironment: string | undefined,
  configuredOrigins = '',
) {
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
