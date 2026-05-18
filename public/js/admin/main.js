import { initMenu } from "./menu.js";
import { fetchAbsences } from "./data.js";
import { renderTable } from "./table.js";
import { getFilteredTransactions, getTodayData } from "./filter.js";
import { renderCharts } from "./chart.js";
import { getDataByMonthRange, getCurrentMonthData } from "./filter.js";
import { getDataByMonth } from "./filter.js";
import { loadAbsenceCards } from "./card.js";

const searchInput = document.getElementById("searchInput");
const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");
const clearBtn = document.getElementById("clearFiltersBtn");

let currentData = [];

function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}

function isTokenValid(token) {
  if (!token) return false;

  const decoded = parseJwt(token);
  if (!decoded?.exp) return false;

  return decoded.exp > Math.floor(Date.now() / 1000);
}

function redirectIfAuthenticated() {
  const token = localStorage.getItem("token");

  if (isTokenValid(token)) {
    window.location.replace("/dashboard");
    return true;
  }

  return false;
}

// =====================
// LOADING
// =====================
function setLoading(state) {
  const skeleton = document.getElementById("tableSkeleton");
  const table = document.getElementById("tableBody");

  if (!skeleton || !table) return;

  if (state) {
    skeleton.style.display = "table-row-group";
    table.classList.add("hidden");
  } else {
    skeleton.style.display = "none";
    table.classList.remove("hidden");
  }
}

// =====================
// APPLY FILTER
// =====================
function applyFilters() {
  if (!currentData.length) return;

  const search = searchInput.value || "";
  const start = startDate.value || "";
  const end = endDate.value || "";

  const filtered = getFilteredTransactions(currentData, search, start, end);
  renderTable(filtered);

  // 🔥 LOGIC SESUAI REQUIREMENT
  let chart1Data;
  let chart2Data;

  if (start && end) {
    chart1Data = getDataByMonthRange(currentData, start, end);
    chart2Data = chart1Data;
  } else if (start) {
    chart1Data = getDataByMonth(currentData, start);
    chart2Data = chart1Data;
  } else {
    chart1Data = currentData;
    chart2Data = getCurrentMonthData(currentData);
  }

  renderCharts(chart1Data, chart2Data);
}

// =====================
// CLEAR FILTER
// =====================
function clearFilters() {
  searchInput.value = "";
  startDate.value = "";
  endDate.value = "";

  const todayData = getTodayData(currentData);

  // 📋 table → today
  renderTable(todayData);

  // 📊 chart → bulan sekarang
  const monthData = getCurrentMonthData(currentData);
  renderCharts(currentData, monthData);
}

// =====================
// INIT APP
// =====================
document.addEventListener("DOMContentLoaded", async () => {
  if (redirectIfAuthenticated()) return;

  setLoading(true);

  currentData = await fetchAbsences();

  const todayData = getTodayData(currentData);
  const monthData = getCurrentMonthData(currentData);

  requestAnimationFrame(() => {
    setLoading(false);

    // 📋 default table → today
    renderTable(todayData);

    // 📊 default chart → bulan sekarang
    renderCharts(currentData, monthData);

    loadAbsenceCards();
  });
});

// =====================
// EVENTS
// =====================
searchInput?.addEventListener("input", applyFilters);
startDate?.addEventListener("change", applyFilters);
endDate?.addEventListener("change", applyFilters);
clearBtn?.addEventListener("click", clearFilters);

initMenu();
