/**
 * «Сад успіхів»: за кожне виконане завдання виростає рослина. Сад зберігається на пристрої.
 * Місце й вид рослини залежать лише від порядку виконання та ключа завдання, тож сад передбачуваний.
 * Після кількох рослин прилітають гості: метелик, бджілка, пташка.
 */
import { $ } from '../../core/dom.js';
import { on } from '../../core/events.js';
import { session } from '../../core/session.js';
import { picture } from '../../ui/pictures.js';
import { BACKGROUNDS } from '../../ui/scene/backgrounds.js';
import { uid } from '../../ui/art.js';

export const PLANTS = [
  { emoji: '🌷', name: 'тюльпан' }, { emoji: '🌻', name: 'соняшник' }, { emoji: '🌳', name: 'дуб' },
  { emoji: '🌹', name: 'троянда' }, { emoji: '🍄', name: 'грибочок' }, { emoji: '🌼', name: 'ромашка' },
  { emoji: '🌲', name: 'ялинка' }, { emoji: '🌺', name: 'мальва' }, { emoji: '🪻', name: 'гіацинт' },
  { emoji: '🌾', name: 'пшениця' }, { emoji: '🍀', name: 'конюшина' }, { emoji: '🌸', name: 'сакура' }
];
const SIZE = { '🌳': 15, '🌲': 14, '🌻': 11, '🌾': 9, '🍄': 6, '🍀': 6 };
const GUESTS = [
  { from: 3, emoji: '🦋', x: 22, y: 34, size: 5 }, { from: 6, emoji: '🐝', x: 58, y: 40, size: 4 },
  { from: 10, emoji: '🐦', x: 74, y: 22, size: 5 }, { from: 15, emoji: '🐞', x: 40, y: 88, size: 3.4 },
  { from: 20, emoji: '🐿️', x: 8, y: 84, size: 6 }, { from: 25, emoji: '🌈', x: 50, y: 22, size: 16 }
];

const order = () => [...session.garden];

/** Рослина завдання: за чергою виконання, щоб сусідні рослини були різні. */
export function plantFor(key, keys = order()) {
  const i = Math.max(0, keys.indexOf(key));
  return PLANTS[i % PLANTS.length];
}

/** Місце i-ї рослини, у відсотках. Рослини розходяться по всій ширині й трьох рядах. */
export function plantSpot(i) {
  const x = 6 + ((i * 61.8) % 88);
  const row = i % 3;
  return { x, y: 72 + row * 11, scale: 0.85 + row * 0.14 };
}

export function gardenHTML({ big = false, newest = null } = {}) {
  const keys = order();
  const plants = keys.map((key, i) => ({ key, ...plantFor(key, keys), ...plantSpot(i) })).sort((a, b) => a.y - b.y);
  const k = big ? 1.1 : 1;
  return `<div class="garden ${big ? 'garden-big' : ''}" aria-hidden="true">
      <svg class="garden-bg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMax slice">${BACKGROUNDS.meadow(uid())}</svg>
      ${GUESTS.filter(g => keys.length >= g.from).map(g => `<span class="garden-guest" style="left:${g.x}%;top:${g.y}%;font-size:${g.size}cqw"><span>${picture(g.emoji)}</span></span>`).join('')}
      ${plants.map((p, i) => `<span class="garden-plant ${p.key === newest ? 'is-new' : ''}" style="left:${p.x}%;top:${p.y}%;font-size:${((SIZE[p.emoji] || 8) * p.scale * k).toFixed(1)}cqw"><span style="animation-delay:${p.key === newest ? 0 : -i * 0.7}s">${picture(p.emoji)}</span></span>`).join('')}
    </div>`;
}

export function gardenText() {
  const n = session.garden.size;
  return n ? `Рослин у саду: ${n}` : 'Тут виросте перша рослина, коли ти виконаєш завдання';
}

/** Смужка саду внизу кожного екрана (на екрані нагороди сад великий, тому тут він ховається). */
export function mountGarden() {
  const strip = $('#garden-strip');
  let onAward = false;
  const render = (newest = null) => {
    strip.classList.toggle('hidden', !session.garden.size || onAward);
    strip.innerHTML = `<p class="font-bold mb-2">🌱 Сад успіхів. ${gardenText()}</p>${gardenHTML({ newest })}`;
  };
  on('task:completed', ({ key }) => { render(key); });
  on('session:reset', () => render());
  on('page:changed', ({ index, key }) => { onAward = index > 0 && !key; render(); });
  render();
}
