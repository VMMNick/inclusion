/**
 * Намальовані фони для анімованих сцен. Кожен фон — функція, що повертає вміст SVG 320×180.
 * u — унікальний префікс id (щоб градієнти різних сцен не плуталися).
 * Рухомі деталі мають класи bg-…, самі рухи — у styles/scenes.css.
 */
const lin = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const full = id => `<rect width="320" height="180" fill="url(#${id})"/>`;
const times = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
/** Псевдовипадкове число 0…1, однакове щоразу. */
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

const cloud = (x, y, s, cls = '', color = '#fff') =>
  `<g class="bg-cloud ${cls}"><g transform="translate(${x} ${y}) scale(${s})" fill="${color}"><ellipse cx="0" cy="6" rx="30" ry="9" opacity=".95"/><circle cx="-11" cy="0" r="10"/><circle cx="4" cy="-5" r="13"/><circle cx="17" cy="2" r="8"/></g></g>`;
const tree = (x, y, s, a = '#8CC28C', b = '#5F9F6B') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="-14" width="5" height="16" rx="2" fill="#94714F"/><g class="bg-tree"><circle cx="0" cy="-27" r="14" fill="${b}"/><circle cx="-8" cy="-22" r="10" fill="${b}"/><circle cx="8" cy="-21" r="10" fill="${b}"/><circle cx="-3" cy="-30" r="9" fill="${a}"/></g></g>`;
const pine = (x, y, s, c = '#6FA088', snow = false) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-6" width="4" height="8" fill="#8A6A4C"/>${[0, 1, 2].map(i => {
    const w = 15 - i * 3.6; const top = -20 - i * 9; const bot = -5 - i * 9;
    return `<path d="M0 ${top}L${w} ${bot}H${-w}z" fill="${c}"/>${snow ? `<path d="M0 ${top}L${w * 0.55} ${top + 8.4}q${-w * 0.28} 3 ${-w * 0.55} 0 q${-w * 0.28} 3 ${-w * 0.55} 0z" fill="#fff"/>` : ''}`;
  }).join('')}</g>`;
const grass = (y, color, count = 34) =>
  `<g stroke="${color}" stroke-width="1.6" stroke-linecap="round" class="bg-grass">${times(count, i => `<path d="M${i * (320 / count) + rnd(i) * 6} ${y + rnd(i + 40) * 26}q1 -5 ${rnd(i + 9) * 4 - 2} -9"/>`)}</g>`;

const daySky = (u, a = '#9CCBF0', b = '#E9F6FE') => `<defs>${lin(`${u}sky`, [[0, a], [1, b]])}</defs>${full(`${u}sky`)}`;
const shelf = `<rect x="18" y="40" width="58" height="5" rx="2" fill="#B98D64"/>${[['#8FB6DA', 20], ['#E5B7A2', 28], ['#A9CDA8', 35], ['#CDBDE6', 43], ['#EBCF83', 52]]
  .map(([c, x], i) => `<rect x="${x}" y="${20 + (i % 3) * 3}" width="7" height="${20 - (i % 3) * 3}" rx="1.2" fill="${c}"/>`).join('')}`;
const windowDay = (u, land = '#A9D3A0') => `<g transform="translate(232 18)"><rect width="66" height="56" rx="4" fill="#fff"/><rect x="4" y="4" width="58" height="48" rx="2" fill="url(#${u}win)"/>
  <svg x="4" y="4" width="58" height="48" viewBox="0 0 58 48"><g>${cloud(20, 18, 0.45, 'slow')}</g><path d="M0 48V38q16-8 32 0t26-3v13z" fill="${land}"/></svg><path d="M33 4v48M4 28h58" stroke="#fff" stroke-width="3"/></g>`;
const room = (u, wall, floor, extra = '') => `<defs>${lin(`${u}wall`, [[0, wall[0]], [1, wall[1]]])}${lin(`${u}fl`, [[0, floor[0]], [1, floor[1]]])}${lin(`${u}win`, [[0, '#A9D4F3'], [1, '#EAF6FD']])}</defs>
  ${full(`${u}wall`)}<rect y="132" width="320" height="48" fill="url(#${u}fl)"/><rect y="129" width="320" height="5" fill="#fff" opacity=".8"/>
  <g stroke="#000" stroke-opacity=".06">${times(9, i => `<path d="M${i * 40} 134L${i * 52 - 48} 180"/>`)}</g>${extra}`;

/** @type {Record<string, (u: string) => string>} */
export const BACKGROUNDS = {
  /** Спокійний фон без підказок */
  plain: u => `<defs>${lin(`${u}p`, [[0, '#F7F4FD'], [1, '#DFEAF8']])}</defs>${full(`${u}p`)}
    ${times(12, i => `<circle class="bg-bokeh" style="animation-delay:${-i * 0.9}s" cx="${rnd(i) * 320}" cy="${rnd(i + 20) * 170}" r="${6 + rnd(i + 5) * 16}" fill="${['#C5E0F7', '#DCD0F2', '#C3EBD3', '#FBE7AE'][i % 4]}" opacity=".45"/>`)}
    <ellipse cx="160" cy="158" rx="120" ry="14" fill="#8FA3BD" opacity=".16"/>`,

  meadow: u => `${daySky(u)}${cloud(60, 36, 0.9)}${cloud(230, 26, 0.7, 'slow')}
    <defs>${lin(`${u}h1`, [[0, '#BFE0BC'], [1, '#9CCB9C']])}${lin(`${u}h2`, [[0, '#A5D398'], [1, '#6FB074']])}</defs>
    <path d="M0 112Q70 78 150 106T320 92V180H0z" fill="url(#${u}h1)"/>${tree(38, 116, 0.8)}${tree(286, 108, 0.9)}${tree(262, 112, 0.6)}
    <path d="M0 136Q90 112 190 132T320 126V180H0z" fill="url(#${u}h2)"/>${grass(146, '#5C9E66')}`,

  forest: u => `${daySky(u, '#B5DAEE', '#EDF7EE')}<defs>${lin(`${u}g`, [[0, '#8DBF86'], [1, '#5C9763']])}</defs>
    ${times(9, i => tree(i * 40 + 2, 112, 1.15, '#B4D8AF', '#97C69A'))}${times(7, i => tree(i * 54 + 6, 130, 1.5, '#85BC85', '#5F9F6B'))}
    <path d="M0 130Q100 118 200 130T320 126V180H0z" fill="url(#${u}g)"/>${grass(146, '#4F8A58')}`,

  autumn: u => `${daySky(u, '#C5DCEC', '#FBF1E2')}<defs>${lin(`${u}g`, [[0, '#E3BE7E'], [1, '#C08F55']])}</defs>${cloud(80, 30, 0.8)}
    ${times(8, i => tree(i * 46 + 4, 122, 1.4, ['#F1BE6A', '#E79B63', '#EFCF76'][i % 3], ['#DE9A4D', '#C9764C', '#D8A94C'][i % 3]))}
    <path d="M0 126Q100 114 200 126T320 122V180H0z" fill="url(#${u}g)"/>
    ${times(12, i => `<g class="bg-leaf" style="animation-delay:${-i * 1.1}s;animation-duration:${8 + rnd(i) * 5}s"><path transform="translate(${rnd(i + 3) * 320} 20) rotate(${rnd(i) * 180})" d="M0-5q5 5 0 10q-5-5 0-10z" fill="${['#E08A4A', '#EDBB55', '#C9653F'][i % 3]}"/></g>`)}`,

  spring: u => `${daySky(u, '#AFD8F2', '#FDF2F6')}${cloud(220, 30, 0.8)}<defs>${lin(`${u}g`, [[0, '#BDE3A6'], [1, '#7DBB74']])}</defs>
    ${times(7, i => tree(i * 52 + 4, 122, 1.35, '#FBDCE6', '#F1B7CB'))}<path d="M0 124Q100 112 200 124T320 120V180H0z" fill="url(#${u}g)"/>${grass(144, '#6AAA62')}
    ${times(14, i => `<circle cx="${rnd(i) * 320}" cy="${142 + rnd(i + 7) * 32}" r="2.6" fill="${['#fff', '#F7C9DA', '#FBE28F'][i % 3]}"/>`)}`,

  snow: u => `${daySky(u, '#A9C8E6', '#F2F7FD')}<defs>${lin(`${u}s1`, [[0, '#F6FAFF'], [1, '#D3E2F2']])}${lin(`${u}s2`, [[0, '#FFFFFF'], [1, '#DCE8F5']])}</defs>
    <path d="M0 108Q80 82 160 106T320 94V180H0z" fill="url(#${u}s1)"/>${pine(30, 116, 1.2, '#7FAA9A', true)}${pine(62, 120, 0.9, '#8DB5A6', true)}${pine(276, 112, 1.25, '#7FAA9A', true)}${pine(304, 118, 0.9, '#8DB5A6', true)}
    <path d="M0 136Q90 114 190 134T320 126V180H0z" fill="url(#${u}s2)"/>${times(22, i => `<circle class="bg-snowflake" style="animation-delay:${-i * 0.7}s;animation-duration:${8 + rnd(i) * 6}s" cx="${rnd(i + 2) * 320}" cy="0" r="${1.2 + rnd(i) * 1.8}" fill="#fff"/>`)}`,

  /** Під водою */
  sea: u => `<defs>${lin(`${u}w`, [[0, '#8AD0E8'], [0.55, '#4FA3CC'], [1, '#2F78A8']])}${lin(`${u}ray`, [[0, '#fff', 0.4], [1, '#fff', 0]])}${lin(`${u}sand`, [[0, '#EFD9A7'], [1, '#CFAE74']])}</defs>${full(`${u}w`)}
    ${times(5, i => `<path class="bg-ray" style="animation-delay:${-i * 1.3}s" d="M${40 + i * 58} 0h22l${26 - i * 6} 150h-46z" fill="url(#${u}ray)"/>`)}
    <path d="M0 160Q60 146 130 158T320 150V180H0z" fill="url(#${u}sand)"/>
    ${[22, 40, 268, 292, 306].map((x, i) => `<path class="bg-weed" style="animation-delay:${-i * 0.8}s" d="M${x} 168q-9 -14 0 -28t0 -${22 + (i % 3) * 8}" stroke="${i % 2 ? '#5FA987' : '#4B9279'}" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('')}
    ${times(9, i => `<circle class="bg-bubble" style="animation-delay:${-i * 0.9}s" cx="${30 + rnd(i) * 260}" cy="170" r="${1.6 + rnd(i + 3) * 3}" fill="none" stroke="#fff" stroke-opacity=".75"/>`)}`,

  /** Берег моря */
  shore: u => `${daySky(u, '#93C9EE', '#EAF6FC')}${cloud(70, 30, 0.8)}${cloud(250, 40, 0.6, 'slow')}<defs>${lin(`${u}w`, [[0, '#5FB0D6'], [1, '#9BD8E4']])}${lin(`${u}s`, [[0, '#F5E2B6'], [1, '#DDBE86']])}</defs>
    <rect y="84" width="320" height="60" fill="url(#${u}w)"/><g stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round" fill="none">${times(7, i => `<path class="bg-wave" style="animation-delay:${-i * 0.7}s" d="M${rnd(i) * 250} ${94 + i * 6}q8 -4 16 0t16 0"/>`)}</g>
    <path d="M0 144Q80 128 170 142T320 134V180H0z" fill="#fff" opacity=".75"/><path d="M0 148Q80 132 170 146T320 138V180H0z" fill="url(#${u}s)"/>`,

  river: u => `${daySky(u)}${cloud(230, 28, 0.8)}<defs>${lin(`${u}h`, [[0, '#B2DAA8'], [1, '#74B277']])}${lin(`${u}r`, [[0, '#B9E2F2'], [1, '#5BA9D2']])}</defs>
    <path d="M0 96Q80 66 160 92T320 78V180H0z" fill="url(#${u}h)"/>${tree(34, 112, 1)}${tree(60, 118, 0.7)}${tree(284, 106, 1)}
    <path d="M168 90Q140 108 178 124T120 180H262Q250 142 214 122T186 90z" fill="url(#${u}r)"/><g stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" fill="none">${times(6, i => `<path class="bg-wave" style="animation-delay:${-i * 0.6}s" d="M${170 + rnd(i) * 26} ${120 + i * 9}q6 -3 12 0t12 0"/>`)}</g>${grass(150, '#5C9E66', 16)}`,

  arctic: u => `<defs>${lin(`${u}s`, [[0, '#9DBCE0'], [1, '#EFF4FB']])}${lin(`${u}i`, [[0, '#FFFFFF'], [1, '#BFDCEF']])}${lin(`${u}w`, [[0, '#6FA9CF'], [1, '#4B86B4']])}</defs>${full(`${u}s`)}
    <path d="M20 96l34 -44 20 20 22 -30 40 54zM196 96l28 -36 18 16 24 -34 44 54z" fill="url(#${u}i)"/><path d="M54 52l20 20 -8 24h-22zM266 42l14 54h-26z" fill="#A9CBE6" opacity=".55"/>
    <rect y="94" width="320" height="86" fill="url(#${u}w)"/><path d="M36 128q120 -26 248 0l24 24q-150 30 -296 0z" fill="url(#${u}i)"/><path d="M12 152q150 30 296 0l-6 12q-140 26 -284 0z" fill="#8FBEDC"/>
    ${times(16, i => `<circle class="bg-snowflake" style="animation-delay:${-i * 0.8}s;animation-duration:${9 + rnd(i) * 5}s" cx="${rnd(i + 6) * 320}" cy="0" r="${1.2 + rnd(i) * 1.6}" fill="#fff"/>`)}`,

  space: u => `<defs><radialGradient id="${u}b" cx=".3" cy=".25" r="1.1"><stop offset="0" stop-color="#5A5796"/><stop offset=".5" stop-color="#34376B"/><stop offset="1" stop-color="#1E2247"/></radialGradient>
      <radialGradient id="${u}n"><stop offset="0" stop-color="#B78FD6" stop-opacity=".5"/><stop offset="1" stop-color="#B78FD6" stop-opacity="0"/></radialGradient></defs>${full(`${u}b`)}
    <ellipse cx="240" cy="60" rx="120" ry="60" fill="url(#${u}n)"/><ellipse cx="60" cy="140" rx="110" ry="50" fill="url(#${u}n)"/>
    ${times(60, i => `<circle ${i % 5 === 0 ? `class="bg-star" style="animation-delay:${-i * 0.23}s"` : ''} cx="${rnd(i) * 320}" cy="${rnd(i + 99) * 180}" r="${0.5 + rnd(i + 50) * 1.3}" fill="#fff" opacity="${0.45 + rnd(i + 7) * 0.5}"/>`)}`,

  night: u => `<defs>${lin(`${u}s`, [[0, '#2C3767'], [0.7, '#5D6AA0'], [1, '#8E8FBC']])}${lin(`${u}h`, [[0, '#4A5F80'], [1, '#33455F']])}</defs>${full(`${u}s`)}
    ${times(34, i => `<circle ${i % 3 === 0 ? `class="bg-star" style="animation-delay:${-i * 0.3}s"` : ''} cx="${rnd(i) * 320}" cy="${rnd(i + 31) * 105}" r="${0.7 + rnd(i + 4) * 1.2}" fill="#FFF6D8"/>`)}
    <path d="M0 126Q80 98 160 122T320 108V180H0z" fill="url(#${u}h)"/>${pine(40, 130, 1.3, '#2F4660')}${pine(70, 134, 1, '#2F4660')}${pine(270, 124, 1.4, '#2F4660')}`,

  /** Дощ без спалахів: блискавки свідомо немає */
  storm: u => `<defs>${lin(`${u}s`, [[0, '#7F92AC'], [1, '#C2CEDB']])}${lin(`${u}g`, [[0, '#8FB094'], [1, '#658A72']])}</defs>${full(`${u}s`)}
    ${cloud(70, 34, 1.4, 'slow', '#5F728C')}${cloud(180, 26, 1.7, '', '#6B7E98')}${cloud(270, 40, 1.3, 'slow', '#5F728C')}<path d="M0 142Q90 122 190 140T320 134V180H0z" fill="url(#${u}g)"/>
    <g stroke="#E6F0FA" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round">${times(34, i => `<path class="bg-rain" style="animation-delay:${-rnd(i) * 1.6}s" d="M${rnd(i + 5) * 330} 0l-3 12"/>`)}</g>`,

  desert: u => `<defs>${lin(`${u}s`, [[0, '#A9D3EE'], [1, '#FCEBCB']])}${lin(`${u}a`, [[0, '#F3D49A'], [1, '#DDB06C']])}${lin(`${u}b`, [[0, '#EBC283'], [1, '#C99655']])}</defs>${full(`${u}s`)}
    <path d="M0 112Q80 74 170 108T320 88V180H0z" fill="url(#${u}a)"/><path d="M0 146Q110 106 200 140T320 128V180H0z" fill="url(#${u}b)"/>`,

  /** Поле пшениці й синє небо */
  field: u => `${daySky(u, '#5E9FDC', '#CFE7F8')}${cloud(70, 34, 0.9)}${cloud(240, 48, 0.7, 'slow')}<defs>${lin(`${u}f`, [[0, '#F8DF87'], [1, '#DDAE3F']])}</defs>
    <path d="M0 102Q160 90 320 102V180H0z" fill="url(#${u}f)"/><g stroke="#C6942F" stroke-width="1.6" stroke-linecap="round" class="bg-grass">${times(70, i => { const x = rnd(i) * 320; const y = 124 + rnd(i + 70) * 54; return `<path d="M${x} ${y}q1 -8 2 -15"/><ellipse cx="${x + 2.4}" cy="${y - 17}" rx="1.7" ry="4.2" fill="#F3CC63" stroke="none"/>`; })}</g>`,

  /** Земля в розрізі: видно коріння й насіння */
  soil: u => `${daySky(u)}${cloud(240, 26, 0.7)}<defs>${lin(`${u}e`, [[0, '#A9794F'], [1, '#6E4A2F']])}</defs><rect y="92" width="320" height="88" fill="url(#${u}e)"/><path d="M0 98V88q80 -8 160 0t160 0v10q-80 6 -160 0T0 98z" fill="#7DBB74"/>${grass(74, '#63A263', 40)}
    ${times(22, i => `<ellipse cx="${rnd(i) * 320}" cy="${112 + rnd(i + 8) * 62}" rx="${2 + rnd(i) * 4}" ry="${1.6 + rnd(i) * 2.4}" fill="${i % 2 ? '#C39B73' : '#5A3B25'}" opacity=".6"/>`)}`,

  city: u => `${daySky(u, '#A6CDEB', '#F3F6FB')}${cloud(60, 28, 0.8)}${cloud(240, 34, 0.7, 'slow')}<defs>${lin(`${u}st`, [[0, '#B9C3CF'], [1, '#97A4B3']])}</defs>
    ${[[0, 60, 44, '#D8C5E4'], [40, 44, 40, '#F1CFBC'], [82, 70, 46, '#C4DCEE'], [130, 38, 40, '#EFE0AE'], [172, 62, 48, '#CBE3CF'], [222, 48, 42, '#E8C6D2'], [266, 66, 56, '#C9D3EC']].map(([x, y, w, c]) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${140 - y}" fill="${c}"/>${times(Math.floor((130 - y) / 16) * 3, i => `<rect x="${x + 6 + (i % 3) * ((w - 12) / 3)}" y="${y + 8 + Math.floor(i / 3) * 16}" width="7" height="9" rx="1" fill="#fff" opacity=".75"/>`)}`).join('')}<rect y="138" width="320" height="42" fill="url(#${u}st)"/><rect y="138" width="320" height="4" fill="#fff" opacity=".5"/>`,

  /** Дорога з машинами, що проїжджають здалеку */
  road: u => `${daySky(u)}${cloud(70, 28, 0.8)}<defs>${lin(`${u}g`, [[0, '#B4DAA6'], [1, '#86BD83']])}${lin(`${u}r`, [[0, '#8793A1'], [1, '#66727F']])}</defs><path d="M0 92Q100 74 200 90T320 82V180H0z" fill="url(#${u}g)"/>${tree(30, 98, 0.9)}${tree(110, 96, 0.7)}${tree(292, 94, 0.9)}
    <rect y="112" width="320" height="46" fill="url(#${u}r)"/><rect y="108" width="320" height="5" fill="#D9DFE6"/><rect y="157" width="320" height="6" fill="#D9DFE6"/><g fill="#fff">${times(9, i => `<rect x="${i * 38 + 4}" y="133" width="20" height="3" rx="1.5"/>`)}</g>`,

  /** Дорога із «зеброю» */
  crossing: u => `${BACKGROUNDS.city(u)}<rect y="120" width="320" height="60" fill="#707C8A"/><rect y="117" width="320" height="4" fill="#E3E8EE"/><g fill="#FBFDFF">${times(6, i => `<path d="M${96 + i * 23} 122h13l${(i - 2.5) * 3 + 2} 54h-18z"/>`)}</g>`,

  park: u => `${BACKGROUNDS.meadow(u)}<g transform="translate(222 92)"><path d="M0 48V8h4v40M46 48V8h4v40" stroke="#C98C5E" stroke-width="3"/><path d="M0 8h50" stroke="#C98C5E" stroke-width="4" stroke-linecap="round"/>
    <g class="bg-swing"><path d="M18 9v28M32 9v28" stroke="#7D8896" stroke-width="1.6"/><rect x="14" y="36" width="22" height="4" rx="2" fill="#E9A47E"/></g></g>`,

  room: u => room(u, ['#FBEFE4', '#F3DDCB'], ['#D9B48C', '#BE9367'], `${shelf}${windowDay(u)}<ellipse cx="160" cy="158" rx="104" ry="15" fill="#B9D7E8" opacity=".8"/><ellipse cx="160" cy="158" rx="86" ry="11" fill="#D8EAF4" opacity=".8"/>`),

  classroom: u => room(u, ['#EAF3E6', '#D5E6D0'], ['#D8BC93', '#BD9A6C'], `<rect x="70" y="16" width="146" height="76" rx="5" fill="#B98D64"/><rect x="76" y="22" width="134" height="64" rx="2" fill="#4F7C68"/><path d="M86 78h40" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>${windowDay(u)}
    <g transform="translate(20 132)"><rect width="66" height="7" rx="2" fill="#C99A66"/><path d="M6 7v26M60 7v26" stroke="#9A7248" stroke-width="4"/></g>`),

  kitchen: u => room(u, ['#FDF6E3', '#F7E6BE'], ['#C9D8D3', '#A9BEB8'], `${windowDay(u)}<rect x="14" y="16" width="120" height="34" rx="4" fill="#9CC2B4"/><path d="M54 16v34M94 16v34" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><rect y="108" width="320" height="10" rx="2" fill="#D9A971"/><rect y="118" width="320" height="30" fill="#A9CCBF"/><path d="M80 118v30M160 118v30M240 118v30" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`),

  hospital: u => room(u, ['#EEF7FA', '#D8EBF2'], ['#D5E3E8', '#B9CDD5'], `${windowDay(u)}<rect x="24" y="20" width="44" height="44" rx="8" fill="#fff"/><path d="M46 28v28M32 42h28" stroke="#7FC4A8" stroke-width="9" stroke-linecap="round"/><rect x="0" y="94" width="320" height="4" fill="#A9D3DF"/>`),

  hall: u => room(u, ['#F6E3D2', '#EDCFB6'], ['#D7A56D', '#BC8850'], `<g fill="#fff" opacity=".7">${times(4, i => `<rect x="${22 + i * 76}" y="16" width="48" height="34" rx="4"/>`)}</g><path d="M0 70h320" stroke="#D9A87E" stroke-width="3" opacity=".6"/>`),

  stage: u => `<defs>${lin(`${u}b`, [[0, '#5B4A86'], [1, '#8D78B9']])}${lin(`${u}f`, [[0, '#D8A46C'], [1, '#A97443']])}${lin(`${u}c`, [[0, '#B96A7E'], [0.5, '#D98C9D'], [1, '#B96A7E']], 'x1="0" x2="1"')}${lin(`${u}l`, [[0, '#FFF3C9', 0.75], [1, '#FFF3C9', 0]])}</defs>${full(`${u}b`)}
    <path d="M130 0h60l60 150H70z" fill="url(#${u}l)" class="bg-spot"/><path d="M0 136h320v44H0z" fill="url(#${u}f)"/><ellipse cx="160" cy="154" rx="96" ry="14" fill="#FFE9B5" opacity=".6"/>
    <path d="M0 0h58q-6 80 -30 142H0zM320 0h-58q6 80 30 142h28z" fill="url(#${u}c)"/><path d="M0 0h320v16q-20 14 -40 0t-40 0 -40 0 -40 0 -40 0 -40 0 -40 0 -40 0z" fill="#C67587"/>`,

  /** Письмовий стіл із монітором; екран — місце для дійових осіб */
  desk: u => room(u, ['#EAF0FA', '#D7E1F1'], ['#C89B6D', '#A87B4F'], `${windowDay(u)}<rect y="126" width="320" height="54" fill="url(#${u}fl)"/><rect y="124" width="320" height="6" fill="#DDB487"/>
    <defs>${lin(`${u}scr`, [[0, '#FFFFFF'], [1, '#E3EEFB']])}</defs><path d="M146 122h28l5 14h-38z" fill="#8A97A8"/><rect x="128" y="135" width="64" height="5" rx="2.5" fill="#8A97A8"/><rect x="70" y="14" width="180" height="110" rx="9" fill="#46525F"/><rect x="77" y="21" width="166" height="96" rx="4" fill="url(#${u}scr)"/><path d="M77 25q0 -4 4 -4h158q4 0 4 4v7H77z" fill="#C5D6EC"/><g><circle cx="85" cy="27" r="2" fill="#F0A79B"/><circle cx="92" cy="27" r="2" fill="#F5D27B"/><circle cx="99" cy="27" r="2" fill="#9BD3A8"/></g>`),

  farm: u => `${BACKGROUNDS.meadow(u)}<g transform="translate(236 66)"><path d="M0 24L28 2l28 22v38H0z" fill="#D98F7C"/><path d="M-4 26L28 0l32 26" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/><rect x="17" y="34" width="22" height="28" fill="#fff"/><path d="M17 34l22 28M39 34L17 62" stroke="#D98F7C" stroke-width="2.4"/></g>
    <g stroke="#fff" stroke-width="3.4" stroke-linecap="round">${times(9, i => `<path d="M${8 + i * 22} 122v16"/>`)}<path d="M4 127h184M4 133h184"/></g>`,

  sky: u => `${daySky(u, '#79B4E6', '#E6F4FD')}${cloud(50, 50, 1.2)}${cloud(220, 34, 1, 'slow')}${cloud(150, 120, 1.5)}${cloud(290, 130, 1.2, 'slow')}`,

  morning: u => `<defs>${lin(`${u}s`, [[0, '#B6CDEB'], [0.6, '#F9DCC5'], [1, '#FCEBCF']])}${lin(`${u}h`, [[0, '#A8C6A2'], [1, '#7DA982']])}</defs>${full(`${u}s`)}${cloud(80, 36, 0.8, '', '#FDEDE4')}<path d="M0 116Q90 86 180 112T320 100V180H0z" fill="url(#${u}h)"/>`,

  /** Святкова кімната з гірляндою */
  holiday: u => room(u, ['#F3E3EA', '#E5CFE0'], ['#C99B77', '#A87B58'], `${windowDay(u, '#F7FBFF')}<path d="M0 10Q60 40 120 14T240 12T320 10" stroke="#6E9A7C" stroke-width="4" fill="none"/>${times(11, i => `<circle class="bg-light" style="animation-delay:${-i * 0.6}s" cx="${14 + i * 29}" cy="${22 + Math.sin(i * 1.4) * 5}" r="4" fill="${['#F5CB66', '#8FC9E8', '#F0A9B8', '#9BD3A8'][i % 4]}"/>`)}`)
};
