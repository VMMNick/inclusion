/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'space', icon: '🚀', title: 'Космічна подорож', label: 'Космос', theme: 'lavender',
  desc: 'Планети, зорі, космонавти.', intro: 'Полетімо в космос! Обери правильну відповідь.',
  skill: 'знає цікаве про космос', hint: 'Подивись уважно на картинки-підказки.',
  rounds: [
    { picture: '🏠', scene: { bg: 'space', before: ['🏠 50 50 22 float'], after: ['🌍 50 50 32 spin'] },
      prompt: 'На якій планеті ми живемо?', correct: 'earth',
      options: [ { id: 'mars', emoji: '@марс', label: 'Марс' }, { id: 'earth', emoji: '🌍', label: 'Земля' }, { id: 'saturn', emoji: '🪐', label: 'Сатурн' } ],
      explain: 'Наш дім — планета Земля.' },
    { picture: '🌤️', scene: { bg: 'sky', before: ['❓ 50 46 20 float'], after: ['☀️ 50 44 30 spin'] },
      prompt: 'Яка зоря світить нам удень?', correct: 'sun',
      options: [ { id: 'sun', emoji: '☀️', label: 'Сонце' }, { id: 'moon', emoji: '🌙', label: 'Місяць' }, { id: 'comet', emoji: '☄️', label: 'Комета' } ],
      explain: 'Сонце — це зоря, найближча до Землі.' },
    { picture: '🚀', scene: { bg: 'space', actors: ['🚀 74 40 24 float'], before: ['❓ 38 54 18 float'], after: ['🧑‍🚀 36 54 30 float 2'] },
      prompt: 'Хто літає в космос?', correct: 'astro',
      options: [ { id: 'cook', emoji: '🧑‍🍳', label: 'Кухар' }, { id: 'farmer', emoji: '🧑‍🌾', label: 'Фермер' }, { id: 'astro', emoji: '🧑‍🚀', label: 'Космонавт' } ],
      explain: 'Космонавти літають у космос на ракетах.' },
    { picture: '💍', scene: { bg: 'space', before: ['💍 50 50 22 sway'], after: ['🪐 50 50 38 sway'] },
      prompt: 'Яка планета має красиві кільця?', correct: 'saturn',
      options: [ { id: 'saturn', emoji: '🪐', label: 'Сатурн' }, { id: 'earth', emoji: '🌍', label: 'Земля' }, { id: 'mars', emoji: '@марс', label: 'Марс' } ],
      explain: 'Кільця Сатурна складаються з льоду і каміння.' },
    { picture: '🔄', scene: { bg: 'space', actors: ['🌍 50 50 21 spin'], before: ['❓ 50 50 9 orbit'], after: ['🌕 50 50 9 orbit'] },
      prompt: 'Що обертається навколо Землі?', correct: 'moon',
      options: [ { id: 'sun', emoji: '☀️', label: 'Сонце' }, { id: 'moon', emoji: '🌙', label: 'Місяць' }, { id: 'saturn', emoji: '🪐', label: 'Сатурн' } ],
      explain: 'Місяць — супутник Землі, він обертається навколо неї.' },
    { picture: '🟥', scene: { bg: 'space', before: ['🟥 50 50 18 sway'], after: ['@марс 50 50 30 breathe', '🤖 24 72 14 float'] },
      prompt: 'Яку планету називають червоною?', correct: 'mars',
      options: [ { id: 'earth', emoji: '🌍', label: 'Земля' }, { id: 'saturn', emoji: '🪐', label: 'Сатурн' }, { id: 'mars', emoji: '@марс', label: 'Марс' } ],
      explain: 'Марс червоний через іржавий пил на поверхні.' }
  ]
};
