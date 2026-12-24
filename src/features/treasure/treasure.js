/**
 * «Карта скарбів»: координати на клітинках. Стовпчик — літера, рядок — цифра.
 * Невдала клітинка лише показує свою адресу, і дитина бачить, куди рухатись.
 */
import template from './treasure.html?raw';
import { COLS, ROWS, LANDMARKS, treasureRounds } from '../../data/treasure-map.js';
import { cellName, parseCell, movesText } from './treasure-engine.js';
import { $, focusQuietly } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { reportCorrect, reportHint, session } from '../../core/session.js';
import { setFeedback, progressDotsHTML } from '../../ui/feedback.js';
import { picture } from '../../ui/pictures.js';
import { speakButton } from '../../ui/speak-button.js';

const state = { round: 0, wrong: '', solved: false, finished: false };
let view = null;

const rounds = () => treasureRounds(session.level);
const landmarkAt = cell => LANDMARKS.find(l => l.at === cell);

/** Умова задачки словами. */
export function questionText(r) {
  if (r.type === 'find') return `Скарб сховано в клітинці ${r.at}. Натисни її на карті.`;
  if (r.type === 'name') return `У якій клітинці ${landmarkAt(r.at).name}?`;
  return `Почни від ${landmarkAt(r.from).from}: ${movesText(r.moves)}. Натисни клітинку, де скарб.`;
}

/** Підказка: що саме не збіглося. */
export function mapHint(want, got) {
  const [wantCol, wantRow] = parseCell(want);
  const [col, row] = parseCell(got);
  if (col === wantCol) return `Стовпчик ${COLS[col]} правильний. Тепер знайди рядок ${wantRow + 1}.`;
  if (row === wantRow) return `Рядок ${row + 1} правильний. Тепер знайди стовпчик ${COLS[wantCol]}.`;
  return `Спершу знайди літеру ${COLS[wantCol]} вгорі, а потім цифру ${wantRow + 1} збоку.`;
}

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'treasure', icon: '🗺️', title: 'Карта скарбів', label: 'Карта', theme: 'teal',
  desc: 'Знайди скарб за адресою клітинки.',
  intro: 'У кожної клітинки є адреса: спершу <b>літера</b> стовпчика, потім <b>цифра</b> рядка. Наприклад, В3.',
  skill: 'знаходить місце на карті за координатами',
  template,

  mount({ body, nextButton, complete }) {
    const part = role => $(`[data-role="${role}"]`, body);
    const say = msg => setFeedback(part('feedback'), msg);
    const round = () => rounds()[state.round];

    function render() {
      const r = round();
      part('dots').innerHTML = progressDotsHTML(rounds().length, state.round, i => i < state.round || (i === state.round && state.solved));
      part('counter').textContent = `Задачка ${state.round + 1} з ${rounds().length}`;
      part('question').innerHTML = `<div class="flex items-center justify-center gap-3"><p class="text-xl sm:text-2xl font-extrabold">${questionText(r)}</p>${speakButton('question')}</div>
        ${r.type === 'name' ? `<div class="flex flex-wrap justify-center gap-3 mt-4">${r.options.map(o => `<button type="button" data-address="${o}" ${state.solved ? 'disabled' : ''}
          class="card rounded-2xl border-2 px-6 py-3 text-2xl font-extrabold ${state.solved && o === r.at ? 'bg-mint-soft border-mint-deep' : o === state.wrong ? 'needs-review' : 'bg-white border-teal-mid hover:bg-butter-soft'}">${o}</button>`).join('')}</div>` : ''}`;

      const heads = `<span aria-hidden="true"></span>${COLS.map(c => `<span class="map-head" aria-hidden="true">${c}</span>`).join('')}`;
      const rows = Array.from({ length: ROWS }, (_, row) => `<span class="map-head" aria-hidden="true">${row + 1}</span>${COLS.map((_, col) => {
        const cell = cellName(col, row);
        const mark = landmarkAt(cell);
        const found = state.solved && cell === r.at && r.type !== 'name';
        const focusOn = (r.type === 'name' && cell === r.at) || (r.type === 'path' && cell === r.from);
        const look = found ? 'bg-butter-mid border-butter-deep' : cell === state.wrong ? 'needs-review' : focusOn ? 'bg-lavender-soft ring-4 ring-lavender-deep' : 'bg-white hover:bg-butter-soft';
        const label = `${cell}${mark ? `, ${mark.name}` : ''}${found ? ', тут скарб' : ''}`;
        return `<button type="button" data-map="${cell}" aria-label="${label}" class="map-cell ${look}"><span aria-hidden="true">${found ? picture('💎') : mark ? picture(mark.emoji) : cell === state.wrong ? `<small>${cell}</small>` : ''}</span></button>`;
      }).join('')}`).join('');
      part('map').innerHTML = heads + rows;
      part('round-actions').innerHTML = state.solved && !state.finished
        ? '<button type="button" data-action="next-map" class="px-6 py-3 rounded-full bg-sky-deep text-white font-extrabold hover:opacity-90">Наступна задачка ▶</button>' : '';
    }

    function answer(cell) {
      const r = round();
      const selector = r.type === 'name' ? `[data-address="${cell}"]` : `[data-map="${cell}"]`;
      if (cell !== r.at) {
        state.wrong = cell;
        sounds.hint();
        reportHint();
        render();
        const hint = r.type === 'find' ? `Це клітинка ${cell}. ${mapHint(r.at, cell)}`
          : r.type === 'name' ? 'Подивись, яка літера над цим стовпчиком і яка цифра збоку.'
          : `Це клітинка ${cell}. Почни з клітинки з рамкою й рахуй: ${movesText(r.moves)}.`;
        say({ tone: 'hint', text: hint });
        focusQuietly($(selector, body));
        return;
      }
      state.wrong = '';
      state.solved = true;
      state.finished = state.round === rounds().length - 1;
      render();
      (state.finished ? sounds.success : sounds.right)();
      reportCorrect($(selector, body));
      say({ tone: 'ok', text: `${r.type === 'name' ? `Так, ${landmarkAt(r.at).name} у клітинці ${r.at}.` : `Скарб знайдено в клітинці ${r.at}! 💎`}${state.finished ? '<br>Усю карту пройдено! Натисни «Далі».' : ''}` });
      if (state.finished) { complete(); focusQuietly(nextButton); } else focusQuietly($('[data-action="next-map"]', body));
    }

    function start(index) {
      Object.assign(state, { round: index, wrong: '', solved: false, finished: false });
      say(null);
      render();
    }

    body.addEventListener('click', e => {
      if (e.target.closest('[data-action="next-map"]')) { start(state.round + 1); focusQuietly($(round().type === 'name' ? '[data-address]' : '[data-map]', body)); return; }
      if (state.solved) return;
      const address = e.target.closest('[data-address]');
      const cell = e.target.closest('[data-map]');
      if (address) answer(address.dataset.address);
      else if (cell && round().type !== 'name') answer(cell.dataset.map);
      else if (cell) say({ tone: 'info', text: 'Тут треба обрати адресу над картою.' });
    });
    // Стрілки переносять фокус між клітинками
    part('map').addEventListener('keydown', e => {
      const btn = e.target.closest('[data-map]');
      const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (!btn || !step) return;
      e.preventDefault();
      const [col, row] = parseCell(btn.dataset.map);
      $(`[data-map="${cellName(col + step[0], row + step[1])}"]`, body)?.focus();
    });

    view = { start };
    start(0);
  },

  reset() { view?.start(0); }
};
