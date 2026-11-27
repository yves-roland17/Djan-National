import { ConfigService } from '@nestjs/config';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApplication } from './application.js';

const uploadDirectory = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'uploads',
);

async function bootstrap() {
  mkdirSync(join(uploadDirectory, 'products'), { recursive: true });
  const app = await createApplication();
  const config = app.get(ConfigService);
  await app.listen(config.get<number>('PORT', 3000));
}
await bootstrap();
