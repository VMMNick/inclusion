/**
 * Анімовані сцени до задачок.
 *
 * Сцену описують даними (поле scene у задачці, src/data/quizzes/…):
 *   scene: {
 *     bg: 'room',                     фон із backgrounds.js
 *     actors: ['🐟 50 60 24 float'],   видно завжди
 *     before: [...],                  лише поки задачку не розвʼязано
 *     after: [...],                   зʼявляються після правильної відповіді
 *     bgAfter: 'sea',                 фон після правильної відповіді
 *     card: { … }                     екран із повідомленням, новиною чи паролем (cards.js)
 *   }
 *
 * Дійова особа — рядок «картинка X Y розмір рух», числа — у відсотках:
 * X і Y — центр, розмір — від ширини сцени. Далі необовʼязково: затримка в секундах, flip (віддзеркалити).
 * Замість картинки можна написати текст; пробіл у ньому — підкреслення: 'Привіт,_друже! 50 20 8 none'.
 *
 * Для екранного читача сцена прихована (крім тексту картки), тому зміст має бути і в питанні.
 * Важливо: сцена не має підказувати відповідь. Усе, що її видає, пишіть у after / bgAfter.
 */
import { BACKGROUNDS } from './backgrounds.js';
import { cardHTML } from './cards.js';
import { picture, photoPicture, hasPicture, graphemes } from '../pictures.js';
import { uid } from '../art.js';
import { escapeHTML } from '../../core/dom.js';

export const MOTIONS = ['none', 'float', 'sway', 'bounce', 'swim', 'drive', 'fly', 'spin', 'pulse', 'shake', 'grow',
  'rise', 'fall', 'orbit', 'wave', 'breathe', 'walk', 'nod', 'twinkle', 'drop'];

/** Розібрати опис дійової особи. Чиста функція — її перевіряють тести. */
export function parseActor(line) {
  const [what, x, y, size, motion = 'none', ...rest] = line.trim().split(/\s+/);
  const delay = rest.find(token => !Number.isNaN(Number(token)));
  return { what, x: Number(x), y: Number(y), size: Number(size), motion, delay: Number(delay || 0), flip: rest.includes('flip') };
}

function actorHTML(line, entering) {
  const a = parseActor(line);
  const isPic = graphemes(a.what).every(hasPicture) || hasPicture(a.what);
  const inner = isPic ? photoPicture(a.what) : `<b class="actor-text">${escapeHTML(a.what.replace(/_/g, ' '))}</b>`;
  return `<span class="actor ${entering ? 'actor-in' : ''}" style="left:${a.x}%;top:${a.y}%;font-size:${a.size}cqw">
      <span class="mv mv-${a.motion}" style="animation-delay:${a.delay ? -a.delay : 0}s"><span class="${a.flip ? 'actor-flip' : ''}">${inner}</span></span></span>`;
}

const bgHTML = (name, entering) =>
  `<svg class="scene-bg ${entering ? 'scene-bg-in' : ''}" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(BACKGROUNDS[name] || BACKGROUNDS.plain)(uid())}</svg>`;

/** Сцена задачки. solved — чи її вже розвʼязано. */
export function sceneHTML(scene, solved = false) {
  const actors = [...(scene.actors || []), ...(solved ? [] : scene.before || [])];
  return `<div class="scene">${bgHTML(solved && scene.bgAfter ? scene.bgAfter : scene.bg)}
      <div class="scene-actors" aria-hidden="true">${actors.map(a => actorHTML(a, false)).join('')}
      ${solved ? (scene.after || []).map(a => actorHTML(a, true)).join('') : ''}</div>${scene.card ? cardHTML(scene.card, solved) : ''}</div>`;
}
