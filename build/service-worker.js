/**
 * Шаблон service worker. vite.config.js підставляє перелік файлів і створює dist/sw.js.
 *  • Сторінка: спершу інтернет (щоб оновлення приходили одразу), без нього — збережена копія.
 *  • Решта файлів має унікальні імена, тому беремо їх із памʼяті.
 */
const FILES = __FILES__;
/** Записаний голос: зберігаємо, коли його вперше слухають, і переносимо в нову версію. */
const VOICE = __VOICE_FILES__;
const PREFIX = 'logic-lab-';
const CACHE = PREFIX + '__VERSION__';
const PAGE_WAIT_MS = 4000;
/** Деякі сервери додають «Vary: Origin», і без цього збережений файл не знайшовся б. */
const ANY = { ignoreVary: true };

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const queue = [...FILES];
    const worker = async () => {
      for (let file = queue.shift(); file; file = queue.shift()) {
        const hashed = file.startsWith('assets/');
        // Незмінені файли беремо з копії попередньої версії, щоб не завантажувати їх знову
        const saved = hashed && await caches.match(file, ANY);
        const response = saved || await fetch(file, { cache: hashed ? 'default' : 'no-cache' });
        if (!response.ok) throw new Error(`${file}: ${response.status}`);
        await cache.put(file, response);
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    for (const file of VOICE) {
      const saved = await caches.match(file, ANY);
      if (saved) await cache.put(file, saved);
    }
  })());
});

// Нова версія вмикається, коли закрито всі вкладки зі старою, тож урок не перерветься
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)));
    // Перше відкриття сайту: сторінка ще без service worker, а голос уже треба зберігати
    await self.clients.claim();
  })());
});

async function page(request) {
  const saved = await caches.open(CACHE).then(c => c.match('index.html'));
  if (!saved) return fetch(request);
  const late = new Promise(resolve => setTimeout(resolve, PAGE_WAIT_MS, saved));
  return Promise.race([fetch(request).then(r => (r.ok ? r : saved)).catch(() => saved), late]);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const home = new URL('./', self.location).pathname;
  if (request.mode === 'navigate') {
    if (url.pathname === home || url.pathname === `${home}index.html`) event.respondWith(page(request));
    return;
  }
  event.respondWith(caches.match(request, ANY).then(async saved => {
    if (saved) return saved;
    const response = await fetch(request);
    if (response.ok && VOICE.some(file => url.pathname === home + file)) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
    }
    return response;
  }));
});
