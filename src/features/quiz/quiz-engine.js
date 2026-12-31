/**
 * Рушій вікторини: задачки по одній, без автопереходів.
 * Неправильний варіант м'яко позначається й вимикається — дитина рано чи пізно знайде правильний.
 * Наступна задачка відкривається лише кнопкою.
 * Кнопка «💡 Підказка» прибирає один зайвий варіант (без жодних штрафів).
 */
import { $, focusQuietly } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { reportCorrect, reportHint, reportHelp, session } from '../../core/session.js';
import { quizRounds } from '../../core/levels.js';
import { themeOf } from '../../config/themes.js';
import { feedbackHTML, progressDotsHTML } from '../../ui/feedback.js';
import { pictureFor, photoPicture } from '../../ui/pictures.js';
import { speakButton } from '../../ui/speak-button.js';
import { sceneHTML } from '../../ui/scene/scene.js';

const SHELL = `
  <div data-role="quiz-progress"></div>
  <div data-role="quiz-zone" data-speak-scope><div data-role="quiz-picture"></div><div data-role="quiz-question"></div></div>
  <div data-role="quiz-status" class="mt-5" role="status" aria-live="polite"></div>`;

/**
 * @param {Object} opts
 * @param {HTMLElement} opts.root                  Куди малювати вікторину
 * @param {{ theme: string, hint: string, rounds: import('../../types.js').QuizRound[], hardRounds?: import('../../types.js').QuizRound[] }} opts.config
 *   Замість rounds можна передати roundsFor(level) — тоді задачки для рівня складності будує саме завдання.
 * @param {() => void} opts.onComplete             Усі задачки розв’язано
 * @param {() => HTMLElement | null} [opts.getFocusAfterComplete]
 * @param {(round: import('../../types.js').QuizRound) => string} [opts.renderPicture]  Власна картинка (напр. фото машини)
 */
export function createQuiz({ root, config, onComplete, getFocusAfterComplete, renderPicture }) {
  let st;
  /** задачки поточного рівня складності */
  let rounds = [];
  let shownPicture = '';

  function reset() {
    shownPicture = '';
    rounds = config.roundsFor ? config.roundsFor(session.level) : quizRounds(config, session.level);
    st = { round: 0, solved: false, wrong: new Set(), hidden: new Set(), done: false, msg: null };
    render();
  }

  function pictureHTML(r) {
    if (renderPicture) {
      const custom = renderPicture(r);
      if (custom) return custom;
    }
    if (r.photo) return `<div class="mb-3"><img src="${r.photo}" alt="" class="own-photo own-photo-big" /></div>`;
    if (r.scene) return sceneHTML(r.scene, st.solved);
    return r.picture ? `<div class="text-6xl sm:text-7xl mb-3" aria-hidden="true">${photoPicture(r.picture)}</div>` : '';
  }

  function sequenceHTML(r) {
    if (!r.sequence) return '';
    const correctOpt = r.options.find(o => o.id === r.correct);
    const picture = artFor(r);
    const box = 'flex items-center justify-center rounded-2xl text-3xl sm:text-4xl font-extrabold w-14 h-14 sm:w-16 sm:h-16';
    return `<div class="flex flex-wrap items-center gap-2 sm:gap-3 my-5" role="img" aria-label="${r.sequenceLabel}">
        ${r.sequence.map(e => `<span class="${box} bg-white border-2 border-lavender-mid">${picture(e)}</span>`).join('')}
        <span class="${box} border-4 border-dashed ${st.solved ? 'border-mint-deep bg-mint-soft' : 'border-lavender-deep bg-lavender-soft'}">${st.solved ? picture(correctOpt.emoji) : '?'}</span>
      </div>`;
  }

  /** Ряд і варіанти малюємо однаково: або всі фото, або всі малюнки */
  const artFor = r => pictureFor([...(r.sequence || []), ...r.options.map(o => o.emoji)]);

  function optionsHTML(r) {
    const picture = artFor(r);
    return r.options.map(o => {
      const isWrong = st.wrong.has(o.id);
      const isHidden = st.hidden.has(o.id);
      const isRight = st.solved && o.id === r.correct;
      const look = isRight ? 'bg-mint-soft border-mint-deep border-4'
        : isWrong ? 'needs-review opacity-70'
        : isHidden ? 'option-hidden bg-white border-lavender-mid border-dashed'
        : 'bg-white border-lavender-mid hover:bg-lavender-soft';
      const disabled = st.solved || isWrong || isHidden;
      const note = isRight ? ', правильно' : isWrong ? ', спробуй іншу відповідь' : isHidden ? ', прибрано підказкою' : '';
      return `<button type="button" data-opt="${o.id}" ${disabled ? 'disabled' : ''}
          aria-label="${o.label}${note}"
          class="card flex flex-col items-center justify-center gap-2 border-2 ${look} rounded-3xl p-4 ${o.emoji || o.photo ? 'min-h-[8rem]' : 'min-h-[5rem]'} font-bold shadow-sm disabled:cursor-default">
          ${o.photo ? `<img src="${o.photo}" alt="" class="own-photo" />` : ''}
          ${o.emoji ? `<span class="text-5xl sm:text-6xl font-extrabold whitespace-nowrap" aria-hidden="true">${picture(o.emoji)}</span>` : ''}
          <span class="option-label ${o.emoji || o.photo ? 'text-lg' : 'text-xl sm:text-2xl font-extrabold'} text-center">${o.label}</span>
          ${isRight ? '<span aria-hidden="true">✅</span>' : ''}
        </button>`;
    }).join('');
  }

  /** Варіанти, які підказка ще може прибрати (лишаємо щонайменше два). */
  function removableOptions(r) {
    const active = r.options.filter(o => !st.wrong.has(o.id) && !st.hidden.has(o.id));
    return active.length > 2 ? active.filter(o => o.id !== r.correct) : [];
  }

  function render() {
    const r = rounds[st.round];
    const canHint = !st.solved && removableOptions(r).length > 0;
    const hintBtn = canHint
      ? '<button type="button" data-quiz-hint data-noread class="mt-5 px-5 py-2 rounded-full bg-white border-2 border-butter-mid font-bold hover:bg-butter-soft">💡 Підказка: прибрати один зайвий варіант</button>'
      : '';
    const n = r.options.length;
    const cols = n === 2 ? 'grid-cols-2' : n === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4';
    const dots = progressDotsHTML(rounds.length, st.round, i => i < st.round || (i === st.round && st.solved));
    const nextRound = st.solved && !st.done
      ? '<button type="button" data-quiz-next class="mt-4 px-6 py-3 rounded-full bg-sky-deep text-white font-extrabold hover:opacity-90">Наступна задачка ▶</button>'
      : '';

    if (!root.querySelector('[data-role="quiz-picture"]')) root.innerHTML = SHELL;
    const part = role => $(`[data-role="${role}"]`, root);
    part('quiz-zone').className = `rounded-4xl border-2 ${themeOf(config.theme).zone} p-4 sm:p-8 text-center`;

    // Сцену перемальовуємо лише тоді, коли вона справді змінилась: інакше анімація щоразу починалась би спочатку
    const pictureKey = `${st.round}:${r.scene ? st.solved : ''}`;
    if (pictureKey !== shownPicture) {
      const sameRound = shownPicture && shownPicture.split(':')[0] === String(st.round);
      shownPicture = pictureKey;
      part('quiz-picture').innerHTML = pictureHTML(r);
      if (sameRound) $('.scene', root)?.classList.add('is-changing');
    }

    part('quiz-progress').innerHTML = `
      <div class="flex flex-wrap items-center gap-3 mb-4">
        <div class="flex gap-2" aria-hidden="true">${dots}</div>
        <span class="font-bold">Задачка ${st.round + 1} з ${rounds.length}</span>
      </div>`;
    part('quiz-question').innerHTML = `
        <div class="flex items-center justify-center gap-3"><p class="text-xl sm:text-2xl font-extrabold">${r.prompt}</p>${speakButton('question')}</div>
        ${sequenceHTML(r)}
        <div class="quiz-options grid ${cols} gap-3 sm:gap-4 mt-5 max-w-3xl mx-auto">${optionsHTML(r)}</div>
        ${hintBtn}`;
    part('quiz-status').innerHTML = feedbackHTML(st.msg) + nextRound;
  }

  function answer(optId) {
    const r = rounds[st.round];
    if (optId === r.correct) {
      st.solved = true;
      const last = st.round === rounds.length - 1;
      const correctEl = () => $(`[data-opt="${r.correct}"]`, root);
      if (last) {
        st.done = true;
        sounds.success();
        st.msg = { tone: 'ok', text: `${r.explain}<br>Усі задачки розв’язано! 🎉 Натисни «Далі».` };
        render();
        reportCorrect(correctEl(), r.topic || r.prompt);
        onComplete();
        focusQuietly(getFocusAfterComplete ? getFocusAfterComplete() : null);
      } else {
        sounds.right();
        st.msg = { tone: 'ok', text: `Правильно! ${r.explain}` };
        render();
        reportCorrect(correctEl(), r.topic || r.prompt);
        focusQuietly($('[data-quiz-next]', root));
      }
    } else {
      st.wrong.add(optId);
      sounds.hint();
      st.msg = { tone: 'hint', text: `Спробуй ще раз. ${config.hint}` };
      render();
      reportHint();
      focusQuietly($('[data-opt]:not([disabled])', root));
    }
  }

  /** Прибрати один зайвий варіант (детерміновано — перший із можливих). */
  function useHint() {
    const r = rounds[st.round];
    const [option] = removableOptions(r);
    if (!option) return;
    st.hidden.add(option.id);
    reportHelp();
    sounds.select();
    st.msg = { tone: 'info', text: `Цей варіант точно не підходить: «${option.label}» 🙈` };
    render();
    focusQuietly($('[data-quiz-hint]', root) || $('[data-opt]:not([disabled])', root));
  }

  function nextRound() {
    st.round += 1;
    st.solved = false;
    st.wrong = new Set();
    st.hidden = new Set();
    st.msg = null;
    render();
    focusQuietly($('[data-opt]', root));
  }

  root.addEventListener('click', e => {
    const opt = e.target.closest('[data-opt]');
    if (opt && !opt.disabled) { answer(opt.dataset.opt); return; }
    if (e.target.closest('[data-quiz-next]')) { nextRound(); return; }
    if (e.target.closest('[data-quiz-hint]')) useHint();
  });

  reset();
  return { reset, render };
}
