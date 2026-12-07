/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'plants', icon: '🌱', title: 'Світ рослин', label: 'Рослини', theme: 'lime',
  desc: 'Що потрібно рослинам?', intro: 'Дізнаймося, як живуть рослини. Обери правильну відповідь.',
  skill: 'знає, як ростуть рослини', hint: 'Пригадай, як доглядають за квітами вдома.',
  rounds: [
    { picture: '🪴', prompt: 'Що потрібно рослині, щоб рости?', correct: 'water',
      options: [ { id: 'water', emoji: '💧', label: 'Вода і світло' }, { id: 'candy', emoji: '🍬', label: 'Цукерки' }, { id: 'dark', emoji: '🌑', label: 'Темрява' } ],
      explain: 'Рослинам потрібні вода, світло і повітря.' },
    { picture: '🌰', prompt: 'З чого виростає нова рослина?', correct: 'seed',
      options: [ { id: 'stone', emoji: '🪨', label: 'З камінця' }, { id: 'seed', emoji: '🌱', label: 'З насінини' }, { id: 'sand', emoji: '⏳', label: 'З піску' } ],
      explain: 'Із насінини проростає паросток.' },
    { picture: '⬇️', prompt: 'Яка частина рослини п’є воду з землі?', correct: 'root',
      options: [ { id: 'flower', emoji: '🌸', label: 'Квітка' }, { id: 'leaf', emoji: '🍃', label: 'Листок' }, { id: 'root', emoji: '🫚', label: 'Корінь' } ],
      explain: 'Корінь тримає рослину в землі й п’є воду.' },
    { picture: '🍎', prompt: 'Що з цього росте на дереві?', correct: 'apple',
      options: [ { id: 'apple', emoji: '🍎', label: 'Яблуко' }, { id: 'carrot', emoji: '🥕', label: 'Морква' }, { id: 'potato', emoji: '🥔', label: 'Картопля' } ],
      explain: 'Яблука ростуть на яблуні. Морква й картопля ростуть у землі.' },
    { picture: '🌻', prompt: 'Яка квітка повертає голівку до сонця?', correct: 'sunflower',
      options: [ { id: 'rose', emoji: '🌹', label: 'Троянда' }, { id: 'sunflower', emoji: '🌻', label: 'Соняшник' }, { id: 'tulip', emoji: '🌷', label: 'Тюльпан' } ],
      explain: 'Молодий соняшник повертається за сонцем.' },
    { picture: '🍂', prompt: 'Коли листя на деревах жовтіє й опадає?', correct: 'autumn',
      options: [ { id: 'spring', emoji: '🌸', label: 'Навесні' }, { id: 'summer', emoji: '☀️', label: 'Влітку' }, { id: 'autumn', emoji: '🍂', label: 'Восени' } ],
      explain: 'Восени листя жовтіє й опадає.' }
  ]
};
