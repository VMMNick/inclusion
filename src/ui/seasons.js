/**
 * Пори року на тлі: сніг, пелюстки, листочки або осіннє листя повільно падають за сторінкою.
 * Спершу — пора року за календарем. Кнопка в налаштуваннях перемикає її або вимикає.
 * Разом з усіма рухами зникає, коли «✨ Ефекти» вимкнено чи система просить «менше руху».
 */
import { $, htmlToElement } from '../core/dom.js';
import { sounds } from '../core/audio.js';
import { load, store } from '../core/storage.js';
import { picture } from './pictures.js';

const flake = '<svg viewBox="-10 -10 20 20"><g stroke="#9DC3E6" stroke-width="1.5" stroke-linecap="round">' +
  [0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0-9V9M-3-7L0-4L3-7M-3 7L0 4L3 7"/>`).join('') + '</g></svg>';
const leaf = (color, vein) => `<svg viewBox="-10 -10 20 20"><path d="M0-9Q9-2 0 9Q-9-2 0-9z" fill="${color}"/><path d="M0-6V9" stroke="${vein}" stroke-width="1"/></svg>`;

export const SEASONS = [
  { id: 'winter', icon: '❄️', label: 'Тло: зима',  months: [11, 0, 1], items: [flake] },
  { id: 'spring', icon: '🌸', label: 'Тло: весна', months: [2, 3, 4],  items: [leaf('#F6CBDA', '#EFB3C8'), leaf('#FBE3EB', '#F3C6D5')] },
  { id: 'summer', icon: '☀️', label: 'Тло: літо',  months: [5, 6, 7],  items: [leaf('#CDE7B8', '#A9CF8E'), leaf('#BFE3C8', '#97CBA6')] },
  { id: 'autumn', icon: '🍂', label: 'Тло: осінь', months: [8, 9, 10], items: [leaf('#F0BE7E', '#D79A52'), leaf('#E8A27C', '#C97F58'), leaf('#EFD584', '#D3B257')] },
  { id: 'off',    icon: '⬜', label: 'Тло: просте', months: [],        items: [] }
];

export const seasonForMonth = month => SEASONS.find(s => s.months.includes(month));

const COUNT = 16;

export function mountSeasons(now = new Date()) {
  const layer = htmlToElement('<div id="season" aria-hidden="true"></div>');
  document.body.append(layer);
  const btn = $('#season-toggle');
  // Вибір дитини, а якщо його не було — пора року за календарем
  const saved = SEASONS.find(s => s.id === load('settings').season);
  let index = SEASONS.indexOf(saved || seasonForMonth(now.getMonth()));

  function render() {
    const s = SEASONS[index];
    layer.innerHTML = s.items.length ? Array.from({ length: COUNT }, (_, i) => {
      const size = 14 + ((i * 7) % 5) * 4;
      return `<i style="left:${(i * 61.8) % 100}%;width:${size}px;height:${size}px;opacity:${0.2 + (i % 4) * 0.06};animation-duration:${20 + (i % 6) * 4}s;animation-delay:${-i * 3.1}s">${s.items[i % s.items.length]}</i>`;
    }).join('') : '';
    $('#season-icon').innerHTML = picture(s.icon);
    $('#season-label').textContent = s.label;
    btn.setAttribute('aria-label', `${s.label}. Натисни, щоб змінити`);
  }
  btn.addEventListener('click', () => {
    index = (index + 1) % SEASONS.length;
    store('settings', { ...load('settings'), season: SEASONS[index].id });
    sounds.toggle();
    render();
  });
  render();
}
