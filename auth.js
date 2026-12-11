// Accounts are stored in this browser's localStorage and the active session is
// kept in sessionStorage.
const USERS_KEY = "artisanUsers";
const SESSION_KEY = "artisanSession";

const accountType = document.getElementById("accountType");
const storeNameGroup = document.getElementById("storeNameGroup");
const storeNameInput = document.getElementById("storeName");

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch (e) {
    return null;
  }
}

function showMessage(text, ok) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = "message " + (ok ? "success" : "error");
}

function updateAccountFields() {
  if (!accountType || !storeNameGroup || !storeNameInput) return;
  const isSeller = accountType.value === "seller";
  storeNameGroup.hidden = !isSeller;
  storeNameInput.required = isSeller;
  document.getElementById("locationLabel").textContent = isSeller ? "Your region" : "Delivery Region";
  document.getElementById("categoryLabel").textContent = isSeller ? "Main craft category" : "Favourite Craft Category";
}

// ---------- Registration ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  if (new URLSearchParams(window.location.search).get("role") === "seller") {
    accountType.value = "seller";
  }
  updateAccountFields();
  accountType.addEventListener("change", updateAccountFields);

  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("fullname").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const mobile = document.getElementById("mobile").value.trim();
    const location = document.getElementById("location").value;
    const category = document.getElementById("category").value;
    const role = accountType.value;
    const storeName = role === "seller" ? storeNameInput.value.trim() : "";
    const password = document.getElementById("regPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    if (password !== confirm) {
      showMessage("Passwords do not match.", false);
      return;
    }
    const users = getUsers();
    if (users.some(function (u) { return u.email === email; })) {
      showMessage("This email is already registered. Please log in.", false);
      return;
    }
    users.push({
      name: name,
      email: email,
      mobile: mobile,
      location: location,
      category: category,
      role: role,
      storeName: storeName,
      password: password
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    showMessage("Registration successful! Redirecting to login...", true);
    registerForm.reset();
    setTimeout(function () { window.location.href = "login.html?role=" + encodeURIComponent(role); }, 1500);
  });
}

// ---------- Login ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  const requestedRole = new URLSearchParams(window.location.search).get("role");
  const loginTagline = document.getElementById("loginTagline");
  if (loginTagline && requestedRole === "seller") {
    loginTagline.textContent = "Sign in to your seller space.";
  } else if (loginTagline && requestedRole === "buyer") {
    loginTagline.textContent = "Sign in to your buyer account.";
  }

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const user = getUsers().find(function (u) { return u.email === email && u.password === password; });
    if (!user) {
      showMessage("Invalid email or password.", false);
      return;
    }
    if ((requestedRole === "seller" || requestedRole === "buyer") && user.role !== requestedRole) {
      showMessage("This page is for " + requestedRole + " accounts. Please use a " + requestedRole + " account.", false);
      return;
    }
    const role = user.role === "seller" ? "seller" : "buyer";
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      name: user.name,
      email: user.email,
      role: role,
      storeName: user.storeName || "",
      location: user.location || "",
      guest: false
    }));
    window.location.href = role === "seller" ? "dashboard.html" : "index.html";
  });
}

// ---------- Seller dashboard access and logout ----------
const welcome = document.getElementById("welcomeName");
if (welcome) {
  const session = getSession();
  if (!session || session.role !== "seller") {
    window.location.href = "login.html?role=seller";
  } else {
    welcome.textContent = session.name;
    const sellerStoreName = session.storeName || session.name + "'s Store";
    document.getElementById("storeName").textContent = sellerStoreName;
    document.getElementById("summaryStoreName").textContent = sellerStoreName;
    document.getElementById("storeLocation").textContent = session.location || "India";
  }
  const logout = document.getElementById("logoutLink");
  logout.addEventListener("click", function (event) {
    event.preventDefault();
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html?role=seller";
  });
}