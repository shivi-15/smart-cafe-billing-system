// Shivi's Cafe Menu Catalog
const MENU_ITEMS = [
  {
    id: "cappuccino",
    name: "Classic Cappuccino",
    category: "beverages",
    categoryLabel: "Beverages",
    price: 180,
    image: "images/cappuccino.jpg",
    description: "Velvety steamed milk poured over rich double-shot espresso with microfoam art."
  },
  {
    id: "cold-coffee",
    name: "Iced Caramel Cold Coffee",
    category: "beverages",
    categoryLabel: "Beverages",
    price: 220,
    image: "images/cold-coffee.jpg",
    description: "Chilled espresso blended with creamy milk, caramel swirl, and whipped topping."
  },
  {
    id: "masala-chai",
    name: "Kulhad Masala Chai",
    category: "beverages",
    categoryLabel: "Beverages",
    price: 110,
    image: "images/masala-chai.jpg",
    description: "Slow-brewed Assam tea infused with crushed cardamom, ginger, and warm spices."
  },
  {
    id: "croissant",
    name: "French Butter Croissant",
    category: "bakery",
    categoryLabel: "Bakery & Desserts",
    price: 160,
    image: "images/croissant.jpg",
    description: "Golden, flaky laminated pastry baked fresh every morning with cultured butter."
  },
  {
    id: "chocolate-pastry",
    name: "Chocolate Truffle Pastry",
    category: "bakery",
    categoryLabel: "Bakery & Desserts",
    price: 210,
    image: "images/chocolate-pastry.jpg",
    description: "Decadent dark chocolate sponge layered with silky Belgian ganache."
  },
  {
    id: "waffle",
    name: "Belgian Berry Waffle",
    category: "bakery",
    categoryLabel: "Bakery & Desserts",
    price: 280,
    image: "images/waffle.jpg",
    description: "Crisp golden waffle topped with strawberries, blueberries, and maple drizzle."
  },
  {
    id: "paneer-sandwich",
    name: "Grilled Cheese Toastie",
    category: "snacks",
    categoryLabel: "Savory Bites",
    price: 240,
    image: "images/paneer-sandwich.jpg",
    description: "Golden toasted artisan bread layered with melted cheddar and herb butter."
  },
  {
    id: "peri-peri-fries",
    name: "Crispy Classic Fries",
    category: "snacks",
    categoryLabel: "Savory Bites",
    price: 190,
    image: "images/peri-peri-fries.jpg",
    description: "Hand-cut golden potato fries cooked crisp and served hot with house seasoning."
  }
];

// Application State
const state = {
  activeCategory: "all",
  searchQuery: "",
  cart: new Map(), // itemId -> quantity
  pendingItemId: null,
  billSequence: 1001
};

// DOM Elements
const menuGrid = document.getElementById("menu-grid");
const emptyMenuState = document.getElementById("empty-menu-state");
const searchInput = document.getElementById("menu-search");
const categoryTabs = document.querySelectorAll(".tab-btn");

const cartContainer = document.getElementById("cart-items-container");
const totalItemsPill = document.getElementById("total-items-pill");
const mobileCartCount = document.getElementById("mobile-cart-count");
const mobileCartBtn = document.getElementById("mobile-cart-btn");
const orderPanel = document.getElementById("order-panel");

const discountStatusText = document.getElementById("discount-status-text");
const discountTierBadge = document.getElementById("discount-tier-badge");
const discountProgressBar = document.getElementById("discount-progress-bar");

const summarySubtotal = document.getElementById("summary-subtotal");
const summaryDiscountLabel = document.getElementById("summary-discount-label");
const summaryDiscountAmount = document.getElementById("summary-discount-amount");
const summaryTotal = document.getElementById("summary-total");

const generateBillBtn = document.getElementById("generate-bill-btn");
const clearOrderBtn = document.getElementById("clear-order-btn");
const customerNameInput = document.getElementById("customer-name");
const tableNumberInput = document.getElementById("table-number");
const customerPhoneInput = document.getElementById("customer-phone");

// Quantity Modal Elements
const qtyModal = document.getElementById("qty-modal");
const qtyModalClose = document.getElementById("qty-modal-close");
const qtyCancelBtn = document.getElementById("qty-cancel-btn");
const qtyForm = document.getElementById("qty-form");
const qtyItemImg = document.getElementById("qty-item-img");
const qtyItemCategory = document.getElementById("qty-item-category");
const qtyModalTitle = document.getElementById("qty-modal-title");
const qtyItemPrice = document.getElementById("qty-item-price");
const qtyInput = document.getElementById("qty-input");
const qtyDecreaseBtn = document.getElementById("qty-decrease");
const qtyIncreaseBtn = document.getElementById("qty-increase");
const quickQtyBtns = document.querySelectorAll(".quick-qty-btn");
const qtyPreviewTotal = document.getElementById("qty-preview-total");

// Bill Modal Elements
const billModal = document.getElementById("bill-modal");
const billModalClose = document.getElementById("bill-modal-close");
const editOrderBtn = document.getElementById("edit-order-btn");
const printBillBtn = document.getElementById("print-bill-btn");
const newOrderBtn = document.getElementById("new-order-btn");

const receiptNumber = document.getElementById("receipt-number");
const receiptDatetime = document.getElementById("receipt-datetime");
const receiptGuest = document.getElementById("receipt-guest");
const receiptTable = document.getElementById("receipt-table");
const receiptPhoneRow = document.getElementById("receipt-phone-row");
const receiptPhone = document.getElementById("receipt-phone");
const receiptItemsBody = document.getElementById("receipt-items-body");
const receiptSubtotal = document.getElementById("receipt-subtotal");
const receiptDiscountLabel = document.getElementById("receipt-discount-label");
const receiptDiscountAmount = document.getElementById("receipt-discount-amount");
const receiptGrandTotal = document.getElementById("receipt-grand-total");
const receiptSavingsBanner = document.getElementById("receipt-savings-banner");

const billPhoneInput = document.getElementById("bill-phone-input");
const sendWhatsappBtn = document.getElementById("send-whatsapp-btn");
const sendSmsBtn = document.getElementById("send-sms-btn");

const toastEl = document.getElementById("toast");
let toastTimer = null;

// Formatting Helper
function formatINR(amount) {
  return `₹${amount.toFixed(2)}`;
}

// Core Billing & Discount Calculation (mirrors Python internship logic)
// - 20% discount if subtotal > 1000
// - 10% discount if subtotal > 500
// - 0% discount otherwise
function calculateBilling(cartMap) {
  let subtotal = 0;
  let totalQuantity = 0;
  const lineItems = [];

  cartMap.forEach((qty, itemId) => {
    const item = MENU_ITEMS.find((entry) => entry.id === itemId);
    if (!item || qty <= 0) return;
    const lineTotal = item.price * qty;
    subtotal += lineTotal;
    totalQuantity += qty;
    lineItems.push({ ...item, qty, lineTotal });
  });

  let discountRate = 0;
  let discountRule = "No discount";

  if (subtotal > 1000) {
    discountRate = 0.2;
    discountRule = "20% OFF - Above ₹1000";
  } else if (subtotal > 500) {
    discountRate = 0.1;
    discountRule = "10% OFF - Above ₹500";
  }

  const discountAmount = subtotal * discountRate;
  const grandTotal = subtotal - discountAmount;

  return {
    lineItems,
    totalQuantity,
    subtotal,
    discountRate,
    discountPercent: Math.round(discountRate * 100),
    discountRule,
    discountAmount,
    grandTotal
  };
}

// Render Menu Grid
function renderMenu() {
  const query = state.searchQuery.trim().toLowerCase();
  const filtered = MENU_ITEMS.filter((item) => {
    const matchesCategory =
      state.activeCategory === "all" || item.category === state.activeCategory;
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.categoryLabel.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  menuGrid.innerHTML = "";
  emptyMenuState.classList.toggle("hidden", filtered.length > 0);

  filtered.forEach((item) => {
    const inCartQty = state.cart.get(item.id) || 0;
    const card = document.createElement("article");
    card.className = "menu-card";

    card.innerHTML = `
      <div class="menu-card-media">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <span class="category-badge">${item.categoryLabel}</span>
        ${inCartQty > 0 ? `<span class="in-cart-badge">In Order: ${inCartQty}</span>` : ""}
      </div>
      <div class="menu-card-body">
        <h3 class="menu-card-title">${item.name}</h3>
        <p class="menu-card-desc">${item.description}</p>
        <div class="menu-card-footer">
          <span class="menu-price">₹${item.price}</span>
          <button class="add-item-btn" type="button" data-item-id="${item.id}">
            + Add Item
          </button>
        </div>
      </div>
    `;

    const addBtn = card.querySelector(".add-item-btn");
    addBtn.addEventListener("click", () => openQuantityPrompt(item.id));
    menuGrid.appendChild(card);
  });
}

// Render Order Summary & Discount Progress
function renderOrderSummary() {
  const billing = calculateBilling(state.cart);
  const {
    lineItems,
    totalQuantity,
    subtotal,
    discountPercent,
    discountAmount,
    grandTotal
  } = billing;

  totalItemsPill.textContent = `${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`;
  mobileCartCount.textContent = String(totalQuantity);

  // Discount progress tracker
  const progressPercent = Math.min(100, (subtotal / 1001) * 100);
  discountProgressBar.style.width = `${progressPercent}%`;
  discountTierBadge.className = "tier-badge";

  if (subtotal === 0) {
    discountStatusText.textContent = "Add items above ₹500 for 10% OFF!";
    discountTierBadge.textContent = "0% OFF";
  } else if (subtotal <= 500) {
    const neededFor10 = 501 - subtotal;
    discountStatusText.textContent = `Add ₹${neededFor10.toFixed(0)} more to unlock 10% OFF!`;
    discountTierBadge.textContent = "0% OFF";
  } else if (subtotal <= 1000) {
    const neededFor20 = 1001 - subtotal;
    discountStatusText.textContent = `10% OFF unlocked! Add ₹${neededFor20.toFixed(0)} more for 20% OFF!`;
    discountTierBadge.textContent = "10% OFF";
    discountTierBadge.classList.add("active-10");
  } else {
    discountStatusText.textContent = "Awesome! Maximum 20% OFF unlocked!";
    discountTierBadge.textContent = "20% OFF";
    discountTierBadge.classList.add("active-20");
  }

  // Cart item list
  if (lineItems.length === 0) {
    cartContainer.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon" aria-hidden="true">🥐</div>
        <p>Your order tray is empty.</p>
        <span>Click <strong>+ Add Item</strong> on any menu item to enter quantity.</span>
      </div>
    `;
  } else {
    cartContainer.innerHTML = "";
    lineItems.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item-row";
      row.innerHTML = `
        <img class="cart-item-thumb" src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4 title="${item.name}">${item.name}</h4>
          <div class="cart-item-unit">₹${item.price} each</div>
          <div class="cart-qty-controls">
            <button class="mini-qty-btn" type="button" data-action="dec" aria-label="Decrease ${item.name} quantity">&minus;</button>
            <span class="cart-qty-value">${item.qty}</span>
            <button class="mini-qty-btn" type="button" data-action="inc" aria-label="Increase ${item.name} quantity">+</button>
          </div>
        </div>
        <div class="cart-item-right">
          <span class="cart-line-total">${formatINR(item.lineTotal)}</span>
          <button class="remove-item-btn" type="button">Remove</button>
        </div>
      `;

      row.querySelector('[data-action="dec"]').addEventListener("click", () => {
        updateCartItem(item.id, item.qty - 1);
      });
      row.querySelector('[data-action="inc"]').addEventListener("click", () => {
        updateCartItem(item.id, item.qty + 1);
      });
      row.querySelector(".remove-item-btn").addEventListener("click", () => {
        updateCartItem(item.id, 0);
        showToast(`Removed ${item.name}`);
      });

      cartContainer.appendChild(row);
    });
  }

  // Totals
  summarySubtotal.textContent = formatINR(subtotal);
  summaryDiscountLabel.textContent =
    discountPercent > 0
      ? `Discount (${discountPercent}% — ${subtotal > 1000 ? "Above ₹1000" : "Above ₹500"})`
      : "Discount (0%)";
  summaryDiscountAmount.textContent = `-${formatINR(discountAmount)}`;
  summaryTotal.textContent = formatINR(grandTotal);

  const hasItems = lineItems.length > 0;
  generateBillBtn.disabled = !hasItems;
  clearOrderBtn.disabled = !hasItems;
}

function updateCartItem(itemId, newQty) {
  if (newQty <= 0) {
    state.cart.delete(itemId);
  } else {
    state.cart.set(itemId, Math.min(99, newQty));
  }
  renderMenu();
  renderOrderSummary();
}

// Quantity Prompt Modal Logic
function openQuantityPrompt(itemId) {
  const item = MENU_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return;

  state.pendingItemId = itemId;
  qtyItemImg.src = item.image;
  qtyItemImg.alt = item.name;
  qtyItemCategory.textContent = item.categoryLabel;
  qtyModalTitle.textContent = item.name;
  qtyItemPrice.textContent = `₹${item.price} per item`;
  qtyInput.value = "1";
  updateQtyPreview();

  qtyModal.classList.remove("hidden");
  setTimeout(() => {
    qtyInput.focus();
    qtyInput.select();
  }, 40);
}

function closeQuantityPrompt() {
  state.pendingItemId = null;
  qtyModal.classList.add("hidden");
}

function getValidatedQtyInput() {
  const parsed = parseInt(qtyInput.value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return 1;
  return Math.min(99, parsed);
}

function updateQtyPreview() {
  const item = MENU_ITEMS.find((entry) => entry.id === state.pendingItemId);
  if (!item) return;
  const qty = getValidatedQtyInput();
  qtyPreviewTotal.textContent = formatINR(item.price * qty);
}

qtyInput.addEventListener("input", updateQtyPreview);

qtyDecreaseBtn.addEventListener("click", () => {
  const current = getValidatedQtyInput();
  qtyInput.value = String(Math.max(1, current - 1));
  updateQtyPreview();
});

qtyIncreaseBtn.addEventListener("click", () => {
  const current = getValidatedQtyInput();
  qtyInput.value = String(Math.min(99, current + 1));
  updateQtyPreview();
});

quickQtyBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    qtyInput.value = btn.dataset.qty;
    updateQtyPreview();
  });
});

qtyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!state.pendingItemId) return;

  const item = MENU_ITEMS.find((entry) => entry.id === state.pendingItemId);
  const qtyToAdd = getValidatedQtyInput();
  const existingQty = state.cart.get(state.pendingItemId) || 0;

  updateCartItem(state.pendingItemId, existingQty + qtyToAdd);
  closeQuantityPrompt();

  if (item) {
    showToast(`Added ${qtyToAdd} × ${item.name} to order`);
  }
});

qtyModalClose.addEventListener("click", closeQuantityPrompt);
qtyCancelBtn.addEventListener("click", closeQuantityPrompt);
qtyModal.addEventListener("click", (event) => {
  if (event.target === qtyModal) closeQuantityPrompt();
});

// Phone & Bill Text Helpers
function normalizePhoneNumber(rawValue) {
  const trimmed = rawValue.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");

  if (digits.length < 10) return null;

  // Default 10-digit local mobile numbers to +91 (India)
  if (!hasPlus && digits.length === 10) {
    return { waDigits: `91${digits}`, smsNumber: `+91${digits}`, display: `+91 ${digits}` };
  }
  if (!hasPlus && digits.length === 11 && digits.startsWith("0")) {
    const tenDigits = digits.slice(1);
    return { waDigits: `91${tenDigits}`, smsNumber: `+91${tenDigits}`, display: `+91 ${tenDigits}` };
  }
  return { waDigits: digits, smsNumber: `+${digits}`, display: `+${digits}` };
}

function buildBillMessageText() {
  const billing = calculateBilling(state.cart);
  const lines = [
    `*SHIVI'S CAFE*`,
    `Bill No: ${receiptNumber.textContent}`,
    `Date: ${receiptDatetime.textContent}`,
    `Guest: ${receiptGuest.textContent} | Table: ${receiptTable.textContent}`,
    `----------------------------`
  ];

  billing.lineItems.forEach((item) => {
    lines.push(`${item.name} x${item.qty} = ${formatINR(item.lineTotal)}`);
  });

  lines.push(`----------------------------`);
  lines.push(`Subtotal: ${formatINR(billing.subtotal)}`);
  if (billing.discountPercent > 0) {
    lines.push(`Discount (${billing.discountRule}): -${formatINR(billing.discountAmount)}`);
  } else {
    lines.push(`Discount: ₹0.00`);
  }
  lines.push(`*NET PAYABLE: ${formatINR(billing.grandTotal)}*`);
  lines.push(`Thank you for visiting Shivi's Cafe!`);
  return lines.join("\n");
}

function syncReceiptPhoneDisplay() {
  const raw = billPhoneInput.value.trim();
  customerPhoneInput.value = raw;
  if (raw) {
    receiptPhone.textContent = raw;
    receiptPhoneRow.classList.remove("hidden");
  } else {
    receiptPhone.textContent = "";
    receiptPhoneRow.classList.add("hidden");
  }
}

// Printable Bill Modal Logic
function openBillModal() {
  const billing = calculateBilling(state.cart);
  if (billing.lineItems.length === 0) return;

  const now = new Date();
  const guestName = customerNameInput.value.trim() || "Walk-in Guest";
  const tableNo = tableNumberInput.value.trim() || "Takeaway / T-01";
  const phoneRaw = customerPhoneInput.value.trim();

  receiptNumber.textContent = `#SC-${state.billSequence}`;
  receiptDatetime.textContent = now.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
  receiptGuest.textContent = guestName;
  receiptTable.textContent = tableNo;
  billPhoneInput.value = phoneRaw;
  syncReceiptPhoneDisplay();

  receiptItemsBody.innerHTML = "";
  billing.lineItems.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.name}</td>
      <td class="num">${item.qty}</td>
      <td class="num">₹${item.price}</td>
      <td class="num">${formatINR(item.lineTotal)}</td>
    `;
    receiptItemsBody.appendChild(tr);
  });

  receiptSubtotal.textContent = formatINR(billing.subtotal);
  receiptDiscountLabel.textContent =
    billing.discountPercent > 0
      ? `Discount (${billing.discountRule})`
      : "Discount (0%)";
  receiptDiscountAmount.textContent = `-${formatINR(billing.discountAmount)}`;
  receiptGrandTotal.textContent = formatINR(billing.grandTotal);

  if (billing.discountAmount > 0) {
    receiptSavingsBanner.textContent = `You saved ${formatINR(billing.discountAmount)} (${billing.discountPercent}% OFF) on this order!`;
    receiptSavingsBanner.classList.remove("hidden");
  } else {
    receiptSavingsBanner.classList.add("hidden");
  }

  billModal.classList.remove("hidden");
}

function closeBillModal() {
  billModal.classList.add("hidden");
}

generateBillBtn.addEventListener("click", openBillModal);
billModalClose.addEventListener("click", closeBillModal);
editOrderBtn.addEventListener("click", closeBillModal);
billModal.addEventListener("click", (event) => {
  if (event.target === billModal) closeBillModal();
});

printBillBtn.addEventListener("click", () => {
  window.print();
});

billPhoneInput.addEventListener("input", syncReceiptPhoneDisplay);

sendWhatsappBtn.addEventListener("click", () => {
  const parsed = normalizePhoneNumber(billPhoneInput.value);
  if (!parsed) {
    showToast("Enter a valid 10-digit phone number first");
    billPhoneInput.focus();
    return;
  }
  const message = encodeURIComponent(buildBillMessageText());
  const waUrl = `https://wa.me/${parsed.waDigits}?text=${message}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");
  showToast(`Opening WhatsApp for ${parsed.display}`);
});

sendSmsBtn.addEventListener("click", () => {
  const parsed = normalizePhoneNumber(billPhoneInput.value);
  if (!parsed) {
    showToast("Enter a valid 10-digit phone number first");
    billPhoneInput.focus();
    return;
  }
  const message = encodeURIComponent(buildBillMessageText());
  window.location.href = `sms:${parsed.smsNumber}?body=${message}`;
  showToast(`Opening SMS for ${parsed.display}`);
});

newOrderBtn.addEventListener("click", () => {
  state.cart.clear();
  state.billSequence += 1;
  customerNameInput.value = "";
  tableNumberInput.value = "";
  customerPhoneInput.value = "";
  billPhoneInput.value = "";
  closeBillModal();
  renderMenu();
  renderOrderSummary();
  showToast("Started a fresh order");
});

clearOrderBtn.addEventListener("click", () => {
  state.cart.clear();
  renderMenu();
  renderOrderSummary();
  showToast("Order cleared");
});

// Category Tabs & Search Listeners
categoryTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    categoryTabs.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    state.activeCategory = tab.dataset.category;
    renderMenu();
  });
});

searchInput.addEventListener("input", (event) => {
  state.searchQuery = event.target.value;
  renderMenu();
});

mobileCartBtn.addEventListener("click", () => {
  orderPanel.scrollIntoView({ behavior: "smooth" });
});

// Keyboard Escape closes open modals
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!qtyModal.classList.contains("hidden")) closeQuantityPrompt();
  if (!billModal.classList.contains("hidden")) closeBillModal();
});

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2200);
}

// Initial Render
renderMenu();
renderOrderSummary();
