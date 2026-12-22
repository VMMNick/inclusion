/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'animals', icon: '🐾', title: 'Світ тварин', label: 'Тварини', theme: 'mint',
  desc: 'Хто де живе і що вміє?', intro: 'Що ти знаєш про тварин? Обери правильну відповідь.',
  skill: 'знає цікаве про тварин', hint: 'Уяви цю тварину і подумай ще раз.',
  rounds: [
    { picture: '🐟', scene: { bg: 'plain', before: ['🐟 50 50 26 swim'], bgAfter: 'sea', after: ['🐟 50 46 24 swim', '🐠 24 68 12 float 1 flip', '🐡 78 30 11 float 2'] },
      prompt: 'Де живе рибка?', correct: 'water',
      options: [ { id: 'forest', emoji: '🌳', label: 'У лісі' }, { id: 'water', emoji: '🌊', label: 'У воді' }, { id: 'desert', emoji: '🏜️', label: 'У пустелі' } ],
      explain: 'Риби дихають зябрами і живуть у воді.' },
    { picture: '🥛', scene: { bg: 'farm', actors: ['🥛 50 62 20 float'], after: ['🐄 22 70 27 nod'] },
      prompt: 'Хто дає нам молоко?', correct: 'cow',
      options: [ { id: 'hen', emoji: '🐔', label: 'Курка' }, { id: 'cow', emoji: '🐄', label: 'Корова' }, { id: 'fish', emoji: '🐟', label: 'Риба' } ],
      explain: 'Корова дає молоко, а курка — яйця.' },
    { picture: '☁️', scene: { bg: 'sky', before: ['☁️ 50 50 26 float'], after: ['🦅 50 45 27 fly 7 flip'] },
      prompt: 'Хто вміє літати?', correct: 'eagle',
      options: [ { id: 'turtle', emoji: '🐢', label: 'Черепаха' }, { id: 'elephant', emoji: '🐘', label: 'Слон' }, { id: 'eagle', emoji: '🦅', label: 'Орел' } ],
      explain: 'Орел — птах, у нього є крила.' },
    { picture: '📏', scene: { bg: 'desert', actors: ['📏 24 66 16 sway'], after: ['🌳 74 52 34 sway', '🦒 50 56 38 nod'] },
      prompt: 'У кого найдовша шия?', correct: 'giraffe',
      options: [ { id: 'giraffe', emoji: '🦒', label: 'Жирафа' }, { id: 'horse', emoji: '🐎', label: 'Кінь' }, { id: 'dog', emoji: '🐕', label: 'Пес' } ],
      explain: 'Жирафа дістає листя з високих дерев завдяки довгій шиї.' },
    { picture: '🐻‍❄️', scene: { bg: 'plain', before: ['🐻‍❄️ 50 52 28 breathe'], bgAfter: 'arctic', after: ['🐻‍❄️ 46 62 26 breathe', '🦭 76 70 14 nod'] },
      prompt: 'Де живе білий ведмідь?', correct: 'arctic',
      options: [ { id: 'island', emoji: '🏝️', label: 'На тропічному острові' }, { id: 'arctic', emoji: '🧊', label: 'В Арктиці' }, { id: 'desert', emoji: '🏜️', label: 'У пустелі' } ],
      explain: 'Білий ведмідь живе серед льоду і снігу.' },
    { picture: '🐛', scene: { bg: 'spring', actors: ['🌼 24 78 12 sway', '🌷 78 78 13 sway 1', '🌼 88 84 10 sway 2'], before: ['🔍 50 50 22 float'], after: ['🐝 46 46 18 float'] },
      prompt: 'Хто з них — комаха?', correct: 'bee',
      options: [ { id: 'bird', emoji: '🐦', label: 'Пташка' }, { id: 'frog', emoji: '🐸', label: 'Жабка' }, { id: 'bee', emoji: '🐝', label: 'Бджілка' } ],
      explain: 'У комах шість ніжок. Бджілка — комаха.' }
  ]
};
