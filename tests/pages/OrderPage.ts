import { expect, type Page } from '@playwright/test';

export type OrderInput = { name: string; plan: string; quantity: string };

export class OrderPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/');
  }

  async placeOrder(order: OrderInput) {
    await this.page.getByLabel('Name').fill(order.name);
    await this.page.getByLabel('Plan').selectOption({ label: order.plan });
    await this.page.getByLabel('Quantity').fill(order.quantity);
    await this.page.getByRole('button', { name: 'Place order' }).click();
  }

  async expectTotal(total: number) {
    await expect(this.page.getByRole('status')).toHaveText(`Order placed. Total: ${total}`);
  }

  async expectError(message: string) {
    await expect(this.page.getByRole('alert')).toHaveText(message);
    await expect(this.page.getByRole('status')).toBeEmpty();
  }
}
