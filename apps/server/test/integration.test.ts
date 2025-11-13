import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';

describe('RecallHero API integration', () => {
  const createUser = async (overrides?: { email?: string; password?: string; name?: string }) => {
    const name = overrides?.name ?? 'Test User';
    const email = overrides?.email ?? `user${Date.now()}@example.com`;
    const password = overrides?.password ?? 'password123';
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name, email, password })
      .expect(200);
    return { token: res.body.token as string, user: res.body.user, email, password };
  };

  describe('Auth', () => {
    it('registers and then logs in (happy path)', async () => {
      const email = `user${Date.now()}@example.com`;
      const password = 'password123';
      const name = 'Alice';

      const reg = await request(app)
        .post('/api/auth/register')
        .send({ name, email, password })
        .expect(200);
      expect(reg.body.token).toBeDefined();
      expect(reg.body.user).toMatchObject({ name, email });

      const login = await request(app)
        .post('/api/auth/login')
        .send({ email, password })
        .expect(200);
      expect(login.body.token).toBeDefined();
      expect(login.body.user).toMatchObject({ name, email });
    });

    it('rejects invalid credentials', async () => {
      const email = `missing${Date.now()}@example.com`;
      await request(app)
        .post('/api/auth/login')
        .send({ email, password: 'wrong' })
        .expect(400);
    });
  });

  describe('Products', () => {
    it('requires auth on GET /api/products', async () => {
      await request(app).get('/api/products').expect(401);
    });

    it('creates a product and lists products', async () => {
      const { token } = await createUser();

      const created = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Test Milk', brand: 'BrandX', purchaseDate: '2024-01-01' })
        .expect(201);

      expect(created.body).toMatchObject({ name: 'Test Milk', brand: 'BrandX' });
      expect(created.body._id).toBeDefined();

      const list = await request(app)
        .get('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(list.body)).toBe(true);
      expect(list.body.length).toBeGreaterThanOrEqual(1);
      expect(list.body[0]._id).toBeDefined();
    });
  });

  describe('OCR', () => {
    it('accepts a receipt upload and returns products', async () => {
      const { token } = await createUser();

      const buf = Buffer.from('fake image data');

      const res = await request(app)
        .post('/api/ocr/receipt')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', buf, 'receipt.jpg')
        .expect(201);

      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('Alerts', () => {
    it('requires auth and returns an array', async () => {
      await request(app).get('/api/alerts').expect(401);

      const { token } = await createUser();
      const res = await request(app)
        .get('/api/alerts')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
    });
  });
});

