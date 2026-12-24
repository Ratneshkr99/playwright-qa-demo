// Small demo shop used as the app under test. All data is dummy and in memory.
const http = require('node:http');
const { randomUUID } = require('node:crypto');

const PRICES = { basic: 100, plus: 250 };
const TOKENS = { 'demo-token-asha': 'asha', 'demo-token-ravi': 'ravi' };
const orders = new Map();

const PAGE = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Demo Shop</title></head>
<body>
<h1>Demo Shop</h1>
<form novalidate>
  <p><label>Name <input name="name"></label></p>
  <p><label>Plan <select name="plan">
    <option value="basic">Basic</option><option value="plus">Plus</option>
  </select></label></p>
  <p><label>Quantity <input name="quantity" type="number" value="1"></label></p>
  <button>Place order</button>
</form>
<p role="alert"></p>
<p role="status"></p>
<script>
document.querySelector('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = Object.fromEntries(new FormData(event.target));
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer demo-token-asha' },
    body: JSON.stringify({ ...form, quantity: Number(form.quantity) }),
  });
  const body = await res.json();
  document.querySelector('[role=alert]').textContent = res.ok ? '' : body.error;
  document.querySelector('[role=status]').textContent =
    res.ok ? 'Order placed. Total: ' + body.total : '';
});
</script>
</body></html>`;

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  try {
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html' });
    return res.end(PAGE);
  }
  if (!req.url.startsWith('/api/orders')) return send(res, 404, { error: 'Not found' });

  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const user = Object.hasOwn(TOKENS, token) ? TOKENS[token] : undefined;
  if (!user) return send(res, 401, { error: 'Sign in first' });

  if (req.method === 'POST' && req.url === '/api/orders') {
    const { name, plan, quantity } = await readJson(req);
    if (typeof name !== 'string' || !name.trim()) return send(res, 400, { error: 'Name is required' });
    if (!Object.hasOwn(PRICES, plan)) return send(res, 400, { error: 'Unknown plan' });
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return send(res, 400, { error: 'Quantity must be 1 to 10' });
    }
    const order = { id: randomUUID(), owner: user, name, plan, quantity, total: PRICES[plan] * quantity };
    orders.set(order.id, order);
    return send(res, 201, order);
  }

  if (req.method === 'GET') {
    const order = orders.get(req.url.slice('/api/orders/'.length));
    // Ownership check: another user's order looks the same as a missing one.
    if (!order || order.owner !== user) return send(res, 404, { error: 'Not found' });
    return send(res, 200, order);
  }
  return send(res, 405, { error: 'Method not allowed' });
});

const port = Number(process.env.PORT) || 4173;
server.listen(port, '127.0.0.1', () => console.log(`Demo Shop: http://127.0.0.1:${port}`));
