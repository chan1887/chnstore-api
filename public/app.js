const API_BASE =
  window.location.port === "5500" ? "http://localhost:3000" : "";
const API_URL = `${API_BASE}/api/products`;
const MENU_URL = `${API_BASE}/api/menu`;
let allProducts = [];
let activeFilter = "all";
let searchQuery = "";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function resolveImageUrl(imagePath) {
  if (!imagePath || typeof imagePath !== "string") return "";
  const trimmed = imagePath.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${API_BASE}${trimmed}`;
  }
  // Block unsafe schemes like javascript: or data:
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return "";
  }
  return `${API_BASE}/${trimmed}`;
}

document.getElementById("brand-logo").src = resolveImageUrl("/images/logo.png");

function renderProducts() {
  const status = document.getElementById("status");
  const grid = document.getElementById("grid");

  let filtered = allProducts;
  if (activeFilter === "instock") {
    filtered = filtered.filter((p) => p.inStock);
  } else if (activeFilter === "outstock") {
    filtered = filtered.filter((p) => !p.inStock);
  } else if (activeFilter === "deals") {
    filtered = filtered.filter((p) => p.hasDiscount);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        String(p.title || "").toLowerCase().includes(q) ||
        String(p.description || "").toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    status.textContent = "";
    const msg = searchQuery
      ? `No products found for "${escapeHtml(searchQuery)}"`
      : "No products match this filter.";
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="bi bi-search"></i></div>
        <h2>${msg}</h2>
        <p>Try a different keyword or clear your search.</p>
        ${searchQuery ? `<button type="button" id="clear-search-btn"><i class="bi bi-x-lg"></i> Clear Search</button>` : ""}
      </div>
    `;
    const clearBtn = document.getElementById("clear-search-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        const input = document.getElementById("search-input");
        searchQuery = "";
        if (input) {
          input.value = "";
          input.focus();
        }
        renderProducts();
      });
    }
    return;
  }

  const visible = filtered.slice(0, 10);
  status.textContent = `Showing ${visible.length} of ${filtered.length} product(s)`;
  grid.innerHTML = visible.map((p, idx) => {
    const imgUrl = escapeHtml(resolveImageUrl(p.image));
    const safeTitle = escapeHtml(p.title);
    const safeDesc = escapeHtml(p.description || "No description");
    const safeQty = Number(p.qty) || 0;
    const safeDiscount = Number(p.discount) || 0;
    return `
      <div class="card" style="animation-delay: ${idx * 0.06}s">
        <div class="img-wrap" data-view-id="${Number(p.id)}" title="View details">
          <img
            src="${imgUrl}"
            alt="${safeTitle}"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div class="card-body">
          <div class="title">${safeTitle}</div>
          <div class="desc">${safeDesc}</div>
          <div class="prices">
            <span class="final-price">$${Number(p.finalPrice).toFixed(2)}</span>
            ${p.hasDiscount ? `<span class="old-price">$${Number(p.price).toFixed(2)}</span>` : ""}
          </div>
          <div class="qty">Qty: ${safeQty}</div>
          <div class="badges">
            <span class="badge ${p.inStock ? "instock" : "outstock"}">
              ${p.inStock ? "In Stock" : "Out of Stock"}
            </span>
            <span class="badge ${p.hasDiscount ? "discount" : "no-discount"}">
              ${p.hasDiscount ? `${safeDiscount}% OFF` : "No Discount"}
            </span>
          </div>
          <button
            type="button"
            class="buy-btn"
            data-buy-id="${Number(p.id)}"
            ${p.inStock ? "" : "disabled"}
          >
            <i class="bi bi-cart-check"></i>
            ${p.inStock ? "Buy Now" : "Out of Stock"}
          </button>
        </div>
      </div>
    `;
  }).join("");

  grid.querySelectorAll(".img-wrap[data-view-id]").forEach((wrap) => {
    wrap.addEventListener("click", () => viewProduct(wrap.dataset.viewId));
    const img = wrap.querySelector("img");
    if (!img) return;
    if (img.complete) {
      setTimeout(() => wrap.classList.add("loaded"), 3500);
    } else {
      img.addEventListener("load", () => {
        setTimeout(() => wrap.classList.add("loaded"), 3500);
        console.log("Image loaded:", img.src);
      });
      img.addEventListener("error", () => {
        wrap.classList.add("loaded");
        console.error("Image failed to load:", img.src);
      });
    }
  });

  grid.querySelectorAll("button[data-buy-id]").forEach((btn) => {
    btn.addEventListener("click", () => buyProduct(btn.dataset.buyId));
  });
}

function viewProduct(id) {
  window.location.href = `detail.html?id=${encodeURIComponent(id)}`;
}

function buyProduct(id) {
  window.location.href = `buy.html?id=${encodeURIComponent(id)}`;
}

async function loadMenu() {
  const nav = document.getElementById("nav-menu");
  try {
    const res = await fetch(MENU_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = await res.json();

    const linksHtml = items.map((item) => `
      <a href="#${escapeHtml(item.id)}" data-filter="${escapeHtml(item.filter)}" class="${item.filter === activeFilter ? "active" : ""}">
        ${escapeHtml(item.label)}
      </a>
    `).join("");

    nav.innerHTML = `${linksHtml}<a href="builder.html"><i class="bi bi-cpu"></i> PC Builder</a><a href="admin.html"><i class="bi bi-shield-lock"></i> Admin</a><button type="button" id="refresh-btn"><i class="bi bi-arrow-clockwise"></i> Refresh</button>`;
    const refreshBtn = document.getElementById("refresh-btn");
    if (refreshBtn) refreshBtn.addEventListener("click", loadProducts);

    nav.querySelectorAll("a[data-filter]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        activeFilter = link.dataset.filter;
        nav.querySelectorAll("a[data-filter]").forEach((a) => a.classList.remove("active"));
        link.classList.add("active");
        nav.classList.remove("open");
        const burger = document.getElementById("burger-btn");
        if (burger) {
          burger.setAttribute("aria-expanded", "false");
          burger.innerHTML = `<i class="bi bi-list"></i>`;
        }
        renderProducts();
      });
    });
  } catch (err) {
    console.error("Failed to load menu:", err);
  }
}

async function loadProducts() {
  const status = document.getElementById("status");
  status.textContent = "";

  console.log("Fetching products from:", API_URL);

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allProducts = await res.json();
    console.log("Products loaded:", allProducts);
    renderProducts();
  } catch (err) {
    console.error("Failed to load products:", err);
    status.textContent = `Failed to load products: ${err.message}`;
  }
}

const searchInput = document.getElementById("search-input");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderProducts();
  });
}

function startSnow() {
  const container = document.getElementById("snow-container");
  if (!container) return;
  const flakes = ["❄", "❅", "❆"];
  for (let i = 0; i < 28; i++) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = flakes[i % flakes.length];
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${10 + Math.random() * 14}px`;
    flake.style.opacity = `${0.4 + Math.random() * 0.5}`;
    flake.style.animationDuration = `${6 + Math.random() * 8}s`;
    flake.style.animationDelay = `${Math.random() * 6}s`;
    container.appendChild(flake);
  }
}

const burgerBtn = document.getElementById("burger-btn");
if (burgerBtn) {
  burgerBtn.addEventListener("click", () => {
    const nav = document.getElementById("nav-menu");
    const isOpen = nav.classList.toggle("open");
    burgerBtn.setAttribute("aria-expanded", String(isOpen));
    burgerBtn.innerHTML = isOpen
      ? `<i class="bi bi-x-lg"></i>`
      : `<i class="bi bi-list"></i>`;
  });
}

async function initGiftDrop() {
  const giftBtn = document.getElementById("gift-drop");
  const modal = document.getElementById("gift-modal");
  const closeBtn = document.getElementById("gift-close");
  const codeEl = document.getElementById("gift-code");
  const descEl = document.getElementById("gift-desc");
  const timerEl = document.getElementById("gift-timer");
  const copyBtn = document.getElementById("gift-copy-btn");
  if (!giftBtn || !modal) return;

  try {
    const res = await fetch(`${API_BASE}/api/gift`);
    if (!res.ok) return;
    const gift = await res.json();

    const claimedBucket = Number(localStorage.getItem("claimedGiftBucket") || 0);
    if (claimedBucket !== gift.hourBucket) {
      giftBtn.classList.add("show");
      giftBtn.addEventListener("animationend", () => {
        giftBtn.classList.remove("show");
      }, { once: true });
    }

    giftBtn.addEventListener("click", () => {
      codeEl.textContent = gift.code;
      descEl.textContent = `Use this code at checkout for ${gift.discountPercent}% OFF!`;
      const minsLeft = Math.max(1, Math.ceil((gift.nextDropAt - Date.now()) / 60000));
      timerEl.textContent = `Next gift drop in ~${minsLeft} min`;
      modal.classList.add("open");
      localStorage.setItem("claimedGiftBucket", String(gift.hourBucket));
      localStorage.setItem("latestGiftCode", gift.code);
      giftBtn.classList.remove("show");
    });

    closeBtn.addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(gift.code);
        copyBtn.innerHTML = `<i class="bi bi-check2"></i> Copied`;
        setTimeout(() => {
          copyBtn.innerHTML = `<i class="bi bi-clipboard"></i> Copy`;
        }, 1500);
      } catch {
        alert(`Gift code: ${gift.code}`);
      }
    });
  } catch (err) {
    console.error("Failed to load gift drop:", err);
  }
}

startSnow();
initGiftDrop();
loadMenu();
loadProducts();
