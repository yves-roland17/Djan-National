import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { createRequire } from 'node:module';
import type { RequestHandler } from 'express';
import type { HelmetOptions } from 'helmet';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthService } from '../src/auth/auth.service.js';
import { CategoriesService } from '../src/categories/categories.service.js';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter.js';
import { OrdersService } from '../src/orders/orders.service.js';
import { getCorsOptions } from '../src/config/cors.config.js';
import { setupSwagger } from '../src/swagger.js';

const helmet: (options?: Readonly<HelmetOptions>) => RequestHandler =
  createRequire(import.meta.url)('helmet');

describe('Application (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  const jwtSecret = 'test-secret-with-at-least-thirty-two-characters';
  const category = {
    id: 'category-id',
    name: 'Bags',
    slug: 'bags',
    isActive: true,
  };
  const updatedCategory = { ...category, name: 'Travel bags' };
  const categoriesService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };
  const authService = { login: vi.fn() };
  const ordersService = {
    create: vi.fn(),
    getDashboardStats: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('DATABASE_HOST', 'localhost');
    vi.stubEnv('DATABASE_PORT', '5432');
    vi.stubEnv('DATABASE_USER', 'test-user');
    vi.stubEnv('DATABASE_PASSWORD', '');
    vi.stubEnv('DATABASE_NAME', 'test-db');
    vi.stubEnv('WHATSAPP_BUSINESS_PHONE', '2250700000000');
    vi.stubEnv('JWT_SECRET', jwtSecret);
    adminToken = new JwtService({ secret: jwtSecret }).sign({
      sub: 'admin-id',
      email: 'admin@example.com',
    });
    categoriesService.create.mockResolvedValue(category);
    categoriesService.findAll.mockResolvedValue([category]);
    categoriesService.findOne.mockResolvedValue(category);
    categoriesService.update.mockResolvedValue(updatedCategory);
    categoriesService.remove.mockResolvedValue(category);
    authService.login.mockResolvedValue({
      accessToken: 'test-access-token',
      admin: { id: 'admin-id', email: 'admin@example.com' },
    });
    ordersService.create.mockResolvedValue({
      order: { id: 'order-id', total: 15000 },
      whatsappLink: 'https://wa.me/2250700000000?text=order',
    });
    ordersService.getDashboardStats.mockResolvedValue({
      totalOrders: 8,
      pendingOrders: 3,
      totalRevenue: 12500.5,
    });

    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(AuthService)
      .useValue(authService)
      .overrideProvider(CategoriesService)
      .useValue(categoriesService)
      .overrideProvider(OrdersService)
      .useValue(ordersService)
      .overrideProvider(getDataSourceToken())
      .useValue({
        entityMetadatas: [],
        options: { type: 'postgres' },
        getRepository: () => ({}),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(helmet());
    app.useGlobalFilters(new AllExceptionsFilter());
    app.enableCors(getCorsOptions('test'));
    setupSwagger(app);
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('sets Helmet headers and allows development origins with credentials', async () => {
    await request(app.getHttpServer())
      .get('/')
      .set('Origin', 'https://frontend.example')
      .expect(200)
      .expect('Access-Control-Allow-Origin', 'https://frontend.example')
      .expect('Access-Control-Allow-Credentials', 'true')
      .expect('X-Content-Type-Options', 'nosniff');
  });

  it('serves an OpenAPI document with auth metadata and DTO schemas', async () => {
    await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200)
      .expect(({ body }) => {
        expect(body.info).toMatchObject({
          title: 'API Boutique WhatsApp',
          version: '1.0',
        });
        expect(body.paths['/orders/stats/dashboard'].get.security).toEqual([
          { bearer: [] },
        ]);
        expect(body.paths['/orders'].post.security).toBeUndefined();
        expect(body.components.schemas.CreateProductDto.required).toContain(
          'categoryId',
        );
      });

    await request(app.getHttpServer())
      .get('/api/docs/')
      .expect(200)
      .expect('Content-Type', /html/);
  });

  it('supports category CRUD routes', async () => {
    await request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Bags' })
      .expect(201, category);

    await request(app.getHttpServer())
      .get('/categories?active=true')
      .expect(200, [category]);
    expect(categoriesService.findAll).toHaveBeenCalledWith(true);

    await request(app.getHttpServer())
      .get('/categories/category-id')
      .expect(200, category);

    await request(app.getHttpServer())
      .patch('/categories/category-id')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Travel bags' })
      .expect(200, updatedCategory);

    await request(app.getHttpServer())
      .delete('/categories/category-id')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200, category);
  });

  it('keeps login and order creation public but guards admin routes', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@example.com', password: 'a-long-password' })
      .expect(201, {
        accessToken: 'test-access-token',
        admin: { id: 'admin-id', email: 'admin@example.com' },
      });

    await request(app.getHttpServer())
      .post('/orders')
      .send({ fullName: 'Ada', phone: '+2250102030405', items: [] })
      .expect(201, {
        order: { id: 'order-id', total: 15000 },
        whatsappLink: 'https://wa.me/2250700000000?text=order',
      });

    await request(app.getHttpServer())
      .get('/orders/stats/dashboard')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200, {
        totalOrders: 8,
        pendingOrders: 3,
        totalRevenue: 12500.5,
      });
    expect(ordersService.getDashboardStats).toHaveBeenCalledOnce();

    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 'Bags' })
      .expect(401);
    await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'Bag' })
      .expect(401);
    await request(app.getHttpServer())
      .get('/orders/stats/dashboard')
      .expect(401)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          statusCode: 401,
          timestamp: expect.any(String),
        });
      });
    await request(app.getHttpServer()).get('/orders').expect(401);
    await request(app.getHttpServer())
      .get('/missing-route')
      .expect(404)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          statusCode: 404,
          timestamp: expect.any(String),
        });
      });
  });

  it('limits login to five attempts per minute', async () => {
    const credentials = {
      email: 'admin@example.com',
      password: 'a-long-password',
    };

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send(credentials)
        .expect(201);
    }

    await request(app.getHttpServer())
      .post('/auth/login')
      .send(credentials)
      .expect(429);
  });

  afterEach(async () => {
    if (app) await app.close();
    vi.unstubAllEnvs();
  });
});
