import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import type { RequestHandler } from 'express';
import type { HelmetOptions } from 'helmet';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/http-exception.filter.js';
import { getCorsOptions } from './config/cors.config.js';
import { setupSwagger } from './swagger.js';

const helmet: (options?: Readonly<HelmetOptions>) => RequestHandler =
  createRequire(import.meta.url)('helmet');

const uploadDirectory = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'uploads',
);

export async function createApplication(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableCors(
    getCorsOptions(
      config.get<string>('NODE_ENV'),
      config.get<string>('CORS_ORIGINS'),
    ),
  );
  app.useStaticAssets(uploadDirectory, { prefix: '/uploads/' });
  setupSwagger(app);
  return app;
}
