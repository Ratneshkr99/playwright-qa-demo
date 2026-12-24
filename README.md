# Playwright QA Demo

A small test automation demo built with Playwright and TypeScript. The shop, users and data are all dummy, made only for this repo.

## What it shows

- **Data-driven UI tests:** each row in `data/orders.json` becomes a test
- **Page objects:** selectors live in `tests/pages`, not in the tests
- **API access-control tests:** one user cannot read another user's order (IDOR)
- **Desktop and mobile:** every test runs in both setups
- **CI:** GitHub Actions runs the tests on every push

## Run it

Needs Node.js 20 or later.

```bash
npm install
npx playwright install chromium
npm test
npm run report
```

## Structure

| Path | Purpose |
| --- | --- |
| `app/server.js` | Demo shop under test |
| `data/orders.json` | Test data |
| `tests/order.spec.ts` | UI order tests |
| `tests/access-control.spec.ts` | API security tests |
| `tests/pages/OrderPage.ts` | Page object |
