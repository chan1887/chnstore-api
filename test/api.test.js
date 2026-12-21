const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const tmpDbPath = path.join(os.tmpdir(), `chnstore-test-${Date.now()}.json`);
process.env.DB_PATH = tmpDbPath;
process.env.JWT_SECRET = "test-secret-key";
process.env.ADMIN_EMAIL = "admin@chnstore.com";
process.env.ADMIN_PASSWORD = "test-password";

const server = require("../src/app");

let baseUrl;
let adminToken;
let createdProductId;

before(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://localhost:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  if (fs.existsSync(tmpDbPath)) fs.unlinkSync(tmpDbPath);
});

describe("CH$NSTORE API", () => {
  it("GET /health returns ok", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, "ok");
  });

  it("GET /api/products returns seeded products", async () => {
    const res = await fetch(`${baseUrl}/api/products`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data));
    assert.ok(data.length >= 2);
  });

  it("POST /api/products rejects unauthenticated requests", async () => {
    const res = await fetch(`${baseUrl}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Hack", qty: 1, price: 10 }),
    });
    assert.equal(res.status, 401);
  });

  it("POST /api/auth/login returns JWT for valid admin credentials", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@chnstore.com", password: "test-password" }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.token);
    adminToken = data.token;
  });

  it("POST /api/products creates a product when authenticated", async () => {
    const res = await fetch(`${baseUrl}/api/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: "Test Headset",
        description: "Wireless gaming headset",
        qty: 5,
        price: 100,
        discount: 20,
      }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.finalPrice, 80);
    assert.equal(data.hasDiscount, true);
    assert.equal(data.inStock, true);
    createdProductId = data.id;
  });

  it("POST /api/orders saves order and decreases product stock", async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: createdProductId,
        qty: 2,
        customerName: "Test Buyer",
        contact: "012345678",
        address: "Phnom Penh",
        paymentMethod: "khqr",
      }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.order.total, 160);
    assert.equal(data.order.paymentMethod, "khqr");
    assert.equal(data.remainingStock, 3);
  });

  it("GET /api/orders requires admin token and lists orders", async () => {
    const unauth = await fetch(`${baseUrl}/api/orders`);
    assert.equal(unauth.status, 401);

    const auth = await fetch(`${baseUrl}/api/orders`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(auth.status, 200);
    const orders = await auth.json();
    assert.equal(orders.length, 1);
  });

  it("DELETE /api/products/:id deletes the test product", async () => {
    const res = await fetch(`${baseUrl}/api/products/${createdProductId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
  });
});
