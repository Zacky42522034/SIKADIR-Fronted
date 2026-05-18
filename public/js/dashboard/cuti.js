let selectedType = "";

function handleStatus(type) {
  selectedType = type; // 🔥 SIMPAN PILIHAN
  const buttons = document.querySelectorAll(".status-btn");
  const dynamicForm = document.getElementById("dynamicForm");
  const formText = document.getElementById("formText");
  const formSakit = document.getElementById("formSakit");

  // reset button style
  buttons.forEach((btn) => {
    btn.classList.remove(
      "bg-cyan-500",
      "bg-yellow-500",
      "bg-red-500",
      "text-white",
      "border-cyan-500",
      "border-yellow-500",
      "border-red-500",
    );
  });

  // tampilkan form container
  dynamicForm.classList.remove("hidden");

  // reset form
  formText.classList.add("hidden");
  formSakit.classList.add("hidden");

  // aktifkan button + form
  if (type === "cuti") {
    document
      .getElementById("cutiBtn")
      .classList.add("bg-cyan-500", "text-white", "border-cyan-500");

    formText.classList.remove("hidden");
  }

  if (type === "izin") {
    document
      .getElementById("izinBtn")
      .classList.add("bg-yellow-500", "text-white", "border-yellow-500");

    formText.classList.remove("hidden");
  }

  if (type === "sakit") {
    const btn = document.getElementById("sakitBtn");
    btn.classList.add("bg-red-500", "text-white", "border-red-500");

    formSakit.classList.remove("hidden");

    // ambil ulang element
    const uploadImg = document.getElementById("uploadImg");
    const previewImg = document.getElementById("previewImg");

    if (uploadImg && previewImg) {
      uploadImg.onchange = () => {
        const file = uploadImg.files[0];
        if (file) {
          previewImg.src = URL.createObjectURL(file);
          previewImg.classList.remove("hidden");
        }
      };
    }
  }
}

async function handleSubmit() {
  const user = JSON.parse(localStorage.getItem("user"));
  const name = user?.name || "Unknown";

  const formText = document.getElementById("formText");
  const formSakit = document.getElementById("formSakit");

  Swal.fire({
    title: "Mengirim data...",
    text: "Mohon tunggu sebentar",
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  });

  try {
    let isSuccess = false;

    // ======================
    // CUTI / IZIN
    // ======================
    if (!formText.classList.contains("hidden")) {
      const alasan = document.querySelector("#formText input").value;
      const deskripsi = document.querySelector("#formText textarea").value;

      const BASE_URL =
        window.location.hostname === "localhost"
          ? "http://localhost:5000"
          : "https://python.loophole.site";

      const res = await fetch(`${BASE_URL}/api/izin-cuti`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          type: selectedType,
          alasan,
          deskripsi,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Gagal kirim izin/cuti");
      }

      isSuccess = true;
    }

    // ======================
    // SAKIT
    // ======================
    if (!formSakit.classList.contains("hidden")) {
      const alasan = document.querySelector(
        "#formSakit input[type='text']",
      ).value;

      const fileInput = document.getElementById("uploadImg");
      const file = fileInput.files[0];

      if (!alasan) {
        Swal.close();
        return Swal.fire("Error", "Alasan wajib diisi!", "error");
      }

      if (!file) {
        Swal.close();
        return Swal.fire("Error", "Upload gambar dulu!", "error");
      }

      const formData = new FormData();
      formData.append("name", name);
      formData.append("alasan", alasan);
      formData.append("image", file);

      const BASE_URL =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
          ? "http://localhost:5000"
          : "https://python.loophole.site";

      const res = await fetch(`${BASE_URL}/api/sakit`, {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Gagal kirim sakit");
      }

      isSuccess = true;
    }

    // ======================
    // SUCCESS
    // ======================
    if (isSuccess) {
      await Swal.fire({
        title: "Berhasil",
        text: "Data berhasil dikirim ✅",
        icon: "success",
        confirmButtonText: "OK",
      });

      closeCutiModal();
      location.reload();
    }
  } catch (err) {
    console.error(err);

    Swal.fire({
      icon: "error",
      title: "Gagal",
      text: err.message, // 🔥 tampilkan pesan dari backend
    });
  }
}

// preview gambar
document.addEventListener("DOMContentLoaded", () => {
  const uploadImg = document.getElementById("uploadImg");
  const previewImg = document.getElementById("previewImg");

  if (uploadImg && previewImg) {
    uploadImg.addEventListener("change", () => {
      const file = uploadImg.files[0];
      if (file) {
        previewImg.src = URL.createObjectURL(file);
        previewImg.classList.remove("hidden");
      }
    });
  }
});

function openCutiModal() {
  const modal = document.getElementById("cutiModal");
  const box = document.getElementById("cutiBox");

  // tampilkan flex dulu (biar center aktif)
  modal.classList.remove("hidden");

  setTimeout(() => {
    modal.classList.add("opacity-100");
    box.classList.remove("scale-90", "opacity-0");
    box.classList.add("scale-100", "opacity-100");
  }, 10);
}

function resetForm() {
  // reset selected type
  selectedType = null;

  // reset semua input text & textarea
  document
    .querySelectorAll("#cutiModal input, #cutiModal textarea")
    .forEach((el) => {
      el.value = "";
    });

  // reset file input
  const uploadImg = document.getElementById("uploadImg");
  if (uploadImg) uploadImg.value = "";

  // reset preview gambar
  const previewImg = document.getElementById("previewImg");
  if (previewImg) {
    previewImg.src = "";
    previewImg.classList.add("hidden");
  }

  // sembunyikan semua form
  document.getElementById("formText").classList.add("hidden");
  document.getElementById("formSakit").classList.add("hidden");
  document.getElementById("dynamicForm").classList.add("hidden");

  // reset style tombol
  document.querySelectorAll(".status-btn").forEach((btn) => {
    btn.classList.remove(
      "bg-cyan-500",
      "bg-yellow-500",
      "bg-red-500",
      "text-white",
      "border-cyan-500",
      "border-yellow-500",
      "border-red-500",
    );
  });
}

function closeCutiModal() {
  const modal = document.getElementById("cutiModal");
  const box = document.getElementById("cutiBox");

  modal.classList.remove("opacity-100");

  box.classList.remove("scale-100", "opacity-100");
  box.classList.add("scale-90", "opacity-0");

  setTimeout(() => {
    modal.classList.add("hidden");
  }, 300);
  resetForm();
}

function handleOutsideClick(e) {
  const box = document.getElementById("cutiBox");

  // kalau klik area luar box
  if (!box.contains(e.target)) {
    closeCutiModal();
  }
}
