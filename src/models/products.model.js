const { readDb, writeDb } = require("../config/db");

function formatProduct(product) {
  const hasDiscount = product.discount > 0;
  const finalPrice = hasDiscount
    ? Number((product.price * (1 - product.discount / 100)).toFixed(2))
    : product.price;
  const inStock = product.qty > 0;

  return {
    ...product,
    hasDiscount,
    finalPrice,
    inStock,
    stockStatus: inStock ? "instock" : "outstock",
  };
}

function findAll() {
  const db = readDb();
  return db.products.map(formatProduct);
}

function findById(id) {
  const db = readDb();
  const product = db.products.find((p) => p.id === id);
  return product ? formatProduct(product) : null;
}

function create({ title, description = "", qty, image = "", price, discount = 0 }) {
  const db = readDb();
  const newProduct = {
    id: db.nextProductId++,
    title,
    description,
    qty,
    image,
    price,
    discount,
  };
  db.products.push(newProduct);
  writeDb(db);
  return formatProduct(newProduct);
}

function update(id, data) {
  const db = readDb();
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const allowedFields = ["title", "description", "qty", "image", "price", "discount"];
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      db.products[index][field] = data[field];
    }
  }
  writeDb(db);
  return formatProduct(db.products[index]);
}

function remove(id) {
  const db = readDb();
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const [deleted] = db.products.splice(index, 1);
  writeDb(db);
  return formatProduct(deleted);
}

function decrementStock(id, qty) {
  const db = readDb();
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) return { error: "Product not found", status: 404 };
  if (db.products[index].qty < qty) {
    return { error: `Only ${db.products[index].qty} item(s) in stock`, status: 400 };
  }
  db.products[index].qty -= qty;
  writeDb(db);
  return { product: formatProduct(db.products[index]) };
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  decrementStock,
};
