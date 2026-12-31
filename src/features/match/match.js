/**
 * Завдання «Знайди пару»: натисни картку в одній колонці, потім її пару в іншій.
 * Можна починати з будь-якої колонки. Невдала пара — лише м'яка підказка, вибір лишається.
 * Достатньо зібрати один набір, щоб перейти далі; інші — за бажанням.
 */
import template from './match.html?raw';
import { MATCH_SETS, HARD_MATCH_SET } from '../../data/match-sets.js';
import { $, focusQuietly, escapeHTML } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { setFeedback } from '../../ui/feedback.js';
import { reportCorrect, reportHint, session } from '../../core/session.js';
import { matchSets } from '../../core/levels.js';
import { picture, pictureFor } from '../../ui/pictures.js';
import { pop } from '../../ui/effects.js';

/** Чи утворюють ліва й права картки пару — чиста функція для тестів. */
export const isPair = (leftId, rightId) => leftId === rightId;

/** Права колонка в заданому порядку (або в природному, якщо порядку немає). */
export function rightColumn(set) {
  const order = set.rightOrder && set.rightOrder.length === set.pairs.length ? set.rightOrder : set.pairs.map(p => p.id);
  return order.map(id => set.pairs.find(p => p.id === id));
}

const state = {
  setId: MATCH_SETS[0].id,
  /** @type {{side:'left'|'right', id:string} | null} */
  picked: null,
  /** @type {Set<string>} зібрані пари поточного набору */
  matched: new Set(),
  solved: new Set()
};

let view = null;

const sets = () => matchSets(MATCH_SETS, HARD_MATCH_SET, session.level);
const currentSet = () => sets().find(s => s.id === state.setId);

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'match',
  icon: '🔗',
  title: 'Знайди пару',
  label: 'Пари',
  desc: 'З’єднай картки, що пасують одна одній.',
  theme: 'teal',
  intro: 'Натисни картку зліва, а потім її <b>пару</b> справа. Можна й навпаки — спершу справа.',
  skill: 'вміє знаходити зв’язки між речами',
  template,

  mount({ body, nextButton, complete }) {
    const el = {
      sets: $('[data-role="sets"]', body),
      title: $('[data-role="set-title"]', body),
      left: $('[data-role="left"]', body),
      right: $('[data-role="right"]', body),
      feedback: $('[data-role="feedback"]', body)
    };
    const say = msg => setFeedback(el.feedback, msg);

    function renderSets() {
      el.sets.innerHTML = sets().map(s => {
        const active = s.id === state.setId;
        const solved = state.solved.has(s.id);
        return `<button type="button" data-set="${s.id}" aria-pressed="${active}"
            aria-label="Набір: ${s.title}${solved ? ', виконано' : ''}"
            class="flex items-center gap-2 px-5 py-3 rounded-3xl border-2 font-bold text-lg
              ${active ? 'bg-teal-soft border-teal-deep' : 'bg-white border-teal-mid hover:bg-teal-soft'}">
            <span aria-hidden="true">${picture(s.icon)}</span> ${s.short} ${solved ? '<span aria-hidden="true">✅</span>' : ''}
          </button>`;
      }).join('');
      el.title.textContent = currentSet().title;
    }

    function cardHTML(side, pair) {
      const art = pictureFor(currentSet().pairs.map(p => p[side].emoji));
      const item = pair[side];
      const done = state.matched.has(pair.id);
      const picked = state.picked && state.picked.side === side && state.picked.id === pair.id;
      const look = done ? 'bg-mint-soft border-mint-mid'
        : picked ? 'bg-teal-soft border-teal-deep ring-4 ring-teal-mid'
        : 'bg-white border-teal-mid hover:bg-teal-soft';
      return `<li><button type="button" data-side="${side}" data-pair="${pair.id}" ${done ? 'disabled' : ''}
          aria-pressed="${picked}"
          aria-label="${escapeHTML(item.label)}${done ? ', пару знайдено' : ''}"
          class="relative w-full min-h-[4.5rem] h-full flex flex-col sm:flex-row items-center gap-1 sm:gap-3 text-center sm:text-left rounded-3xl border-2 p-3 sm:p-4 font-bold text-base sm:text-lg ${look} disabled:cursor-default">
          <span class="text-4xl sm:text-5xl flex-none" aria-hidden="true">${art(item.emoji)}</span>
          <span class="flex-1 min-w-0 [overflow-wrap:normal] [word-break:normal] hyphens-auto" lang="uk">${escapeHTML(item.label)}</span>
          ${done ? '<span class="absolute top-1.5 right-2 sm:static text-base sm:text-lg" aria-hidden="true">✅</span>' : ''}
        </button></li>`;
    }

    function renderCards() {
      const set = currentSet();
      el.left.innerHTML = set.pairs.map(p => cardHTML('left', p)).join('');
      el.right.innerHTML = rightColumn(set).map(p => cardHTML('right', p)).join('');
    }

    function restart() {
      state.picked = null;
      state.matched = new Set();
      say(null);
      renderSets();
      renderCards();
    }

    function pick(side, id) {
      const set = currentSet();
      if (!state.picked || state.picked.side === side) {
        // Перший вибір (або передумали в тій самій колонці)
        state.picked = state.picked && state.picked.side === side && state.picked.id === id ? null : { side, id };
        sounds.select();
        renderCards();
        focusQuietly($(`[data-side="${side}"][data-pair="${id}"]`, body));
        if (state.picked) {
          const other = side === 'left' ? 'справа' : 'зліва';
          say({ tone: 'info', text: `Обрано «${escapeHTML(set.pairs.find(p => p.id === id)[side].label)}». Тепер натисни пару ${other}.` });
        } else {
          say(null);
        }
        return;
      }

      const first = state.picked;
      if (isPair(first.id, id)) {
        state.matched.add(id);
        state.picked = null;
        sounds.right();
        renderCards();
        const btn = $(`[data-side="${side}"][data-pair="${id}"]`, body);
        pop(btn);
        reportCorrect(btn);
        const pair = set.pairs.find(p => p.id === id);
        if (state.matched.size === set.pairs.length) {
          state.solved.add(set.id);
          sounds.success();
          complete();
          renderSets();
          const more = sets().length > state.solved.size;
          say({ tone: 'ok', text: `Усі пари знайдено! 🎉
            <br><span class="text-base">${more ? 'Можеш обрати інший набір угорі або натиснути «Далі».' : 'Усі набори зібрано! Натисни «Далі».'}</span>` });
          focusQuietly(nextButton);
        } else {
          say({ tone: 'ok', text: `Так! ${pair.left.emoji} ${escapeHTML(pair.left.label)} — ${pair.right.emoji} ${escapeHTML(pair.right.label)}` });
          const nextFree = $('[data-side="left"]:not([disabled])', body);
          focusQuietly(nextFree);
        }
      } else {
        sounds.hint();
        reportHint();
        const chosen = set.pairs.find(p => p.id === first.id)[first.side];
        say({ tone: 'hint', text: `Ця картка не пасує до «${escapeHTML(chosen.label)}». Спробуй іншу 🙂` });
        focusQuietly($(`[data-side="${first.side}"][data-pair="${first.id}"]`, body));
      }
    }

    el.sets.addEventListener('click', e => {
      const btn = e.target.closest('[data-set]');
      if (!btn || btn.dataset.set === state.setId) return;
      state.setId = btn.dataset.set;
      restart();
      sounds.select();
      focusQuietly($(`[data-set="${state.setId}"]`, body));
    });

    const onCard = e => {
      const btn = e.target.closest('[data-pair]');
      if (!btn || btn.disabled) return;
      pick(btn.dataset.side, btn.dataset.pair);
    };
    el.left.addEventListener('click', onCard);
    el.right.addEventListener('click', onCard);

    state.setId = sets()[0].id;
    view = { restart };
    restart();
  },

  reset() {
    state.solved.clear();
    state.setId = sets()[0].id;
    view?.restart();
  },

  awardNote: () => `🔗 Зібрано наборів пар: ${state.solved.size} з ${sets().length}`
};
