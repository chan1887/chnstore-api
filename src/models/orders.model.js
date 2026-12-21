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

module.exports = {
  findAll,
  createOrder,
};
