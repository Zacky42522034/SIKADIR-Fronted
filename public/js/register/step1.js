// step1.js - Data diri form handling

document.addEventListener('DOMContentLoaded', () => {
    const nextButton = document.getElementById('nextToStep2');
    
    if (nextButton) {
        nextButton.addEventListener('click', validateAndProceed);
    }
});

function validateAndProceed() {
    // Get form values
    const nama = document.getElementById('nama').value.trim();
    const telepon = document.getElementById('telepon').value.trim();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    
    // Validate all fields are filled
    if (!nama || !telepon || !email || !password) {
        showError('Semua field harus diisi!');
        return false;
    }
    
    // Validate password length
    if (password.length < 6) {
        showError('Password minimal 6 karakter!');
        return false;
    }
    
    // Validate phone number
    const phoneRegex = /^[0-9]{10,13}$/;
    if (!phoneRegex.test(telepon.replace(/\s/g, ''))) {
        showError('Nomor telepon harus terdiri dari 10-13 digit angka!');
        return false;
    }
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError('Email tidak valid!');
        return false;
    }
    
    // Save form data
    window.App.formData = { nama, telepon, email, password };
    
    // Move to step 2
    window.goToStep(2);
    
    // Trigger camera start
    const event = new CustomEvent('startCamera');
    document.dispatchEvent(event);
    
    return true;
}

function showError(message) {
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: message,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
    });
}