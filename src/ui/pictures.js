/**
 * Обʼємні ілюстрації замість системних емодзі.
 *
 * У даних (src/data/) картинки й далі записані звичайними емодзі: '🐟'.
 * picture('🐟') повертає розмітку тієї самої картинки, але як обʼємного малюнка
 * з src/assets/pics/ (Fluent Emoji, MIT). Вона однакова на всіх компʼютерах і працює без інтернету.
 *
 * Немає файлу для емодзі? Нічого страшного: покажеться звичайний емодзі.
 * Додати файл: src/assets/pics/<код>.webp, де <код> — результат codeOf('🐟') → '1f41f'.
 */
import { ART } from './art.js';
import { personFrom } from './people.js';
import { escapeHTML } from '../core/dom.js';

const files = import.meta.glob('../assets/pics/*.webp', { eager: true, import: 'default' });
const PICS = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url])
);

/**
 * Картинки, які вже завантажились. Нову картинку вантажимо, коли її видно (loading="lazy"),
 * а показану раніше малюємо одразу, щоб вона не блимала, коли завдання оновлюється.
 */
const shown = new Set();
if (typeof document !== 'undefined') {
  document.addEventListener('load', e => { if (e.target instanceof HTMLImageElement) shown.add(e.target.getAttribute('src')); }, true);
}

/** '🐻‍❄️' → '1f43b-200d-2744' (без службового символу FE0F). */
export const codeOf = str =>
  [...str].map(ch => ch.codePointAt(0).toString(16)).filter(code => code !== 'fe0f').join('-');

/** Розбити рядок на окремі видимі символи: '🔵➕🟡' → ['🔵', '➕', '🟡']. */
export function graphemes(str) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return [...new Intl.Segmenter('uk', { granularity: 'grapheme' }).segment(str)].map(s => s.segment);
  }
  return [...str];
}

export const hasPicture = str => str in ART || !!personFrom(str) || codeOf(str) in PICS;

function one(symbol) {
  if (ART[symbol]) return `<span class="pic">${ART[symbol]()}</span>`;
  const src = PICS[codeOf(symbol)];
  return src ? `<img class="pic" src="${src}" alt="" draggable="false"${src.startsWith('data:') || shown.has(src) ? '' : ' loading="lazy"'} />` : escapeHTML(symbol);
}

/**
 * Картинка (або кілька поспіль) розміром з поточний шрифт. Усе, що не має малюнка
 * (цифри, літери), лишається текстом.
 * @param {string} str
 */
export function picture(str) {
  if (!str) return '';
  if (ART[str]) return one(str);
  const person = personFrom(str);
  if (person) return `<span class="pic">${person}</span>`;
  return graphemes(str).map(one).join('');
}
