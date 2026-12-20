import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const baseUrl = process.env.STORE_URL || "http://127.0.0.1:3013";

async function request(method, path, status, body, token)
{
    const headers = {};
    if (body) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = "Bearer " + token;
    const response = await fetch(baseUrl + "/api" + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(10000)
    });
    const data = await response.json();
    assert.equal(response.status, status, method + " " + path + " " + JSON.stringify(data));
    return data;
}

const page = await fetch(baseUrl, { signal: AbortSignal.timeout(10000) });
assert.equal(page.status, 200);
const html = await page.text();
assert.match(html, /Wheeler, Rawson/);
const asset = html.match(/<script[^>]+src="([^"]+\.js)"/);
assert.ok(asset, "Missing built React bundle");
const script = await fetch(new URL(asset[1], baseUrl), { signal: AbortSignal.timeout(10000) });
assert.equal(script.status, 200);
assert.match(script.headers.get("content-type"), /javascript/);
await script.text();

const products = await request("GET", "/products", 200);
assert.equal(products.length, 6);
const product = products.find(item => item.id === 4);
assert.equal(product.name, "Advanced Camera");
await request("GET", "/cart", 401);

const customer = { name: "Lab 13 Test", email: randomUUID() + "@example.invalid", password: randomUUID() };
const account = await request("POST", "/accounts/register", 201, customer);
const { token } = await request("POST", "/accounts/login", 200, customer);
assert.ok(token);
await request("POST", "/cart/items", 400, { productId: 4, quantity: 0 }, token);
await request("POST", "/cart/items", 201, { productId: 4 }, token);
const cart = await request("PATCH", "/cart/items/4", 200, { quantity: 2 }, token);
assert.equal(cart.total, 1092.50);
const order = await request("POST", "/orders", 201, { recipientName: "Lab 13 Test", depot: "Valentine" }, token);
assert.equal(order.customerId, account.id);
assert.equal(order.total, cart.total);
assert.deepEqual(await request("GET", "/orders/" + order.id, 200, undefined, token), order);
assert.deepEqual((await request("GET", "/cart", 200, undefined, token)).items, []);
await request("POST", "/orders", 400, { recipientName: "Lab 13 Test", depot: "Valentine" }, token);
console.log("Docker smoke check passed: React bundle, PostgreSQL products, login, cart, checkout and saved order.");
