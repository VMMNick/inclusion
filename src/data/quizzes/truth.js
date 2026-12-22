import { TRUE_FALSE } from './shared-options.js';

/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'truth', icon: '🤔', title: 'Правда чи ні?', label: 'Правда чи ні', theme: 'rose',
  desc: 'Перевір твердження.',
  intro: 'Прочитай речення. Якщо воно правильне — натисни 👍, якщо ні — 👎.',
  skill: 'відрізняє правду від неправди', hint: 'Прочитай речення ще раз уважно 🙂',
  rounds: [
    { picture: '🖱️', scene: { bg: 'desk', actors: ['🖱️ 50 86 15 swim'], after: ['@курсор 50 44 9 swim'] },
      prompt: 'Мишкою можна керувати курсором на екрані.', correct: 'yes',
      explain: 'Так! Коли рухаєш мишку — рухається курсор.', options: TRUE_FALSE },
    { picture: '🖨️', scene: { bg: 'room', actors: ['🖨️ 50 60 28 none'], after: ['👆 66 42 14 bounce'] },
      prompt: 'Принтер — це програма.', correct: 'no',
      explain: 'Принтер — це пристрій. Його можна торкнутися рукою.', options: TRUE_FALSE },
    { picture: '💾', scene: { bg: 'desk', actors: ['📝 50 44 18 float'], after: ['💾 66 50 12 drop'] },
      prompt: 'Свою роботу на комп’ютері варто зберігати, щоб вона не загубилась.', correct: 'yes',
      explain: 'Так! Збережений файл можна відкрити знову.', options: TRUE_FALSE },
    { picture: '🔑', scene: { bg: 'desk', actors: ['🔑 50 42 19 sway'], after: ['🤫 72 74 18 nod'] },
      prompt: 'Свій пароль можна розповідати всім друзям.', correct: 'no',
      explain: 'Пароль — це секрет. Його знаєш тільки ти і твої батьки.', options: TRUE_FALSE },
    { picture: '🤖', scene: { bg: 'desk', actors: ['🧑‍💻 24 74 26 nod'], before: ['💬 52 44 13 float'], after: ['🤖 56 44 20 none'] },
      prompt: 'Комп’ютер виконує команди, які йому дали люди.', correct: 'yes',
      explain: 'Так! Комп’ютер працює за програмами, які написали люди.', options: TRUE_FALSE },
    { picture: '🪜', scene: { bg: 'kitchen', before: ['🪥 66 58 18 sway'], after: ['1 54 34 6 none', '🧴 54 56 14 none', '2 74 34 6 none', '🪥 74 56 16 sway'] },
      prompt: 'В алгоритмі кроки можна робити в будь-якому порядку.', correct: 'no',
      explain: 'Порядок кроків дуже важливий! Спочатку видавлюємо пасту, а потім чистимо зуби.', options: TRUE_FALSE }
  ]
};
