import { StreamFlowPlayer } from './modules/Player.js';

document.addEventListener('DOMContentLoaded', () => {
    window.streamFlow = new StreamFlowPlayer();

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(() => console.log('Service Worker Registered'))
            .catch((e) => console.warn('SW Registration failed', e));
    }
});

let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const installBtn = document.getElementById('installBtn');
    if (installBtn) installBtn.style.display = 'flex';
});

window.addEventListener('appinstalled', () => {
    const installBtn = document.getElementById('installBtn');
    if (installBtn) installBtn.style.display = 'none';
    deferredPrompt = null;
});

export const getInstallPrompt = () => deferredPrompt;
export const clearInstallPrompt = () => deferredPrompt = null;
