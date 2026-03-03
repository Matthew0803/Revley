import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Customers (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/customers?email=alice@example.com (GET) - returns customer', async () => {
    const response = await request(app.getHttpServer())
      .get('/customers?email=alice@example.com')
      .expect(200);

    const body = response.body as { id?: string; email?: string };
    expect(body.email).toBe('alice@example.com');
    expect(body.id).toBeDefined();
  });

  it('/customers?email=notfound@example.com (GET) - 404', async () => {
    await request(app.getHttpServer())
      .get('/customers?email=notfound@example.com')
      .expect(404);
  });

  it('/customers/:id (GET) - returns customer by ID', async () => {
    const response = await request(app.getHttpServer())
      .get('/customers/11111111-1111-1111-1111-111111111111')
      .expect(200);

    const body = response.body as { id?: string; email?: string };
    expect(body.id).toBe('11111111-1111-1111-1111-111111111111');
    expect(body.email).toBe('alice@example.com');
  });

  it('/customers/:id (GET) - 404 when customer does not exist', async () => {
    await request(app.getHttpServer())
      .get('/customers/00000000-0000-0000-0000-000000000000')
      .expect(404);
  });

  it('/customers/:id/subscriptions (GET) - returns subscriptions with product', async () => {
    const response = await request(app.getHttpServer())
      .get('/customers/11111111-1111-1111-1111-111111111111/subscriptions')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);

    const body = response.body as Array<{
      id?: string;
      customer_id?: string;
      price?: number;
      status?: string;
      deleted_at?: string | null;
      product?: { id?: string; name?: string; price?: number };
    }>;

    // All subscriptions belong to the requested customer
    body.forEach((sub) => {
      expect(sub.customer_id).toBe('11111111-1111-1111-1111-111111111111');
    });

    // Soft-deleted rows are excluded
    body.forEach((sub) => {
      expect(sub.deleted_at).toBeNull();
    });

    // Each subscription has a nested product object with expected fields
    body.forEach((sub) => {
      expect(sub.product).toBeDefined();
      expect(sub.product?.id).toBeDefined();
      expect(sub.product?.name).toBeDefined();
      expect(typeof sub.product?.price).toBe('number');
    });
  });

  it('/customers/:id/subscriptions (GET) - 400 for invalid UUID', async () => {
    await request(app.getHttpServer())
      .get('/customers/not-a-uuid/subscriptions')
      .expect(400);
  });
});
