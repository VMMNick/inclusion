/**
 * «Історії»: соціальні історії сторінка за сторінкою. Наприкінці дитина обирає, що хоче спробувати.
 * Неправильних відповідей немає. Достатньо дочитати одну історію, решта — за бажанням.
 */
import template from './stories.html?raw';
import { STORIES, storyPages } from '../../data/stories.js';
import { $, focusQuietly, escapeHTML } from '../../core/dom.js';
import { sounds } from '../../core/audio.js';
import { reportCorrect, session } from '../../core/session.js';
import { setFeedback, progressDotsHTML } from '../../ui/feedback.js';
import { picture } from '../../ui/pictures.js';
import { speakButton } from '../../ui/speak-button.js';
import { sceneHTML } from '../../ui/scene/scene.js';

const state = { id: STORIES[0].id, page: 0, idea: -1, read: new Set() };
let view = null;
const story = () => STORIES.find(s => s.id === state.id);

const NAV = 'px-6 py-3 rounded-full font-extrabold';

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'stories', icon: '📖', title: 'Історії про мене', label: 'Історії', theme: 'mint',
  desc: 'Що робити, коли гучно, важко чи треба чекати.',
  intro: 'Обери історію й гортай сторінки. Наприкінці вибери, що хочеш <b>спробувати</b>.',
  skill: 'знає, як собі допомогти',
  template,
  awardNote: () => `📖 Прочитано історій: ${state.read.size} з ${STORIES.length}`,

  mount({ body, nextButton, complete }) {
    const part = role => $(`[data-role="${role}"]`, body);

    function render() {
      const s = story();
      const pages = storyPages(s, session.level);
      const end = state.page === pages.length;
      part('stories').innerHTML = STORIES.map(x => `<button type="button" data-story="${x.id}" aria-pressed="${x.id === s.id}"
          class="flex items-center gap-2 px-5 py-3 rounded-3xl border-2 font-bold text-lg ${x.id === s.id ? 'bg-mint-soft border-mint-deep' : 'bg-white border-mint-mid hover:bg-mint-soft'}">
          <span class="text-2xl" aria-hidden="true">${picture(x.icon)}</span> ${x.title}${state.read.has(x.id) ? ' <span aria-hidden="true">✅</span><span class="sr-only">прочитано</span>' : ''}</button>`).join('');
      part('dots').innerHTML = progressDotsHTML(pages.length + 1, state.page, i => i < state.page || (end && state.idea >= 0));
      part('counter').textContent = `Сторінка ${state.page + 1} з ${pages.length + 1}`;
      const back = state.page ? `<button type="button" data-action="page-back" class="${NAV} bg-white border-2 border-mint-mid hover:bg-mint-soft">◀ Попередня сторінка</button>` : '';
      const say = text => `<div class="flex items-center justify-center gap-3 max-w-2xl mx-auto">${`<p data-role="page-text" tabindex="-1" class="text-xl sm:text-2xl font-extrabold">${escapeHTML(text)}</p>`}${speakButton('question')}</div>`;
      part('book').innerHTML = end
        ? `${say('Що я хочу спробувати наступного разу?')}
           <div class="grid sm:grid-cols-3 gap-3 max-w-3xl mx-auto mt-5">${s.ideas.map((o, i) => `<button type="button" data-idea="${i}" aria-pressed="${i === state.idea}"
              class="card flex flex-col items-center gap-2 rounded-3xl border-2 p-4 text-lg font-bold ${i === state.idea ? 'bg-white border-mint-deep ring-4 ring-mint-mid' : 'bg-white border-mint-mid hover:bg-mint-soft'}">
              <span class="text-5xl" aria-hidden="true">${picture(o.emoji)}</span><span>${escapeHTML(o.text)}</span></button>`).join('')}</div>
           <div class="mt-6 flex justify-center">${back}</div>`
        : `${sceneHTML(pages[state.page].scene)}${say(pages[state.page].text)}
           <div class="mt-6 flex flex-wrap justify-center gap-3">${back}<button type="button" data-action="page-next" class="${NAV} bg-mint-deep text-white hover:opacity-90">Наступна сторінка ▶</button></div>`;
    }
    function open(id) {
      Object.assign(state, { id, page: 0, idea: -1 });
      setFeedback(part('feedback'), null);
      render();
    }

    body.addEventListener('click', e => {
      const pick = e.target.closest('[data-story]');
      const idea = e.target.closest('[data-idea]');
      const action = e.target.closest('[data-action]')?.dataset.action;
      if (pick) {
        open(pick.dataset.story);
        sounds.select();
        focusQuietly($(`[data-story="${state.id}"]`, body));
      } else if (action === 'page-next' || action === 'page-back') {
        state.page += action === 'page-next' ? 1 : -1;
        sounds.move();
        setFeedback(part('feedback'), null);
        render();
        focusQuietly(part('page-text'));
      } else if (idea) {
        const first = !state.read.has(state.id);
        state.idea = Number(idea.dataset.idea);
        state.read.add(state.id);
        render();
        const more = state.read.size < STORIES.length;
        setFeedback(part('feedback'), { tone: 'ok', text: `Гарна думка! Це справді може допомогти.<br>${more ? 'Можеш обрати іншу історію або натиснути «Далі».' : 'Усі історії прочитано! Натисни «Далі».'}` });
        const button = $(`[data-idea="${state.idea}"]`, body);
        if (first) { sounds.success(); reportCorrect(button); complete(); focusQuietly(nextButton); } else { sounds.select(); focusQuietly(button); }
      }
    });
    view = { open };
    open(STORIES[0].id);
  },

  reset() {
    state.read.clear();
    view?.open(STORIES[0].id);
  }
};
