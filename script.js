// Artisan Marketplace - search, filters, cart counter, mobile menu and sample order form
document.addEventListener("DOMContentLoaded", function () {
  const cards = Array.from(document.querySelectorAll(".product-card"));
  const searchBox = document.getElementById("productSearch");
  const regionFilter = document.getElementById("regionFilter");
  const categoryFilter = document.getElementById("categoryFilter");
  const resetButton = document.getElementById("resetFilters");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");

  // ---------- Search and filters ----------
  function applyFilters() {
    const query = searchBox.value.trim().toLowerCase();
    const region = regionFilter.value;
    const category = categoryFilter.value;
    let shown = 0;

    cards.forEach(function (card) {
      const text = (card.dataset.name + " " + card.dataset.region + " " + card.dataset.category).toLowerCase();
      const matches =
        text.includes(query) &&
        (region === "all" || card.dataset.region === region) &&
        (category === "all" || card.dataset.category === category);
      card.hidden = !matches;
      if (matches) {
        shown++;
      }
    });

    resultCount.textContent = "Showing " + shown + " handmade product" + (shown === 1 ? "" : "s");
    emptyState.hidden = shown !== 0;
  }

  searchBox.addEventListener("input", applyFilters);
  regionFilter.addEventListener("change", applyFilters);
  categoryFilter.addEventListener("change", applyFilters);
  resetButton.addEventListener("click", function () {
    searchBox.value = "";
    regionFilter.value = "all";
    categoryFilter.value = "all";
    applyFilters();
  });

  // ---------- Cart counter ----------
  // The cart is saved in localStorage so the billing page can read it.
  const CART_KEY = "artisanCart";
  const cartCount = document.getElementById("cartCount");
  const cartTotal = document.getElementById("cartTotal");

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {}
  }

  function showCartCount() {
    const cart = getCart();
    const count = Object.keys(cart).reduce(function (sum, name) { return sum + cart[name]; }, 0);
    cartCount.textContent = count;
    cartTotal.textContent = count;
  }

  document.querySelectorAll(".add-cart").forEach(function (button) {
    button.addEventListener("click", function () {
      const name = button.closest(".product-card").dataset.name;
      const cart = getCart();
      cart[name] = Math.min((cart[name] || 0) + 1, 500);
      saveCart(cart);
      showCartCount();
      button.textContent = "Added ✓";
    });
  });
  showCartCount();

  // ---------- Mobile navigation ----------
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");
  menuToggle.addEventListener("click", function () {
    const open = primaryNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", open);
  });
  primaryNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      primaryNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // ---------- Sample order form (front-end validation only) ----------
  const form = document.getElementById("orderForm");
  const message = document.getElementById("formMessage");
  const dateInput = document.getElementById("deliveryDate");
  const today = new Date();
  const todayText = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");
  dateInput.min = todayText;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.checkValidity()) {
      message.className = "form-message error";
      message.textContent = "Please complete every field correctly (name, product, quantity 1-10, a future delivery date, 6-digit PIN code and the confirmation box).";
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    message.className = "form-message success";
    message.textContent = "Sample order checked: " + data.get("quantity") + " x " + data.get("product") +
      " for " + data.get("customer") + ", delivery on " + data.get("deliveryDate") +
      " to PIN " + data.get("pincode") + ". No real order or payment was created.";
  });
});