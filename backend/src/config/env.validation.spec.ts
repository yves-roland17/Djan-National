import { environmentValidationSchema } from './env.validation.js';

describe('environmentValidationSchema', () => {
  const validEnvironment = {
    NODE_ENV: 'test',
    DATABASE_HOST: 'localhost',
    DATABASE_USER: 'test-user',
    DATABASE_PASSWORD: '',
    DATABASE_NAME: 'test-db',
    JWT_SECRET: 'test-secret-with-at-least-thirty-two-characters',
    WHATSAPP_BUSINESS_PHONE: '2250700000000',
  };

  it('rejects weak JWT secrets', () => {
    const { error } = environmentValidationSchema.validate({
      ...validEnvironment,
      JWT_SECRET: 'short',
    });

    expect(error).toBeDefined();
  });

  it('requires a production CORS allowlist', () => {
    const { error } = environmentValidationSchema.validate({
      ...validEnvironment,
      NODE_ENV: 'production',
    });

    expect(error).toBeDefined();
  });

  it('accepts a managed PostgreSQL URL without separate credentials', () => {
    const { error } = environmentValidationSchema.validate({
      NODE_ENV: 'production',
      DATABASE_URL:
        'postgresql://user:password@host.example/db?sslmode=require',
      DATABASE_URL_UNPOOLED:
        'postgresql://user:password@direct.example/db?sslmode=require',
      JWT_SECRET: validEnvironment.JWT_SECRET,
      WHATSAPP_BUSINESS_PHONE: validEnvironment.WHATSAPP_BUSINESS_PHONE,
      CORS_ORIGINS: 'https://shop.example.com',
    });

    expect(error).toBeUndefined();
  });

  it('defaults the database and application ports', () => {
    const { error, value } =
      environmentValidationSchema.validate(validEnvironment);

    expect(error).toBeUndefined();
    expect(value.DATABASE_PORT).toBe(5432);
    expect(value.PORT).toBe(3000);
  });

  it('accepts MinIO settings when all required values are provided', () => {
    const { error } = environmentValidationSchema.validate({
      ...validEnvironment,
      MINIO_ENDPOINT: 'http://localhost:9000',
      MINIO_PUBLIC_URL: 'http://localhost:9000',
      MINIO_BUCKET: 'djan-products',
      MINIO_ACCESS_KEY: 'test-access-key',
      MINIO_SECRET_KEY: 'test-secret-key',
    });

    expect(error).toBeUndefined();
  });

  it('rejects partial MinIO settings', () => {
    const { error } = environmentValidationSchema.validate({
      ...validEnvironment,
      MINIO_ENDPOINT: 'http://localhost:9000',
    });

    expect(error).toBeDefined();
  });
});
