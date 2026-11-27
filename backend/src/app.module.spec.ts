import { Test } from '@nestjs/testing';
import { AppModule } from './app.module.js';
import { PrismaService } from './prisma/prisma.service.js';

describe('AppModule', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('initializes protected routes with the JWT guard dependencies available', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv(
      'DATABASE_URL',
      'postgresql://test:test@localhost:5432/test_database',
    );
    vi.stubEnv('JWT_SECRET', 'test-secret-with-at-least-thirty-two-characters');
    vi.stubEnv('WHATSAPP_BUSINESS_PHONE', '2250700000000');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();
    const app = moduleRef.createNestApplication();

    await app.init();
    await app.close();
  });
});
