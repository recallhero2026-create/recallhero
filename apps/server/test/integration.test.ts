import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import Product from '../src/models/Product';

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
      // Intelligence fields should exist
      const prod = list.body[0];
      expect(prod.normalizedName).toBeDefined();
      expect(prod.category).toBeDefined();
      expect(prod.tags).toBeDefined();
      expect(Array.isArray(prod.tags)).toBe(true);
      if (typeof prod.confidenceScore !== 'undefined') {
        expect(prod.confidenceScore).toBeGreaterThanOrEqual(0);
        expect(prod.confidenceScore).toBeLessThanOrEqual(1);
      }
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
      const first = res.body[0];
      expect(first.source).toBe('receipt:ocr');
      expect(first.category).toBeDefined();
      expect(Array.isArray(first.tags)).toBe(true);
    });
  });

  describe('Alerts', () => {
    it('requires auth and returns an array', async () => {
      await request(app).get('/api/alerts').expect(401);

      const { token, user } = await createUser();
      const userId = new mongoose.Types.ObjectId(user.id);
      // Insert a recalled product for this user directly
      await Product.create({
        name: 'Choking Hazard Toy',
        userId,
        isWishlist: false,
        isRecalled: true,
        category: 'Baby & Kids',
        recallInfo: { title: 'Toy recall due to choking hazard' },
        tags: [],
      });

      const res = await request(app)
        .get('/api/alerts')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      if (res.body.length > 0) {
        expect(res.body[0]).toHaveProperty('severity');
        expect(['HIGH', 'MEDIUM', 'LOW']).toContain(res.body[0].severity);
      }
    });
  });

  describe('BuyCheck Lookup', () => {
    it('returns stubbed lookup result when DISABLE_UPC_LOOKUP=1', async () => {
      const { token } = await createUser();
      const res = await request(app)
        .get('/api/lookupProduct')
        .set('Authorization', `Bearer ${token}`)
        .query({ barcode: '123456789012' })
        .expect(200);

      expect(res.body.name).toBeDefined();
      expect(typeof res.body.recalled).toBe('boolean');
      // brand/category may be present from stub
    });

    it('requires barcode parameter', async () => {
      const { token } = await createUser();
      await request(app)
        .get('/api/lookupProduct')
        .set('Authorization', `Bearer ${token}`)
        .expect(400);
    });
  });

  describe('Wishlist via BuyCheck', () => {
    it('creates a wishlist product with source wishlist:buycheck', async () => {
      const { token } = await createUser();
      const created = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Wishlist Toaster', brand: 'BrandY', isWishlist: true, source: 'wishlist:buycheck' })
        .expect(201);

      expect(created.body.isWishlist).toBe(true);
      expect(created.body.source).toBe('wishlist:buycheck');
      // purchaseDate may be undefined for wishlist
    });
  });
});
