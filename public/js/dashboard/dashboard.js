// // dashboard.js - Main dashboard controller

// Global state
let currentPage = "dashboard";
let attendanceData = {
  hadir: [25, 28, 30, 27, 29, 31, 30, 28, 26, 29, 30, 28],
  izin: [2, 1, 0, 2, 1, 0, 1, 2, 1, 0, 1, 1],
  sakit: [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1],
  cuti: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
};

let chart;

// Initialize dashboard
document.addEventListener("DOMContentLoaded", () => {
  setupEventListeners();
  loadUserData();
  loadPage("dashboard");
  loadDarkModePreference();
  const token = localStorage.getItem("token");

  // console.log(token);

  function parseJwt(token) {
    try {
      return JSON.parse(atob(token.split(".")[1]));
    } catch (e) {
      return null;
    }
  }

  if (!token) {
    window.location.href = "/login";
  } else {
    const decoded = parseJwt(token);

    if (!decoded || !decoded.exp) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    } else {
      const remaining = decoded.exp - Math.floor(Date.now() / 1000);

      if (remaining <= 0) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }
  }
});

// Setup event listeners
function setupEventListeners() {
  // Navigation
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      if (page !== currentPage) {
        loadPage(page);
      }
    });
  });

  // Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("mobileMenuOverlay");

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = sidebar.classList.contains("translate-x-0");

      if (isOpen) {
        // Tutup menu
        sidebar.classList.remove("translate-x-0");
        sidebar.classList.add("-translate-x-full");
        overlay.classList.add("hidden");
        document.body.classList.remove("sidebar-open");
      } else {
        // Buka menu
        sidebar.classList.remove("-translate-x-full");
        sidebar.classList.add("translate-x-0");
        overlay.classList.remove("hidden");
        document.body.classList.add("sidebar-open");
      }
    });
  }

  if (overlay) {
    overlay.addEventListener("click", () => {
      sidebar.classList.remove("translate-x-0");
      sidebar.classList.add("-translate-x-full");
      overlay.classList.add("hidden");
      document.body.classList.remove("sidebar-open");
    });
  }

  // // FAB Button
  // const fabButton = document.getElementById("fabButton");
  // const modal = document.getElementById("addModal");
  // const closeModal = document.getElementById("closeModal");
  // const addForm = document.getElementById("addDataForm");

  // if (fabButton) {
  //   fabButton.addEventListener("click", () => {
  //     modal.classList.remove("hidden");
  //   });
  // }

  // if (closeModal) {
  //   closeModal.addEventListener("click", () => {
  //     modal.classList.add("hidden");
  //   });
  // }

  // if (addForm) {
  //   addForm.addEventListener("submit", (e) => {
  //     e.preventDefault();
  //     addNewData();
  //   });
  // }

  // // Close modal when clicking outside
  // if (modal) {
  //   modal.addEventListener("click", (e) => {
  //     if (e.target === modal) {
  //       modal.classList.add("hidden");
  //     }
  //   });
  // }
}

function toggleFab(page) {
  const fab = document.getElementById("fabButton");

  if (page === "dashboard" || page === "kehadiran") {
    fab.classList.remove("hidden");
  } else {
    fab.classList.add("hidden");
  }
}

function loadUserData() {
  const user = JSON.parse(localStorage.getItem("user"));

  const elements = [
    document.getElementById("Namesss"),
    document.getElementById("headerUserName"),
    document.getElementById("welcomeName"),
  ];

  elements.forEach((el) => {
    if (!el) return; // skip kalau element tidak ada

    if (user && user.name) {
      el.textContent = user.name;
    } else {
      el.textContent = "Guest";
    }
  });
}

// Load page content
async function loadPage(page) {
  currentPage = page;

  // =========================
  // ACTIVE NAV
  // =========================
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("active");
    if (item.dataset.page === page) {
      item.classList.add("active");
    }
  });

  // =========================
  // LOADING UI
  // =========================
  const container = document.getElementById("pageContainer");
  container.innerHTML = `
    <div class="flex items-center justify-center h-64">
      <div class="text-center">

        <i class="fas fa-spinner fa-spin text-4xl text-brand-red mb-4"></i>

        <p class="text-brand-gray">Memuat konten...</p>

      </div>
    </div>
  `;

  try {
    const response = await fetch(`pages/${page}.html`);
    const html = await response.text();
    container.innerHTML = html;

    // Initialize page-specific scripts
    if (page === "dashboard") {
      initDashboard();
    } else if (page === "kehadiran") {
      initKehadiran();
    } else if (page === "izin") {
      initIzin();
    } else if (page === "sakit") {
      initSakit();
    } else if (page === "cuti") {
      initCuti();
    } else if (page === "about") {
      initAbout();
    } else if (page === "settings") {
      initSettings();
    }
    toggleFab(page);
    loadUserData();
  } catch (error) {
    console.error("Error loading page:", error);
    container.innerHTML =
      '<div class="text-center py-12"><i class="fas fa-exclamation-triangle text-4xl text-red-500 mb-4"></i><p class="text-gray-600">Gagal memuat halaman. Silakan coba lagi.</p></div>';
  }

  // =========================
  // CLOSE MOBILE MENU
  // =========================
  if (window.innerWidth < 768) {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("mobileMenuOverlay");

    if (sidebar) sidebar.classList.add("-translate-x-full");
    if (overlay) overlay.classList.add("hidden");

    document.body.classList.remove("sidebar-open");
  }
}

// Initialize dashboard page
function initDashboard() {
  // Update stats
  // updateStats();
  updateStatsLengkap();

  // Initialize chart
  initChart();
  updateChart();
  loadChartData();

  // Chart period change
  const chartPeriod = document.getElementById("chartPeriod");
  if (chartPeriod) {
    chartPeriod.addEventListener("change", () => updateChart());
  }
}

async function loadChartData() {
  const API_BASE =
    location.hostname === "localhost"
      ? "http://localhost:5000"
      : "https://python.loophole.site";

  try {
    const [resHadir, resNot] = await Promise.all([
      fetch(`${API_BASE}/api/absences/`),
      fetch(`${API_BASE}/api/not_present/`),
    ]);

    const resultHadir = await resHadir.json();
    const resultNot = await resNot.json();

    if (!resultHadir.success || !resultNot.success) return;

    const dataHadir = resultHadir.data || [];
    const dataNot = resultNot.data || [];

    const user = JSON.parse(localStorage.getItem("user"));
    const currentUser = user?.name?.toLowerCase().trim();

    const userHadir = dataHadir.filter(
      (i) => (i.name || "").toLowerCase().trim() === currentUser,
    );

    const userNot = dataNot.filter(
      (i) => (i.name || "").toLowerCase().trim() === currentUser,
    );

    return { userHadir, userNot };
  } catch (err) {
    console.error("loadChartData error:", err);
    return { userHadir: [], userNot: [] };
  }
}

// Initialize chart
function initChart() {
  const ctx = document.getElementById("attendanceChart");
  if (!ctx) return;

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: [], // 🔥 kosong dulu
      datasets: [
        {
          label: "Hadir",
          data: [],
          backgroundColor: "rgba(34, 197, 94, 0.7)",
          borderColor: "rgb(34, 197, 94)",
          borderWidth: 1,
          borderRadius: 8,
        },
        {
          label: "Izin",
          data: [],
          backgroundColor: "rgba(234, 179, 8, 0.7)",
          borderColor: "rgb(234, 179, 8)",
          borderWidth: 1,
          borderRadius: 8,
        },
        {
          label: "Sakit",
          data: [],
          backgroundColor: "rgba(239, 68, 68, 0.7)",
          borderColor: "rgb(239, 68, 68)",
          borderWidth: 1,
          borderRadius: 8,
        },
        {
          label: "Cuti",
          data: [],
          backgroundColor: "rgba(6, 182, 212, 0.7)",
          borderColor: "rgb(6, 182, 212)",
          borderWidth: 1,
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: "top",
        },
        tooltip: {
          mode: "index",
          intersect: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: "Jumlah Hari",
          },
        },
        x: {
          title: {
            display: true,
            text: "Bulan",
          },
        },
      },
    },
  });
}

// Update chart based on period
async function updateChart() {
  if (!chart) return;

  const period = document.getElementById("chartPeriod").value;
  const { userHadir, userNot } = await loadChartData();

  let labels = [];
  let hadir = [];
  let izin = [];
  let sakit = [];
  let cuti = [];

  const now = new Date();

  // =========================
  // WEEK
  // =========================
  if (period === "week") {
    labels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
    hadir = Array(7).fill(0);
    izin = Array(7).fill(0);
    sakit = Array(7).fill(0);
    cuti = Array(7).fill(0);

    const start = new Date();
    const day = start.getDay();
    const diff = day === 0 ? -6 : 1 - day;

    start.setDate(start.getDate() + diff);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const getIndex = (date) => {
      let d = date.getDay();
      return d === 0 ? 6 : d - 1;
    };

    userHadir.forEach((item) => {
      const d = new Date(item.created_at);
      if (d >= start && d <= end) hadir[getIndex(d)]++;
    });

    userNot.forEach((item) => {
      const d = new Date(item.created_at);
      if (d >= start && d <= end) {
        const idx = getIndex(d);
        const type = (item.type || "").toLowerCase();

        if (type.includes("izin")) izin[idx]++;
        else if (type.includes("sakit")) sakit[idx]++;
        else if (type.includes("cuti")) cuti[idx]++;
      }
    });
  }

  // =========================
  // MONTH
  // =========================
  else if (period === "month") {
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    labels = Array.from({ length: days }, (_, i) => `${i + 1}`);
    hadir = Array(days).fill(0);
    izin = Array(days).fill(0);
    sakit = Array(days).fill(0);
    cuti = Array(days).fill(0);

    userHadir.forEach((item) => {
      const d = new Date(item.created_at);
      if (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      ) {
        hadir[d.getDate() - 1]++;
      }
    });

    userNot.forEach((item) => {
      const d = new Date(item.created_at);
      if (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      ) {
        const idx = d.getDate() - 1;
        const type = (item.type || "").toLowerCase();

        if (type.includes("izin")) izin[idx]++;
        else if (type.includes("sakit")) sakit[idx]++;
        else if (type.includes("cuti")) cuti[idx]++;
      }
    });
  }

  // =========================
  // YEAR
  // =========================
  else {
    labels = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "Mei",
      "Jun",
      "Jul",
      "Agu",
      "Sep",
      "Okt",
      "Nov",
      "Des",
    ];

    hadir = Array(12).fill(0);
    izin = Array(12).fill(0);
    sakit = Array(12).fill(0);
    cuti = Array(12).fill(0);

    userHadir.forEach((item) => {
      const d = new Date(item.created_at);
      hadir[d.getMonth()]++;
    });

    userNot.forEach((item) => {
      const d = new Date(item.created_at);
      const idx = d.getMonth();
      const type = (item.type || "").toLowerCase();

      if (type.includes("izin")) izin[idx]++;
      else if (type.includes("sakit")) sakit[idx]++;
      else if (type.includes("cuti")) cuti[idx]++;
    });
  }

  // =========================
  // APPLY DATA
  // =========================
  chart.data.labels = labels;
  chart.data.datasets[0].data = hadir;
  chart.data.datasets[1].data = izin;
  chart.data.datasets[2].data = sakit;
  chart.data.datasets[3].data = cuti;

  // =========================
  // 🔥 Y AXIS DINAMIS
  // =========================
  if (period === "week") {
    chart.options.scales.y.max = 1;
    chart.options.scales.y.beginAtZero = true;
    chart.options.scales.y.ticks = {
      stepSize: 1,
      callback: (v) => (v === 0 || v === 1 ? v : ""),
    };
  } else {
    // reset ke default
    chart.options.scales.y.max = undefined;
    chart.options.scales.y.ticks = {
      stepSize: 1,
    };
  }

  chart.update();
}

// Update statistics cards
async function updateStats() {
  try {
    const res = await fetch("https://jsapi.loophole.site/api/absencesCard");
    const result = await res.json();

    if (!result.success) return;

    const data = result.data || [];

    // =========================
    // PARSE USER DENGAN BENAR
    // =========================
    const user = JSON.parse(localStorage.getItem("user"));
    const currentUser = user?.name;
    // console.log("Current User :", user?.name);

    // console.log("CURRENT USER:", currentUser);
    // console.log("RAW DATA:", data);

    // =========================
    // FILTER USER
    // =========================
    const userData = data.filter(
      (item) =>
        (item.name || "").toLowerCase().trim() ===
        (currentUser || "").toLowerCase().trim(),
    );

    const hadir = userData.length;

    // placeholder
    const izin = 0;
    const sakit = 0;
    const cuti = 0;

    // =========================
    // RENDER UI
    // =========================
    document.getElementById("hadirCount").textContent = hadir;
  } catch (err) {
    console.error("updateStats error:", err);
  }
}

async function updateStatsLengkap() {
  const API_BASE =
    location.hostname === "localhost"
      ? "http://localhost:5000"
      : "https://python.loophole.site";

  try {
    // =========================
    // FETCH API
    // =========================
    const res = await fetch(`${API_BASE}/api/absences/`);
    const result = await res.json();

    const resNot = await fetch(`${API_BASE}/api/not_present/`);
    const resultNot = await resNot.json();

    if (!result.success || !resultNot.success) return;

    const data = result.data || [];
    const notPresent = resultNot.data || [];

    // =========================
    // USER LOGIN
    // =========================
    const user = JSON.parse(localStorage.getItem("user"));
    const currentUser = user?.name?.toLowerCase().trim();

    const now = new Date();

    // =========================
    // FILTER DATA HADIR USER
    // =========================
    const userHadir = data.filter(
      (item) => (item.name || "").toLowerCase().trim() === currentUser,
    );

    // =========================
    // HADIR BULAN INI
    // =========================
    const bulanHadir = userHadir.filter((item) => {
      const d = new Date(item.created_at);
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    }).length;

    // =========================
    // STATUS HARI INI
    // =========================
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isTodayHadir = userHadir.some((item) => {
      const d = new Date(item.created_at);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === today.getTime();
    });

    // =========================
    // FILTER DATA TIDAK HADIR USER
    // =========================
    const userNotPresent = notPresent.filter(
      (item) => (item.name || "").toLowerCase().trim() === currentUser,
    );

    // =========================
    // HITUNG IZIN / CUTI / SAKIT
    // =========================
    let izinCutiCount = 0;
    let sakitCount = 0;

    userNotPresent.forEach((item) => {
      const type = (item.type || "").toLowerCase();

      if (type.includes("izin") || type.includes("cuti")) {
        izinCutiCount++;
      } else if (type.includes("sakit")) {
        sakitCount++;
      }
    });

    // =========================
    // RENDER UI
    // =========================
    const elBulan = document.getElementById("bulanHadir");
    const elIzinCuti = document.getElementById("izinCuti");
    const elSakit = document.getElementById("sakitTotal");
    const statusIcon = document.getElementById("statusIcon");
    const todayText = document.getElementById("todayHadir");

    if (elBulan) elBulan.textContent = bulanHadir;
    if (elIzinCuti) elIzinCuti.textContent = izinCutiCount;
    if (elSakit) elSakit.textContent = sakitCount;

    // STATUS ICON
    if (statusIcon && todayText) {
      if (isTodayHadir) {
        statusIcon.className = "fas fa-check-circle text-green-500 text-2xl";
        todayText.textContent = "Hadir";
      } else {
        statusIcon.className = "fas fa-times-circle text-red-500 text-2xl";
        todayText.textContent = "Tidak";
      }
    }
  } catch (err) {
    console.error("updateStatsLengkap error:", err);
  }
}

// Initialize kehadiran page
function initKehadiran() {
  loadKehadiranData();
}

function extractStreet(address) {
  if (!address) return "-";

  // pecah berdasarkan koma
  const parts = address.split(",");

  // cari bagian yang mengandung "Jalan"
  const jalanPart = parts.find((p) =>
    p.trim().toLowerCase().startsWith("jalan"),
  );

  // kalau ketemu "Jalan ..." pakai itu
  if (jalanPart) return jalanPart.trim();

  // fallback: kalau tidak ada "Jalan", ambil bagian pertama
  return parts[0].trim();
}

// Load kehadiran data
async function loadKehadiranData() {
  const API_BASE =
    location.hostname === "localhost"
      ? "http://localhost:5000"
      : "https://python.loophole.site";

  const container = document.getElementById("kehadiranCardContainer");
  const filterStreet = document.getElementById("filterType");
  const filterDate = document.getElementById("filterDate");

  if (!container) return;

  try {
    const res = await fetch(`${API_BASE}/api/absences/`);
    const result = await res.json();

    const currentUser = JSON.parse(localStorage.getItem("user"));
    const currentName = currentUser?.name;

    let allData = (result.data || []).filter(
      (item) => item.name === currentName,
    );

    // 🔥 isi dropdown street otomatis
    const streets = [
      ...new Set(allData.map((item) => extractStreet(item.street))),
    ];

    filterStreet.innerHTML = `<option value="">Semua Street</option>`;
    streets.forEach((street) => {
      const opt = document.createElement("option");
      opt.value = street;
      opt.textContent = street;
      filterStreet.appendChild(opt);
    });

    const formatTanggalIndonesia = (raw) => {
      if (!raw || raw === "-") return "-";

      const [datePart] = raw.split(",");
      const [day, month, year] = datePart.trim().split("/");

      const dateObj = new Date(`${year}-${month}-${day}`);

      return dateObj.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    };

    const formatJam = (raw) => {
      if (!raw) return "-";

      const time = raw.split(",")[1]?.trim();
      if (!time) return "-";

      const [h, m] = time.split(".");
      return `${h}:${m}`;
    };

    function render(data) {
      container.innerHTML = "";

      data.forEach((item) => {
        const badgeClass = getBadgeClass("hadir");
        const statusText = "Hadir";

        const rawTime = item.time || "-";

        let dateFormatted = "-";
        let jamFormatted = "-";

        if (rawTime !== "-") {
          dateFormatted = formatTanggalIndonesia(rawTime.split(",")[0]);
          jamFormatted = formatJam(rawTime);
        }

        const koordinat =
          item.latitude && item.longitude
            ? `${item.latitude}, ${item.longitude}`
            : "-";

        const card = `
          <div class="bg-white rounded-2xl shadow-md overflow-hidden border hover:shadow-xl transition duration-300">
            
           <img 
          src="${item.img_url || "https://via.placeholder.com/400x200"}"
          class="w-full h-48 object-cover cursor-pointer"
          onclick="${item.img_url ? `window.open('${item.img_url}', '_blank')` : ""}">

            <div class="p-4 space-y-2">

              <p class="text-sm">
                📌 Status:
                <span class="${badgeClass}">
                  ${statusText}
                </span>
              </p>

              <p class="text-sm text-gray-500">
                📅 Tanggal: <span class="font-medium text-gray-700">${dateFormatted}</span>
              </p>

              <p class="text-sm text-gray-600">🕒 Jam: ${jamFormatted}</p>

              <p class="text-sm text-gray-600">
                📍 Koordinat: ${koordinat}
              </p>

              <p class="text-sm text-gray-600">
                🏠 Jalan: ${item.street || "-"}
              </p>

            </div>
          </div>
        `;

        container.innerHTML += card;
      });

      if (data.length === 0) {
        container.innerHTML = `
          <p class="text-gray-500 text-center col-span-full">
            Tidak ada data kehadiran
          </p>
        `;
      }
    }

    function applyFilter() {
      let filtered = [...allData];

      const streetVal = filterStreet.value;
      const dateVal = filterDate.value;

      if (streetVal) {
        filtered = filtered.filter(
          (item) => extractStreet(item.street) === streetVal,
        );
      }

      if (dateVal) {
        filtered = filtered.filter((item) => {
          if (!item.time) return false;

          const [datePart] = item.time.split(",");
          const [day, month, year] = datePart.trim().split("/");

          const itemDate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;

          return itemDate === dateVal;
        });
      }

      render(filtered);
    }

    filterStreet.addEventListener("change", applyFilter);
    filterDate.addEventListener("change", applyFilter);

    render(allData);
  } catch (err) {
    console.error(err);
    container.innerHTML = `
      <p class="text-red-500 text-center col-span-full">
        Gagal memuat data
      </p>
    `;
  }
}

// Initialize izin page
function initIzin() {
  loadIzinData();
}

function loadIzinData() {
  const container = document.getElementById("izinList");
  if (!container) return;

  const data = [
    {
      date: "2024-03-03",
      time: "08:00",
      description: "Ada urusan keluarga",
      status: "disetujui",
    },
    {
      date: "2024-03-08",
      time: "10:00",
      description: "Ada acara keluarga",
      status: "disetujui",
    },
    {
      date: "2024-02-15",
      time: "09:30",
      description: "Keperluan mendadak",
      status: "disetujui",
    },
  ];

  container.innerHTML = "";
  data.forEach((item) => {
    const card = `
            <div class="bg-yellow-50 rounded-xl p-4 border border-yellow-200 hover:shadow-md transition-shadow">
                <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center space-x-3">
                        <i class="fas fa-calendar-alt text-yellow-600"></i>
                        <span class="font-semibold text-yellow-800">${item.date}</span>
                        <span class="text-sm text-yellow-600">${item.time}</span>
                    </div>
                    <span class="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                        ${item.status}
                    </span>
                </div>
                <p class="text-gray-700">${item.description}</p>
            </div>
        `;
    container.innerHTML += card;
  });
}

// Initialize sakit page
function initSakit() {
  loadSakitData();
}

function loadSakitData() {
  const container = document.getElementById("sakitList");
  if (!container) return;

  const data = [
    {
      date: "2024-03-05",
      time: "09:00",
      description: "Demam dan flu berat",
      status: "disetujui",
      doctor: "Dr. Sarah",
    },
    {
      date: "2024-03-10",
      time: "08:00",
      description: "Sakit kepala dan pusing",
      status: "pending",
      doctor: "-",
    },
  ];

  container.innerHTML = "";
  data.forEach((item) => {
    const statusClass =
      item.status === "disetujui"
        ? "bg-green-100 text-green-700"
        : "bg-yellow-100 text-yellow-700";
    const statusText = item.status === "disetujui" ? "Disetujui" : "Menunggu";

    const card = `
            <div class="bg-red-50 rounded-xl p-4 border border-red-200 hover:shadow-md transition-shadow">
                <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center space-x-3">
                        <i class="fas fa-thermometer-half text-red-600"></i>
                        <span class="font-semibold text-red-800">${item.date}</span>
                        <span class="text-sm text-red-600">${item.time}</span>
                    </div>
                    <span class="px-2 py-1 ${statusClass} rounded-full text-xs font-semibold">
                        ${statusText}
                    </span>
                </div>
                <p class="text-gray-700 mb-2">${item.description}</p>
                <div class="text-sm text-gray-500">
                    <i class="fas fa-user-md mr-1"></i> Dokter: ${item.doctor}
                </div>
            </div>
        `;
    container.innerHTML += card;
  });
}

// Initialize cuti page
function initCuti() {
  loadCutiData();
}

function formatDateTimeCustom(dateString) {
  if (!dateString || typeof dateString !== "string") return "-";

  let datePart = "";
  let timePart = "";

  // =========================
  // SPLIT AMAN
  // =========================
  if (dateString.includes(", ")) {
    [datePart, timePart] = dateString.split(", ");
  } else {
    // fallback kalau format backend beda
    return dateString;
  }

  if (!datePart || !timePart) return dateString;

  // =========================
  // PARSE DATE
  // =========================
  const dateParts = datePart.split("/");
  if (dateParts.length !== 3) return dateString;

  const day = parseInt(dateParts[0]);
  const month = parseInt(dateParts[1]);
  const year = dateParts[2];

  if (isNaN(day) || isNaN(month)) return dateString;

  // =========================
  // PARSE TIME
  // =========================
  const timeParts = timePart.split(".");
  if (timeParts.length < 2) return dateString;

  const hour = (timeParts[0] || "0").padStart(2, "0");
  const minute = (timeParts[1] || "0").padStart(2, "0");

  const namaBulan = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  const bulan = namaBulan[month - 1] || "-";

  return `${day} ${bulan} ${year} ${hour}:${minute}`;
}

async function loadCutiData() {
  const API_BASE =
    location.hostname === "localhost"
      ? "http://localhost:5000"
      : "https://python.loophole.site";

  const container = document.getElementById("cutiList");
  if (!container) return;

  container.innerHTML = "Loading...";

  try {
    const res = await fetch(`${API_BASE}/api/not_present/`);
    const result = await res.json();

    const currentUser = JSON.parse(localStorage.getItem("user"));
    const currentName = currentUser?.name;

    let data = (result.data || []).sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at),
    );

    if (currentName) {
      data = data.filter((item) => item.name === currentName);
    }

    const filterType = document.getElementById("filterType")?.value;
    const filterDate = document.getElementById("filterDate")?.value;

    if (filterType) {
      data = data.filter((item) => item.type === filterType);
    }

    if (filterDate) {
      data = data.filter((item) => {
        const itemDate = new Date(item.created_at).toISOString().split("T")[0];
        return itemDate === filterDate;
      });
    }

    container.innerHTML = "";

    data.forEach((item) => {
      const statusClass =
        item.status === "approved"
          ? "bg-green-100 text-green-700"
          : item.status === "rejected"
            ? "bg-red-100 text-red-700"
            : "bg-yellow-100 text-yellow-700";

      const statusText =
        item.status === "approved"
          ? "Disetujui"
          : item.status === "rejected"
            ? "Ditolak"
            : "Menunggu";

      let bg = "bg-cyan-50 border-cyan-200";
      let text = "text-cyan-800";
      let icon = "fa-umbrella-beach text-cyan-600";
      let title = item.type.toUpperCase();

      if (item.type === "izin") {
        bg = "bg-yellow-50 border-yellow-200";
        text = "text-yellow-800";
        icon = "fa-calendar-alt text-yellow-600";
        title = "IZIN";
      }

      if (item.type === "sakit") {
        bg = "bg-red-50 border-red-200";
        text = "text-red-800";
        icon = "fa-thermometer-half text-red-600";
        title = "SAKIT";
      }

      container.innerHTML += `
        <div class="${bg} rounded-xl p-4 border hover:shadow-md transition-shadow">

          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center space-x-3">
              <i class="fas ${icon}"></i>
              <span class="font-semibold ${text}">${title}</span>
            </div>

            ${
              item.type !== "sakit"
                ? `<span class="px-2 py-1 ${statusClass} rounded-full text-xs font-semibold">
                    ${statusText}
                  </span>`
                : ""
            }
          </div>

          <div class="text-sm text-gray-600 mb-2">
            <i class="fas fa-calendar-alt mr-1"></i>
            ${formatDateTimeCustom(item.created_at_local)}
          </div>

          <p class="text-gray-700 mb-1">
            <b>Alasan:</b> ${item.alasan || "-"}
          </p>

          ${
            item.deskripsi
              ? `<p class="text-gray-700 mb-2">
                  <b>Deskripsi:</b> ${item.deskripsi}
                </p>`
              : ""
          }

          ${
            item.type === "sakit" && item.img_url
              ? `<img src="${item.img_url}" 
                  onclick="window.open('${item.img_url}', '_blank')"
                  class="cursor-pointer w-full max-h-48 object-cover rounded-lg border mt-2">`
              : ""
          }

        </div>
      `;
    });

    if (data.length === 0) {
      container.innerHTML = `
        <div class="text-center text-gray-500 py-4">
          Tidak ada data sesuai filter
        </div>
      `;
    }
  } catch (err) {
    console.error(err);
    container.innerHTML = `
      <div class="text-center text-red-500 py-4">
        Gagal memuat data ❌
      </div>
    `;
  }
}

// Initialize about page
function initAbout() {
  // About page already has static content
}

// Initialize settings page
function initSettings() {
  const darkModeToggle = document.getElementById("darkModeToggle");
  const notifToggle = document.getElementById("notifToggle");

  if (darkModeToggle) {
    darkModeToggle.addEventListener("change", toggleDarkMode);
  }

  if (notifToggle) {
    notifToggle.addEventListener("change", (e) => {
      localStorage.setItem("notifications", e.target.checked);
      showNotification(
        e.target.checked ? "Notifikasi diaktifkan" : "Notifikasi dinonaktifkan",
        "info",
      );
    });

    const savedNotif = localStorage.getItem("notifications") === "true";
    notifToggle.checked = savedNotif !== false;
  }
}

// Add new data
function addNewData() {
  const type = document.getElementById("addType").value;
  const description = document.getElementById("addDescription").value;

  if (!description) {
    showNotification("Mohon isi keterangan", "error");
    return;
  }

  const today = new Date();
  const date = today.toISOString().split("T")[0];
  const time = today.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Update stats
  const currentMonth = today.getMonth();
  if (type === "hadir") {
    attendanceData.hadir[currentMonth] += 1;
  } else if (type === "izin") {
    attendanceData.izin[currentMonth] += 1;
  } else if (type === "sakit") {
    attendanceData.sakit[currentMonth] += 1;
  } else if (type === "cuti") {
    attendanceData.cuti[currentMonth] += 1;
  }

  // Refresh UI
  if (currentPage === "dashboard") {
    // updateStats();
    updateChart();
  } else if (currentPage === "kehadiran") {
    loadKehadiranData();
  } else if (currentPage === "izin") {
    loadIzinData();
  } else if (currentPage === "sakit") {
    loadSakitData();
  } else if (currentPage === "cuti") {
    loadCutiData();
  }

  // Close modal and reset form
  document.getElementById("addModal").classList.add("hidden");
  document.getElementById("addDescription").value = "";

  showNotification("Data berhasil ditambahkan!", "success");
}

// Helper functions
function getBadgeClass(status) {
  const classes = {
    hadir: "badge-hadir",
    izin: "badge-izin",
    sakit: "badge-sakit",
    cuti: "badge-cuti",
  };
  return classes[status] || "badge-hadir";
}

function getStatusText(status) {
  const texts = {
    hadir: "Hadir",
    izin: "Izin",
    sakit: "Sakit",
    cuti: "Cuti",
  };
  return texts[status] || status;
}

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  const bgColor =
    type === "success"
      ? "bg-green-500"
      : type === "error"
        ? "bg-red-500"
        : "bg-blue-500";
  const icon =
    type === "success"
      ? "fa-check-circle"
      : type === "error"
        ? "fa-times-circle"
        : "fa-info-circle";

  notification.className = `toast-notification ${bgColor} text-white px-6 py-3 rounded-xl shadow-lg`;
  notification.innerHTML = `
        <div class="flex items-center space-x-2">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        </div>
    `;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideInRight 0.3s ease-out reverse";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  localStorage.setItem("darkMode", isDark);
  showNotification(
    isDark ? "Mode gelap diaktifkan" : "Mode terang diaktifkan",
    "info",
  );
}

function loadDarkModePreference() {
  const darkMode = localStorage.getItem("darkMode") === "true";
  if (darkMode) {
    document.body.classList.add("dark-mode");
    const darkModeToggle = document.getElementById("darkModeToggle");
    if (darkModeToggle) darkModeToggle.checked = true;
  }
}

async function logout() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");

  window.location.href = "/login";
}
