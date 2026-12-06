const { createServer } = require('node:http');

function createCheckout({ declineRegression = false } = {}) {
  const orders = [];
  let stock = 1;

  function purchase(payment) {
    if (stock === 0) return [409, { error: 'Out of stock' }];
    if (payment === 'decline' && !declineRegression) {
      return [402, { error: 'Payment declined' }];
    }
    if (payment !== 'approve' && payment !== 'decline') {
      return [400, { error: 'Invalid payment outcome' }];
    }
    stock -= 1;
    const order = { id: orders.length + 1 };
    orders.push(order);
    return [201, order];
  }

  return createServer(async (request, response) => {
    function json(status, body) {
      response.writeHead(status, { 'content-type': 'application/json' });
      response.end(JSON.stringify(body));
    }
    if (request.method === 'GET' && request.url === '/orders') {
      return json(200, orders);
    }
    if (request.method === 'POST' && request.url === '/checkout') {
      let body;
      try {
        body = JSON.parse(await Array.fromAsync(request).then(chunks => Buffer.concat(chunks)));
      } catch {
        return json(400, { error: 'Invalid JSON' });
      }
      return json(...purchase(body?.payment));
    }
    if (request.method === 'GET' && request.url === '/') {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return response.end(`<!doctype html>
<html lang="en"><meta charset="utf-8"><title>Demo checkout</title>
<h1>Demo checkout</h1><p>One item available</p>
<button type="button">Place order</button><p role="status"></p>
<script>
document.querySelector('button').addEventListener('click', async (event) => {
  event.target.disabled = true;
  const response = await fetch('/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ payment: 'approve' })
  });
  const result = await response.json();
  document.querySelector('[role=status]').textContent =
    response.ok ? 'Order ' + result.id + ' confirmed' : result.error;
});
</script></html>`);
    }
    return json(404, { error: 'Not found' });
  });
}

module.exports = { createCheckout };
