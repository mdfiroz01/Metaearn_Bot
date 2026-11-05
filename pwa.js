// EarnerApp — PWA: service worker, install prompt, splash, offline indicator
(function () {
  const $ = id => document.getElementById(id);
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  let deferred = null;

  // Splash
  const hideSplash = () => { const s = $('splash'); if (s) { s.classList.add('done'); setTimeout(() => s.remove(), 600); } };
  window.addEventListener('load', () => setTimeout(hideSplash, 700));
  setTimeout(hideSplash, 4000);

  // Service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }

  // Install prompt (Android / desktop Chrome / Edge)
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferred = e;
    try { if (!localStorage.getItem('pwa-dismissed')) setTimeout(() => $('install-banner')?.classList.add('show'), 2500); } catch (_) { $('install-banner')?.classList.add('show'); }
  });
  window.installApp = async function () {
    if (deferred) {
      deferred.prompt();
      await deferred.userChoice.catch(() => {});
      deferred = null; $('install-banner')?.classList.remove('show');
    } else if (isIOS) {
      $('ios-guide')?.classList.add('show');
    } else {
      alert('ব্রাউজারের মেনু (⋮) থেকে "Install app" বা "Add to Home screen" চাপুন।');
    }
  };
  window.dismissInstall = function () {
    $('install-banner')?.classList.remove('show');
    try { localStorage.setItem('pwa-dismissed', '1'); } catch (_) {}
  };
  window.addEventListener('appinstalled', () => { $('install-banner')?.classList.remove('show'); deferred = null; });

  // iOS has no install event: show the banner once with instructions
  if (isIOS && !isStandalone()) {
    let d = false; try { d = !!localStorage.getItem('pwa-dismissed'); } catch (_) {}
    if (!d) window.addEventListener('load', () => setTimeout(() => $('install-banner')?.classList.add('show'), 3000));
  }
  if (isStandalone()) document.querySelectorAll('.install-only-browser').forEach(el => el.remove());

  // Offline / online toast
  const toast = $('net-toast');
  const net = () => { if (!toast) return; toast.textContent = navigator.onLine ? 'ইন্টারনেট ফিরে এসেছে' : 'ইন্টারনেট সংযোগ নেই'; toast.style.background = navigator.onLine ? '#10b981' : '#ef4444'; toast.classList.add('show'); if (navigator.onLine) setTimeout(() => toast.classList.remove('show'), 1800); };
  addEventListener('offline', net); addEventListener('online', net);

  // Block pinch-zoom / double-tap zoom like a native app
  document.addEventListener('gesturestart', e => e.preventDefault());
})();
