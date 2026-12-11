// Artisan Marketplace - search, filters, cart counter, mobile menu and order review
document.addEventListener("DOMContentLoaded", function () {
  const productGrid = document.getElementById("productGrid");
  const products = window.ARTISAN_PRODUCTS || [];
  if (productGrid) {
    products.forEach(function (product) {
      const card = document.createElement("article");
      card.className = "product-card reveal";
      card.dataset.name = product.name;
      card.dataset.region = product.region;
      card.dataset.category = product.category;

      const imageWrap = document.createElement("div");
      imageWrap.className = "product-image";
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.alt;
      imageWrap.appendChild(image);

      const body = document.createElement("div");
      body.className = "product-body";
      const meta = document.createElement("div");
      meta.className = "card-meta";
      [product.region, product.category].forEach(function (value) {
        const item = document.createElement("span");
        item.textContent = value.toUpperCase();
        meta.appendChild(item);
      });
      const title = document.createElement("h3");
      title.textContent = product.name;
      const description = document.createElement("p");
      description.textContent = product.description;
      const footer = document.createElement("div");
      footer.className = "card-footer";
      const price = document.createElement("span");
      price.className = "price";
      price.textContent = "\u20b9" + product.price.toLocaleString("en-IN");
      const addButton = document.createElement("button");
      addButton.className = "add-cart";
      addButton.type = "button";
      addButton.textContent = "Add to cart";
      footer.append(price, addButton);
      body.append(meta, title, description, footer);
      card.append(imageWrap, body);
      productGrid.appendChild(card);
    });
  }

  const cards = Array.from(document.querySelectorAll(".product-card"));
  const featuredCount = document.getElementById("featuredCount");
  if (featuredCount) {
    featuredCount.textContent = products.length;
  }
  const searchBox = document.getElementById("productSearch");
  const regionFilter = document.getElementById("regionFilter");
  const categoryFilter = document.getElementById("categoryFilter");
  const resetButton = document.getElementById("resetFilters");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");

  // ---------- Search and filters ----------
  if (searchBox && regionFilter && categoryFilter && resetButton && resultCount && emptyState) {
    Array.from(new Set(products.map(function (product) { return product.category; }))).
      sort(function (a, b) { return a.localeCompare(b); }).
      forEach(function (category) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
      });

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
    applyFilters();
  }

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
    if (cartCount) {
      cartCount.textContent = count;
    }
    if (cartTotal) {
      cartTotal.textContent = count;
    }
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
  if (menuToggle && primaryNav) {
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
  }

  // ---------- Order details review ----------
  const form = document.getElementById("orderForm");
  if (form) {
    const message = document.getElementById("formMessage");
    const dateInput = document.getElementById("deliveryDate");
    const orderProductSelect = form.querySelector('[name="product"]');
    products.forEach(function (product) {
      const option = document.createElement("option");
      option.value = product.name;
      option.textContent = product.name;
      orderProductSelect.appendChild(option);
    });
    const today = new Date();
    const todayText = today.getFullYear() + "-" +
      String(today.getMonth() + 1).padStart(2, "0") + "-" +
      String(today.getDate()).padStart(2, "0");
    dateInput.min = todayText;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        message.className = "form-message error";
        message.textContent = "Please complete every field correctly (name, product, quantity 1-10, a delivery date today or later, 6-digit PIN code and the confirmation box).";
        form.reportValidity();
        return;
      }
      const data = new FormData(form);
      message.className = "form-message success";
      message.textContent = "Order details reviewed: " + data.get("quantity") + " x " + data.get("product") +
        " for " + data.get("customer") + ", delivery on " + data.get("deliveryDate") +
        " to PIN " + data.get("pincode") + ". This page has not submitted the order or collected payment.";
    });
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.documentElement.classList.add("scroll-reveal-enabled");
    document.querySelectorAll(".reveal").forEach(function (element) {
      revealObserver.observe(element);
    });
  }
});