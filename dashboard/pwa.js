// =========================================================
// PWA INSTALL HELPER
// =========================================================

let deferredPrompt = null;

// ✅ Sajili service worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/dashboard/sw.js')
            .then(registration => {
                console.log('✅ Service Worker registered:', registration.scope);
            })
            .catch(err => {
                console.log('❌ Service Worker registration failed:', err);
            });
    });
}

// ✅ Catch install prompt
window.addEventListener('beforeinstallprompt', (e) => {
    console.log('✅ Install prompt ready');
    e.preventDefault();
    deferredPrompt = e;
    
    // Onyesha install button
    showInstallButton();
});

// ✅ Onyesha install button
function showInstallButton() {
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) {
        btn.style.display = 'flex';
    }
}

// ✅ Bonyeza install button
async function installPWA() {
    if (!deferredPrompt) {
        showToast('App tayari ime-install au browser haijaunga mkono', 'info');
        return;
    }
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
        console.log('✅ User accepted install');
        showToast('✅ App ime-install!', 'success');
    } else {
        console.log('❌ User dismissed install');
    }
    
    deferredPrompt = null;
    
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'none';
}

// ✅ App installed
window.addEventListener('appinstalled', () => {
    console.log('✅ PWA installed');
    deferredPrompt = null;
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'none';
});

// ✅ Angalia kama app ime-install
if (window.matchMedia('(display-mode: standalone)').matches) {
    console.log('✅ Running as PWA');
    document.body.classList.add('pwa-mode');
}