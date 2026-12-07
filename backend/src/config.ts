import 'dotenv/config';

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} doit être défini`);
  return value;
};

export const config = {
  port: Number(process.env.PORT ?? 3000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  whatsappPhone: required('WHATSAPP_BUSINESS_PHONE'),
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
  minio: {
    endpoint: process.env.MINIO_ENDPOINT,
    publicUrl: process.env.MINIO_PUBLIC_URL?.replace(/\/+$/, ''),
    publicPathStyle: process.env.MINIO_PUBLIC_PATH_STYLE !== 'false',
    bucket: process.env.MINIO_BUCKET,
    accessKey: process.env.MINIO_ACCESS_KEY,
    secretKey: process.env.MINIO_SECRET_KEY,
  },
};

if (!/^\d{8,15}$/.test(config.whatsappPhone)) {
  throw new Error('WHATSAPP_BUSINESS_PHONE doit contenir 8 à 15 chiffres');
}
if (config.jwtSecret.length < 32)
  throw new Error('JWT_SECRET doit contenir au moins 32 caractères');
