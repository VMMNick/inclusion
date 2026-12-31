/**
 * «Крамниця»: дитина викладає гроші, щоб заплатити рівно стільки, скільки треба, або дати решту.
 * Одну суму можна скласти по-різному — підходить будь-який спосіб.
 */
import template from './shop.html?raw';
import { shopLevel, priceOf, amountFor } from '../../data/shop-rounds.js';
import { $, focusQuietly } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { reportCorrect, reportHint, session } from '../../core/session.js';
import { setFeedback, progressDotsHTML } from '../../ui/feedback.js';
import { pictureFor } from '../../ui/pictures.js';
import { speakButton } from '../../ui/speak-button.js';
import { pop } from '../../ui/effects.js';

const TRAY_MAX = 15;
const state = { round: 0, /** @type {number[]} */ tray: [], solved: false, finished: false };
let view = null;

const level = () => shopLevel(session.level);
export const trayTotal = tray => tray.reduce((a, b) => a + b, 0);

/** До 10 грн — монети, далі — папірці. */
const moneyHTML = v => `<span class="${v > 10 ? 'money-note' : `money-coin money-${v}`}" aria-hidden="true"><b>${v}</b><small>грн</small></span>`;

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'shop', icon: '🛒', title: 'Крамниця', label: 'Крамниця', theme: 'lime',
  desc: 'Заплати за покупку й порахуй решту.',
  intro: 'Виклади на стіл рівно стільки грошей, скільки треба. Зайву монету можна забрати: просто <b>натисни на неї</b>.',
  skill: 'рахує гроші й решту',
  template,

  mount({ body, nextButton, complete }) {
    const part = role => $(`[data-role="${role}"]`, body);
    const say = msg => setFeedback(part('feedback'), msg);
    const round = () => level().rounds[state.round];
    const payButton = $('[data-action="pay"]', body);
    const sumHidden = () => session.level === 'hard' && !state.solved;

    function render() {
      const r = round();
      const total = level().rounds.length;
      const art = pictureFor(level().rounds.flatMap(x => x.goods.map(g => g.emoji)));
      part('dots').innerHTML = progressDotsHTML(total, state.round, i => i < state.round || (i === state.round && state.solved));
      part('counter').textContent = `Покупка ${state.round + 1} з ${total}`;
      const text = r.pay
        ? `Ти — продавець. Покупець дав ${r.pay} грн. Скільки решти йому дати?`
        : r.goods.length > 1 ? 'Заплати за обидві покупки разом.' : 'Заплати за покупку.';
      part('question').innerHTML = `<ul class="flex flex-wrap justify-center gap-4 mb-3">${r.goods.map(g => `<li class="flex flex-col items-center bg-white rounded-3xl border-2 border-lime-mid px-6 py-3 font-extrabold">
          <span class="text-6xl" aria-hidden="true">${art(g.emoji)}</span><span>${g.name}: <span class="text-xl text-lime-deep">${g.price} грн</span></span></li>`).join('')}</ul>
        <div class="flex items-center justify-center gap-3"><p class="text-xl sm:text-2xl font-extrabold">${text}</p>${speakButton('question')}</div>`;
      part('wallet').innerHTML = level().coins.map(v => `<button type="button" data-coin="${v}" ${state.solved ? 'disabled' : ''} aria-label="Викласти на стіл: ${v} грн" class="money">${moneyHTML(v)}</button>`).join('');
      part('tray').innerHTML = state.tray.map((v, i) => `<button type="button" data-tray="${i}" ${state.solved ? 'disabled' : ''} aria-label="На столі ${v} грн. Забрати" class="money">${moneyHTML(v)}</button>`).join('')
        || '<p class="text-ink/70 italic">Поки що порожньо</p>';
      part('sum').textContent = sumHidden() ? '(порахуй, скільки тут)' : `разом: ${trayTotal(state.tray)} грн`;
      payButton.textContent = r.pay ? 'Дати решту' : 'Заплатити';
      payButton.disabled = state.solved || !state.tray.length;
      part('round-actions').innerHTML = state.solved && !state.finished
        ? '<button type="button" data-action="next-buy" class="px-6 py-3 rounded-full bg-sky-deep text-white font-extrabold hover:opacity-90">Наступна покупка ▶</button>' : '';
    }

    function pay() {
      const r = round();
      const want = amountFor(r);
      const got = trayTotal(state.tray);
      if (got !== want) {
        sounds.hint();
        reportHint();
        const less = got < want;
        const tip = r.pay ? ` Решта — це ${r.pay} − ${priceOf(r)}.` : r.goods.length > 1 ? ' Спершу додай обидві ціни.' : '';
        say({ tone: 'hint', text: `${less ? 'Цього ще замало, додай трохи.' : 'Тут більше, ніж треба. Забери щось зі столу.'}${tip}` });
        focusQuietly(payButton);
        return;
      }
      state.solved = true;
      state.finished = state.round === level().rounds.length - 1;
      render();
      (state.finished ? sounds.success : sounds.right)();
      reportCorrect(part('tray'));
      const sum = r.goods.length > 1 ? `${r.goods.map(g => g.price).join(' + ')} = ${priceOf(r)}. ` : '';
      const done = r.pay ? `${sum}Решта: ${r.pay} − ${priceOf(r)} = ${want} грн.` : `${sum}Рівно ${want} грн. Дякуємо за покупку!`;
      say({ tone: 'ok', text: `Так! ${done}${state.finished ? '<br>Усі покупки зроблено! 🎉 Натисни «Далі».' : ''}` });
      if (state.finished) { complete(); focusQuietly(nextButton); } else focusQuietly($('[data-action="next-buy"]', body));
    }

    function start(index) {
      Object.assign(state, { round: index, tray: [], solved: false, finished: false });
      say(null);
      render();
    }

    body.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      if (btn.dataset.coin) {
        if (state.tray.length >= TRAY_MAX) { say({ tone: 'hint', text: 'На столі вже багато монет. Спробуй узяти більші 🙂' }); return; }
        state.tray.push(Number(btn.dataset.coin));
        sounds.place();
        say(null);
        render();
        pop($(`[data-tray="${state.tray.length - 1}"]`, body));
        focusQuietly($(`[data-coin="${btn.dataset.coin}"]`, body));
      } else if (btn.dataset.tray) {
        state.tray.splice(Number(btn.dataset.tray), 1);
        sounds.move();
        say(null);
        render();
        focusQuietly($('[data-tray]', body) || $('[data-coin]', body));
      } else if (btn.dataset.action === 'pay') pay();
      else if (btn.dataset.action === 'next-buy') { start(state.round + 1); focusQuietly($('[data-coin]', body)); }
    });

    view = { start };
    start(0);
  },

  reset() { view?.start(0); }
};
