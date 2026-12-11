// Artisan Marketplace - Order Billing System
const TAX_RATE = 0.05;
const DELIVERY_CHARGE = 99;
const FREE_DELIVERY_LIMIT = 2000;
const MAX_QUANTITY = 500;
const CART_KEY = "artisanCart";

const productRows = document.getElementById("productRows");
window.ARTISAN_PRODUCTS.forEach(function (product) {
  const row = productRows.insertRow();
  row.insertCell().textContent = product.id;
  row.insertCell().textContent = product.name;
  const priceCell = row.insertCell();
  priceCell.className = "price";
  priceCell.textContent = product.price;
  const quantityCell = row.insertCell();
  const quantityInput = document.createElement("input");
  quantityInput.className = "quantity";
  quantityInput.type = "number";
  quantityInput.min = "0";
  quantityInput.max = String(MAX_QUANTITY);
  quantityInput.value = "0";
  quantityInput.setAttribute("aria-label", "Quantity of " + product.name);
  quantityCell.appendChild(quantityInput);
  const totalCell = row.insertCell();
  totalCell.className = "item-total";
  totalCell.textContent = "0.00";
});

function calculateBill() {
  let subtotal = 0;
  let totalItems = 0;
  let corrected = false;
  const cart = [];
  const rows = document.querySelectorAll("tbody tr");

  rows.forEach(function (row) {
    const price = Number(row.querySelector(".price").innerText);
    const quantityInput = row.querySelector(".quantity");
    let quantity = Number(quantityInput.value);

    if (!Number.isInteger(quantity) || quantity < 0) {
      quantity = 0;
      corrected = true;
    }
    if (quantity > MAX_QUANTITY) {
      quantity = MAX_QUANTITY;
      corrected = true;
    }
    quantityInput.value = quantity;

    const item = {
      id: row.cells[0].innerText,
      name: row.cells[1].innerText,
      price: price,
      quantity: quantity,
      total: price * quantity
    };
    cart.push(item);

    row.querySelector(".item-total").innerText = item.total.toFixed(2);
    subtotal = subtotal + item.total;
    totalItems = totalItems + item.quantity;
  });

  const taxAmount = subtotal * TAX_RATE;
  const delivery = (subtotal > 0 && subtotal < FREE_DELIVERY_LIMIT) ? DELIVERY_CHARGE : 0;
  const finalTotal = subtotal + taxAmount + delivery;

  document.getElementById("totalItems").innerText = totalItems;
  document.getElementById("subtotal").innerText = subtotal.toFixed(2);
  document.getElementById("tax").innerText = taxAmount.toFixed(2);
  document.getElementById("delivery").innerText = delivery.toFixed(2);
  document.getElementById("grandTotal").innerText = finalTotal.toFixed(2);
  saveCartFromTable(cart);
  document.getElementById("message").innerText = corrected
    ? "Invalid quantity corrected. Enter a whole number from 0 to " + MAX_QUANTITY + "."
    : "";
}

// Keep the shared cart (used by the store page) in step with this table.
function saveCartFromTable(cart) {
  const saved = {};
  cart.forEach(function (item) {
    if (item.quantity > 0) {
      saved[item.name] = item.quantity;
    }
  });
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(saved));
  } catch (e) {}
}

// Fill the quantities from the cart saved by the store page.
function loadCart() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(CART_KEY)) || {};
  } catch (e) {}
  document.querySelectorAll("tbody tr").forEach(function (row) {
    const qty = Number(saved[row.cells[1].innerText]);
    if (Number.isInteger(qty) && qty > 0) {
      row.querySelector(".quantity").value = Math.min(qty, MAX_QUANTITY);
    }
  });
}

function resetOrder() {
  if (!window.confirm("Reset all quantities and clear the saved cart?")) {
    return;
  }
  document.querySelectorAll(".quantity").forEach(function (input) {
    input.value = 0;
  });
  calculateBill();
}

document.getElementById("calculateBtn").addEventListener("click", calculateBill);
document.getElementById("resetBtn").addEventListener("click", resetOrder);

loadCart();
calculateBill();