const itemsModel = require("../models/items.model");
const { sendJson, readJsonBody } = require("../utils/http");

function listItems(req, res) {
  sendJson(res, 200, itemsModel.findAll());
}

function getItem(req, res, id) {
  const item = itemsModel.findById(id);
  if (!item) {
    return sendJson(res, 404, { error: "Item not found" });
  }
  sendJson(res, 200, item);
}

async function createItem(req, res) {
  const body = await readJsonBody(req);
  if (typeof body.name !== "string" || !body.name.trim()) {
    return sendJson(res, 400, { error: "Field 'name' is required" });
  }
  const newItem = itemsModel.create({
    name: body.name.trim(),
    completed: body.completed,
  });
  sendJson(res, 201, newItem);
}

async function updateItem(req, res, id) {
  const body = await readJsonBody(req);
  const updates = {};

  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      return sendJson(res, 400, { error: "Field 'name' must be a non-empty string" });
    }
    updates.name = body.name.trim();
  }
  if (body.completed !== undefined) {
    updates.completed = body.completed;
  }

  const updated = itemsModel.update(id, updates);
  if (!updated) {
    return sendJson(res, 404, { error: "Item not found" });
  }
  sendJson(res, 200, updated);
}

function deleteItem(req, res, id) {
  const deleted = itemsModel.remove(id);
  if (!deleted) {
    return sendJson(res, 404, { error: "Item not found" });
  }
  sendJson(res, 200, deleted);
}

module.exports = {
  listItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
};
