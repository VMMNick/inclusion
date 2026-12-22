/**
 * Власні малюнки (SVG) для того, чого немає серед готових картинок
 * або що там намальовано неточно: український прапор, бандура, світлофор, Робо.
 * Ключ — емодзі чи назва '@…', якою малюнок викликають у даних.
 */
import { roboSVG } from './robo.js';

let counter = 0;
/** Унікальний id для градієнтів: на сторінці може бути кілька однакових малюнків. */
export const uid = () => `a${(counter += 1)}`;

/** Прапор із двох горизонтальних смуг, що мʼяко хвилюється. */
function flag(top, bottom) {
  const u = uid();
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="${u}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".25" stop-color="#fff" stop-opacity=".22"/>
      <stop offset=".55" stop-color="#000" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>
    <rect x="9" y="8" width="5" height="88" rx="2.5" fill="#B98B5E"/><circle cx="11.5" cy="8" r="4.5" fill="#F0C75A"/>
    <g class="art-flag">
      <path d="M14 16 Q34 8 54 16 T94 16 V38 Q74 46 54 38 T14 38Z" fill="${top}"/>
      <path d="M14 38 Q34 30 54 38 T94 38 V60 Q74 68 54 60 T14 60Z" fill="${bottom}"/>
      <path d="M14 16 Q34 8 54 16 T94 16 V60 Q74 68 54 60 T14 60Z" fill="url(#${u})"/>
    </g></svg>`;
}

/** Бандура: асиметричний грушоподібний корпус, короткі приструнки й довгі баси. */
function bandura() {
  const u = uid();
  const treble = Array.from({ length: 12 }, (_, i) =>
    `<path d="M${47 + i * 0.6} 76 L${50 + i * 3.1} ${30 + i * 2.3}" />`).join('');
  const bass = Array.from({ length: 5 }, (_, i) => `<path d="M${40 + i * 1.4} 76 L${35 + i * 1.6} 12" />`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="${u}" cx=".4" cy=".4" r=".75"><stop offset="0" stop-color="#F0BE7C"/><stop offset=".7" stop-color="#C98443"/><stop offset="1" stop-color="#8F5426"/></radialGradient></defs>
    <path d="M32 6 q7 -5 13 0 l2 30 h-13z" fill="#7A4521"/>
    <path d="M33 34 Q48 22 70 27 Q92 35 88 62 Q82 94 51 95 Q18 93 17 66 Q18 46 33 34Z" fill="#7A4521"/>
    <path d="M35 37 Q49 26 69 31 Q88 38 84 61 Q78 90 51 91 Q22 89 21 66 Q22 49 35 37Z" fill="url(#${u})"/>
    <circle cx="47" cy="58" r="9" fill="#4A2A14"/><circle cx="47" cy="58" r="11" fill="none" stroke="#F3D7A6" stroke-width="1.6" stroke-dasharray="2 1.6"/>
    <rect x="35" y="75" width="26" height="4" rx="2" fill="#4A2A14"/>
    <g stroke="#FFF6DF" stroke-width=".7" class="art-strings">${treble}${bass}</g>
    <g fill="#F3D7A6">${[0, 1, 2, 3].map(i => `<circle cx="${34.5 + (i % 2) * 8}" cy="${10 + i * 4}" r="1.6"/>`).join('')}</g></svg>`;
}

/** Світлофор; lit — яке світло горить ('red' | 'yellow' | 'green' | ''). */
function trafficLight(lit) {
  const lamp = (cy, name, on, off) =>
    `${lit === name ? `<circle class="art-glow" cx="50" cy="${cy}" r="17" fill="${on}" opacity=".35"/>` : ''}
     <circle cx="50" cy="${cy}" r="11.5" fill="${lit === name ? on : off}"/><ellipse cx="46" cy="${cy - 4}" rx="4" ry="2.6" fill="#fff" opacity="${lit === name ? 0.7 : 0.18}"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="46" y="84" width="8" height="16" fill="#6B7684"/>
    <rect x="31" y="3" width="38" height="84" rx="12" fill="#3F4A57"/><rect x="34" y="6" width="32" height="78" rx="10" fill="#525F6E"/>
    ${lamp(20, 'red', '#F2867C', '#7A5355')}${lamp(45, 'yellow', '#FFD766', '#7A6D4C')}${lamp(70, 'green', '#6FD79A', '#4A6E5C')}</svg>`;
}

/** Пішохідний перехід у перспективі. */
const zebra = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 14h56l20 72H2z" fill="#707C8A"/>
  ${[0, 1, 2, 3, 4].map(i => { const y = 18 + i * 14; const w = 25 + i * 4.4; return `<path d="M${50 - w} ${y}h${2 * w}l2.6 8.5h${-(2 * w + 5.2)}z" fill="#FDFEFF"/>`; }).join('')}</svg>`;

/** Марс: рудий, з кратерами. */
function mars() {
  const u = uid();
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${u}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#F2B08A"/><stop offset=".55" stop-color="#CF6F47"/><stop offset="1" stop-color="#7E3A28"/></radialGradient></defs>
    <circle cx="50" cy="50" r="46" fill="url(#${u})"/><g fill="#A9502F" opacity=".5"><ellipse cx="36" cy="38" rx="9" ry="7"/><ellipse cx="63" cy="58" rx="12" ry="8"/><ellipse cx="40" cy="72" rx="7" ry="4.5"/><ellipse cx="66" cy="30" rx="5" ry="4"/></g>
    <path d="M36 8q14 6 28 0-14-6-28 0z" fill="#FFF3EA" opacity=".85"/><path d="M8 52q30 10 56-2t30 4" stroke="#8F4429" stroke-width="3" fill="none" opacity=".35"/></svg>`;
}

/** Корінь із тонкими корінцями. */
const root = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke-linecap="round"><g stroke="#C79A6B"><path d="M50 6Q48 40 51 94" stroke-width="10"/><path d="M50 24Q34 40 18 48M50 36Q68 48 84 54M50 52Q38 66 26 76M51 62Q62 72 74 84" stroke-width="5.5"/>
  <path d="M30 42Q24 54 22 64M70 46Q78 60 80 70M36 66Q34 78 36 88M62 72Q60 82 62 92" stroke-width="2.6"/></g><path d="M48 10Q46 40 49 80" stroke="#E6C49C" stroke-width="2.6"/></g></svg>`;

/** Дідух — сніп колосків, перевʼязаний стрічкою. */
const didukh = () => {
  const ears = Array.from({ length: 13 }, (_, i) => {
    const a = (i - 6) * 8.5;
    return `<g transform="rotate(${a} 50 70)"><path d="M50 70V20" stroke="#D3A03E" stroke-width="2"/>${[0, 1, 2, 3].map(j => `<ellipse cx="47.6" cy="${12 + j * 6}" rx="2.4" ry="4.4" transform="rotate(-18 47.6 ${12 + j * 6})" fill="#F0C75A"/><ellipse cx="52.4" cy="${12 + j * 6}" rx="2.4" ry="4.4" transform="rotate(18 52.4 ${12 + j * 6})" fill="#DDAE3F"/>`).join('')}</g>`;
  }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${ears}<path d="M44 62h12l12 34q-18 5-36 0z" fill="#DDAE3F"/><path d="M47 66l-7 30M50 66v32M53 66l7 30" stroke="#B98527" stroke-width="1.6"/>
    <rect x="41" y="58" width="18" height="8" rx="3" fill="#C9545C"/><path d="M41 62h18" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M44 65l-8 14M56 65l8 14" stroke="#C9545C" stroke-width="3.4" stroke-linecap="round"/></svg>`;
};

const cursor = () => '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 10v68l17-15 11 25 13-6-11-24h23z" fill="#fff" stroke="#3C4858" stroke-width="6" stroke-linejoin="round"/></svg>';

const helmet = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M10 62Q10 20 52 20T92 60q0 6-8 6H18q-8 0-8-4z" fill="#5FA8D8"/><path d="M10 62Q10 20 52 20q-24 8-26 46h-8q-8 0-8-4z" fill="#fff" opacity=".2"/>
  <path d="M34 30q-8 14-6 26M52 25v30M70 30q9 12 8 26" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M26 66q4 18 24 22M78 66q-6 18-28 22" stroke="#54647A" stroke-width="4" fill="none"/><rect x="43" y="84" width="14" height="8" rx="3" fill="#54647A"/></svg>`;

/** @type {Record<string, () => string>} */
export const ART = {
  '🇺🇦': () => flag('#3E7FCB', '#F7D046'),
  '💙💛': () => flag('#3E7FCB', '#F7D046'),
  '❤️🤍': () => flag('#DD6F6A', '#F8F8F8'),
  '💚🤍': () => flag('#5FB07C', '#F8F8F8'),
  '🪕': bandura,
  '🦓': zebra,
  '🤖': () => roboSVG(),
  '@марс': mars,
  '@корінь': root,
  '@дідух': didukh,
  '@курсор': cursor,
  '@шолом': helmet,
  '@світлофор': () => trafficLight(''),
  '@червоне': () => trafficLight('red'),
  '@зелене': () => trafficLight('green')
};
