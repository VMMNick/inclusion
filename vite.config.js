import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const pkg = JSON.parse(read('./package.json'));
const PUBLIC_FILES = ['manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

/** dist/sw.js: перелік усіх файлів сайту для роботи без інтернету. */
const serviceWorker = () => ({
  name: 'logic-lab-service-worker',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    // Голос великий, тому зберігаємо його лише тоді, коли дитина слухає або вчитель натиснув «Зберегти»
    const all = [...Object.keys(bundle), ...PUBLIC_FILES].sort();
    const files = all.filter(f => !f.endsWith('.mp3'));
    const voice = all.filter(f => f.endsWith('.mp3'));
    const hash = createHash('sha256').update(all.join()).update(String(bundle['index.html']?.source));
    const source = read('./build/service-worker.js')
      .replace('__FILES__', () => JSON.stringify(files))
      .replace('__VOICE_FILES__', () => JSON.stringify(voice))
      .replace('__VERSION__', () => `${pkg.version}-${hash.digest('hex').slice(0, 8)}`);
    this.emitFile({ type: 'asset', fileName: 'sw.js', source });
  }
});

/** Версія одним файлом: інша назва й без посилань на файли, яких поруч не буде. */
const portableFile = name => ({
  name: 'logic-lab-portable',
  enforce: 'post',
  transformIndexHtml: html => html.replace(/\s*<link rel="(manifest|apple-touch-icon)"[^>]*>/g, ''),
  generateBundle(_, bundle) { bundle['index.html'].fileName = name; }
});

// `npm run build` робить три збірки в dist/:
//   index.html + assets/ — сайт: відкривається швидко й працює без інтернету після першого візиту;
//   logic-lab.html       — усе в ОДНОМУ файлі: для флешки або комп'ютера без інтернету;
//   logic-lab-voice.html — те саме із записаним голосом (значно більший файл).
export default defineConfig(({ mode }) => {
  const voice = mode === 'voice';
  const single = mode === 'single' || voice;
  return {
    base: './',
    plugins: single ? [viteSingleFile(), portableFile(voice ? 'logic-lab-voice.html' : 'logic-lab.html')] : [serviceWorker()],
    // Версія з package.json показується у футері
    define: { __APP_VERSION__: JSON.stringify(pkg.version), __VOICE__: JSON.stringify(mode !== 'single') },
    publicDir: single ? false : 'public',
    build: {
      outDir: 'dist',
      emptyOutDir: !single,
      // На сайті картинки — окремі файли: завантажуються лише ті, що на екрані
      ...(single ? {} : { assetsInlineLimit: 0 })
    },
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.test.js']
    }
  };
});
