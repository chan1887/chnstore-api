const productsController = require("../controllers/products.controller");

async function handleProductsRoutes(req, res, path) {
  const method = req.method;

  if (method === "GET" && path === "/api/products") {
    productsController.listProducts(req, res);
    return true;
  }

  if (method === "POST" && path === "/api/products") {
    await productsController.createProduct(req, res);
    return true;
  }

  const idMatch = path.match(/^\/api\/products\/(\d+)$/);
  if (idMatch) {
    const id = Number(idMatch[1]);

    if (method === "GET") {
      productsController.getProduct(req, res, id);
      return true;
    }

    if (method === "PUT") {
      await productsController.updateProduct(req, res, id);
      return true;
    }

    if (method === "DELETE") {
      productsController.deleteProduct(req, res, id);
      return true;
    }
  }

  return false;
}

module.exports = handleProductsRoutes;
