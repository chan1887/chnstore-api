const { readDb, writeDb } = require("../config/db");

function findAll() {
  const db = readDb();
  return db.orders;
}

function createOrder(order) {
  const db = readDb();
  const newOrder = {
    id: db.nextOrderId++,
    ...order,
    paymentStatus: order.paymentStatus || "pending",
    createdAt: new Date().toISOString(),
  };
  db.orders.push(newOrder);
  writeDb(db);
  return newOrder;
}

function findById(id) {
  const db = readDb();
  return db.orders.find((o) => o.id === id) || null;
}

function updatePaymentStatus(id, paymentStatus) {
  const db = readDb();
  const index = db.orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  db.orders[index].paymentStatus = paymentStatus;
  db.orders[index].paidAt = paymentStatus === "paid" ? new Date().toISOString() : null;
  writeDb(db);
  return db.orders[index];
}

module.exports = {
  findAll,
  findById,
  createOrder,
  updatePaymentStatus,
};
