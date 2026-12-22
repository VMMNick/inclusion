/**
 * Завдання «Лампочки-код» (двійкові числа).
 * Кожна лампочка має «ціну» 8, 4, 2 або 1. Учень вмикає лампочки, щоб разом вийшло задане число.
 * Без таймера й без «помилок»: сума видно одразу, підказка м'яка.
 */
import template from './binary.html?raw';
import { binaryRounds, LAMP_VALUES } from '../../data/binary-rounds.js';
import { $, focusQuietly } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { setFeedback, progressDotsHTML } from '../../ui/feedback.js';
import { reportCorrect, session } from '../../core/session.js';
import { picture } from '../../ui/pictures.js';
import { pop } from '../../ui/effects.js';

/** Сума ввімкнених лампочок — чиста функція для тестів. */
export function lampsSum(on, values = LAMP_VALUES) {
  return values.reduce((sum, v, i) => sum + (on[i] ? v : 0), 0);
}

/** Двійковий запис з лампочок: увімкнена — 1, вимкнена — 0. */
export const lampsCode = on => on.map(b => (b ? '1' : '0')).join('');

/** Які лампочки треба ввімкнути для числа (для тестів і перевірки даних). */
export function lampsFor(target, values = LAMP_VALUES) {
  let rest = target;
  return values.map(v => {
    if (rest >= v) { rest -= v; return true; }
    return false;
  });
}

const state = {
  round: 0,
  /** @type {boolean[]} */
  on: LAMP_VALUES.map(() => false),
  solved: new Set()
};

let view = null;

const rounds = () => binaryRounds(session.level);
/** На складнішому рівні суму рахує сам учень */
const sumHidden = () => session.level === 'hard';

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'binary',
  icon: '💡',
  title: 'Лампочки-код',
  label: 'Лампочки',
  desc: 'Склади число з лампочок.',
  theme: 'butter',
  intro: 'Комп’ютер записує числа <b>лампочками</b>: світиться — це <b>1</b>, не світиться — <b>0</b>. Увімкни лампочки так, щоб разом вийшло потрібне число.',
  skill: 'знає, як комп’ютер записує числа',
  template,
  awardNote: () => `💡 Складено чисел лампочками: ${state.solved.size} з ${rounds().length}`,

  mount({ body, nextButton, complete }) {
    const el = {
      dots: $('[data-role="dots"]', body),
      story: $('[data-role="story"]', body),
      things: $('[data-role="things"]', body),
      lamps: $('[data-role="lamps"]', body),
      sum: $('[data-role="sum"]', body),
      code: $('[data-role="code"]', body),
      feedback: $('[data-role="feedback"]', body),
      actions: $('[data-role="round-actions"]', body)
    };
    const say = msg => setFeedback(el.feedback, msg);
    const round = () => rounds()[state.round];
    const isSolved = () => state.solved.has(state.round);

    function renderLamps() {
      el.lamps.innerHTML = LAMP_VALUES.map((v, i) => {
        const on = state.on[i];
        return `<button type="button" data-lamp="${i}" aria-pressed="${on}" ${isSolved() ? 'disabled' : ''}
            aria-label="Лампочка ${v}, ${on ? 'світиться' : 'не світиться'}"
            class="flex flex-col items-center gap-1 rounded-3xl border-2 p-3 sm:p-4 font-extrabold
              ${on ? 'bg-butter-soft border-butter-deep' : 'bg-white border-butter-mid hover:bg-butter-soft'}
              disabled:cursor-default">
            <span class="text-6xl ${on ? 'lamp-on' : 'grayscale opacity-30'}" aria-hidden="true">${picture('💡')}</span>
            <span class="text-2xl">${v}</span>
            <span class="flex flex-wrap justify-center gap-1 max-w-[5.5rem] min-h-[1rem]" aria-hidden="true">${
              Array.from({ length: v }, () => `<span class="w-2.5 h-2.5 rounded-full ${on ? 'bg-butter-deep' : 'bg-butter-mid'}"></span>`).join('')
            }</span>
            <span class="mt-1 w-9 h-9 rounded-xl border-2 border-lavender-mid bg-lavender-soft flex items-center justify-center text-xl font-mono" aria-hidden="true">${on ? 1 : 0}</span>
          </button>`;
      }).join('');
    }

    function renderTotals() {
      el.sum.textContent = sumHidden() && !isSolved() ? '?' : String(lampsSum(state.on));
      el.code.textContent = lampsCode(state.on);
    }

    function renderRound() {
      const r = round();
      el.dots.innerHTML = progressDotsHTML(rounds().length, state.round, i => state.solved.has(i));
      el.story.textContent = `${r.story} Склади число ${r.target}.`;
      el.things.innerHTML = picture(r.emoji.repeat(r.target));
      renderLamps();
      renderTotals();
      el.actions.innerHTML = '';
    }

    function startRound(index) {
      state.round = index;
      state.on = LAMP_VALUES.map(() => false);
      say(null);
      renderRound();
    }

    function afterToggle(i) {
      const sum = lampsSum(state.on);
      const target = round().target;
      if (sum === target) {
        state.solved.add(state.round);
        sounds.success();
        renderRound();
        reportCorrect(el.sum);
        const last = state.solved.size === rounds().length;
        say({ tone: 'ok', text: `Так! ${target} — це код <b class="font-mono">${lampsCode(state.on)}</b> 🎉` });
        if (last) {
          complete();
          say({ tone: 'ok', text: `Так! ${target} — це код <b class="font-mono">${lampsCode(state.on)}</b> 🎉
            <br><span class="text-base">Усі числа складено! Натисни «Далі».</span>` });
          focusQuietly(nextButton);
        } else {
          el.actions.innerHTML = `<button type="button" data-action="next-round"
            class="px-6 py-3 rounded-full bg-sky-deep text-white font-extrabold hover:opacity-90">Наступне число ➜</button>`;
          focusQuietly($('[data-action="next-round"]', body));
        }
        return;
      }
      renderTotals();
      renderLamps();
      focusQuietly($(`[data-lamp="${i}"]`, body));
      pop($(`[data-lamp="${i}"]`, body));
      if (sumHidden()) {
        say({ tone: 'info', text: `Полічи крапочки біля ввімкнених лампочок. Треба ${target}.` });
      } else if (sum > target) {
        say({ tone: 'hint', text: `Зараз ${sum} — це більше, ніж ${target}. Спробуй вимкнути велику лампочку і ввімкнути менші.` });
      } else {
        say({ tone: 'info', text: `Зараз ${sum}. Треба ${target}: бракує ${target - sum}.` });
      }
    }

    el.lamps.addEventListener('click', e => {
      const btn = e.target.closest('[data-lamp]');
      if (!btn || btn.disabled) return;
      const i = Number(btn.dataset.lamp);
      state.on[i] = !state.on[i];
      sounds.toggle();
      afterToggle(i);
    });

    el.actions.addEventListener('click', e => {
      if (!e.target.closest('[data-action="next-round"]')) return;
      const next = rounds().findIndex((_, i) => !state.solved.has(i));
      startRound(next < 0 ? 0 : next);
      focusQuietly($('[data-lamp="0"]', body));
    });

    view = { startRound };
    startRound(0);
  },

  reset() {
    state.solved.clear();
    view?.startRound(0);
  }
};
