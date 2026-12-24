import { test, expect, type APIRequestContext } from '@playwright/test';

const asUser = (token: string) => ({ Authorization: `Bearer ${token}` });
const ASHA = asUser('demo-token-asha');
const RAVI = asUser('demo-token-ravi');

async function createOrder(request: APIRequestContext) {
  const res = await request.post('/api/orders', {
    headers: ASHA,
    data: { name: 'Test User', plan: 'basic', quantity: 2 },
  });
  expect(res.status()).toBe(201);
  return res.json();
}

test('owner can read their own order', async ({ request }) => {
  const order = await createOrder(request);
  const res = await request.get(`/api/orders/${order.id}`, { headers: ASHA });
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ id: order.id, total: 200 });
});

test('another user cannot read the order (IDOR)', async ({ request }) => {
  const order = await createOrder(request);
  const res = await request.get(`/api/orders/${order.id}`, { headers: RAVI });
  expect(res.status()).toBe(404);
  expect(await res.text()).not.toContain(order.id);
});

test('request without a token is rejected', async ({ request }) => {
  const order = await createOrder(request);
  const res = await request.get(`/api/orders/${order.id}`);
  expect(res.status()).toBe(401);
});
