/**
 * Намальовані люди для сцен: діти й дорослі на повний зріст, з живою мімікою.
 * У сценах: '@Марійка', '@Тарас:сум', '@Андрій:спокій:навушники'.
 * Після двокрапки — настрій (MOODS) і, за бажання, річ (ITEMS). Кліпання й дихання — у styles/scenes.css.
 */
let n = 0;

const LOOKS = {
  Марійка:   { hair: '#8A5636', style: 'tails', top: '#E88FA8', legs: '#6E86B8' },
  Оля:       { hair: '#E3B45E', style: 'long',  top: '#8CC7B2', legs: '#8D78C2' },
  Соня:      { hair: '#4A342A', style: 'tails', top: '#F2C45F', legs: '#5E8FB5' },
  Тарас:     { hair: '#6B4630', style: 'short', top: '#6FA6D6', legs: '#596C86' },
  Петрик:    { hair: '#D79A4E', style: 'short', top: '#93C47D', legs: '#7A6A5A' },
  Андрій:    { hair: '#3B2D27', style: 'short', top: '#EE9F73', legs: '#54709A' },
  Мама:      { hair: '#7A4A30', style: 'long',  top: '#B79ADB', legs: '#5B6B8C', adult: true },
  Тато:      { hair: '#4E382C', style: 'short', top: '#7FB0A6', legs: '#4F5F78', adult: true },
  Вчителька: { hair: '#A8683C', style: 'bun',   top: '#5F93B8', legs: '#4A5670', adult: true, glasses: true }
};
export const PEOPLE = Object.keys(LOOKS);

/** Брови, очі, рот. Координати — для голови з центром (50, 27). */
const eyes = (ry, dy = 0) => `<g class="person-lids"><ellipse cx="43.5" cy="${28 + dy}" rx="2.1" ry="${ry}"/><ellipse cx="56.5" cy="${28 + dy}" rx="2.1" ry="${ry}"/></g>`;
const closed = '<path d="M40.8 28q2.7 2.6 5.4 0M53.8 28q2.7 2.6 5.4 0" stroke-width="1.5" fill="none"/>';
const brows = (l, r) => `<path d="M40 ${l[0]}L47 ${l[1]}M53 ${r[0]}L60 ${r[1]}" stroke-width="1.5" fill="none"/>`;
const mouth = (d, fill = 'none') => `<path d="${d}" stroke-width="1.5" fill="${fill}"/>`;
const MOODS = {
  звичайний: { face: brows([22.5, 22], [22, 22.5]) + eyes(2.7) + mouth('M45.5 35q4.5 2.6 9 0') },
  радість:   { face: brows([21.5, 20.5], [20.5, 21.5]) + eyes(3) + mouth('M43.5 34q6.5 8.5 13 0z', '#B4525A'), arms: 'up' },
  сум:       { face: brows([23.5, 21], [21, 23.5]) + eyes(2.4, .6) + mouth('M45.5 37.5q4.5 -3.4 9 0') + '<path class="person-tear" d="M42 32q-2 3 0 4.2q2-1.2 0-4.2z" fill="#8CC8EE" stroke="none"/>' },
  страх:     { face: brows([21.5, 19.5], [19.5, 21.5]) + eyes(3.4) + mouth('M47 36.5a3 2.4 0 1 0 6 0a3 2.4 0 1 0-6 0z', '#B4525A'), arms: 'in' },
  злість:    { face: brows([21.5, 24], [24, 21.5]) + eyes(2.4) + mouth('M45.5 37q4.5 -2 9 0'), arms: 'hips' },
  спокій:    { face: brows([22.5, 22], [22, 22.5]) + closed + mouth('M45.5 35q4.5 2.8 9 0') },
  гордість:  { face: brows([21.5, 21], [21, 21.5]) + closed + mouth('M44 34.5q6 6 12 0'), arms: 'hips' },
  гучно:     { face: brows([24, 22], [22, 24]) + '<path d="M41 26.5l5 1.8-5 1.8M59 26.5l-5 1.8 5 1.8" stroke-width="1.5" fill="none"/>' + mouth('M45 37l2.5-1.5 2.5 1.5 2.5-1.5 2.5 1.5'), arms: 'ears' },
  подив:     { face: brows([20.5, 20], [22.5, 22]) + eyes(3) + mouth('M47 36h6') }
};
export const PERSON_MOODS = Object.keys(MOODS);

/** Руки: шлях від плеча до долоні та місце долоні. */
const ARMS = {
  down: [['M37 53Q31 62 32 71', 32, 73], ['M63 53Q69 62 68 71', 68, 73]],
  up:   [['M37 53Q27 48 25 38', 25, 35], ['M63 53Q73 48 75 38', 75, 35]],
  in:   [['M37 53Q33 62 44 57', 45, 55], ['M63 53Q67 62 56 57', 55, 55]],
  hips: [['M37 53Q25 60 37 68', 38, 68], ['M63 53Q75 60 63 68', 62, 68]],
  ears: [['M37 53Q24 46 33 31', 34, 29], ['M63 53Q76 46 67 31', 66, 29]],

};

const ITEMS = {
  навушники: '<path d="M33 27a17 17 0 0 1 34 0" fill="none" stroke="#6E7F95" stroke-width="3"/><rect x="29.5" y="23" width="6.5" height="11" rx="3" fill="#7FA8D0"/><rect x="64" y="23" width="6.5" height="11" rx="3" fill="#7FA8D0"/>',
  шолом: '<path d="M33 21a17 14 0 0 1 34 0q-17 -4.5 -34 0z" fill="#5FA8D8"/><path d="M42 9l-2 9M50 7v10M58 9l2 9" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M34 21q1 14 11 21M66 21q-1 14 -11 21" fill="none" stroke="#54647A" stroke-width="1.2"/>'
};

const HAIR_BACK = {
  short: '', bun: '<circle cx="50" cy="6.5" r="6.5"/>',
  long: '<path d="M32 26Q30 8 50 8T68 26L70 48Q50 54 30 48z"/>',
  tails: '<path d="M34 24Q22 26 24 42q5 2 9 -4zM66 24Q78 26 76 42q-5 2 -9 -4z"/>'
};
const HAIR_FRONT = {
  short: 'M33.5 25Q31 8 50 8.5T66.5 25Q63 17 55 16.5 44 19 38 16.5 34.5 19 33.5 25z',
  bun: 'M33.5 27Q31 9 50 9T66.5 27Q63 16 50 15.5T33.5 27z',
  long: 'M33 28Q30 8 50 8T67 28Q63 18 54 14 46 21 36 21 34 24 33 28z',
  tails: 'M33.5 25Q31 8.5 50 8.5T66.5 25Q60 19 50 13 40 19 33.5 25z'
};

export function personSVG(name, mood = 'звичайний', item = '') {
  const p = LOOKS[name];
  const m = MOODS[mood] || MOODS.звичайний;
  const u = `p${(n += 1)}`;
  const skin = '#F3C9A8';
  const arms = ARMS[item === 'навушники' ? 'down' : (p.adult && m.arms === 'up' ? 'down' : m.arms) || 'down'];
  const k = p.adult ? 1 : 0.86;
  return `<svg class="person" viewBox="0 0 100 100" aria-hidden="true"><defs>
      <radialGradient id="${u}s" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FBDCC3"/><stop offset="1" stop-color="#E6B08A"/></radialGradient>
      <linearGradient id="${u}t" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs>
    <ellipse cx="50" cy="97.5" rx="${20 * k}" ry="2.5" fill="#3C4858" opacity=".18"/>
    <g transform="translate(50 97) scale(${k}) translate(-50 -97)">
      <g fill="none" stroke="${p.legs}" stroke-width="9" stroke-linecap="round"><path d="M44.5 72V88M55.5 72V88"/></g>
      <path d="M38 95q0-5 6-5h5v6H39zM62 95q0-5-6-5h-5v6h10z" fill="#5A5F72"/>
      <g class="person-body">
        <g fill="${p.hair}">${HAIR_BACK[p.style]}</g>
        <rect x="46" y="40" width="8" height="9" fill="#E3B08C"/>
        <path d="M36 53Q37 46 45 46h10q8 0 9 7l2 23q-16 5-32 0z" fill="${p.top}"/><path d="M36 53Q37 46 45 46h10q8 0 9 7l2 23q-16 5-32 0z" fill="url(#${u}t)"/>
        <path d="M45 46q5 5 10 0" fill="${skin}"/>
        <g class="person-head"><circle cx="33.5" cy="28" r="3.2" fill="#E9B893"/><circle cx="66.5" cy="28" r="3.2" fill="#E9B893"/>
          <ellipse cx="50" cy="27" rx="16.5" ry="17" fill="url(#${u}s)"/>
          <g fill="#EE9C93" opacity=".45"><ellipse cx="39.5" cy="33" rx="3" ry="1.9"/><ellipse cx="60.5" cy="33" rx="3" ry="1.9"/></g>
          <path d="M49 31q1.5 1.2 2.6 0" stroke="#CF946E" stroke-width="1.1" fill="none" stroke-linecap="round"/>
          <g fill="#3B3440" stroke="#3B3440" stroke-width="0" stroke-linecap="round" stroke-linejoin="round">${m.face}</g>
          <path d="${HAIR_FRONT[p.style]}" fill="${p.hair}"/><path d="M40 13q6-3.5 13-2.5" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none" stroke-linecap="round"/>
          ${p.glasses ? '<g fill="#fff" fill-opacity=".25" stroke="#5B5366" stroke-width="1.2"><circle cx="43.5" cy="28" r="5"/><circle cx="56.5" cy="28" r="5"/><path d="M48.5 28h3"/></g>' : ''}${ITEMS[item] || ''}</g>
        ${arms.map(([d, x, y]) => `<g><path d="${d}" fill="none" stroke="${p.top}" stroke-width="7.5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4.2" fill="${skin}"/></g>`).join('')}
      </g></g></svg>`;
}

/** '@Тарас:сум:шолом' → малюнок, або '' якщо такої людини немає. */
export function personFrom(symbol) {
  const [name, mood, item] = symbol.slice(1).split(':');
  return symbol.startsWith('@') && LOOKS[name] ? personSVG(name, mood || undefined, item) : '';
}
