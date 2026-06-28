import { tailwindConfig } from "./config/tailwindConfig.js";
import { countStatus } from "./filter.js";

const colors = tailwindConfig.theme.extend.colors;

let chart1, chart2;

// =====================
// CHART 1 → HADIR PER BULAN
// =====================
function groupByMonth(data) {
  const labels = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const counts = Array(12).fill(0);

  // simpan unique hadir
  const uniqueAttendance = new Set();

  data.forEach(item => {
    if (!item.rawDate) return;
    if (item.status !== "hadir") return;

    const d = new Date(item.rawDate);

    // key unik: nama + tanggal
    const dayKey = d.toISOString().split("T")[0];
    const key = `${item.customer}-${dayKey}`;

    // skip jika sudah pernah dihitung
    if (uniqueAttendance.has(key)) return;

    uniqueAttendance.add(key);

    counts[d.getMonth()]++;
  });

  return {
    labels,
    data: counts
  };
}

// =====================
// RENDER
// =====================
export function renderCharts(chart1Data, chart2Data) {
  const ctx1 = document.getElementById("chart1")?.getContext("2d");
  const ctx2 = document.getElementById("chart2")?.getContext("2d");

  if (!ctx1 || !ctx2) return;

  // 🔵 CHART 1
  const grouped = groupByMonth(chart1Data);

  if (!chart1) {
    chart1 = new Chart(ctx1, {
      type: "bar",
      data: {
        labels: grouped.labels,
        datasets: [{
          label: "Jumlah Hadir",
          data: grouped.data,
          backgroundColor: colors["brand-red"] + "CC",
          borderColor: colors["brand-red"],
        }]
      }
    });
  } else {
    chart1.data.datasets[0].data = grouped.data;
    chart1.update();
  }

  // 🟢 CHART 2
  const status = countStatus(chart2Data);

  if (!chart2) {
    chart2 = new Chart(ctx2, {
      type: "doughnut",
      data: {
        labels: Object.keys(status),
        datasets: [{
          data: Object.values(status),
          backgroundColor: [
            colors["brand-red"],
            "#3b82f6",
            "#f59e0b",
            "#10b981"
          ]
        }]
      }
    });
  } else {
    chart2.data.datasets[0].data = Object.values(status);
    chart2.update();
  }
}