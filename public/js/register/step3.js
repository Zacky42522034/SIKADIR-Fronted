// =========================
// GLOBAL ACCESS (PENTING)
// =========================
window.submitRegistration = submitRegistration;

// =========================
// INIT EVENT HANDLER (ANTI BUG CLICK)
// =========================
function bindStep3Events() {
  const backBtn = document.getElementById("backFromStep3");
  const submitBtn = document.getElementById("submitRegistration");

  if (!submitBtn) {
    console.warn("⚠️ submitRegistration button tidak ditemukan");
    return;
  }

  submitBtn.addEventListener("click", submitRegistration);

  if (backBtn) {
    backBtn.addEventListener("click", goBackToCamera);
  }
}

// init awal
document.addEventListener("DOMContentLoaded", bindStep3Events);

// re-init kalau step berubah (PENTING untuk UI wizard)
document.addEventListener("stepChanged", (e) => {
  if (e.detail.step === 3) {
    bindStep3Events();
    window.updateReviewData?.();
  }
});

// =========================
// TOGGLE PASSWORD
// =========================
let isPasswordVisible = false;

function togglePassword() {
  const el = document.getElementById("reviewPassword");
  const icon = document.getElementById("iconPassword");
  const password = window.App?.formData?.password || "";

  if (!el) return;

  if (!isPasswordVisible) {
    el.textContent = password;
    icon?.classList?.remove("fa-lock");
    icon?.classList?.add("fa-lock-open");
    isPasswordVisible = true;
  } else {
    el.textContent = "•".repeat(password.length);
    icon?.classList?.remove("fa-lock-open");
    icon?.classList?.add("fa-lock");
    isPasswordVisible = false;
  }
}

// =========================
// BACK TO CAMERA
// =========================
function goBackToCamera() {
  window.goToStep(2);

  if (!window.App.capturedPhotoData) {
    document.dispatchEvent(new CustomEvent("startCamera"));
  }
}

// =========================
// SUBMIT REGISTRATION (API VERSION)
// =========================
async function submitRegistration() {
  const submitBtn = document.getElementById("submitRegistration");

  if (!submitBtn) return;

  // VALIDASI FOTO
  if (!window.App.capturedPhotoData) {
    Swal.fire({
      icon: "warning",
      title: "Foto belum diambil!",
      timer: 1500,
      showConfirmButton: false,
    });
    window.goToStep(2);
    return;
  }

  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = "⏳ Memproses...";
  submitBtn.disabled = true;

  try {
    // =========================
    // 1. PREPARE FORM DATA
    // =========================
    const formData = new FormData();

    formData.append("nama", window.App.formData.nama);
    formData.append("email", window.App.formData.email);
    formData.append("password", window.App.formData.password);
    formData.append("telepon", window.App.formData.telepon);

    formData.append("role", "user");

    // convert base64 → blob
    const res = await fetch(window.App.capturedPhotoData);
    const blob = await res.blob();

    formData.append("photo", blob, "photo.jpg");

    // =========================
    // 2. SEND TO BACKEND API (EXPRESS)
    // =========================
    const API_BASE =
      location.hostname === "localhost"
        ? "http://localhost:5000"
        : "https://python.loophole.site";

    const response = await fetch(`${API_BASE}/api/register`, {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Registrasi gagal");
    }

    // =========================
    // SUCCESS
    // =========================
    await Swal.fire({
      toast: true,
      position: "top",
      icon: "success",
      title: "Registrasi Berhasil!",
      showConfirmButton: false,
      timer: 1200,
      background: "#22c55e",
      color: "#fff",
    });

    window.resetForm();

    setTimeout(() => {
      window.location.href = "/home";
    }, 1200);
  } catch (err) {
    console.error(err);

    Swal.fire({
      toast: true,
      position: "top",
      icon: "error",
      title: err.message,
      showConfirmButton: false,
      timer: 2500,
      background: "#ef4444",
      color: "#fff",
    });
  } finally {
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }
}

// =========================
// OPTIONAL UTIL
// =========================
function showSuccess(message) {
  const toast = document.createElement("div");
  toast.className =
    "fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg z-50";
  toast.textContent = message;

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 3000);
}
