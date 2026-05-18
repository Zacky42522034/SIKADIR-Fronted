document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const loginBtn = document.getElementById("loginBtn");
  const togglePasswordBtn = document.getElementById("togglePassword");
  const rememberMeCheckbox = document.getElementById("rememberMe");
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  function parseJwt(token) {
    try {
      return JSON.parse(atob(token.split(".")[1]));
    } catch {
      return null;
    }
  }

  // =========================
  // ADMIN FLOW (NO JWT)
  // =========================
  if (role === "admin") {
    // admin tidak pakai token, langsung arahkan ke admin panel
    window.location.replace("/admin/dashboard");
  }

  // =========================
  // USER FLOW (PAKAI JWT)
  // =========================
  if (token) {
    const decoded = parseJwt(token);

    if (decoded && decoded.exp) {
      const now = Math.floor(Date.now() / 1000);

      if (decoded.exp > now) {
        // token valid → tetap di dashboard
        window.location.replace("/dashboard");
      } else {
        // expired → hapus
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        window.location.replace("/login");
      }
    } else {
      // token rusak
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("role");

      window.location.replace("/login");
    }
  }

  loadSavedCredentials();

  if (togglePasswordBtn) {
    togglePasswordBtn.addEventListener("click", togglePasswordVisibility);
  }

  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  // Input validation
  if (usernameInput)
    usernameInput.addEventListener("input", () =>
      removeErrorStyles(usernameInput),
    );
  if (passwordInput)
    passwordInput.addEventListener("input", () =>
      removeErrorStyles(passwordInput),
    );

  // Enter key support
  if (usernameInput)
    usernameInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        passwordInput.focus();
      }
    });
  if (passwordInput)
    passwordInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleLogin(e);
      }
    });
});

// Toggle password visibility
function togglePasswordVisibility() {
  const passwordInput = document.getElementById("password");
  const toggleIcon = document.querySelector("#togglePassword i");
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    toggleIcon.classList.remove("fa-eye");
    toggleIcon.classList.add("fa-eye-slash");
  } else {
    passwordInput.type = "password";
    toggleIcon.classList.remove("fa-eye-slash");
    toggleIcon.classList.add("fa-eye");
  }
}

// Handle login using Supabase Auth
async function handleLogin(event) {
  event.preventDefault();

  const input = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  if (!input || !password) return;

  const loginBtn = document.getElementById("loginBtn");
  const originalText = loginBtn.innerHTML;

  loginBtn.innerHTML = "⏳ Memproses...";
  loginBtn.disabled = true;

  try {
    const API_BASE =
      location.hostname === "localhost"
        ? "http://localhost:5000"
        : "https://python.loophole.site";

    const response = await fetch(`${API_BASE}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: input,
        password,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Login gagal");
    }

    // =========================
    // SIMPAN USER + ROLE
    // =========================
    localStorage.setItem("user", JSON.stringify(result.user));
    localStorage.setItem("role", result.user.role);

    // =========================
    // TOKEN KHUSUS USER
    // ADMIN TIDAK DISIMPAN TOKEN
    // =========================
    if (result.user.role !== "admin") {
      localStorage.setItem("token", result.token);
    } else {
      localStorage.removeItem("token");
    }

    // console.log("ROLE:", result.user.role);
    // console.log("USER:", result.user);

    // =========================
    // REMEMBER ME
    // =========================
    const rememberMe = document.getElementById("rememberMe").checked;

    if (rememberMe) {
      saveCredentials(input);
    } else {
      clearSavedCredentials();
    }

    showToast("Login berhasil!", "success");

    // =========================
    // REDIRECT BERDASARKAN ROLE
    // =========================
    setTimeout(() => {
      if (result.user.role === "admin") {
        window.location.href = "/admin/dashboard";
      } else {
        window.location.href = "/dashboard";
      }
    }, 1000);
  } catch (err) {
    showToast(err.message, "error");
  }

  loginBtn.innerHTML = originalText;
  loginBtn.disabled = false;
}

// --- Error & Toast Handling ---
function showError(message, fieldId) {
  const field = document.getElementById(fieldId);
  addErrorStyles(field);
  showToast(message, "error");
  field.focus();
}

function addErrorStyles(input) {
  if (!input) return;
  input.classList.add("border-red-500", "bg-red-50");
  input.classList.remove("border-gray-200", "bg-gray-50/50");
  const parent = input.parentElement;
  if (!parent.querySelector(".error-icon")) {
    const icon = document.createElement("div");
    icon.className =
      "absolute inset-y-0 right-0 pr-3 flex items-center error-icon";
    icon.innerHTML = '<i class="fas fa-exclamation-circle text-red-500"></i>';
    parent.appendChild(icon);
  }
}

function removeErrorStyles(input) {
  if (!input) return;
  input.classList.remove("border-red-500", "bg-red-50");
  input.classList.add("border-gray-200", "bg-gray-50/50");
  const parent = input.parentElement;
  const icon = parent.querySelector(".error-icon");
  if (icon) icon.remove();
}

function showToast(message, type = "info") {
  const existing = document.querySelector(".toast-notification");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = `toast-notification toast-${type}`;
  let icon = "";
  if (type === "success") icon = '<i class="fas fa-check-circle mr-2"></i>';
  if (type === "error") icon = '<i class="fas fa-times-circle mr-2"></i>';
  if (type === "info") icon = '<i class="fas fa-info-circle mr-2"></i>';
  toast.innerHTML = `${icon}${message}`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = "fadeInDown 0.3s ease-out reverse";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// --- Remember Me ---
function saveCredentials(username) {
  localStorage.setItem("rememberedUsername", username);
  localStorage.setItem("rememberMe", "true");
}

function loadSavedCredentials() {
  if (localStorage.getItem("rememberMe") === "true") {
    document.getElementById("username").value =
      localStorage.getItem("rememberedUsername") || "";
    document.getElementById("rememberMe").checked = true;
  }
}

function clearSavedCredentials() {
  localStorage.removeItem("rememberedUsername");
  localStorage.removeItem("rememberMe");
}
