import request from 'supertest';
import { app } from '../src/index';

describe('API Endpoints', () => {
  describe('GET /api/health', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toEqual({
        status: 'ok',
        timestamp: expect.any(String),
        uptime: expect.any(Number)
      });
    });
  });

  describe('GET /api/products', () => {
    test('should return list of products', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.products)).toBe(true);
      expect(response.body.products.length).toBeGreaterThan(0);
      expect(response.body.products[0]).toHaveProperty('id');
      expect(response.body.products[0]).toHaveProperty('name');
      expect(response.body.products[0]).toHaveProperty('price');
    });
  });

  describe('POST /api/orders', () => {
    test('should create order with valid data', async () => {
      const orderData = {
        customerName: 'John Doe',
        productId: 1
      };

      const response = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.order).toHaveProperty('id');
      expect(response.body.order.customerName).toBe('John Doe');
      expect(response.body.order.product.id).toBe(1);
      expect(response.body.order.status).toBe('Pending');
    });

    test('should return validation errors for invalid data', async () => {
      const invalidData = {
        customerName: '',
        productId: 999
      };

      const response = await request(app)
        .post('/api/orders')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
      expect(Array.isArray(response.body.errors)).toBe(true);
    });
  });

  describe('GET /api/orders', () => {
    test('should return list of orders', async () => {
      // First create an order
      await request(app)
        .post('/api/orders')
        .send({ customerName: 'Test User', productId: 1 });

      const response = await request(app)
        .get('/api/orders')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.orders)).toBe(true);
    });
  });
});
