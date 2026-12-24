/**
 * «Судоку з картинками»: у кожному рядку, стовпчику й квадраті 2×2 кожна картинка — один раз.
 * Невдалий хід не ставиться, а показує, де така картинка вже є. Достатньо одного судоку, решта — за бажанням.
 */
import template from './sudoku.html?raw';
import { SUDOKU_PUZZLES } from '../../data/sudoku-puzzles.js';
import { parseGrid, findConflict, rowOf, colOf } from './sudoku-engine.js';
import { $, focusQuietly } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { setFeedback } from '../../ui/feedback.js';
import { reportCorrect, reportHint, session } from '../../core/session.js';
import { sudokuGiven } from '../../core/levels.js';
import { picture, pictureFor } from '../../ui/pictures.js';
import { pop } from '../../ui/effects.js';

const WHERE = { row: 'у цьому рядку', col: 'у цьому стовпчику', block: 'у цьому квадраті' };

const state = {
  id: SUDOKU_PUZZLES[0].id,
  /** @type {number[]} */
  grid: [],
  cell: -1,
  /** клітинка, де така картинка вже є */
  twin: -1,
  solved: new Set()
};
let view = null;

const puzzle = () => SUDOKU_PUZZLES.find(p => p.id === state.id);
const givenGrid = () => parseGrid(sudokuGiven(puzzle(), session.level));
const firstPuzzle = () => (session.level === 'hard' ? SUDOKU_PUZZLES.at(-1) : SUDOKU_PUZZLES[0]).id;
const solution = () => parseGrid(puzzle().solution);

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'sudoku', icon: '🧩', title: 'Судоку з картинками', label: 'Судоку', theme: 'rose',
  desc: 'Кожна картинка — лише один раз.',
  intro: 'У кожному <b>рядку</b>, <b>стовпчику</b> і <b>квадраті</b> картинки не повторюються. Заповни порожні клітинки.',
  skill: 'розв’язує судоку з картинками',
  template,
  awardNote: () => `🧩 Розв’язано судоку: ${state.solved.size} з ${SUDOKU_PUZZLES.length}`,

  mount({ body, nextButton, complete }) {
    const el = {
      puzzles: $('[data-role="puzzles"]', body), grid: $('[data-role="grid"]', body), palette: $('[data-role="palette"]', body),
      hint: $('[data-action="hint"]', body), feedback: $('[data-role="feedback"]', body)
    };
    const say = msg => setFeedback(el.feedback, msg);
    const cellEl = i => $(`[data-cell="${i}"]`, body);
    const isDone = () => !state.grid.includes(0);

    function render() {
      const p = puzzle();
      const given = givenGrid();
      const art = pictureFor(p.symbols.map(s => s.emoji));
      el.puzzles.innerHTML = SUDOKU_PUZZLES.map(s => `<button type="button" data-puzzle="${s.id}" aria-pressed="${s.id === state.id}"
          class="flex items-center gap-2 px-5 py-3 rounded-3xl border-2 font-bold text-lg ${s.id === state.id ? 'bg-rose-soft border-rose-deep' : 'bg-white border-rose-mid hover:bg-rose-soft'}">
          <span class="text-2xl" aria-hidden="true">${picture(s.icon)}</span> <span>${s.short} <span class="text-sm font-semibold">(${s.level})</span></span>
          ${state.solved.has(s.id) ? '<span aria-hidden="true">✅</span><span class="sr-only">виконано</span>' : ''}</button>`).join('');

      el.grid.innerHTML = state.grid.map((v, i) => {
        const look = i === state.cell ? 'bg-rose-soft ring-4 ring-rose-deep' : i === state.twin ? 'needs-review' : given[i] ? 'bg-lavender-soft' : v ? 'bg-mint-soft' : 'bg-white hover:bg-rose-soft';
        return `<button type="button" data-cell="${i}" ${v ? 'aria-disabled="true"' : ''} ${i === state.cell ? 'aria-current="true"' : ''}
            aria-label="Рядок ${rowOf(i) + 1}, стовпчик ${colOf(i) + 1}: ${v ? p.symbols[v - 1].label : 'порожньо'}"
            class="sudoku-cell ${look} ${v ? 'cursor-default' : ''}"><span aria-hidden="true">${v ? art(p.symbols[v - 1].emoji) : ''}</span></button>`;
      }).join('');

      el.palette.innerHTML = p.symbols.map((s, i) => `<button type="button" data-symbol="${i + 1}" ${isDone() ? 'disabled' : ''}
          class="card flex flex-col items-center gap-1 rounded-3xl border-2 border-rose-mid bg-white p-3 font-bold hover:bg-rose-soft disabled:opacity-50">
          <span class="text-5xl" aria-hidden="true">${art(s.emoji)}</span><span class="text-sm sm:text-base">${s.label}</span></button>`).join('');
      el.hint.disabled = isDone();
    }

    function start() {
      state.grid = givenGrid();
      state.cell = state.grid.indexOf(0);
      state.twin = -1;
      say(null);
      render();
    }

    function put(value) {
      const i = state.cell;
      state.grid[i] = value;
      state.twin = -1;
      const next = state.grid.findIndex((v, j) => v === 0 && j > i);
      state.cell = next >= 0 ? next : state.grid.indexOf(0);
      render();
      pop(cellEl(i));
      reportCorrect(cellEl(i));
      if (isDone()) {
        state.solved.add(state.id);
        sounds.success();
        complete();
        render();
        say({ tone: 'ok', text: `Судоку розв’язано! 🎉<br><span class="text-base">${state.solved.size < SUDOKU_PUZZLES.length ? 'Можеш спробувати інше судоку вгорі або натиснути «Далі».' : 'Це були всі судоку! Натисни «Далі».'}</span>` });
        focusQuietly(nextButton);
        return true;
      }
      return false;
    }

    function choose(value) {
      if (state.cell < 0) return;
      const label = puzzle().symbols[value - 1].label;
      const conflict = findConflict(state.grid, state.cell, value);
      if (!conflict && solution()[state.cell] === value) {
        if (put(value)) return;
        sounds.place();
        say({ tone: 'ok', text: `«${label}» стоїть на своєму місці. Наступну клітинку вже обрано.` });
      } else {
        state.twin = conflict ? conflict.index : -1;
        sounds.hint();
        reportHint();
        render();
        say({ tone: 'hint', text: conflict
          ? `«${label}» вже є ${WHERE[conflict.where]} (клітинка з пунктиром). Спробуй іншу картинку.`
          : `Поки що «${label}» нікому не заважає, але далі не вистачить місця. Спробуй іншу картинку.` });
      }
      focusQuietly($(`[data-symbol="${value}"]`, body));
    }

    el.puzzles.addEventListener('click', e => {
      const btn = e.target.closest('[data-puzzle]');
      if (!btn || btn.dataset.puzzle === state.id) return;
      state.id = btn.dataset.puzzle;
      start();
      sounds.select();
      focusQuietly($(`[data-puzzle="${state.id}"]`, body));
    });
    el.grid.addEventListener('click', e => {
      const btn = e.target.closest('[data-cell]');
      if (!btn || state.grid[Number(btn.dataset.cell)]) return;
      state.cell = Number(btn.dataset.cell);
      state.twin = -1;
      sounds.select();
      render();
      focusQuietly(cellEl(state.cell));
    });
    // Стрілки переносять фокус між клітинками
    el.grid.addEventListener('keydown', e => {
      const btn = e.target.closest('[data-cell]');
      const step = { ArrowUp: -4, ArrowDown: 4, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!btn || !step) return;
      const from = Number(btn.dataset.cell);
      const to = from + step;
      e.preventDefault();
      if (to < 0 || to > 15 || (Math.abs(step) === 1 && rowOf(to) !== rowOf(from))) return;
      cellEl(to).focus();
    });
    el.palette.addEventListener('click', e => {
      const btn = e.target.closest('[data-symbol]');
      if (btn && !btn.disabled) choose(Number(btn.dataset.symbol));
    });
    el.hint.addEventListener('click', () => {
      if (state.cell < 0) return;
      const value = solution()[state.cell];
      if (put(value)) return;
      sounds.select();
      say({ tone: 'info', text: `Тут має бути «${puzzle().symbols[value - 1].label}». Далі спробуй ти!` });
      focusQuietly(el.hint);
    });

    state.id = firstPuzzle();
    view = { start };
    start();
  },

  reset() {
    state.solved.clear();
    state.id = firstPuzzle();
    view?.start();
  }
};
