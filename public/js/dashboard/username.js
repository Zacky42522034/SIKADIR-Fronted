function loadUserData() {
  try {
    let userName = "John Doe";

    // 🔥 ambil dari localStorage (utama)
    const userRaw = localStorage.getItem("user");

    if (userRaw) {
      const user = JSON.parse(userRaw);
      userName = user?.name || userName;
    } 
    // 🔁 fallback sessionStorage
    else {
      const sessionName = sessionStorage.getItem("username");
      if (sessionName) userName = sessionName;
    }

    // 🎯 ambil semua element sekaligus
    const elements = [
      document.getElementById("userName"),
      document.getElementById("headerUserName"),
      document.getElementById("welcomeName"),
    ];

    // 🖊️ isi semua yang ada
    elements.forEach((el) => {
      if (el) el.textContent = userName;
    });

    console.log("👤 USERNAME RENDERED:", userName);

  } catch (err) {
    console.error("❌ loadUserData error:", err);
  }
}

// pastikan DOM sudah siap
document.addEventListener("DOMContentLoaded", loadUserData);