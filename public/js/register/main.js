// main.js - Global state and utility functions

// Global application state
window.App = {
  currentStep: 1,
  formData: null,
  capturedPhotoData: null,
  stream: null,
  isCameraActive: false,
};

// DOM Elements
window.DOM = {
  step1: document.getElementById("step1"),
  step2: document.getElementById("step2"),
  step3: document.getElementById("step3"),
  video: document.getElementById("video"),
  canvas: document.getElementById("canvas"),
  capturedPhoto: document.getElementById("capturedPhoto"),
  cameraControls: document.getElementById("cameraControls"),
  photoControls: document.getElementById("photoControls"),
  previewPhoto: document.getElementById("previewPhoto"),
};

// Navigate to specific step
window.goToStep = function (step) {
  window.App.currentStep = step;

  // Hide all steps
  window.DOM.step1.classList.add("hidden");
  window.DOM.step2.classList.add("hidden");
  window.DOM.step3.classList.add("hidden");

  // Show current step
  if (step === 1) {
    window.DOM.step1.classList.remove("hidden");
    // Stop camera if active
    if (window.App.stream) {
      window.stopCamera();
    }
  } else if (step === 2) {
    window.DOM.step2.classList.remove("hidden");
  } else if (step === 3) {
    window.DOM.step3.classList.remove("hidden");
    // Stop camera when moving to review
    if (window.App.stream) {
      window.stopCamera();
    }
  }

  // Trigger step change event
  const event = new CustomEvent("stepChanged", { detail: { step: step } });
  document.dispatchEvent(event);
};

// Update review data with current form and photo
window.updateReviewData = function () {
  if (window.App.formData) {
    document.getElementById("reviewNama").textContent =
      window.App.formData.nama;
    document.getElementById("reviewTelepon").textContent =
      window.App.formData.telepon;
    document.getElementById("reviewEmail").textContent =
      window.App.formData.email;
  }

  if (window.App.capturedPhotoData) {
    window.DOM.previewPhoto.src = window.App.capturedPhotoData;
  } else {
    window.DOM.previewPhoto.src = "";
  }
};

// Reset all form data
window.resetForm = function () {
  // Reset form inputs
  const inputs = ["nama", "telepon", "nisn", "email", "password"];
  inputs.forEach((id) => {
    const input = document.getElementById(id);
    if (input) input.value = "";
  });

  // Reset photo data
  window.App.capturedPhotoData = null;
  window.App.formData = null;

  if (window.DOM.previewPhoto) {
    window.DOM.previewPhoto.src = "";
  }

  // Reset camera UI
  if (window.DOM.capturedPhoto) {
    window.DOM.capturedPhoto.classList.add("hidden");
    window.DOM.capturedPhoto.style.backgroundImage = "";
  }

  if (window.DOM.video) {
    window.DOM.video.classList.remove("hidden");
  }

  if (window.DOM.cameraControls && window.DOM.photoControls) {
    window.DOM.cameraControls.classList.remove("hidden");
    window.DOM.photoControls.classList.add("hidden");
  }

  // Stop camera
  if (window.App.stream) {
    window.stopCamera();
  }

  // Go back to step 1
  window.goToStep(1);
};

// Stop camera
window.stopCamera = function () {
  if (window.App.stream) {
    window.App.stream.getTracks().forEach((track) => track.stop());
    window.App.stream = null;
    window.App.isCameraActive = false;
    if (window.DOM.video) {
      window.DOM.video.srcObject = null;
    }
  }
};

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  window.goToStep(1);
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
});

// Clean up on page unload
window.addEventListener("beforeunload", () => {
  if (window.App.stream) {
    window.App.stream.getTracks().forEach((track) => track.stop());
  }
});
