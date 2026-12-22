/**
 * «Таємний шифр»: кожна картинка означає літеру. Учень знаходить картинку в ключі й натискає літеру.
 */
import template from './cipher.html?raw';
import { cipherWords } from '../../data/cipher-words.js';
import { $, focusQuietly } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { setFeedback, progressDotsHTML } from '../../ui/feedback.js';
import { reportCorrect, reportHint, session } from '../../core/session.js';
import { picture } from '../../ui/pictures.js';
import { sceneHTML } from '../../ui/scene/scene.js';

/** Зашифроване слово: масив записів ключа [картинка, літера, назва]. */
export const encode = ({ word, key }) => [...word].map(ch => key.find(([, letter]) => letter === ch));

const state = { round: 0, opened: 0, done: false };
let view = null;

const words = () => cipherWords(session.level);

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'cipher', icon: '🔐', title: 'Таємний шифр', label: 'Шифр', theme: 'teal',
  desc: 'Розгадай слово за ключем.',
  intro: 'Слово записано картинками. Кожна картинка — це <b>літера</b>. Підставляй літери по черзі.',
  skill: 'розгадує таємні шифри',
  template,

  mount({ body, nextButton, complete }) {
    const part = role => $(`[data-role="${role}"]`, body);
    const round = () => words()[state.round];
    const solved = () => state.opened === round().word.length;
    const say = msg => setFeedback(part('feedback'), msg);

    function render() {
      const r = round();
      const code = encode(r);
      part('dots').innerHTML = progressDotsHTML(words().length, state.round, i => i < state.round || (i === state.round && solved()));
      part('counter').textContent = `Слово ${state.round + 1} з ${words().length}`;
      part('clue').textContent = `Підказка: ${r.clue}`;
      part('word').innerHTML = code.map(([pic, letter, name], i) => {
        const open = i < state.opened;
        const now = i === state.opened;
        return `<li ${now ? 'aria-current="true"' : ''} class="flex flex-col items-center gap-2 rounded-2xl border-2 p-2 sm:p-3 ${now ? 'border-teal-deep bg-white ring-4 ring-teal-mid' : open ? 'border-mint-mid bg-mint-soft' : 'border-teal-mid bg-white'}">
            <span class="text-4xl sm:text-5xl" aria-hidden="true">${picture(pic)}</span><span class="sr-only">${name}: </span>
            <span class="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-3xl font-extrabold ${open ? 'bg-white' : 'border-2 border-dashed border-teal-deep'}">${open ? letter : now ? '?' : ''}</span></li>`;
      }).join('');
      part('key').innerHTML = r.key.map(([pic, letter, name]) => `<button type="button" data-letter="${letter}" aria-label="${name} — літера ${letter}" ${solved() ? 'disabled' : ''}
          class="card flex items-center gap-2 rounded-2xl border-2 border-teal-mid bg-white px-4 py-3 font-extrabold text-3xl hover:bg-butter-soft disabled:opacity-60">
          <span class="text-4xl" aria-hidden="true">${picture(pic)}</span><span aria-hidden="true" class="text-xl">=</span><span>${letter}</span></button>`).join('');
      part('scene').innerHTML = solved() ? sceneHTML(r.scene) : '';
      part('round-actions').innerHTML = solved() && !state.done
        ? '<button type="button" data-action="next-word" class="px-6 py-3 rounded-full bg-sky-deep text-white font-extrabold hover:opacity-90">Наступне слово ▶</button>' : '';
    }

    function start(index) {
      Object.assign(state, { round: index, opened: 0, done: false });
      say(null);
      render();
    }

    body.addEventListener('click', e => {
      if (e.target.closest('[data-action="next-word"]')) {
        start(state.round + 1);
        focusQuietly($('[data-letter]', body));
        return;
      }
      const btn = e.target.closest('[data-letter]');
      if (!btn || btn.disabled) return;
      const [, letter, name] = encode(round())[state.opened];
      if (btn.dataset.letter !== letter) {
        sounds.hint();
        reportHint();
        say({ tone: 'hint', text: `Зараз шукаємо картинку «${name}». Знайди її в ключі.` });
        return;
      }
      state.opened += 1;
      const finished = solved();
      const last = finished && state.round === words().length - 1;
      state.done = last;
      render();
      if (!finished) {
        sounds.place();
        say({ tone: 'ok', text: `Так, це літера «${letter}». Шукай наступну.` });
        focusQuietly($(`[data-letter="${letter}"]`, body));
        return;
      }
      sounds.success();
      reportCorrect(part('word'));
      say({ tone: 'ok', text: `Слово розгадано: <b>${round().word}</b> 🎉${last ? '<br>Усі шифри розкрито! Натисни «Далі».' : ''}` });
      if (last) { complete(); focusQuietly(nextButton); } else focusQuietly($('[data-action="next-word"]', body));
    });

    view = { start };
    start(0);
  },

  reset() { view?.start(0); }
};
