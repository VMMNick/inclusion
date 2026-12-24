/**
 * Обʼємні ілюстрації замість системних емодзі.
 *
 * У даних (src/data/) картинки й далі записані звичайними емодзі: '🐟'.
 * picture('🐟') повертає розмітку тієї самої картинки, але як обʼємного малюнка
 * з src/assets/pics/ (Fluent Emoji, MIT). Вона однакова на всіх компʼютерах і працює без інтернету.
 *
 * Немає файлу для емодзі? Нічого страшного: покажеться звичайний емодзі.
 * Додати файл: src/assets/pics/<код>.webp, де <код> — результат codeOf('🐟') → '1f41f'.
 *
 * Для частини картинок є ще й справжні фото (src/assets/photos/, той самий код). Де їх показувати, вирішує
 * pictureFor(список): фото беремо, лише коли воно є для ВСЬОГО списку, щоб жодна картинка не вирізнялась.
 */
import { ART } from './art.js';
import { personFrom } from './people.js';
import { escapeHTML } from '../core/dom.js';

const files = import.meta.glob('../assets/pics/*.webp', { eager: true, import: 'default' });
const photoFiles = import.meta.glob('../assets/photos/*.webp', { eager: true, import: 'default' });
const byCode = found => Object.fromEntries(
  Object.entries(found).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url])
);
const PICS = byCode(files);
const PHOTOS = byCode(photoFiles);

/** Вигляд картинок: 'photo' — справжні фото там, де вони є; 'drawn' — лише малюнки (налаштування). */
let style = 'photo';
export const hasPhoto = str => codeOf(str) in PHOTOS;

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

export const hasPicture = str => str in ART || !!personFrom(str) || codeOf(str) in PICS || hasPhoto(str);

function one(symbol) {
  if (ART[symbol]) return `<span class="pic">${ART[symbol]()}</span>`;
  return image(symbol, PICS[codeOf(symbol)] || PHOTOS[codeOf(symbol)]);
}

function image(symbol, src, cls = 'pic') {
  return src ? `<img class="${cls}" src="${src}" alt="" draggable="false"${src.startsWith('data:') || shown.has(src) ? '' : ' loading="lazy"'} />` : escapeHTML(symbol);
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

/** Файл для картинки, у якої є фото. Якщо малюнка немає (автобус, рюкзак), фото показуємо завжди. */
const sourceOf = code => (style === 'photo' || !PICS[code] ? PHOTOS[code] : PICS[code]);

/**
 * Одна картинка як фото, якщо воно є; інакше малюнок.
 * @param {string} str
 */
export function photoPicture(str) {
  if (!str || !hasPhoto(str)) return picture(str);
  const code = codeOf(str);
  return image(str, sourceOf(code), 'pic pic-photo').replace('<img ', `<img data-pic="${code}" `);
}

/** Перемкнути вигляд: картинки, які вже на екрані, змінюються на місці, тож завдання не починається спочатку. */
export function setPictureStyle(value) {
  style = value === 'drawn' ? 'drawn' : 'photo';
  document.querySelectorAll('img[data-pic]').forEach(img => { img.src = sourceOf(img.dataset.pic); });
}

/**
 * Як малювати список картинок, що стоять поруч: усі — фото або всі — малюнки.
 * @param {string[]} list
 * @returns {(str: string) => string}
 */
export const pictureFor = list => (list.length && list.every(hasPhoto) ? photoPicture : picture);
