const productsModel = require("../models/products.model");
const ordersModel = require("../models/orders.model");
const { sendJson, readJsonBody } = require("../utils/http");
const { sendTelegramAlert } = require("../utils/telegram");

function getActiveGift() {
  const hourBucket = Math.floor(Date.now() / (60 * 60 * 1000));
  const tiers = [10, 15, 20, 25, 30, 40, 50, 75, 100];
  const discountPercent = tiers[hourBucket % tiers.length];
  return { code: `XMAS${discountPercent}`, discountPercent };
}

function listOrders(req, res) {
  sendJson(res, 200, ordersModel.findAll());
}

async function createOrder(req, res) {
  const body = await readJsonBody(req);
  const productId = Number(body.productId);
  const qty = Number(body.qty);
  const customerName = String(body.customerName || "").trim();
  const contact = String(body.contact || "").trim();
  const address = String(body.address || "").trim();
  const giftCode = String(body.giftCode || "").trim().toUpperCase();

  if (!Number.isInteger(productId) || productId <= 0) {
    return sendJson(res, 400, { error: "Valid 'productId' is required" });
  }
  if (!Number.isInteger(qty) || qty <= 0) {
    return sendJson(res, 400, { error: "'qty' must be a positive integer" });
  }
  if (!customerName || !contact || !address) {
    return sendJson(res, 400, { error: "Customer name, contact, and address are required" });
  }

  const product = productsModel.findById(productId);
  if (!product) {
    return sendJson(res, 404, { error: "Product not found" });
  }

  let extraDiscountPercent = 0;
  let appliedGiftCode = null;
  if (giftCode) {
    const active = getActiveGift();
    if (giftCode !== active.code) {
      return sendJson(res, 400, { error: "Invalid or expired gift code" });
    }
    extraDiscountPercent = active.discountPercent;
    appliedGiftCode = active.code;
  }

  const stockResult = productsModel.decrementStock(productId, qty);
  if (stockResult.error) {
    return sendJson(res, stockResult.status, { error: stockResult.error });
  }

  const subtotal = Number((product.finalPrice * qty).toFixed(2));
  const total = Number(Math.max(0, subtotal * (1 - extraDiscountPercent / 100)).toFixed(2));

  const order = ordersModel.createOrder({
    productId,
    productTitle: product.title,
    qty,
    unitPrice: product.finalPrice,
    giftCode: appliedGiftCode,
    giftDiscountPercent: extraDiscountPercent,
    subtotal,
    total,
    customerName,
    contact,
    address,
    paymentMethod: body.paymentMethod === "khqr" ? "khqr" : body.paymentMethod === "stripe" ? "stripe" : "cod",
    paymentStatus: total === 0 ? "paid" : "pending",
  });

  // Send Telegram alert asynchronously (no-op if TELEGRAM_BOT_TOKEN/CHAT_ID not set)
  sendTelegramAlert(
    `<b>New Order #${order.id}</b>\n${order.qty}x ${order.productTitle}\nTotal: $${order.total.toFixed(2)}\nPayment: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus})\nCustomer: ${order.customerName} (${order.contact})`
  );

  sendJson(res, 201, {
    order,
    remainingStock: stockResult.product.qty,
    khqrPayload: order.paymentMethod === "khqr"
      ? `KHQR|CHNSTORE|ORDER:${order.id}|USD:${order.total.toFixed(2)}`
      : null,
  });
}

async function paymentWebhook(req, res) {
  const body = await readJsonBody(req);
  const orderId = Number(body.orderId);
  const status = body.status === "paid" ? "paid" : "pending";
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return sendJson(res, 400, { error: "Valid 'orderId' is required" });
  }
  const updated = ordersModel.updatePaymentStatus(orderId, status);
  if (!updated) {
    return sendJson(res, 404, { error: "Order not found" });
  }
  if (status === "paid") {
    sendTelegramAlert(`<b>Order #${updated.id} PAID</b> ($${Number(updated.total).toFixed(2)})`);
  }
  sendJson(res, 200, { order: updated });
}

module.exports = {
  listOrders,
  createOrder,
  paymentWebhook,
};
