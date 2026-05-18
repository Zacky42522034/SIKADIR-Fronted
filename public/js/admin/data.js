// data.js

// data utama (hasil dari API)
export let allAbsences = [];

// tetap dipakai untuk chart (dummy dulu)
export const fullMonthLabels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const fullRevenueData = [42, 38, 55, 48, 62, 58, 70, 65, 78, 72, 85, 92];

// =========================
// FORMAT DATETIME AMAN
// =========================
function formatDateTime(raw) {
  try {
    if (!raw || typeof raw !== "string") {
      return "-";
    }

    // format ISO date
    // contoh: 2026-05-08T17:23:04
    const isoDate = new Date(raw);

    if (!isNaN(isoDate.getTime())) {
      return isoDate.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    // fallback format lama:
    // 4/5/2026, 17.23.04
    if (raw.includes(",")) {
      const parts = raw.split(", ");

      if (parts.length < 2) {
        return raw;
      }

      const [datePart, timePart] = parts;

      const [day, month, year] = datePart.split("/");

      const months = [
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

      const timeSplit = timePart.split(".");

      const hour = timeSplit[0] || "00";
      const minute = timeSplit[1] || "00";

      return `${day} ${months[(month || 1) - 1]} ${year} ${hour}:${minute}`;
    }

    return raw;
  } catch (err) {
    console.error("Format datetime error:", err, raw);
    return "-";
  }
}

// =========================
// FETCH API
// =========================
export async function fetchAbsences() {
  try {
    const API_BASE =
      location.hostname === "localhost"
        ? "http://localhost:5000"
        : "https://python.loophole.site";

    const [res1, res2] = await Promise.all([
      fetch(`${API_BASE}/api/absences/`),
      fetch(`${API_BASE}/api/not_present/`),
    ]);

    if (!res1.ok) {
      throw new Error(`Absence API Error ${res1.status}`);
    }

    if (!res2.ok) {
      throw new Error(`Not Present API Error ${res2.status}`);
    }

    const result1 = await res1.json();
    const result2 = await res2.json();

    // console.log("RAW absences:", result1);
    // console.log("RAW not_present:", result2);

    // support:
    // []
    // { data: [] }
    const rawAbsence = Array.isArray(result1)
      ? result1
      : Array.isArray(result1.data)
        ? result1.data
        : [];

    const rawNotPresent = Array.isArray(result2)
      ? result2
      : Array.isArray(result2.data)
        ? result2.data
        : [];

    // =========================
    // ABSENCES
    // =========================
    const absencesMapped = rawAbsence.map((item) => {
      // console.log("ABSENCE ITEM:", item);

      return {
        customer: item?.name || "-",

        date: formatDateTime(
          item?.time || item?.created_at_local || item?.created_at,
        ),

        rawDate: item?.created_at || item?.time || null,

        status: item?.latitude && item?.longitude ? "hadir" : "pending",

        location: item?.street || item?.location || "-",
      };
    });

    // =========================
    // NOT PRESENT
    // =========================
    const notPresentMapped = rawNotPresent.map((item) => {
      // console.log("NOT PRESENT ITEM:", item);

      let status = item?.type?.toLowerCase?.() || "izin";

      // normalisasi
      if (status.includes("cuti")) status = "cuti";
      else if (status.includes("sakit")) status = "sakit";
      else if (status.includes("izin")) status = "izin";

      const statusMessage = {
        sakit: "Tidak ada di lokasi kerja (Sakit)",
        izin: "Tidak ada di lokasi kerja (Izin)",
        cuti: "Tidak ada di lokasi kerja (Cuti)",
      };

      return {
        customer: item?.name || "-",

        date: formatDateTime(
          item?.created_at_local || item?.created_at || item?.time,
        ),

        rawDate: item?.created_at || item?.time || null,

        status,

        location: statusMessage[status] || "-",
      };
    });

    // =========================
    // MERGE
    // =========================
    const merged = [...absencesMapped, ...notPresentMapped];

    // console.log("MERGED DATA:", merged);

    // optional sort terbaru
    merged.sort((a, b) => {
      return new Date(b.rawDate || 0) - new Date(a.rawDate || 0);
    });

    allAbsences = merged;

    return merged;
  } catch (error) {
    console.error("Error fetch absences:", error);
    return [];
  }
}
