/**
 * «Повтори ритм»: дитина дивиться (і слухає, якщо звук увімкнено) ряд інструментів та повторює його.
 * Поспішати не треба: ритм можна показати ще раз скільки завгодно, а помилка не скидає зіграного.
 *   Легший     — ряд видно весь час.
 *   Звичайний  — ряд ховається, коли учень починає повторювати.
 *   Складніший — ряд видно лише тоді, коли він звучить.
 */
import template from './rhythm.html?raw';
import { PADS, rhythmRounds } from '../../data/rhythm-rounds.js';
import { $, sleep, focusQuietly } from '../../core/dom.js';
import { on } from '../../core/events.js';
import { sounds } from '../../core/audio.js';
import { reportCorrect, reportHint, session } from '../../core/session.js';
import { setFeedback, progressDotsHTML } from '../../ui/feedback.js';
import { picture } from '../../ui/pictures.js';
import { pop } from '../../ui/effects.js';

const STEP_MS = 700;
const state = { round: 0, done: 0, shown: false, lit: -1, solved: false, finished: false };
let view = null;
/** Номер показу: новий показ або інший екран зупиняє попередній */
let showing = 0;

const rounds = () => rhythmRounds(session.level);

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'rhythm', icon: '🥁', title: 'Повтори ритм', label: 'Ритм', theme: 'sky',
  desc: 'Запам’ятай і повтори ряд інструментів.',
  intro: 'Натисни «Показати ритм» і подивись, хто грає по черзі. Потім <b>повтори</b>. Показати можна ще раз, скільки захочеш.',
  skill: 'запам’ятовує й повторює ритм',
  template,

  mount({ body, nextButton, complete }) {
    const part = role => $(`[data-role="${role}"]`, body);
    const say = msg => setFeedback(part('feedback'), msg);
    const live = part('live');
    const pattern = () => rounds()[state.round];

    /** Чи видно картинку на місці i */
    const visible = i => state.solved || i < state.done || i === state.lit
      || (state.shown && (session.level === 'easy' || (session.level === 'normal' && !state.done && showing === 0)));

    function render() {
      const total = rounds().length;
      part('dots').innerHTML = progressDotsHTML(total, state.round, i => i < state.round || (i === state.round && state.solved));
      part('counter').textContent = `Ритм ${state.round + 1} з ${total}`;
      $('[data-action="play"]', body).textContent = state.shown ? '▶ Показати ще раз' : '▶ Показати ритм';
      part('pattern').innerHTML = pattern().map((pad, i) => {
        const look = i === state.lit ? 'border-sky-deep bg-butter-mid ring-4 ring-sky-mid' : i < state.done || state.solved ? 'border-mint-deep bg-mint-soft' : 'border-sky-mid bg-white';
        return `<li class="w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-4xl ${look}">
          ${visible(i) ? `<span aria-hidden="true">${picture(PADS[pad].emoji)}</span><span class="sr-only">${PADS[pad].name}</span>` : `<span aria-hidden="true" class="text-2xl font-extrabold text-ink/50">${i + 1}</span><span class="sr-only">місце ${i + 1}</span>`}</li>`;
      }).join('');
      part('pads').innerHTML = PADS.map((p, i) => `<button type="button" data-pad="${i}" ${state.solved ? 'disabled' : ''}
          class="card flex flex-col items-center gap-1 rounded-3xl border-2 p-4 font-bold ${state.lit >= 0 && pattern()[state.lit] === i ? 'bg-butter-mid border-sky-deep' : 'bg-white border-sky-mid hover:bg-butter-soft'} disabled:opacity-60">
          <span class="text-5xl" aria-hidden="true">${picture(p.emoji)}</span><span>${p.name}</span></button>`).join('');
      part('round-actions').innerHTML = state.solved && !state.finished
        ? '<button type="button" data-action="next-rhythm" class="px-6 py-3 rounded-full bg-sky-deep text-white font-extrabold hover:opacity-90">Наступний ритм ▶</button>' : '';
    }

    function stopShow() {
      showing = 0;
      state.lit = -1;
    }

    async function show() {
      const mine = Date.now() + Math.random();
      showing = mine;
      state.shown = true;
      say({ tone: 'info', text: 'Дивись, хто грає по черзі…' });
      for (let i = 0; i < pattern().length; i++) {
        state.lit = i;
        render();
        live.textContent = PADS[pattern()[i]].name;      // екранний читач називає інструмент
        sounds.note(PADS[pattern()[i]].freq);
        await sleep(STEP_MS);
        if (showing !== mine) return;
        state.lit = -1;
        render();
        await sleep(STEP_MS / 4);
        if (showing !== mine) return;
      }
      stopShow();
      render();
      say({ tone: 'info', text: 'Тепер ти! Натискай інструменти по черзі.' });
    }

    function hit(pad) {
      if (!state.shown) {
        sounds.note(PADS[pad].freq);
        say({ tone: 'info', text: `Це ${PADS[pad].name.toLowerCase()}. Натисни «Показати ритм», щоб почати.` });
        return;
      }
      stopShow();
      sounds.note(PADS[pad].freq);
      if (pattern()[state.done] !== pad) {
        reportHint();
        render();
        say({ tone: 'hint', text: `На місці ${state.done + 1} грає інший інструмент. Спробуй ще або натисни «Показати ще раз».` });
        focusQuietly($(`[data-pad="${pad}"]`, body));
        return;
      }
      state.done += 1;
      state.solved = state.done === pattern().length;
      state.finished = state.solved && state.round === rounds().length - 1;
      render();
      if (!state.solved) {
        say({ tone: 'ok', text: `Так! Зіграно ${state.done} з ${pattern().length}.` });
        pop($(`[data-pad="${pad}"]`, body));
        focusQuietly($(`[data-pad="${pad}"]`, body));
        return;
      }
      sounds.success();
      reportCorrect(part('pattern'));
      say({ tone: 'ok', text: state.finished ? 'Усі ритми зіграно! 🎉 Натисни «Далі».' : 'Ритм зіграно! 🎉' });
      if (state.finished) { complete(); focusQuietly(nextButton); } else focusQuietly($('[data-action="next-rhythm"]', body));
    }

    function start(index) {
      stopShow();
      Object.assign(state, { round: index, done: 0, shown: false, solved: false, finished: false });
      say(null);
      render();
    }

    body.addEventListener('click', e => {
      if (e.target.closest('[data-action="play"]')) { show(); return; }
      if (e.target.closest('[data-action="next-rhythm"]')) { start(state.round + 1); focusQuietly($('[data-action="play"]', body)); return; }
      const pad = e.target.closest('[data-pad]');
      if (pad && !pad.disabled) hit(Number(pad.dataset.pad));
    });
    on('page:changed', () => { if (showing) { stopShow(); render(); } });

    view = { start };
    start(0);
  },

  reset() { view?.start(0); }
};
