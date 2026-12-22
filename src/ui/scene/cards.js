/**
 * «Екранні» картки для сцен: чат, новина, пароль, лист, фото.
 * Це намальовані приклади — жодних справжніх сайтів чи людей.
 */
import { escapeHTML } from '../../core/dom.js';
import { picture } from '../pictures.js';

const RENDER = {
  /** { type:'chat', from:'Незнайомець', face:'👤', lines:['…'], reply:'…' } — reply зʼявляється після відповіді */
  chat: (c, solved) => `<div class="sc-card sc-phone"><p class="sc-head">${picture(c.face)} <span>${escapeHTML(c.from)}</span></p>
      ${c.lines.map((t, i) => `<p class="sc-bubble" style="animation-delay:${0.2 + i * 0.7}s">${escapeHTML(t)}</p>`).join('')}
      ${solved && c.reply ? `<p class="sc-bubble sc-mine">${escapeHTML(c.reply)}</p>` : ''}</div>`,

  /** { type:'news', source:'…', title:'…', pic:'🐘', stamp:'Вигадка' } */
  news: (c, solved) => `<div class="sc-card sc-news"><p class="sc-source">${escapeHTML(c.source)}</p><div class="sc-pic">${picture(c.pic)}</div>
      <p class="sc-title">${escapeHTML(c.title)}</p>${solved && c.stamp ? `<span class="sc-stamp">${escapeHTML(c.stamp)}</span>` : ''}</div>`,

  /** { type:'password', value:'12345', level: 1…3 } — «міцність» видно після відповіді */
  password: (c, solved) => `<div class="sc-card sc-pass"><p class="sc-head">${picture('🔑')} <span>Пароль</span></p><p class="sc-field">${escapeHTML(c.value)}</p>
      <div class="sc-meter"><i class="${solved ? `sc-l${c.level}` : ''}"></i></div></div>`,

  /** { type:'photo', items:['🐟 50 40 30'], stamp:'Створено ШІ' } */
  photo: (c, solved) => `<div class="sc-card sc-photo"><div class="sc-frame" style="background:${c.color || '#CFE6F7'}">
      ${c.items.map(line => { const [e, x, y, s] = line.split(' '); return `<span style="left:${x}%;top:${y}%;font-size:${s}cqw">${picture(e)}</span>`; }).join('')}</div>
      ${solved && c.stamp ? `<span class="sc-stamp">${escapeHTML(c.stamp)}</span>` : ''}</div>`
};

export const CARD_TYPES = Object.keys(RENDER);
export const cardHTML = (card, solved) => (RENDER[card.type] ? RENDER[card.type](card, solved) : '');
