/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'colors', icon: '🎨', title: 'Кольори та фігури', label: 'Кольори', theme: 'rose',
  desc: 'Змішуй кольори, впізнавай фігури.', intro: 'Що вийде, якщо змішати фарби? Які бувають фігури?',
  skill: 'змішує кольори і впізнає фігури', hint: 'Уяви, що малюєш фарбами, і подумай ще раз.',
  rounds: [
    { picture: '🔵➕🟡', scene: { bg: 'plain', actors: ['🔵 30 50 18 float', '➕ 50 50 9 none', '🟡 70 50 18 float 2'], after: ['🟢 50 50 30 pulse', '🌿 15 74 14 sway', '🌿 86 74 14 sway 1'] },
      prompt: 'Синій + жовтий = ?', correct: 'green',
      options: [ { id: 'green', emoji: '🟢', label: 'Зелений' }, { id: 'purple', emoji: '🟣', label: 'Фіолетовий' }, { id: 'orange', emoji: '🟠', label: 'Помаранчевий' } ],
      explain: 'Синя і жовта фарби разом дають зелену — як трава!' },
    { picture: '🔴➕🟡', scene: { bg: 'plain', actors: ['🔴 30 50 18 float', '➕ 50 50 9 none', '🟡 70 50 18 float 2'], after: ['🟠 50 50 30 pulse', '🍊 15 74 14 bounce', '🥕 86 74 14 sway 1'] },
      prompt: 'Червоний + жовтий = ?', correct: 'orange',
      options: [ { id: 'brown', emoji: '🟤', label: 'Коричневий' }, { id: 'orange', emoji: '🟠', label: 'Помаранчевий' }, { id: 'green', emoji: '🟢', label: 'Зелений' } ],
      explain: 'Червоний і жовтий дають помаранчевий — як апельсин.' },
    { picture: '🔴➕🔵', scene: { bg: 'plain', actors: ['🔴 30 50 18 float', '➕ 50 50 9 none', '🔵 70 50 18 float 2'], after: ['🟣 50 50 30 pulse', '🍇 15 74 14 sway', '🍆 86 74 14 sway 1'] },
      prompt: 'Червоний + синій = ?', correct: 'purple',
      options: [ { id: 'purple', emoji: '🟣', label: 'Фіолетовий' }, { id: 'yellow', emoji: '🟡', label: 'Жовтий' }, { id: 'green', emoji: '🟢', label: 'Зелений' } ],
      explain: 'Червоний і синій разом — фіолетовий.' },
    { picture: '🟥', scene: { bg: 'room', actors: ['🟥 50 52 26 breathe'], after: ['1 50 21 7 none', '2 70 52 7 none', '3 50 84 7 none', '4 30 52 7 none'] },
      prompt: 'Скільки сторін у квадрата?', correct: 'n4',
      options: [ { id: 'n3', emoji: '3', label: 'Три' }, { id: 'n4', emoji: '4', label: 'Чотири' }, { id: 'n5', emoji: '5', label: 'П’ять' } ],
      explain: 'У квадрата 4 однакові сторони.' },
    { picture: '❓', scene: { bg: 'plain', before: ['❓ 50 50 24 sway'], after: ['🔵 50 50 26 breathe', '🔺 18 58 14 float', '🟦 82 58 14 float 2'] },
      prompt: 'Яка фігура не має жодного кута?', correct: 'circle',
      options: [ { id: 'tri', emoji: '🔺', label: 'Трикутник' }, { id: 'circle', emoji: '🔵', label: 'Коло' }, { id: 'square', emoji: '🟦', label: 'Квадрат' } ],
      explain: 'Коло кругле — у нього немає кутів.' },
    { picture: '⚽', scene: { bg: 'park', actors: ['⚽ 42 74 17 bounce'], after: ['🌍 72 36 17 spin', '🏀 20 72 14 bounce 1'] },
      prompt: 'На яку фігуру схожий м’яч?', correct: 'ball',
      options: [ { id: 'cube', emoji: '🎲', label: 'Куб' }, { id: 'ball', emoji: '🔮', label: 'Куля' }, { id: 'pyr', emoji: '🔺', label: 'Піраміда' } ],
      explain: 'М’яч круглий з усіх боків — це куля.' }
  ]
};
