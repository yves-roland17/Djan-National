import { registerAs } from '@nestjs/config';
export const createDatabaseOptions = () => ({
    url: process.env.DATABASE_URL?.trim(),
    host: process.env.DATABASE_HOST,
    port: Number.parseInt(process.env.DATABASE_PORT ?? '5432', 10),
    database: process.env.DATABASE_NAME,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
});
export default registerAs('database', createDatabaseOptions);
//# sourceMappingURL=database.config.js.map