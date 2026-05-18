// step2.js - Camera handling and photo capture

document.addEventListener('DOMContentLoaded', () => {
    // Camera buttons
    const captureBtn = document.getElementById('captureBtn');
    const backBtn = document.getElementById('backFromStep2');
    const retakeBtn = document.getElementById('retakeBtn');
    const nextBtn = document.getElementById('nextToStep3');
    
    if (captureBtn) captureBtn.addEventListener('click', capturePhoto);
    if (backBtn) backBtn.addEventListener('click', () => window.goToStep(1));
    if (retakeBtn) retakeBtn.addEventListener('click', retakePhoto);
    if (nextBtn) nextBtn.addEventListener('click', proceedToReview);
    
    // Start camera when entering step 2
    document.addEventListener('startCamera', startCamera);
    
    // Handle step changes
    document.addEventListener('stepChanged', (e) => {
        if (e.detail.step === 2 && !window.App.capturedPhotoData) {
            startCamera();
        }
    });
});

async function startCamera() {
    try {
        // Stop existing stream
        if (window.App.stream) {
            window.stopCamera();
        }
        
        const constraints = {
            video: {
                facingMode: 'user',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        };
        
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        window.App.stream = stream;
        window.App.isCameraActive = true;
        
        if (window.DOM.video) {
            window.DOM.video.srcObject = stream;
            await window.DOM.video.play();
        }
        
        // Reset UI if coming from retake
        if (window.DOM.capturedPhoto) {
            window.DOM.capturedPhoto.classList.add('hidden');
            window.DOM.capturedPhoto.style.backgroundImage = '';
        }
        if (window.DOM.video) {
            window.DOM.video.classList.remove('hidden');
        }
        if (window.DOM.cameraControls && window.DOM.photoControls) {
            window.DOM.cameraControls.classList.remove('hidden');
            window.DOM.photoControls.classList.add('hidden');
        }
        
    } catch (err) {
    }
}

function capturePhoto() {
    const video = window.DOM.video;
    const canvas = window.DOM.canvas;
    
    if (!video || !video.videoWidth || !video.videoHeight) {
        alert('Kamera belum siap, silakan tunggu sebentar.');
        return;
    }
    
    // Add flash effect
    const flashDiv = document.createElement('div');
    flashDiv.className = 'absolute inset-0 bg-white flash rounded-full pointer-events-none';
    if (video.parentElement) {
        video.parentElement.appendChild(flashDiv);
        setTimeout(() => flashDiv.remove(), 200);
    }
    
    // Set canvas dimensions
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    
    // Draw video frame with mirror effect
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
    // Save captured photo
    window.App.capturedPhotoData = canvas.toDataURL('image/jpeg', 0.9);
    
    // Show captured photo
    if (window.DOM.capturedPhoto) {
        window.DOM.capturedPhoto.style.backgroundImage = `url(${window.App.capturedPhotoData})`;
        window.DOM.capturedPhoto.classList.remove('hidden');
    }
    
    // Hide video, show captured photo
    if (window.DOM.video) {
        window.DOM.video.classList.add('hidden');
    }
    
    // Switch controls
    if (window.DOM.cameraControls && window.DOM.photoControls) {
        window.DOM.cameraControls.classList.add('hidden');
        window.DOM.photoControls.classList.remove('hidden');
    }
}

function retakePhoto() {
    // Clear captured photo
    window.App.capturedPhotoData = null;
    
    if (window.DOM.capturedPhoto) {
        window.DOM.capturedPhoto.classList.add('hidden');
        window.DOM.capturedPhoto.style.backgroundImage = '';
    }
    
    // Show video again
    if (window.DOM.video) {
        window.DOM.video.classList.remove('hidden');
    }
    
    // Switch controls back
    if (window.DOM.cameraControls && window.DOM.photoControls) {
        window.DOM.cameraControls.classList.remove('hidden');
        window.DOM.photoControls.classList.add('hidden');
    }
    
    // Restart camera if needed
    if (!window.App.stream || !window.App.stream.active) {
        startCamera();
    }
}

function proceedToReview() {
    if (!window.App.capturedPhotoData) {
        alert('Silakan ambil foto terlebih dahulu!');
        return;
    }
    
    // Update review data
    window.updateReviewData();
    
    // Go to step 3
    window.goToStep(3);
}