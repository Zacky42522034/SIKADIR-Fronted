document.addEventListener("DOMContentLoaded", () => {
            let user = null;
            const role = localStorage.getItem("role");

            // =========================
            // SAFE PARSE USER
            // =========================
            try {
                user = JSON.parse(localStorage.getItem("user"));
            } catch (e) {
                user = null;
            }

            // =========================
            // BELUM LOGIN
            // =========================
            if (!user || !role) {
                window.location.replace("/login");
                return;
            }

            // =========================
            // BUKAN ADMIN
            // =========================
            if (role !== "admin") {
                localStorage.removeItem("user");
                localStorage.removeItem("role");
                localStorage.removeItem("token");

                window.location.replace("/login");
                return;
            }

            // =========================
            // ADMIN VALID
            // =========================
            // console.log("ADMIN LOGIN:", user);
        });

        // =========================
        // GLOBAL LOGOUT (WAJIB DI LUAR)
        // =========================
        function logoutAdmin() {
            localStorage.removeItem("user");
            localStorage.removeItem("role");
            localStorage.removeItem("token");

            window.location.href = "/login";
        }
        window.logoutAdmin = logoutAdmin;