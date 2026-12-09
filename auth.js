// Client-side demonstration only: accounts are stored in this browser's localStorage
// and the logged-in session is kept in sessionStorage.
const USERS_KEY = "artisanUsers";
const SESSION_KEY = "artisanSession";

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

// ---------- Registration ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("fullname").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const mobile = document.getElementById("mobile").value.trim();
    const location = document.getElementById("location").value;
    const category = document.getElementById("category").value;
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
    users.push({ name: name, email: email, mobile: mobile, location: location, category: category, password: password });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    showMessage("Registration successful! Redirecting to login...", true);
    registerForm.reset();
    setTimeout(function () { window.location.href = "login.html"; }, 1500);
  });
}

// ---------- Login ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const user = getUsers().find(function (u) { return u.email === email && u.password === password; });
    if (!user) {
      showMessage("Invalid email or password.", false);
      return;
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email, guest: false }));
    window.location.href = "dashboard.html";
  });
}

// ---------- Dashboard: welcome message, guest access and logout ----------
const welcome = document.getElementById("welcomeName");
if (welcome) {
  const params = new URLSearchParams(window.location.search);
  let session = getSession();
  if (params.get("guest") === "true") {
    session = { name: "Guest", guest: true };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  if (!session) {
    window.location.href = "login.html";
  } else {
    welcome.textContent = "Welcome, " + session.name + "!";
  }
  const logout = document.getElementById("logoutLink");
  logout.addEventListener("click", function (event) {
    event.preventDefault();
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
  });
}