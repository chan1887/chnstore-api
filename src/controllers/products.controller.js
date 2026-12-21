const productsModel = require("../models/products.model");
const { sendJson, readJsonBody } = require("../utils/http");

function listProducts(req, res) {
  sendJson(res, 200, productsModel.findAll());
}

function getProduct(req, res, id) {
  const product = productsModel.findById(id);
  if (!product) {
    return sendJson(res, 404, { error: "Product not found" });
  }
  sendJson(res, 200, product);
}

async function createProduct(req, res) {
  const body = await readJsonBody(req);

  if (typeof body.title !== "string" || !body.title.trim()) {
    return sendJson(res, 400, { error: "Field 'title' is required" });
  }
  if (typeof body.qty !== "number" || !Number.isInteger(body.qty) || body.qty < 0) {
    return sendJson(res, 400, { error: "Field 'qty' must be a non-negative integer" });
  }
  if (typeof body.price !== "number" || body.price < 0) {
    return sendJson(res, 400, { error: "Field 'price' must be a non-negative number" });
  }
  if (body.discount !== undefined) {
    if (typeof body.discount !== "number" || body.discount < 0 || body.discount > 100) {
      return sendJson(res, 400, { error: "Field 'discount' must be a number between 0 and 100" });
    }
  }
  if (body.description !== undefined && typeof body.description !== "string") {
    return sendJson(res, 400, { error: "Field 'description' must be a string" });
  }
  if (body.image !== undefined && typeof body.image !== "string") {
    return sendJson(res, 400, { error: "Field 'image' must be a string" });
  }

  const newProduct = productsModel.create({
    title: body.title.trim(),
    description: body.description ? body.description.trim() : "",
    qty: body.qty,
    image: body.image ? body.image.trim() : "",
    price: body.price,
    discount: body.discount ?? 0,
  });

  sendJson(res, 201, newProduct);
}

async function updateProduct(req, res, id) {
  const body = await readJsonBody(req);
  const updates = {};

  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      return sendJson(res, 400, { error: "Field 'title' must be a non-empty string" });
    }
    updates.title = body.title.trim();
  }
  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      return sendJson(res, 400, { error: "Field 'description' must be a string" });
    }
    updates.description = body.description.trim();
  }
  if (body.qty !== undefined) {
    if (typeof body.qty !== "number" || !Number.isInteger(body.qty) || body.qty < 0) {
      return sendJson(res, 400, { error: "Field 'qty' must be a non-negative integer" });
    }
    updates.qty = body.qty;
  }
  if (body.image !== undefined) {
    if (typeof body.image !== "string") {
      return sendJson(res, 400, { error: "Field 'image' must be a string" });
    }
    updates.image = body.image.trim();
  }
  if (body.price !== undefined) {
    if (typeof body.price !== "number" || body.price < 0) {
      return sendJson(res, 400, { error: "Field 'price' must be a non-negative number" });
    }
    updates.price = body.price;
  }
  if (body.discount !== undefined) {
    if (typeof body.discount !== "number" || body.discount < 0 || body.discount > 100) {
      return sendJson(res, 400, { error: "Field 'discount' must be a number between 0 and 100" });
    }
    updates.discount = body.discount;
  }

  const updated = productsModel.update(id, updates);
  if (!updated) {
    return sendJson(res, 404, { error: "Product not found" });
  }
  sendJson(res, 200, updated);
}

function deleteProduct(req, res, id) {
  const deleted = productsModel.remove(id);
  if (!deleted) {
    return sendJson(res, 404, { error: "Product not found" });
  }
  sendJson(res, 200, deleted);
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
