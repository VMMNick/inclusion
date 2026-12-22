/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'ukraine', icon: '💙', title: 'Моя Україна', label: 'Україна', theme: 'sky',
  desc: 'Символи, міста, річки.', intro: 'Що ти знаєш про нашу країну?',
  skill: 'знає символи і цікавинки України', hint: 'Подумай ще раз — ти точно це знаєш!',
  rounds: [
    { picture: '🏙️', scene: { bg: 'city', before: ['❓ 50 48 20 float'], actors: ['🇺🇦 82 42 18 none'], after: ['Київ 50 34 10 none', '🌰 18 78 9 none', '⛪ 50 66 24 none'] },
      prompt: 'Яке місто — столиця України?', correct: 'kyiv',
      options: [ { id: 'lviv', emoji: '🏛️', label: 'Львів' }, { id: 'kyiv', emoji: '⭐', label: 'Київ' }, { id: 'odesa', emoji: '⚓', label: 'Одеса' } ],
      explain: 'Київ — столиця України.' },
    { picture: '🚩', scene: { bg: 'field', before: ['❓ 50 40 20 float'], after: ['🇺🇦 50 46 42 none', '🌻 18 74 18 sway', '🌻 84 76 16 sway 1'] },
      prompt: 'Які кольори має прапор України?', correct: 'by',
      options: [ { id: 'by', emoji: '💙💛', label: 'Синій і жовтий' }, { id: 'rw', emoji: '❤️🤍', label: 'Червоний і білий' }, { id: 'gw', emoji: '💚🤍', label: 'Зелений і білий' } ],
      explain: 'Синій — як небо, жовтий — як пшеничне поле.' },
    { picture: '🛡️', scene: { bg: 'field', before: ['🛡️ 50 48 26 float'], after: ['🔱 50 46 34 breathe'] },
      prompt: 'Що зображено на гербі України?', correct: 'trident',
      options: [ { id: 'lion', emoji: '🦁', label: 'Лев' }, { id: 'trident', emoji: '🔱', label: 'Тризуб' }, { id: 'eagle', emoji: '🦅', label: 'Орел' } ],
      explain: 'Герб України — золотий тризуб на синьому щиті.' },
    { picture: '🌊', scene: { bg: 'river', before: ['❓ 26 58 16 float'], after: ['Дніпро 66 40 7 none', '⛵ 66 68 15 swim'] },
      prompt: 'Яка найбільша річка України?', correct: 'dnipro',
      options: [ { id: 'dnipro', emoji: '🏞️', label: 'Дніпро' }, { id: 'desna', emoji: '💧', label: 'Десна' }, { id: 'rosa', emoji: '🌿', label: 'Рось' } ],
      explain: 'Дніпро перетинає всю Україну з півночі на південь.' },
    { picture: '🏖️', scene: { bg: 'shore', actors: ['⛱️ 24 76 20 sway', '🐚 78 86 8 none'], before: ['❓ 58 46 15 float'], after: ['Чорне_море 56 40 6 none', '⛵ 62 56 14 swim', '🐬 38 58 11 float'] },
      prompt: 'Яке з цих морів омиває Україну?', correct: 'black',
      options: [ { id: 'red', emoji: '🔴', label: 'Червоне' }, { id: 'north', emoji: '🧊', label: 'Північне' }, { id: 'black', emoji: '⚫', label: 'Чорне' } ],
      explain: 'Україну омивають Чорне та Азовське моря.' },
    { picture: '🗣️', scene: { bg: 'classroom', actors: ['📖 74 72 18 float'], before: ['❓ 45 32 14 float'], after: ['Привіт! 45 28 9 none', '🇺🇦 26 68 20 none'] },
      prompt: 'Яка мова — державна в Україні?', correct: 'uk',
      options: [ { id: 'uk', emoji: '💙💛', label: 'Українська' }, { id: 'en', emoji: '🔤', label: 'Англійська' }, { id: 'pl', emoji: '📖', label: 'Польська' } ],
      explain: 'Українська — державна мова України.' }
  ]
};
