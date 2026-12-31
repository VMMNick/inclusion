/**
 * Власні завдання вчителя: запитання з 2–4 відповідями. Без програмування: їх складають у «Для вчителя».
 *  • Зберігаються на цьому пристрої (localStorage).
 *  • У посиланні на урок передається текст і картинки з набору. Власні фото в посилання не вміщаються:
 *    їх переносять файлом.
 * Дані з посилання чи файлу пише хтось інший, тому cleanOwn() лишає тільки відоме й обрізає довге.
 */
import { load, store } from './storage.js';

export const LIMITS = { tasks: 20, prompt: 160, label: 40, options: 4, photo: 60000 };

/** Фото, які зробив сам застосунок (стиснуті), і нічого іншого. */
const isPhoto = v => typeof v === 'string' && v.length <= LIMITS.photo && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v);
const text = (v, max) => (typeof v === 'string' ? [...v.replace(/\s+/g, ' ').trim()].slice(0, max).join('') : '');
/** Одна картинка-емодзі з набору */
const symbol = v => (typeof v === 'string' && v.length <= 24 && !/[<>&"'\s]/.test(v) ? v : '');

/**
 * @typedef {{ prompt: string, pic: string, photo: string, options: { label: string, pic: string, photo: string }[], correct: number }} OwnTask
 * @param {unknown} raw
 * @returns {OwnTask[]}
 */
export function cleanOwn(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, LIMITS.tasks).flatMap(t => {
    if (!t || typeof t !== 'object' || !Array.isArray(t.options)) return [];
    const picked = t.options[t.correct];
    const options = t.options.slice(0, LIMITS.options)
      .map(o => ({ from: o, label: text(o?.label, LIMITS.label), pic: symbol(o?.pic), photo: isPhoto(o?.photo) ? o.photo : '' })).filter(o => o.label);
    const correct = options.findIndex(o => o.from === picked);
    const prompt = text(t.prompt, LIMITS.prompt);
    if (!prompt || options.length < 2 || correct < 0) return [];
    return [{ prompt, pic: symbol(t.pic), photo: isPhoto(t.photo) ? t.photo : '', options: options.map(({ from, ...o }) => o), correct }];
  });
}

const toBase64 = str => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64 = str => new TextDecoder().decode(Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

/** Для посилання: [[запитання, картинка, номер правильної, відповідь, картинка, …], …], без фото. */
export const encodeOwn = tasks => toBase64(JSON.stringify(tasks.map(t => [t.prompt, t.pic, t.correct, ...t.options.flatMap(o => [o.label, o.pic])])));

/** @returns {OwnTask[]} порожній список, якщо посилання зіпсоване */
export function decodeOwn(code) {
  try {
    const rows = JSON.parse(fromBase64(String(code)));
    return cleanOwn(Array.isArray(rows) ? rows.filter(Array.isArray).map(([prompt, pic, correct, ...rest]) => ({
      prompt, pic, correct, options: Array.from({ length: Math.ceil(rest.length / 2) }, (_, i) => ({ label: rest[i * 2], pic: rest[i * 2 + 1] }))
    })) : []);
  } catch {
    return [];
  }
}

export const hasPhotos = tasks => tasks.some(t => t.photo || t.options.some(o => o.photo));

/** Поточні власні завдання: з посилання вчителя або з цього пристрою. */
export const own = { /** @type {OwnTask[]} */ tasks: [], fromLink: false };

export function loadOwn(code = '') {
  const linked = code ? decodeOwn(code) : [];
  own.fromLink = linked.length > 0;
  own.tasks = own.fromLink ? linked : cleanOwn(load('own').tasks);
}

/** @returns {boolean} чи вдалося зберегти (памʼять браузера обмежена) */
export function saveOwn(tasks) {
  own.tasks = cleanOwn(tasks);
  own.fromLink = false;
  store('own', { tasks: own.tasks });
  return cleanOwn(load('own').tasks).length === own.tasks.length;
}
