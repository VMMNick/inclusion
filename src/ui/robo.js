/**
 * Робо — намальований герой застосунку.
 * Настрій задає атрибут data-mood на <svg class="robo">, рухи описані в styles/scenes.css:
 *   idle — кліпає й тихенько дихає · wave — махає рукою · think — думає · happy — радіє
 */
let n = 0;

/** @param {'idle'|'wave'|'think'|'happy'} [mood] */
export function roboSVG(mood = 'idle') {
  const u = `r${(n += 1)}`;
  return `<svg class="robo" data-mood="${mood}" viewBox="0 0 120 130" aria-hidden="true">
    <defs>
      <linearGradient id="${u}b" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#F7FBFF"/><stop offset=".55" stop-color="#C9DDF1"/><stop offset="1" stop-color="#93B3D3"/></linearGradient>
      <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E5676"/><stop offset="1" stop-color="#263850"/></linearGradient>
      <linearGradient id="${u}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9B8EE"/><stop offset="1" stop-color="#8D78C2"/></linearGradient>
      <radialGradient id="${u}g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF3C4"/><stop offset="1" stop-color="#F0BE4B"/></radialGradient>
    </defs>
    <ellipse cx="60" cy="124" rx="30" ry="4.5" fill="#3C4858" opacity=".16"/>
    <g class="robo-think-dots" fill="#A996D8"><circle cx="93" cy="24" r="2.6"/><circle cx="101" cy="16" r="3.6"/><circle cx="111" cy="7" r="5"/></g>
    <g class="robo-all">
      <rect x="43" y="108" width="13" height="13" rx="5" fill="url(#${u}l)"/><rect x="64" y="108" width="13" height="13" rx="5" fill="url(#${u}l)"/>
      <g class="robo-arm-l"><rect x="22" y="76" width="12" height="28" rx="6" fill="url(#${u}b)"/><circle cx="28" cy="104" r="7" fill="url(#${u}l)"/></g>
      <g class="robo-arm-r"><rect x="86" y="76" width="12" height="28" rx="6" fill="url(#${u}b)"/><circle cx="92" cy="104" r="7" fill="url(#${u}l)"/></g>
      <rect x="34" y="70" width="52" height="42" rx="16" fill="url(#${u}b)"/>
      <circle class="robo-heart" cx="60" cy="90" r="8" fill="url(#${u}g)"/><path d="M60 84.5l1.7 3.6 3.9.5-2.9 2.7.8 3.9-3.5-1.9-3.5 1.9.8-3.9-2.9-2.7 3.9-.5z" fill="#fff" opacity=".9"/>
      <g class="robo-head">
        <path d="M60 24V13" stroke="#93B3D3" stroke-width="4" stroke-linecap="round"/><circle class="robo-bulb" cx="60" cy="10" r="6" fill="url(#${u}g)"/>
        <rect x="16" y="38" width="10" height="18" rx="5" fill="url(#${u}l)"/><rect x="94" y="38" width="10" height="18" rx="5" fill="url(#${u}l)"/>
        <rect x="22" y="22" width="76" height="52" rx="22" fill="url(#${u}b)"/><path d="M34 29q12-5 30-4" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>
        <rect x="30" y="31" width="60" height="36" rx="16" fill="url(#${u}s)"/>
        <g class="robo-eyes"><g class="robo-lids"><ellipse cx="47" cy="46" rx="5.5" ry="7" fill="#A9ECFF"/><ellipse cx="73" cy="46" rx="5.5" ry="7" fill="#A9ECFF"/>
          <circle cx="49" cy="43" r="2" fill="#fff"/><circle cx="75" cy="43" r="2" fill="#fff"/></g></g>
        <path class="robo-smile" d="M51 57q9 7 18 0" stroke="#A9ECFF" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path class="robo-hmm" d="M54 59h11" stroke="#A9ECFF" stroke-width="3" stroke-linecap="round" fill="none"/>
        <g class="robo-cheeks" fill="#F3B6C8" opacity=".75"><ellipse cx="38" cy="56" rx="4" ry="2.6"/><ellipse cx="82" cy="56" rx="4" ry="2.6"/></g>
      </g>
    </g></svg>`;
}
