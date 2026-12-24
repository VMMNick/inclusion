/**
 * Робота без інтернету: після першого відкриття сайту service worker зберігає всі файли на пристрої.
 * У версії одним файлом (logic-lab.html) усе вже вбудовано, тож там він не потрібен.
 */
export function registerOffline() {
  if (!import.meta.env.PROD || import.meta.env.MODE !== 'production') return;
  if (!('serviceWorker' in navigator) || !window.location.protocol.startsWith('http')) return;
  // Після завантаження сторінки, щоб не сповільнювати її відкриття
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
