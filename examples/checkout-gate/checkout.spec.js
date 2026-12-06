const { test, expect } = require('@playwright/test');
const { once } = require('node:events');
const { createCheckout } = require('./checkout');

let server;
let origin;

test.beforeEach(async () => {
  server = createCheckout({ declineRegression: process.env.DEMO_DECLINE_REGRESSION === '1' });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  origin = 'http://127.0.0.1:' + server.address().port;
});

test.afterEach(async () => {
  const closed = once(server, 'close');
  server.close();
  server.closeAllConnections();
  await closed;
});

test('a shopper sees confirmation and exactly one order is recorded', async ({ page, request }) => {
  await page.goto(origin);
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('status')).toHaveText('Order 1 confirmed');
  const orders = await request.get(origin + '/orders');
  expect(await orders.json()).toEqual([{ id: 1 }]);
});

test('an out-of-stock item cannot create a second order', async ({ request }) => {
  const checkout = () => request.post(origin + '/checkout', { data: { payment: 'approve' } });
  expect((await checkout()).status()).toBe(201);
  const soldOut = await checkout();
  expect(soldOut.status()).toBe(409);
  expect(await soldOut.json()).toEqual({ error: 'Out of stock' });
  expect(await (await request.get(origin + '/orders')).json()).toEqual([{ id: 1 }]);
});

test('a declined payment never creates an order or consumes stock', async ({ request }) => {
  const declined = await request.post(origin + '/checkout', { data: { payment: 'decline' } });
  const orders = await request.get(origin + '/orders');
  expect.soft(declined.status()).toBe(402);
  expect.soft(await orders.json()).toEqual([]);
  const approved = await request.post(origin + '/checkout', { data: { payment: 'approve' } });
  expect(approved.status()).toBe(201);
});
