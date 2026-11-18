import { createDatabaseOptions } from './database.config.js';

describe('database connection options', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('returns the managed database URL', () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://user:pass@host.example/database');
    expect(createDatabaseOptions()).toMatchObject({
      url: 'postgresql://user:pass@host.example/database',
    });
  });

  it('returns separate local PostgreSQL values', () => {
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('DATABASE_HOST', 'db');
    vi.stubEnv('DATABASE_PORT', '5432');
    vi.stubEnv('DATABASE_USER', 'postgres');
    vi.stubEnv('DATABASE_PASSWORD', 'postgres');
    vi.stubEnv('DATABASE_NAME', 'boutique_whatsapp');

    expect(createDatabaseOptions()).toMatchObject({
      host: 'db',
      port: 5432,
      user: 'postgres',
      password: 'postgres',
      database: 'boutique_whatsapp',
    });
  });
});
