const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = new FormData();

    formData.append("name", document.getElementById("name").value);
    formData.append("email", document.getElementById("email").value);
    formData.append("message", document.getElementById("message").value);

    try {

        // =========================
        // LOADING ALERT
        // =========================
        Swal.fire({
            title: 'Mengirim...',
            text: 'Mohon tunggu sebentar',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const response = await fetch(
            "http://127.0.0.1:5000/api/send-email",
            {
                method: "POST",
                body: formData
            }
        );

        const result = await response.json();

        // tutup loading
        Swal.close();

        // =========================
        // SUCCESS
        // =========================
        if (result.success) {

            Swal.fire({
                icon: 'success',
                title: 'Berhasil',
                text: 'Email berhasil dikirim',
                confirmButtonColor: '#dc2626'
            });

            contactForm.reset();

        } else {

            // =========================
            // ERROR RESPONSE
            // =========================
            Swal.fire({
                icon: 'error',
                title: 'Gagal',
                text: result.error || 'Terjadi kesalahan',
                confirmButtonColor: '#dc2626'
            });
        }

    } catch (error) {

        console.error(error);

        // =========================
        // SERVER ERROR
        // =========================
        Swal.fire({
            icon: 'error',
            title: 'Server Error',
            text: 'Tidak dapat terhubung ke server',
            confirmButtonColor: '#dc2626'
        });
    }
});