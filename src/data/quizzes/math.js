/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'math', icon: '🔢', title: 'Математична логіка', label: 'Математика', theme: 'butter',
  desc: 'Порахуй і подумай.', intro: 'Подумай і обери правильну відповідь. Можна рахувати на пальчиках!',
  skill: 'розв’язує логічні задачі з числами', hint: 'Порахуй ще раз повільно 🙂',
  rounds: [
    { picture: '🐱🐱', scene: { bg: 'room', actors: ['🐈 32 70 26 nod', '🐈 68 70 26 nod 2 flip'], after: ['4_+_4_=_8 50 26 9 none'] },
      prompt: 'Скільки лапок у двох котиків?', correct: 'n8',
      options: [ { id: 'n6', emoji: '6', label: 'Шість' }, { id: 'n8', emoji: '8', label: 'Вісім' }, { id: 'n10', emoji: '10', label: 'Десять' } ],
      explain: 'У кожного котика 4 лапки: 4 + 4 = 8.' },
    { picture: '⚖️', scene: { bg: 'classroom', actors: ['⚖️ 50 66 26 sway'], before: ['47 34 38 9 none', '74 64 38 9 none'], after: ['47 32 38 7 none', '74 62 34 11 pulse'] },
      prompt: 'Яке число більше?', correct: 'n74',
      options: [ { id: 'n47', emoji: '47', label: 'Сорок сім' }, { id: 'n74', emoji: '74', label: 'Сімдесят чотири' } ],
      explain: 'У числі 74 сім десятків, а в 47 — лише чотири.' },
    { picture: '🖐️🖐️🖐️', scene: { bg: 'classroom', actors: ['🖐️ 28 64 18 wave', '🖐️ 50 64 18 wave .5', '🖐️ 72 64 18 wave 1'], after: ['5_+_5_+_5_=_15 46 28 7 none'] },
      prompt: 'Скільки буде 5 + 5 + 5?', correct: 'n15',
      options: [ { id: 'n10', emoji: '10', label: 'Десять' }, { id: 'n15', emoji: '15', label: 'П’ятнадцять' }, { id: 'n20', emoji: '20', label: 'Двадцять' } ],
      explain: 'Три рази по 5 — це 15.' },
    { picture: '🍎🍎🍎', scene: { bg: 'kitchen', actors: ['🍎 34 52 16 float', '🍎 50 52 16 float 1'], before: ['🍎 66 52 16 float 2'], after: ['@Оля:радість 84 60 34 nod', '2 42 26 9 none'] },
      prompt: 'У Олі 3 яблука. Одне вона з’їла. Скільки лишилось?', correct: 'n2',
      options: [ { id: 'n1', emoji: '1', label: 'Одне' }, { id: 'n2', emoji: '2', label: 'Два' }, { id: 'n4', emoji: '4', label: 'Чотири' } ],
      explain: '3 − 1 = 2.' },
    { picture: '🔺', scene: { bg: 'classroom', actors: ['🔺 47 62 30 breathe'], after: ['1 47 28 6 none', '2 29 78 6 none', '3 65 78 6 none'] },
      prompt: 'Скільки кутів у трикутника?', correct: 'n3',
      options: [ { id: 'n3', emoji: '3', label: 'Три' }, { id: 'n4', emoji: '4', label: 'Чотири' }, { id: 'n5', emoji: '5', label: 'П’ять' } ],
      explain: 'Три-кутник — у самій назві є відповідь: три кути.' },
    { picture: '🔟', scene: { bg: 'classroom', actors: ['9 30 34 9 none', '11 64 34 9 none'], before: ['? 47 34 9 pulse'], after: ['10 47 34 9 pulse'] },
      prompt: 'Яке число стоїть між 9 і 11?', correct: 'n10',
      options: [ { id: 'n8', emoji: '8', label: 'Вісім' }, { id: 'n10', emoji: '10', label: 'Десять' }, { id: 'n12', emoji: '12', label: 'Дванадцять' } ],
      explain: '9, 10, 11 — число 10 посередині.' }
  ]
};
