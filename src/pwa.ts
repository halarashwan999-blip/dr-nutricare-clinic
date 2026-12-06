export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    __installPrompt?: InstallPromptEvent | null;
  }
}

// Chrome fires this before React mounts, so it is captured here at module load.
window.__installPrompt = null;

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  window.__installPrompt = event as InstallPromptEvent;
  window.dispatchEvent(new Event('nutricare:install-available'));
});

export function installPrompt(): InstallPromptEvent | null {
  return window.__installPrompt ?? null;
}

// The app is only registered on the published site, never in local development.
export function registerServiceWorker() {
  if (!import.meta.env.PROD) return;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

  const start = () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then((registration) => {
      // Ask for a fresh worker when the app comes back to the foreground, so an
      // installed copy picks up a new deploy without the patient doing anything.
      const refresh = () => {
        if (document.visibilityState === 'visible') void registration.update();
      };
      document.addEventListener('visibilitychange', refresh);
    }).catch(() => {});
  };

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
