const itemsController = require("../controllers/items.controller");

async function handleItemsRoutes(req, res, path) {
  const method = req.method;

  if (method === "GET" && path === "/api/items") {
    itemsController.listItems(req, res);
    return true;
  }

  if (method === "POST" && path === "/api/items") {
    await itemsController.createItem(req, res);
    return true;
  }

  const idMatch = path.match(/^\/api\/items\/(\d+)$/);
  if (idMatch) {
    const id = Number(idMatch[1]);

    if (method === "GET") {
      itemsController.getItem(req, res, id);
      return true;
    }

    if (method === "PUT") {
      await itemsController.updateItem(req, res, id);
      return true;
    }

    if (method === "DELETE") {
      itemsController.deleteItem(req, res, id);
      return true;
    }
  }

  return false;
}

module.exports = handleItemsRoutes;
