import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { createTypeOrmDataSourceOptions } from './database.config.js';
export default new DataSource(createTypeOrmDataSourceOptions());
//# sourceMappingURL=typeorm-cli.config.js.map