const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = path.join(__dirname, "../../data");
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, "db.json");

const DEFAULT_DATA = {
  products: [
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
  ],
  nextProductId: 9,
  orders: [],
  nextOrderId: 1,
};

function ensureDbFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2), "utf8");
  }
}

function readDb() {
  ensureDbFile();
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw);
}

function writeDb(data) {
  ensureDbFile();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

module.exports = {
  readDb,
  writeDb,
  DB_PATH,
};
