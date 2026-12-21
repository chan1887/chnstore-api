let products = [
  {
    id: 1,
    title: "Wireless Mouse",
    description: "Ergonomic wireless mouse with USB receiver",
    qty: 25,
    image: "/images/mouse.jpg",
    price: 29.99,
    discount: 10,
  },
  {
    id: 2,
    title: "Mechanical Keyboard",
    description: "RGB backlit mechanical keyboard",
    qty: 0,
    image: "/images/keyboard.jpg",
    price: 89.99,
    discount: 0,
  },
  {
    id: 3,
    title: "RTX 4070 Graphics Card",
    description: "12GB GDDR6X GPU for 1440p and 4K gaming",
    qty: 8,
    image: "https://upload.wikimedia.org/wikipedia/commons/2/2e/2023_Gigabyte_GeForce_RTX_4070_Aero_OC_12GB_%283%29.jpg",
    price: 599.99,
    discount: 12,
  },
  {
    id: 4,
    title: "AMD Ryzen 7 7800X3D",
    description: "8-Core, 16-Thread AM5 gaming processor with 3D V-Cache",
    qty: 15,
    image: "https://upload.wikimedia.org/wikipedia/commons/7/7b/AMD%405nmCCD%286nmIOD%29%40Zen4%40Raphael%40Ryzen_7_7800X3D%40100-000000910_BS_2312PGY_9LW3390030138_DSCx04.jpg",
    price: 449.0,
    discount: 0,
  },
  {
    id: 5,
    title: "Corsair Vengeance 32GB DDR5",
    description: "2x16GB 6000MHz CL30 desktop memory kit",
    qty: 20,
    image: "https://upload.wikimedia.org/wikipedia/commons/5/53/2023_Pami%C4%99ci_Corsair_Vengeance_RGB.jpg",
    price: 119.99,
    discount: 15,
  },
  {
    id: 6,
    title: "Samsung 990 Pro 2TB NVMe SSD",
    description: "PCIe 4.0 M.2 solid state drive up to 7450 MB/s",
    qty: 0,
    image: "https://upload.wikimedia.org/wikipedia/commons/4/46/SAMSUNG_M.2_NVMe_SSD_990_PRO_4TB.jpg",
    price: 179.99,
    discount: 10,
  },
  {
    id: 7,
    title: "ASUS ROG Strix B650 Motherboard",
    description: "ATX AM5 motherboard with Wi-Fi 6E and PCIe 5.0",
    qty: 6,
    image: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Asus-ROG-Strix-Z390-F-Gaming-Motherboard_20201120_DSC6025.jpg",
    price: 249.99,
    discount: 0,
  },
  {
    id: 8,
    title: "Seasonic Focus GX-850 PSU",
    description: "850W 80+ Gold full modular power supply",
    qty: 12,
    image: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Full_modular_ATX_power_supply_unit.jpg",
    price: 139.99,
    discount: 5,
  },
];
let nextId = 9;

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
  return products.map(formatProduct);
}

function findById(id) {
  const product = products.find((p) => p.id === id);
  return product ? formatProduct(product) : null;
}

function create({ title, description = "", qty, image = "", price, discount = 0 }) {
  const newProduct = {
    id: nextId++,
    title,
    description,
    qty,
    image,
    price,
    discount,
  };
  products.push(newProduct);
  return formatProduct(newProduct);
}

function update(id, data) {
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const allowedFields = ["title", "description", "qty", "image", "price", "discount"];
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      products[index][field] = data[field];
    }
  }
  return formatProduct(products[index]);
}

function remove(id) {
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const [deleted] = products.splice(index, 1);
  return formatProduct(deleted);
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
