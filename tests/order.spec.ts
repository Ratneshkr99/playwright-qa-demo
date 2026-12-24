import { test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OrderPage, type OrderInput } from './pages/OrderPage';

type OrderCase = OrderInput & { id: string; expect: { total?: number; error?: string } };

// Add a row to data/orders.json to add a test. No code change needed.
const cases: OrderCase[] = JSON.parse(
  readFileSync(join(__dirname, '../data/orders.json'), 'utf8'),
);

for (const row of cases) {
  test(`order: ${row.id}`, async ({ page }) => {
    const orderPage = new OrderPage(page);
    await orderPage.open();
    await orderPage.placeOrder(row);

    if (row.expect.error) await orderPage.expectError(row.expect.error);
    else await orderPage.expectTotal(row.expect.total!);
  });
}
