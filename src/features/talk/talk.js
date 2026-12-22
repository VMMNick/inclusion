/**
 * «Що сказати?»: дитина обирає репліку й бачить, як змінюється обличчя героя.
 * Жодна відповідь не «неправильна»: будь-яку можна спробувати, щоб побачити реакцію.
 */
import template from './talk.html?raw';
import { TALKS } from '../../data/talks.js';
import { $, focusQuietly, escapeHTML } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { setFeedback, progressDotsHTML } from '../../ui/feedback.js';
import { reportCorrect, session } from '../../core/session.js';
import { picture } from '../../ui/pictures.js';
import { sceneHTML } from '../../ui/scene/scene.js';

const state = { round: 0, tried: new Set(), picked: -1, solved: false, done: false };
/** Маленьке обличчя біля відповіді, яку вже спробували */
const FACES = { радість: '😊', сум: '😟', страх: '😨', подив: '🤔', звичайний: '🙂' };
let view = null;

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'talk', icon: '💬', title: 'Що сказати?', label: 'Розмова', theme: 'peach',
  desc: 'Обери слова й подивись на реакцію.',
  intro: 'Обери, що сказати, і подивись, як почувається герой. Можна спробувати <b>всі відповіді</b>.',
  skill: 'знаходить добрі слова для розмови',
  template,

  mount({ body, nextButton, complete }) {
    const part = role => $(`[data-role="${role}"]`, body);
    /** На легшому рівні — дві відповіді замість трьох */
    const talk = () => {
      const t = TALKS[state.round];
      if (session.level !== 'easy') return t;
      const other = t.options.find(o => !o.good);
      return { ...t, options: t.options.filter(o => o.good || o === other) };
    };

    function render() {
      const t = talk();
      const picked = t.options[state.picked];
      part('dots').innerHTML = progressDotsHTML(TALKS.length, state.round, i => i < state.round || (i === state.round && state.solved));
      part('counter').textContent = `Розмова ${state.round + 1} з ${TALKS.length}`;
      part('prompt').textContent = t.prompt;
      part('stage').innerHTML = sceneHTML({ bg: t.bg, actors: [`@${t.name}:${picked ? picked.mood : t.mood} 24 58 44 ${picked ? 'nod' : 'breathe'}`] })
        .replace(/<\/div>\s*$/, `<p class="talk-bubble talk-in"><b>${t.name}</b>${escapeHTML(picked ? picked.reply : t.says)}</p></div>`);
      part('options').innerHTML = t.options.map((o, i) => {
        const now = i === state.picked;
        return `<button type="button" data-say="${i}" aria-pressed="${now}"
            class="card flex items-center gap-3 rounded-3xl border-2 px-5 py-4 text-left text-lg font-bold ${now ? (o.good ? 'bg-mint-soft border-mint-deep' : 'bg-butter-soft border-butter-deep') : 'bg-white border-peach-mid hover:bg-peach-soft'}">
            <span class="text-3xl" aria-hidden="true">${picture(state.tried.has(i) ? FACES[o.mood] : '💬')}</span><span>${escapeHTML(o.text)}</span></button>`;
      }).join('');
      part('round-actions').innerHTML = state.solved && !state.done
        ? '<button type="button" data-action="next-talk" class="px-6 py-3 rounded-full bg-sky-deep text-white font-extrabold hover:opacity-90">Наступна розмова ▶</button>' : '';
    }

    function start(index) {
      Object.assign(state, { round: index, tried: new Set(), picked: -1, solved: false, done: false });
      setFeedback(part('feedback'), null);
      render();
    }

    body.addEventListener('click', e => {
      if (e.target.closest('[data-action="next-talk"]')) {
        start(state.round + 1);
        focusQuietly($('[data-say]', body));
        return;
      }
      const btn = e.target.closest('[data-say]');
      if (!btn) return;
      const i = Number(btn.dataset.say);
      const option = talk().options[i];
      const first = option.good && !state.solved;
      const last = state.round === TALKS.length - 1;
      state.picked = i;
      state.tried.add(i);
      if (option.good) state.solved = true;
      const finish = first && last;
      if (finish) state.done = true;
      render();
      setFeedback(part('feedback'), { tone: option.good ? 'ok' : 'info',
        text: `${talk().name}: «${escapeHTML(option.reply)}»<br>${escapeHTML(option.why)}${option.good ? (state.done ? '<br>Усі розмови пройдено! Натисни «Далі».' : '') : ' Спробуй сказати інакше.'}` });
      if (option.good) (finish ? sounds.success : sounds.right)(); else sounds.select();
      if (first) reportCorrect($(`[data-say="${i}"]`, body));
      if (finish) complete();
      focusQuietly(finish ? nextButton : first ? $('[data-action="next-talk"]', body) : $(`[data-say="${i}"]`, body));
    });

    view = { start };
    start(0);
  },

  reset() { view?.start(0); }
};
