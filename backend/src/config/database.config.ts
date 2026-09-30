import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { registerAs } from '@nestjs/config';

interface DatabaseOptions {
  type: 'postgres';
  url?: string;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  database?: string;
  ssl?: { rejectUnauthorized: boolean } | false;
  entities: string[];
  migrations: string[];
  synchronize: boolean;
  autoLoadEntities: boolean;
}

const configDirectory = dirname(fileURLToPath(import.meta.url));

const createBaseOptions = () => {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const connection = databaseUrl
    ? { url: databaseUrl, ssl: { rejectUnauthorized: false as const } }
    : {
        host: process.env.DATABASE_HOST,
        port: Number.parseInt(process.env.DATABASE_PORT ?? '5432', 10),
        username: process.env.DATABASE_USER,
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME,
      };

  return {
    type: 'postgres' as const,
    ...connection,
    entities: [join(configDirectory, '..', '**', '*.entity{.ts,.js}')],
    migrations: [join(configDirectory, '..', 'migrations', '*{.ts,.js}')],
  };
};

export const createDatabaseOptions = (): DatabaseOptions => ({
  ...createBaseOptions(),
  synchronize: process.env.NODE_ENV !== 'production',
  autoLoadEntities: true,
});

export const createTypeOrmDataSourceOptions = () => ({
  ...createBaseOptions(),
  synchronize: false,
});

export default registerAs('database', createDatabaseOptions);
