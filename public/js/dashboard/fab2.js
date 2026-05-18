document.addEventListener("DOMContentLoaded", () => {
  // =============================
  // ELEMENT
  // =============================

  const fabButton = document.getElementById("fabButton");

  const modal = document.getElementById("addModal");
  const modalContent = document.getElementById("modalContent");
  const closeModal = document.getElementById("closeModal");
  const addForm = document.getElementById("addDataForm");

  const step2 = document.getElementById("step2");
  const step3 = document.getElementById("step3");
  const step4 = document.getElementById("step4");

  const video = document.getElementById("video");
  const canvas = document.getElementById("photo");

  const captureBtn = document.getElementById("captureBtn");
  const retakeBtn = document.getElementById("retakeBtn");

  const photoControls = document.getElementById("photoControls");
  const cameraControls = document.getElementById("cameraControls");

  const submitStep3 = document.getElementById("submitStep3");

  const previewImage = document.getElementById("previewImage");
  const previewLocation = document.getElementById("previewLocation");
  const previewTime = document.getElementById("previewTime");
  const previewStatus = document.getElementById("previewStatus");
  const previewLat = document.getElementById("previewLat");
  const previewLong = document.getElementById("previewLong");
  const backToStep3 = document.getElementById("backToStep3");

  let map = null;
  let locationData = {};

  // 🔥 SIMPAN NAMA HASIL FACE RECOGNITION
  let recognizedNameGlobal = "";

  // =============================
  // RESET MODAL
  // =============================
  function resetModalState() {
    step2.classList.remove("hidden");
    step3.classList.add("hidden");
    step4?.classList.add("hidden");

    if (video.srcObject) {
      video.srcObject.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    }

    video.classList.remove("hidden");
    canvas.classList.add("hidden");
    photoControls.classList.add("hidden");
    cameraControls.classList.remove("hidden");

    destroyMap();
    locationData = {};
    recognizedNameGlobal = "";
  }

  // =============================
  // DESTROY MAP
  // =============================
  function destroyMap() {
    const mapContainer = document.getElementById("map");
    if (map !== null) {
      map.remove();
      map = null;
    }
    if (mapContainer) {
      mapContainer.innerHTML = "";
      mapContainer._leaflet_id = null;
    }
  }

  // =============================
  // OPEN MODAL
  // =============================
  fabButton?.addEventListener("click", async () => {
    resetModalState();

    modal.classList.remove("hidden");
    setTimeout(() => {
      modal.classList.remove("opacity-0");
      modal.classList.add("opacity-100");
      modalContent.classList.remove("scale-95");
      modalContent.classList.add("scale-100");
    }, 10);

    // 🔥 langsung aktifkan kamera
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      video.srcObject = stream;
    } catch (err) {
      alert("Tidak bisa akses kamera: " + err.message);
    }
  });

  // =============================
  // CLOSE MODAL
  // =============================
  function closeModalHandler() {
    modal.classList.remove("opacity-100");
    modal.classList.add("opacity-0");

    modalContent.classList.remove("scale-100");
    modalContent.classList.add("scale-95");

    setTimeout(() => {
      modal.classList.add("hidden");
      resetModalState();
    }, 300);
  }

  closeModal?.addEventListener("click", closeModalHandler);

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModalHandler();
  });

  // =============================
  // CAPTURE FOTO + FACE RECOGNITION
  // =============================
  captureBtn?.addEventListener("click", async () => {
    if (!video.videoWidth) {
      Swal.fire({
        icon: "error",
        title: "Kamera belum siap",
        text: "Tunggu sebentar hingga kamera aktif",
      });
      return;
    }

    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/png");

    video.classList.add("hidden");
    cameraControls.classList.add("hidden");
    canvas.classList.remove("hidden");
    photoControls.classList.remove("hidden");

    try {
      const BASE_URL =
        window.location.hostname === "localhost"
          ? "http://localhost:5000"
          : "https://python.loophole.site";

      const res = await fetch(`${BASE_URL}/api/recognize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: imageData }),
      });

      const data = await res.json();
      const recognizedName = data.faces?.[0]?.name;

      // 🔥 simpan global
      recognizedNameGlobal = recognizedName;

      if (
        !data.success ||
        data.faces.length === 0 ||
        recognizedName === "Unknown"
      ) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "error",
          text: "Wajah tidak sesuai",
          showConfirmButton: false,
          timer: 3000,
        });

        canvas.classList.add("hidden");
        photoControls.classList.add("hidden");
        video.classList.remove("hidden");
        cameraControls.classList.remove("hidden");
        restartCamera();
        return;
      }

      // ✅ lanjut ke STEP3
      step2.classList.add("hidden");
      step3.classList.remove("hidden");

      previewImage.src = imageData;
      previewStatus.textContent = "Absen (" + recognizedName + ")";

      loadStep3Map();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Error", text: err.message });
      restartCamera();
    }
  });

  // =============================
  // RETAKE
  // =============================
  retakeBtn?.addEventListener("click", () => {
    canvas.classList.add("hidden");
    photoControls.classList.add("hidden");
    video.classList.remove("hidden");
    cameraControls.classList.remove("hidden");
    restartCamera();
  });

  async function restartCamera() {
    if (video.srcObject) {
      video.srcObject.getTracks().forEach((t) => t.stop());
    }
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
  }

  // =============================
  // STEP3 MAP (TIDAK DIUBAH)
  // =============================
  async function loadStep3Map() {
    if (!navigator.geolocation) return;
    setSubmitEnabled(false);

    navigator.geolocation.getCurrentPosition(async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      locationData.latitude = lat;
      locationData.longitude = lon;

      destroyMap();
      map = L.map("map").setView([lat, lon], 15);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(
        map,
      );
      L.marker([lat, lon]).addTo(map).bindPopup("Lokasi Anda").openPopup();

      setTimeout(() => map.invalidateSize(), 300);

      document.getElementById("coords").textContent =
        `Lat: ${lat.toFixed(6)} | Long: ${lon.toFixed(6)}`;

      const now = new Date();
      const waktu = now.toLocaleString("id-ID");
      locationData.waktu = waktu;

      document.getElementById("localTime").textContent = `Waktu: ${waktu}`;

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
        );
        const data = await res.json();

        const addr = data.address;

        locationData.kecamatan = addr.suburb || addr.neighbourhood || "-";
        locationData.kota = addr.city || addr.town || addr.village || "-";
        locationData.provinsi = addr.state || "-";
        locationData.negara = addr.country || "-";
        locationData.alamat = data.display_name;

        document.getElementById("fullLocation").textContent =
          `${locationData.kecamatan}, ${locationData.kota}, ${locationData.provinsi}, ${locationData.negara}`;

        document.getElementById("address").textContent = locationData.alamat;
      } catch {
        document.getElementById("fullLocation").textContent =
          "Gagal mendapatkan lokasi";
      }

      setSubmitEnabled(true);
    });
  }
  backToStep2?.addEventListener("click", async () => {
    // Pindah ke kamera
    step3.classList.add("hidden");
    step2.classList.remove("hidden");

    // Hapus map biar tidak bug
    destroyMap();

    // Reset tampilan kamera
    canvas.classList.add("hidden");
    photoControls.classList.add("hidden");
    video.classList.remove("hidden");
    cameraControls.classList.remove("hidden");

    // 🔥 Restart kamera
    try {
      if (video.srcObject) {
        video.srcObject.getTracks().forEach((track) => track.stop());
        video.srcObject = null;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      video.srcObject = stream;
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal Kamera",
        text: err.message,
      });
    }
  });

  function setSubmitEnabled(enabled) {
    const btn = document.getElementById("submitStep3");
    btn.disabled = !enabled;
  }

  // =============================
  // STEP3 → STEP4 (PAKAI NAMA)
  // =============================
  submitStep3?.addEventListener("click", () => {
    step3.classList.add("hidden");
    step4.classList.remove("hidden");

    previewImage.src = canvas.toDataURL("image/jpeg", 0.6);

    // 🔥 pakai nama hasil AI
    previewStatus.textContent = recognizedNameGlobal;

    previewTime.textContent = locationData.waktu;
    previewLat.textContent = locationData.latitude;
    previewLong.textContent = locationData.longitude;
    previewLocation.textContent = locationData.alamat;
  });

  const confirmBtn = document.getElementById("confirmStep");

  confirmBtn?.addEventListener("click", async () => {
    try {
      confirmBtn.innerHTML = "⏳ Mengirim...";
      confirmBtn.disabled = true;

      // 1. canvas → blob
      const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
      const res = await fetch(dataUrl);
      const blob = await res.blob();

      const formData = new FormData();
      formData.append("image", blob, `absence-${Date.now()}.jpg`);
      formData.append("name", recognizedNameGlobal || "Tidak dikenali");
      formData.append("time", locationData.waktu);
      formData.append("latitude", locationData.latitude);
      formData.append("longitude", locationData.longitude);
      formData.append("street", locationData.alamat);

      // 2. kirim ke express
      const API_URL =
        window.location.hostname === "localhost"
          ? "http://localhost:5000/api/absence"
          : "https://python.loophole.site/api/absence";

      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.error);

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Absen berhasil!",
        timer: 3000,
        showConfirmButton: false,
        background: "#22c55e",
        color: "#fff",
      });

      // tunggu sebentar biar user lihat notif
      setTimeout(() => {
        location.reload(); // <-- FIX di sini
      }, 1500);

      closeModalHandler();
    } catch (err) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: err.message,
        timer: 3000,
        showConfirmButton: false,
        background: "#ef4444",
        color: "#fff",
      });
    } finally {
      confirmBtn.innerHTML = "Konfirmasi";
      confirmBtn.disabled = false;
    }
  });
  // =============================
  // SUBMIT
  // =============================
  addForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    console.log("DATA FINAL:", {
      ...locationData,
      name: recognizedNameGlobal,
      photo: canvas.toDataURL("image/png"),
    });

    closeModalHandler();
  });

  // =============================
  // BACK STEP4 → STEP3
  // =============================
  backToStep3?.addEventListener("click", () => {
    step4.classList.add("hidden");
    step3.classList.remove("hidden");

    setTimeout(() => {
      if (map) map.invalidateSize();
    }, 300);
  });
});
