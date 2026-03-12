// =================== PAGES NAVIGATION ===================
const pages = {
  home: document.querySelector(".homePage"),
  product: document.querySelector(".productPage"),
  cart: document.querySelector(".cartPage"),
  checkout: document.querySelector(".checkOutPage"),
  categoryPage: document.querySelector(".categoryPage"),
};

let currentPage = null; // الصفحة اللي أنا واقفة فيها دلوقتي
const pageHistory = []; // Stack

function go(pageName, pushToHistory = true) {
  // 1) لو هنتنقل لصفحة جديدة، نخزن الحالية في التاريخ (History)
  if (pushToHistory && currentPage && currentPage !== pageName) {
    pageHistory.push(currentPage);
  }

  // 2) نخفي كل الصفحات
  Object.values(pages).forEach((p) => p.classList.add("hidden"));

  // 3) نظهر الصفحة المطلوبة
  pages[pageName].classList.remove("hidden");

  // 4) نحدّث currentPage
  currentPage = pageName;

  // 5) نرجّع الاسكرول لفوق
  window.scrollTo(0, 0);
}
go("home", false);

function goBack() {
  const prevPage = pageHistory.pop();
  if (!prevPage) return;
  go(prevPage, false);
}

document.addEventListener("click", (e) => {
  const backBtn = e.target.closest(".backBtn");
  if (!backBtn) return;
  goBack();
});

// =================== TOP NAV BUTTONS ===================
document.getElementById("homeBtn")?.addEventListener("click", () => go("home"));
document.getElementById("cartBtn")?.addEventListener("click", () => go("cart"));

// =================== PRODUCT PAGE ELEMENTS ===================
const productPageImg = document.querySelector(".productPage .imgPage img");
const productPageName = document.querySelector(".productNamePage");
const productPagePriceSpan = document.querySelector(".productPricePage span");
const productPageDesc = document.querySelector(".productDescription");

// دي بتعبّي صفحة المنتج
function renderProductPage(product) {
  if (!product) return;

  if (productPageImg) {
    productPageImg.src = product.thumbnail || "";
    productPageImg.alt = product.title || "";
  }

  if (productPageName) productPageName.textContent = product.title || "";
  if (productPagePriceSpan)
    productPagePriceSpan.textContent = `${product.price}$`;
  if (productPageDesc) productPageDesc.textContent = product.description || "";

  resetProductQty();
}
// ================= Product Page Counter =================
const MAX_QTY = 10;

const productQtyControl = document.querySelector(
  ".productPage .quantity-control",
);
const productQtyValueEl = document.querySelector(
  ".productPage .quantity-control .qty-value",
);

function resetProductQty() {
  if (!productQtyValueEl) return;
  productQtyValueEl.textContent = "1";
}

function setProductQty(nextQty) {
  if (!productQtyValueEl) return;
  const safeQty = Math.min(MAX_QTY, Math.max(1, Number(nextQty) || 1));
  productQtyValueEl.textContent = String(safeQty);
}
if (productQtyControl) {
  productQtyControl.addEventListener("click", (e) => {
    const btn = e.target.closest(".qty-btn");
    if (!btn) return;

    const current = Number(productQtyValueEl?.textContent) || 1;
    const isPlus = btn.textContent.trim() === "+";
    setProductQty(isPlus ? current + 1 : current - 1);
  });
}

// =================== CART ELEMENTS ===================
const addToCartBtn = document.querySelector(".addToCartBtn");
const cartItems = document.querySelector(".cartItems");
const cartRowTemplate = document.getElementById("cartRowTemplate");

// نحول "1099.99$" لرقم 1099.99
function parsePrice(priceText) {
  return Number(String(priceText).replace(/[^0-9.]/g, ""));
}

function addRowToCart(product) {
  if (!cartRowTemplate || !cartItems) return;

  const row = cartRowTemplate.cloneNode(true);

  row.classList.remove("hidden");
  row.removeAttribute("id");

  const img = row.querySelector(".cartImg");
  const name = row.querySelector(".cartName");
  const price = row.querySelector(".priceCol");
  const qty = row.querySelector(".cartQty");
  const lineTotal = row.querySelector(".cartLineTotal");

  img.src = product.img;
  img.alt = product.name;

  name.textContent = product.name;
  price.textContent = `${product.price}$`;

  qty.textContent = product.qty;

  const total = product.price * product.qty;
  lineTotal.textContent = `${total.toFixed(2)}$`;

  cartItems.appendChild(row);

  // dataset
  row.dataset.price = product.price;
}

function updateSummaryTotals() {
  const subTotalSpan = document.querySelector(".SubTotal span");
  const taxSpan = document.querySelector(".tax span");
  const totalSpan = document.querySelector(".total span");

  if (!subTotalSpan || !taxSpan || !totalSpan) return;

  const rows = document.querySelectorAll(
    ".cartItems .FinalProduct:not(.hidden)",
  );

  let subtotal = 0;

  rows.forEach((row) => {
    const qtyEl = row.querySelector(".cartQty");
    const price = Number(row.dataset.price);

    if (!qtyEl || Number.isNaN(price)) return;

    const qty = Number(qtyEl.textContent) || 1;
    subtotal += price * qty;
  });

  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  subTotalSpan.textContent = `${subtotal.toFixed(2)}$`;
  taxSpan.textContent = `${tax.toFixed(2)}$`;
  totalSpan.textContent = `${total.toFixed(2)}$`;
}

addToCartBtn?.addEventListener("click", () => {
  const imgSrc = document.querySelector(".imgPage img")?.src || "";
  const nameText =
    document.querySelector(".productNamePage")?.textContent.trim() || "";
  const priceText =
    document.querySelector(".productPricePage span")?.textContent || "0";
  const qty =
    Number(
      document.querySelector(".quantity-control .qty-value")?.textContent,
    ) || 1;

  const product = {
    img: imgSrc,
    name: nameText,
    price: parsePrice(priceText),
    qty: qty,
  };

  addRowToCart(product);
  go("cart");
  updateSummaryTotals();
});

// +/- (Event Delegation)

cartItems?.addEventListener("click", (e) => {
  const clicked = e.target;

  if (
    !clicked.classList.contains("plusBtn") &&
    !clicked.classList.contains("minusBtn")
  ) {
    return;
  }

  const row = clicked.closest(".FinalProduct");
  if (!row) return;

  const qtySpan = row.querySelector(".cartQty");
  const lineTotalSpan = row.querySelector(".cartLineTotal");

  let qty = Number(qtySpan.textContent) || 1;

  if (clicked.classList.contains("plusBtn")) {
    if (qty >= MAX_QTY) return;
    qty++;
  } else {
    if (qty > 1) qty--;
  }

  qtySpan.textContent = qty;

  const price = Number(row.dataset.price) || 0;
  const lineTotal = price * qty;
  lineTotalSpan.textContent = `${lineTotal.toFixed(2)}$`;

  updateSummaryTotals();
});

// =================== CHECKOUT (ORDER SUMMARY) ===================
const goToCheckOutBtn = document.querySelector(".goToCheckOut");
const orderSummary = document.querySelector(".orderSummary");

const standardDeliveryRadio = document.querySelector(".standardDelivery");
const deliveryTodayRadio = document.querySelector(".deliveryToday");

goToCheckOutBtn?.addEventListener("click", () => {
  fillOrderSummaryFromCart();
  go("checkout");
});

standardDeliveryRadio?.addEventListener("change", updateCheckoutTotals);
deliveryTodayRadio?.addEventListener("change", updateCheckoutTotals);

function clearOrderSummaryItems() {
  const existingOrders = orderSummary?.querySelectorAll(".userOrder") || [];
  existingOrders.forEach((order) => {
    const next = order.nextElementSibling;
    if (next && next.tagName === "HR") next.remove();
    order.remove();
  });
}

function createUserOrderElement(imgSrc, nameText, qtyText, priceNumber) {
  const userOrder = document.createElement("div");
  userOrder.className = "userOrder";

  const img = document.createElement("img");
  img.src = imgSrc;
  img.alt = nameText;

  const orderInfo = document.createElement("div");
  orderInfo.className = "orderInfo";

  const orderName = document.createElement("p");
  orderName.className = "orderName";
  orderName.textContent = nameText;

  const orderQty = document.createElement("p");
  orderQty.className = "orderQty";
  orderQty.innerHTML = `Qty: <span>${qtyText}</span>`;

  orderInfo.appendChild(orderName);
  orderInfo.appendChild(orderQty);

  const priceEl = document.createElement("p");
  priceEl.className = "userProductPrice";
  priceEl.textContent = `${(priceNumber * Number(qtyText)).toFixed(2)}$`;

  userOrder.appendChild(img);
  userOrder.appendChild(orderInfo);
  userOrder.appendChild(priceEl);

  return userOrder;
}

function insertUserOrderBeforeBreakdown(userOrderEl) {
  const firstBreakdown = orderSummary?.querySelector(".priceBreackDown");
  if (!firstBreakdown) return;

  const hr = document.createElement("hr");
  orderSummary.insertBefore(userOrderEl, firstBreakdown.parentElement);
  orderSummary.insertBefore(hr, firstBreakdown.parentElement);
}

function fillOrderSummaryFromCart() {
  if (!orderSummary) return;

  clearOrderSummaryItems();

  const cartRows = document.querySelectorAll(
    ".cartItems .FinalProduct:not(.hidden)",
  );

  cartRows.forEach((row) => {
    const imgSrc = row.querySelector(".cartImg")?.src || "";
    const nameText = row.querySelector(".cartName")?.textContent.trim() || "";
    const qtyText = row.querySelector(".cartQty")?.textContent.trim() || "1";

    const priceNumber =
      Number(row.dataset.price) ||
      parsePrice(row.querySelector(".priceCol")?.textContent);

    const userOrderEl = createUserOrderElement(
      imgSrc,
      nameText,
      qtyText,
      priceNumber,
    );
    insertUserOrderBeforeBreakdown(userOrderEl);
  });

  updateCheckoutTotals();
}

function updateCheckoutTotals() {
  if (!orderSummary) return;

  const breakdownSpans = orderSummary.querySelectorAll(".priceBreackDown span");
  const totalSpan = orderSummary.querySelector(".priceBreackDownTotal span");

  if (breakdownSpans.length < 3 || !totalSpan) return;

  const orders = orderSummary.querySelectorAll(".userOrder");

  let subtotal = 0;

  orders.forEach((order) => {
    const priceText =
      order.querySelector(".userProductPrice")?.textContent || "0";
    subtotal += parsePrice(priceText);
  });

  const tax = subtotal * 0.05;

  let shipping = 5;
  if (deliveryTodayRadio?.checked) shipping = 20;

  const total = subtotal + tax + shipping;

  breakdownSpans[0].textContent = `${subtotal.toFixed(2)}$`;
  breakdownSpans[1].textContent = `${tax.toFixed(2)}$`;
  breakdownSpans[2].textContent = `${shipping.toFixed(2)}$`;

  totalSpan.textContent = `${total.toFixed(2)}$`;
}

// =================== API (DummyJSON) ===================
const API_BASE = "https://dummyjson.com";
const API_PRODUCT_BY_ID = (id) => `${API_BASE}/products/${id}`;
const API_CATEGORIES = `${API_BASE}/products/categories`;
const API_CATEGORY = (slug) => `${API_BASE}/products/category/${slug}`;

// =================== HOME CATEGORIES RENDER ===================
const homeCategories = document.querySelector(".homeCategories");

async function fetchCategories() {
  const res = await fetch(API_CATEGORIES);
  const data = await res.json();
  return data.map((c) => (typeof c === "string" ? c : c.slug));
}

async function fetchCategoryPreview(catSlug) {
  const res = await fetch(`${API_CATEGORY(catSlug)}?limit=4&skip=0`);
  const data = await res.json();
  return data.products || [];
}

function formatCategoryTitle(slug) {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function createCategorySection(catSlug, products) {
  const section = document.createElement("div");
  section.className = "categorySection";

  section.innerHTML = `
    <div class="categoryHeader">
      <h3>${formatCategoryTitle(catSlug)}</h3>
      <button class="viewAllBtn" data-cat="${catSlug}">View All</button>
    </div>
    <div class="categoryPreviewGrid"></div>
  `;

  const grid = section.querySelector(".categoryPreviewGrid");

  products.forEach((p) => {
    const card = document.createElement("div");
    card.className = "theProduct";
    card.dataset.id = p.id;

    card.innerHTML = `
      <img src="${p.thumbnail}" alt="${p.title}" class="productImg" />
      <p class="productName">${p.title}</p>
      <p class="productPrice">${p.price}$</p>
      <button class="veiwProduct" data-id="${p.id}">Veiw Product</button>
    `;

    grid.appendChild(card);
  });

  return section;
}

async function initHomeAllCategories() {
  if (!homeCategories) return;

  homeCategories.innerHTML = "";

  const categories = await fetchCategories();

  for (const cat of categories) {
    const preview = await fetchCategoryPreview(cat);
    const section = createCategorySection(cat, preview);
    homeCategories.appendChild(section);
  }
}

initHomeAllCategories();

// =================== CATEGORY PAGE (VIEW ALL) ===================
const categoryTitleEl = document.querySelector(".categoryTitle");
const categoryCountEl = document.querySelector(".categoryCount");
const categoryGrid = document.querySelector(".categoryGrid");

async function fetchAllByCategory(slug) {
  const res = await fetch(API_CATEGORY(slug));
  const data = await res.json();
  return data.products || [];
}

function renderCategoryProducts(products) {
  if (!categoryGrid) return;

  // skeleton placeholders
  categoryGrid.innerHTML = "";

  products.forEach((p) => {
    const card = document.createElement("div");
    card.className = "productCard";

    card.innerHTML = `
      <img class="productImg" src="${p.thumbnail}" alt="${p.title}">
      <p class="productName">${p.title}</p>
      <p class="productPrice">${p.price}$</p>
      <button class="veiwProduct" data-id="${p.id}">View Product</button>
    `;

    categoryGrid.appendChild(card);
  });

  if (categoryCountEl) categoryCountEl.textContent = products.length;
}

async function openCategoryPage(slug) {
  go("categoryPage");

  if (categoryTitleEl) categoryTitleEl.textContent = formatCategoryTitle(slug);

  const products = await fetchAllByCategory(slug);
  renderCategoryProducts(products);
}

// =================== GLOBAL CLICK HANDLERS ===================
// 1) View Product
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".veiwProduct");
  if (!btn) return;

  const productId = btn.dataset.id || btn.closest(".theProduct")?.dataset.id;
  if (!productId) return;

  go("product");

  const res = await fetch(API_PRODUCT_BY_ID(productId));
  const product = await res.json();

  renderProductPage(product);
});

// 2) View All (Category)
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".viewAllBtn");
  if (!btn) return;

  const slug = btn.dataset.cat;
  if (!slug) return;

  await openCategoryPage(slug);
});
