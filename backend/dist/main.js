import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/http-exception.filter.js';
import { getCorsOptions } from './config/cors.config.js';
import { setupSwagger } from './swagger.js';
const helmet = createRequire(import.meta.url)('helmet');
const uploadDirectory = join(dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
async function bootstrap() {
    const isVercel = process.env.VERCEL === '1';
    if (!isVercel) {
        mkdirSync(join(uploadDirectory, 'products'), { recursive: true });
    }
    const app = await NestFactory.create(AppModule);
    const config = app.get(ConfigService);
    app.use(helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    }));
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalFilters(new AllExceptionsFilter());
    app.enableCors(getCorsOptions(config.get('NODE_ENV'), config.get('CORS_ORIGINS')));
    if (!isVercel) {
        app.useStaticAssets(uploadDirectory, { prefix: '/uploads/' });
    }
    setupSwagger(app);
    await app.listen(config.get('PORT', 3000));
}
await bootstrap();
//# sourceMappingURL=main.js.map