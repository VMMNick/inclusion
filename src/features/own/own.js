/** «Завдання від учителя»: вікторина з власних запитань (core/own-tasks.js). Видно, лише коли вони є. */
import { createQuiz } from '../quiz/quiz-engine.js';
import { twoOptions } from '../../core/levels.js';
import { escapeHTML } from '../../core/dom.js';
import { own } from '../../core/own-tasks.js';

/** Задачки для рушія вікторини. Текст учителя екрануємо тут, бо рушій вставляє його як HTML. */
export const ownRounds = (tasks, level) => tasks.map(t => ({
  prompt: escapeHTML(t.prompt), topic: t.prompt, picture: t.pic, photo: t.photo, correct: `o${t.correct}`,
  options: t.options.map((o, i) => ({ id: `o${i}`, emoji: o.pic, photo: o.photo, label: escapeHTML(o.label) })),
  explain: `Відповідь: ${escapeHTML(t.options[t.correct].label)}.`
})).map((r, i) => (level === 'easy' ? twoOptions(r, i) : r));

const EMPTY = [{ prompt: '—', correct: 'a', explain: '', options: [{ id: 'a', emoji: '', label: '—' }, { id: 'b', emoji: '', label: '—' }] }];
let quiz;

/** @type {import('../../types.js').TaskModule} */
export default {
  key: 'own', icon: '🍎', title: 'Завдання від учителя', label: 'Від учителя', theme: 'butter',
  desc: 'Запитання, які підготував твій учитель.',
  intro: 'Прочитай запитання й обери відповідь.',
  skill: 'впорався із завданнями вчителя',
  template: '<div data-role="quiz"></div>',
  available: () => own.tasks.length > 0,

  mount({ body, nextButton, complete }) {
    quiz = createQuiz({
      root: body.querySelector('[data-role="quiz"]'),
      config: { theme: 'butter', hint: 'Подивись на картинки й прочитай варіанти ще раз.',
        roundsFor: level => (own.tasks.length ? ownRounds(own.tasks, level) : EMPTY) },
      onComplete: complete,
      getFocusAfterComplete: () => nextButton
    });
  },
  reset() { quiz?.reset(); }
};
