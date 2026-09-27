import {
  createDatabaseOptions,
  createTypeOrmDataSourceOptions,
} from './database.config.js';

describe('database connection options', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('uses a managed database URL with TLS and disables production sync', () => {
    vi.stubEnv(
      'DATABASE_URL',
      'postgresql://user:password@host.example/database?sslmode=require',
    );
    vi.stubEnv('NODE_ENV', 'production');

    expect(createDatabaseOptions()).toMatchObject({
      type: 'postgres',
      url: 'postgresql://user:password@host.example/database?sslmode=require',
      ssl: { rejectUnauthorized: false },
      synchronize: false,
      autoLoadEntities: true,
    });
    expect(createTypeOrmDataSourceOptions().synchronize).toBe(false);
  });

  it('uses separate connection values without TLS for local PostgreSQL', () => {
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('DATABASE_HOST', 'db');
    vi.stubEnv('DATABASE_PORT', '5432');
    vi.stubEnv('DATABASE_USER', 'postgres');
    vi.stubEnv('DATABASE_PASSWORD', 'postgres');
    vi.stubEnv('DATABASE_NAME', 'boutique_whatsapp');
    vi.stubEnv('NODE_ENV', 'development');

    expect(createDatabaseOptions()).toMatchObject({
      host: 'db',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'boutique_whatsapp',
      synchronize: true,
    });
    expect(createDatabaseOptions()).not.toHaveProperty('ssl');
  });
});
