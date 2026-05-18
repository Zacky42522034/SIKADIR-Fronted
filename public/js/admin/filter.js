// =====================
// TABLE FILTER
// =====================
export function getFilteredTransactions(data, search = '', start = '', end = '') {
  const searchLower = search.toLowerCase().trim();

  const startTime = start ? new Date(`${start}T00:00:00`).getTime() : null;
  const endTime = end ? new Date(`${end}T23:59:59`).getTime() : null;

  return data.filter(item => {
    if (!item.rawDate) return false;

    const itemTime = Date.parse(item.rawDate);
    if (isNaN(itemTime)) return false;

    const matchesSearch =
      item.customer?.toLowerCase().includes(searchLower);

    if (startTime && endTime) {
      return matchesSearch && itemTime >= startTime && itemTime <= endTime;
    }

    if (startTime && !endTime) {
      const endDay = startTime + 86399999;
      return matchesSearch && itemTime >= startTime && itemTime <= endDay;
    }

    if (!startTime && endTime) {
      const startDay = endTime - 86399999;
      return matchesSearch && itemTime >= startDay && itemTime <= endTime;
    }

    return matchesSearch;
  });
}

// =====================
// TODAY (TABLE DEFAULT)
// =====================
export function getTodayData(data) {
  const now = new Date();

  const start = new Date(now);
  start.setHours(0,0,0,0);

  const end = new Date(now);
  end.setHours(23,59,59,999);

  return data.filter(item => {
    if (!item.rawDate) return false;

    const t = new Date(item.rawDate).getTime();
    return t >= start && t <= end;
  });
}

// =====================
// CHART FILTER
// =====================

// 🔥 1 BULAN
export function getDataByMonth(data, dateString) {
  if (!dateString) return data;

  const d = new Date(dateString);
  if (isNaN(d)) return data;

  return data.filter(item => {
    if (!item.rawDate) return false;

    const x = new Date(item.rawDate);
    return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear();
  });
}

// 🔥 RANGE BULAN
export function getDataByMonthRange(data, start, end) {
  if (!start && !end) return data;

  const startDate = start ? new Date(start) : null;
  const endDate = end ? new Date(end) : null;

  return data.filter(item => {
    if (!item.rawDate) return false;

    const d = new Date(item.rawDate);
    if (isNaN(d)) return false;

    if (startDate && endDate) {
      const endFix = new Date(endDate);
      endFix.setHours(23,59,59,999);
      return d >= startDate && d <= endFix;
    }

    if (startDate && !endDate) {
      return d.getMonth() === startDate.getMonth() &&
             d.getFullYear() === startDate.getFullYear();
    }

    if (!startDate && endDate) {
      return d.getMonth() === endDate.getMonth() &&
             d.getFullYear() === endDate.getFullYear();
    }

    return true;
  });
}

// =====================
// STATUS COUNT (CHART 2)
// =====================
export function countStatus(data) {
  const result = {
    hadir: 0,
    izin: 0,
    sakit: 0,
    cuti: 0,
  };

  data.forEach(item => {
    if (result[item.status] !== undefined) {
      result[item.status]++;
    }
  });

  return result;
}

// =====================
// DEFAULT BULAN SEKARANG
// =====================
export function getCurrentMonthData(data) {
  const now = new Date();

  return data.filter(item => {
    if (!item.rawDate) return false;

    const d = new Date(item.rawDate);
    return d.getMonth() === now.getMonth() &&
           d.getFullYear() === now.getFullYear();
  });
}