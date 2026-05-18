export async function loadAbsenceCards() {
  try {
    // =========================
    // FETCH API
    // =========================
    const API_BASE =
      location.hostname === "localhost"
        ? "http://localhost:5000"
        : "https://python.loophole.site";

    const [absencesRes, notPresentRes, usersRes] = await Promise.all([
      fetch(`${API_BASE}/api/absences/`),
      fetch(`${API_BASE}/api/not_present/`),
      fetch(`${API_BASE}/api/users`),
    ]);

    if (!absencesRes.ok)
      throw new Error(`Absence API Error ${absencesRes.status}`);
    if (!notPresentRes.ok)
      throw new Error(`Not Present API Error ${notPresentRes.status}`);
    if (!usersRes.ok) throw new Error(`Users API Error ${usersRes.status}`);

    const absencesJson = await absencesRes.json();
    const notPresentJson = await notPresentRes.json();
    const usersJson = await usersRes.json();

    // =========================
    // HELPER EXTRACT ARRAY
    // =========================
    const extractArray = (data) => {
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.data)) return data.data;
      if (Array.isArray(data?.results)) return data.results;
      return [];
    };

    const absencesData = extractArray(absencesJson);
    const notPresentData = extractArray(notPresentJson);

    // =========================
    // USERS (EXCLUDE ADMIN)
    // =========================
    const usersDataRaw = extractArray(usersJson);

    const usersData = usersDataRaw.filter((user) => user?.role !== "admin");

    // =========================
    // HARI INI CHECK
    // =========================
    const today = new Date();

    const isToday = (dateValue) => {
      if (!dateValue) return false;

      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return false;

      return (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
    };

    // =========================
    // FILTER DATA
    // =========================
    const hadirHariIni = absencesData.filter((item) =>
      isToday(item?.created_at || item?.created_at_local || item?.time),
    );

    const notPresentToday = notPresentData.filter((item) =>
      isToday(item?.created_at || item?.created_at_local || item?.time),
    );

    const sakit = notPresentToday.filter(
      (item) => item?.type?.toLowerCase?.() === "sakit",
    );

    const cutiIzin = notPresentToday.filter((item) => {
      const type = item?.type?.toLowerCase?.();
      return type === "izin" || type === "cuti";
    });

    // =========================
    // TOTAL USERS (NON ADMIN)
    // =========================
    const totalUsers = usersData.length;

    // =========================
    // UPDATE UI
    // =========================
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText("totalUsers", totalUsers);
    setText("hadirHariIni", hadirHariIni.length);
    setText("sakit", sakit.length);
    setText("cutiIzin", cutiIzin.length);

    // console.log("CARD SUMMARY:", {
    //   totalUsers,
    //   hadir: hadirHariIni.length,
    //   sakit: sakit.length,
    //   cutiIzin: cutiIzin.length,
    // });
  } catch (error) {
    console.error("Gagal load data card:", error);

    ["totalUsers", "hadirHariIni", "sakit", "cutiIzin"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = "-";
    });
  }
}
