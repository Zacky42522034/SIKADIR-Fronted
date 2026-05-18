document.addEventListener("DOMContentLoaded", () => {
  // =============================
  // ELEMENT
  // =============================
  const fabButton = document.getElementById("fabButton");
  const modal = document.getElementById("addModal");
  const modalContent = document.getElementById("modalContent");
  const closeModal = document.getElementById("closeModal");
  const addForm = document.getElementById("addDataForm");

  const addType = document.getElementById("addType");
  const step1 = document.getElementById("step1");
  const step2 = document.getElementById("step2");
  const step3 = document.getElementById("step3");
  const step4 = document.getElementById("step4");

  const video = document.getElementById("video");
  const canvas = document.getElementById("photo");

  const captureBtn = document.getElementById("captureBtn");
  const backBtn = document.getElementById("backFromStep2");
  const retakeBtn = document.getElementById("retakeBtn");

  const photoControls = document.getElementById("photoControls");
  const cameraControls = document.getElementById("cameraControls");

  const descriptionWrapper = document.getElementById("descriptionWrapper");

  const nextToStep3 = document.getElementById("nextToStep3");
  const backToStep2 = document.getElementById("backToStep2");
  const submitStep3 = document.getElementById("submitStep3");
  const submitBtn = document.getElementById("submitBtn");

  const previewImage = document.getElementById("previewImage");
  const previewCoords = document.getElementById("previewCoords");
  const previewLocation = document.getElementById("previewLocation");
  const previewTime = document.getElementById("previewTime");
  const previewStatus = document.getElementById("previewStatus");
  const previewLat = document.getElementById("previewLat");
  const previewLong = document.getElementById("previewLong");
  const backToStep3 = document.getElementById("backToStep3");

  let map = null;

  // =============================
  // 🔥 SIMPAN DATA LOKASI
  // =============================
  let locationData = {};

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
  fabButton?.addEventListener("click", () => {
    modal.classList.remove("hidden");

    setTimeout(() => {
      modal.classList.remove("opacity-0");
      modal.classList.add("opacity-100");

      modalContent.classList.remove("scale-95");
      modalContent.classList.add("scale-100");
    }, 10);
  });

  // =============================
  // CLOSE MODAL + RESET
  // =============================
  function closeModalHandler() {
    modal.classList.remove("opacity-100");
    modal.classList.add("opacity-0");

    modalContent.classList.remove("scale-100");
    modalContent.classList.add("scale-95");

    setTimeout(() => {
      modal.classList.add("hidden");

      step1.classList.remove("hidden");
      step2.classList.add("hidden");
      step3.classList.add("hidden");
      step4?.classList.add("hidden");

      addType.value = "";
      descriptionWrapper.classList.remove("hidden");

      if (video.srcObject) {
        video.srcObject.getTracks().forEach((t) => t.stop());
        video.srcObject = null;
      }

      video.classList.remove("hidden");
      canvas.classList.add("hidden");

      photoControls.classList.add("hidden");
      cameraControls.classList.remove("hidden");

      destroyMap();

      // reset data
      locationData = {};
    }, 300);
  }

  closeModal?.addEventListener("click", closeModalHandler);

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModalHandler();
  });

  // =============================
  // STEP 1 → STEP 2
  // =============================
  addType?.addEventListener("change", async () => {
    if (addType.value === "absen") {
      submitBtn.classList.add("hidden");
      descriptionWrapper.classList.add("hidden");

      step1.classList.add("hidden");
      step2.classList.remove("hidden");

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        video.srcObject = stream;
      } catch (err) {
        alert("Tidak bisa akses kamera: " + err.message);
      }
    } else {
      submitBtn.classList.remove("hidden");
      descriptionWrapper.classList.remove("hidden");
      step2.classList.add("hidden");

      if (video.srcObject) {
        video.srcObject.getTracks().forEach((t) => t.stop());
      }
    }
  });

  // =============================
  // CAPTURE FOTO
  // =============================
  // =============================
  // CAPTURE FOTO & VERIFIKASI
  // =============================
  // =============================
  // STEP2 - AMBIL FOTO & VERIFIKASI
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
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = canvas.toDataURL("image/png");

    // Tampilkan preview sementara
    video.classList.add("hidden");
    cameraControls.classList.add("hidden");
    canvas.classList.remove("hidden");
    photoControls.classList.remove("hidden");

    try {
      const res = await fetch(
        "https://kenneth-nonattainable-lily.ngrok-free.dev/recognize",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: imageData }),
        },
      );

      const data = await res.json();

      // ❌ Kalau gagal atau wajah tidak dikenali
      const recognizedName = data.faces?.[0]?.name;

      // ambil data user login (sesuaikan dengan punyamu)
      const loggedInName = localStorage.getItem("name");
      const loggedInEmail = localStorage.getItem("email");

      // ❌ VALIDASI WAJAH + USER LOGIN
      if (
        !data.success ||
        data.faces.length === 0 ||
        data.faces[0].name === "Unknown"
      ) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "error",
          text: "Wajah tidak sesuai dengan akun login",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: "#f27474",
          color: "#fff", // biar teks tetap kebaca
          iconColor: "#fff",
        });

        // Balik ke Step2 dan restart kamera
        canvas.classList.add("hidden");
        photoControls.classList.add("hidden");
        video.classList.remove("hidden");
        cameraControls.classList.remove("hidden");

        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
          });
          video.srcObject = stream;
        } catch (err) {
          Swal.fire({
            icon: "error",
            title: "Gagal Kamera",
            text: "Tidak bisa mengaktifkan kamera: " + err.message,
          });
        }

        return;
      }

      // ✅ Wajah cocok, lanjut ke Step3
      step2.classList.add("hidden");
      step3.classList.remove("hidden");

      previewImage.src = imageData;
      previewStatus.textContent = "Absen (" + data.faces[0].name + ")";
      previewTime.textContent = locationData.waktu;
      previewLat.textContent = locationData.latitude;
      previewLong.textContent = locationData.longitude;
      previewLocation.textContent = locationData.alamat;

      // Langsung load lokasi seperti step3
      loadStep3Map();
    } catch (err) {
      console.error("ERROR FULL:", err);
      console.error("MESSAGE:", err.message);

      Swal.fire({
        icon: "error",
        title: "Error Detail",
        text: err.message,
      });

      restartCameraStep2();
    }
  });

  // =============================
  // RETAKE FOTO
  // =============================
  retakeBtn?.addEventListener("click", async () => {
    canvas.classList.add("hidden");
    photoControls.classList.add("hidden");

    video.classList.remove("hidden");
    cameraControls.classList.remove("hidden");

    // Restart kamera otomatis
    restartCameraStep2();
  });

  // =============================
  // FUNGSI BANTUAN
  // =============================
  async function restartCameraStep2() {
    try {
      // 🔥 STOP stream lama dulu
      if (video.srcObject) {
        video.srcObject.getTracks().forEach((track) => track.stop());
        video.srcObject = null;
      }

      // 🔥 START ulang kamera
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      video.srcObject = stream;
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal Kamera",
        text: "Tidak bisa mengaktifkan kamera: " + err.message,
      });
    }
  }

  // =============================
  // STEP3 - LOAD MAP & INFO LOKASI
  // =============================
  async function loadStep3Map() {
    if (!navigator.geolocation) return;

    // 🔥 DISABLE tombol saat mulai load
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

      // 🔥 ENABLE hanya setelah semua selesai
      setSubmitEnabled(true);
    });
  }

  // =============================
  // BACK STEP 2
  // =============================
  backBtn?.addEventListener("click", () => {
    step2.classList.add("hidden");
    step1.classList.remove("hidden");

    descriptionWrapper.classList.remove("hidden");
    addType.value = "";

    if (video.srcObject) {
      video.srcObject.getTracks().forEach((t) => t.stop());
    }
  });

  // =============================
  // ENABLE / DISABLE BUTTON
  // =============================
  function setSubmitEnabled(enabled) {
    const btn = document.getElementById("submitStep3");
    btn.disabled = !enabled;

    if (!enabled) {
      btn.classList.add("opacity-50", "cursor-not-allowed");
    } else {
      btn.classList.remove("opacity-50", "cursor-not-allowed");
    }
  }

  // =============================
  // STEP 2 → STEP 3
  // =============================
  // nextToStep3?.addEventListener("click", () => {
  //   step2.classList.add("hidden");
  //   step3.classList.remove("hidden");

  //   setSubmitEnabled(false);

  //   setTimeout(() => {
  //     if (navigator.geolocation) {
  //       navigator.geolocation.getCurrentPosition(async (position) => {
  //         const lat = position.coords.latitude;
  //         const lon = position.coords.longitude;

  //         // 🔥 SIMPAN DATA
  //         locationData.latitude = lat;
  //         locationData.longitude = lon;

  //         destroyMap();

  //         map = L.map("map").setView([lat, lon], 15);

  //         L.tileLayer(
  //           "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  //         ).addTo(map);

  //         L.marker([lat, lon]).addTo(map).bindPopup("Lokasi Anda").openPopup();

  //         setTimeout(() => map.invalidateSize(), 300);

  //         document.getElementById("coords").textContent =
  //           `Lat: ${lat.toFixed(6)} | Long: ${lon.toFixed(6)}`;

  //         const now = new Date();
  //         const waktu = now.toLocaleString("id-ID");
  //         locationData.waktu = waktu;

  //         document.getElementById("localTime").textContent = `Waktu: ${waktu}`;

  //         try {
  //           const res = await fetch(
  //             `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
  //           );
  //           const data = await res.json();

  //           const addr = data.address;

  //           locationData.kecamatan = addr.suburb || addr.neighbourhood || "-";
  //           locationData.kota = addr.city || addr.town || addr.village || "-";
  //           locationData.provinsi = addr.state || "-";
  //           locationData.negara = addr.country || "-";
  //           locationData.alamat = data.display_name;

  //           document.getElementById("fullLocation").textContent =
  //             `${locationData.kecamatan}, ${locationData.kota}, ${locationData.provinsi}, ${locationData.negara}`;

  //           document.getElementById("address").textContent =
  //             locationData.alamat;
  //         } catch {
  //           document.getElementById("fullLocation").textContent =
  //             "Gagal mendapatkan lokasi";
  //         }

  //         setSubmitEnabled(true);
  //       });
  //     }
  //   }, 400);
  // });

  // =============================
  // BACK STEP 3
  // =============================
  backToStep2?.addEventListener("click", async () => {
    step3.classList.add("hidden");
    step2.classList.remove("hidden");

    destroyMap();

    // 🔥 reset tampilan kamera (penting juga)
    canvas.classList.add("hidden");
    photoControls.classList.add("hidden");
    video.classList.remove("hidden");
    cameraControls.classList.remove("hidden");

    try {
      // 🔥 STOP stream lama dulu
      if (video.srcObject) {
        video.srcObject.getTracks().forEach((track) => track.stop());
        video.srcObject = null;
      }

      // 🔥 START ulang kamera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      video.srcObject = stream;
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal Kamera",
        text: "Tidak bisa akses kamera: " + err.message,
      });
    }
  });

  // =============================
  // STEP 3 → STEP 4 (PREVIEW)
  // =============================
  submitStep3?.addEventListener("click", () => {
    step3.classList.add("hidden");
    step4.classList.remove("hidden");

    previewImage.src = canvas.toDataURL("image/jpeg", 0.6);

    // Status
    previewStatus.textContent = "Absen";

    // Waktu
    previewTime.textContent = locationData.waktu;

    // Latitude & Longitude
    previewLat.textContent = locationData.latitude;
    previewLong.textContent = locationData.longitude;

    // Lokasi lengkap
    previewLocation.textContent = locationData.alamat;
  });

  // =============================
  // SUBMIT FINAL
  // =============================
  addForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    console.log("DATA FINAL:", {
      ...locationData,
      photo: canvas.toDataURL("image/png"),
    });

    if (typeof addNewData === "function") {
      addNewData();
    }

    closeModalHandler();
  });
});

backToStep3?.addEventListener("click", () => {
  step4.classList.add("hidden");
  step3.classList.remove("hidden");

  // 🔥 penting biar map tidak rusak
  setTimeout(() => {
    if (map) {
      map.invalidateSize();
    }
  }, 300);
});
