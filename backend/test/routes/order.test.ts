import request from 'supertest';
import { clearSavedOrder } from '../../src/store/order-store';
import expressApp from './express-app';

describe('order routes', () => {
  beforeEach(() => {
    clearSavedOrder();
  });

  it('GET /api/products returns the catalog', async () => {
    const response = await request(expressApp).get('/api/products');

    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(8);
    expect(response.body.products[0]).toEqual({ id: 'p-001', name: 'Winter Tyre 205/55 R16', price: 8900 });
  });

  it('GET /api/order returns the seeded order with customer and totals', async () => {
    const response = await request(expressApp).get('/api/order');

    expect(response.status).toBe(200);
    expect(response.body.order.number).toBe('ORD-2026-0001');
    expect(response.body.order.customer.name).toBe('Autohaus Nord GmbH');
    expect(response.body.order.items).toHaveLength(2);
    expect(response.body.order.totalPrice).toBe(42050);
  });

  it('PUT /api/order saves items, ignores client prices and merges duplicates', async () => {
    const response = await request(expressApp)
      .put('/api/order')
      .send({
        items: [
          { productId: 'p-002', quantity: 1, price: 1 },
          { productId: 'p-002', quantity: 3 }
        ],
        totalPrice: 1
      });

    expect(response.status).toBe(200);
    expect(response.body.order.items).toEqual([
      expect.objectContaining({ productId: 'p-002', quantity: 4, price: 21900, lineTotalCents: 87600 })
    ]);
    expect(response.body.order.totalPrice).toBe(87600);

    const reloaded = await request(expressApp).get('/api/order');
    expect(reloaded.body.order.items).toEqual(response.body.order.items);
  });

  it.each([
    ['an empty order', { items: [] }],
    ['a zero quantity', { items: [{ productId: 'p-001', quantity: 0 }] }],
    ['a negative quantity', { items: [{ productId: 'p-001', quantity: -1 }] }],
    ['a fractional quantity', { items: [{ productId: 'p-001', quantity: 1.5 }] }],
    ['a string quantity', { items: [{ productId: 'p-001', quantity: '2' }] }],
    ['a quantity above the maximum', { items: [{ productId: 'p-001', quantity: 1000 }] }],
    [
      'duplicate lines that add up to more than the maximum',
      {
        items: [
          { productId: 'p-001', quantity: 600 },
          { productId: 'p-001', quantity: 600 }
        ]
      }
    ],
    ['an unknown product', { items: [{ productId: 'nope', quantity: 1 }] }],
    ['a missing items field', {}]
  ])('PUT /api/order rejects %s with 400 and leaves the order unchanged', async (_label, body) => {
    const before = (await request(expressApp).get('/api/order')).body.order;

    const response = await request(expressApp).put('/api/order').send(body);

    expect(response.status).toBe(400);
    expect(response.body.errors.length).toBeGreaterThan(0);
    expect(response.body.errors[0].message).toEqual(expect.any(String));
    expect((await request(expressApp).get('/api/order')).body.order).toEqual(before);
  });

  it('PUT /api/order rejects malformed JSON with 400', async () => {
    const response = await request(expressApp)
      .put('/api/order')
      .set('Content-Type', 'application/json')
      .send('{"items":');

    expect(response.status).toBe(400);
  });

  it('a simulated failure returns 500 and leaves the order unchanged; a retry succeeds', async () => {
    const before = (await request(expressApp).get('/api/order')).body.order;
    const body = { items: [{ productId: 'p-008', quantity: 2 }] };

    const failed = await request(expressApp).put('/api/order').set('x-simulate-failure', 'true').send(body);
    expect(failed.status).toBe(500);
    expect(failed.body.message).toMatch(/retry/);
    expect((await request(expressApp).get('/api/order')).body.order).toEqual(before);

    const retried = await request(expressApp).put('/api/order').send(body);
    expect(retried.status).toBe(200);
    expect(retried.body.order.totalPrice).toBe(37800);
  });
});
