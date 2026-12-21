const ordersController = require("../controllers/orders.controller");
const { requireAdmin } = require("../utils/auth");

async function handleOrdersRoutes(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/orders") {
    if (!requireAdmin(req, res)) return true;
    ordersController.listOrders(req, res);
    return true;
  }

  if (req.method === "POST" && pathname === "/api/orders") {
    await ordersController.createOrder(req, res);
    return true;
  }

  if (req.method === "POST" && pathname === "/api/payments/webhook") {
    await ordersController.paymentWebhook(req, res);
    return true;
  }

  return false;
}

module.exports = handleOrdersRoutes;
