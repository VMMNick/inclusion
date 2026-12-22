/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'plants', icon: '🌱', title: 'Світ рослин', label: 'Рослини', theme: 'lime',
  desc: 'Що потрібно рослинам?', intro: 'Дізнаймося, як живуть рослини. Обери правильну відповідь.',
  skill: 'знає, як ростуть рослини', hint: 'Пригадай, як доглядають за квітами вдома.',
  rounds: [
    { picture: '🪴', scene: { bg: 'room', actors: ['🪴 50 60 28 sway'], after: ['☀️ 74 26 13 spin', '💧 32 34 8 fall', '💧 40 30 7 fall 2', '💧 36 32 7 fall 4'] },
      prompt: 'Що потрібно рослині, щоб рости?', correct: 'water',
      options: [ { id: 'water', emoji: '💧', label: 'Вода і світло' }, { id: 'candy', emoji: '🍬', label: 'Цукерки' }, { id: 'dark', emoji: '🌑', label: 'Темрява' } ],
      explain: 'Рослинам потрібні вода, світло і повітря.' },
    { picture: '🌰', scene: { bg: 'soil', before: ['❓ 50 40 16 float'], actors: ['🌰 50 74 10 none'], after: ['🌱 50 38 22 grow'] },
      prompt: 'З чого виростає нова рослина?', correct: 'seed',
      options: [ { id: 'stone', emoji: '🪨', label: 'З камінця' }, { id: 'seed', emoji: '🌱', label: 'З насінини' }, { id: 'sand', emoji: '⏳', label: 'З піску' } ],
      explain: 'Із насінини проростає паросток.' },
    { picture: '⬇️', scene: { bg: 'soil', actors: ['🌻 50 32 26 sway'], before: ['❓ 50 74 14 float'], after: ['@корінь 50 73 22 breathe', '💧 30 72 8 pulse', '💧 70 74 8 pulse 1'] },
      prompt: 'Яка частина рослини п’є воду з землі?', correct: 'root',
      options: [ { id: 'flower', emoji: '🌸', label: 'Квітка' }, { id: 'leaf', emoji: '🍃', label: 'Листок' }, { id: 'root', emoji: '@корінь', label: 'Корінь' } ],
      explain: 'Корінь тримає рослину в землі й п’є воду.' },
    { picture: '🍎', scene: { bg: 'meadow', actors: ['🌳 50 50 40 sway'], after: ['🍎 43 36 8 drop', '🍎 56 32 8 drop', '🍎 51 46 8 drop'] },
      prompt: 'Що з цього росте на дереві?', correct: 'apple',
      options: [ { id: 'apple', emoji: '🍎', label: 'Яблуко' }, { id: 'carrot', emoji: '🥕', label: 'Морква' }, { id: 'potato', emoji: '🥔', label: 'Картопля' } ],
      explain: 'Яблука ростуть на яблуні. Морква й картопля ростуть у землі.' },
    { picture: '🌻', scene: { bg: 'meadow', before: ['❓ 50 58 20 float'], actors: ['☀️ 82 22 16 spin'], after: ['🌻 34 60 26 sway', '🌻 54 58 30 sway 1', '🌻 72 64 22 sway 2'] },
      prompt: 'Яка квітка повертає голівку до сонця?', correct: 'sunflower',
      options: [ { id: 'rose', emoji: '🌹', label: 'Троянда' }, { id: 'sunflower', emoji: '🌻', label: 'Соняшник' }, { id: 'tulip', emoji: '🌷', label: 'Тюльпан' } ],
      explain: 'Молодий соняшник повертається за сонцем.' },
    { picture: '🍂', scene: { bg: 'plain', before: ['🌳 50 52 34 sway'], bgAfter: 'autumn', after: ['🍁 34 60 11 fall', '🍂 56 50 12 fall 2', '🍁 74 56 10 fall 4'] },
      prompt: 'Коли листя на деревах жовтіє й опадає?', correct: 'autumn',
      options: [ { id: 'spring', emoji: '🌸', label: 'Навесні' }, { id: 'summer', emoji: '☀️', label: 'Влітку' }, { id: 'autumn', emoji: '🍂', label: 'Восени' } ],
      explain: 'Восени листя жовтіє й опадає.' }
  ]
};
