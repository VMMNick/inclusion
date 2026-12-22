/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'keyboard', icon: '⌨️', title: 'Чарівна клавіатура', label: 'Клавіатура', theme: 'lavender',
  desc: 'Яка клавіша потрібна?', intro: 'Яку клавішу натиснути? Обери правильну.',
  skill: 'знає основні клавіші клавіатури', hint: 'Пригадай, що робить кожна клавіша.',
  rounds: [
    { picture: '✍️', scene: { bg: 'desk', before: ['Яісуп 50 46 8 none'], after: ['Я_і_суп 50 40 8 none', '⌨️ 50 86 22 pulse'] },
      prompt: 'Щоб зробити пробіл між словами, натисни…', correct: 'space',
      options: [ { id: 'space', emoji: '␣', label: 'Пробіл' }, { id: 'enter', emoji: '⏎', label: 'Enter' }, { id: 'shift', emoji: '⇧', label: 'Shift' } ],
      explain: 'Пробіл — найдовша клавіша внизу клавіатури.' },
    { picture: '🧽', scene: { bg: 'desk', before: ['Сонн 50 46 8 none'], after: ['Сон 50 40 8 none', '🧽 70 42 11 swim', '⌨️ 50 86 22 pulse'] },
      prompt: 'Щоб стерти останню літеру, натисни…', correct: 'back',
      options: [ { id: 'enter', emoji: '⏎', label: 'Enter' }, { id: 'back', emoji: '⌫', label: 'Backspace' }, { id: 'space', emoji: '␣', label: 'Пробіл' } ],
      explain: 'Backspace стирає літеру зліва від курсора.' },
    { picture: '📄', scene: { bg: 'desk', actors: ['Перший_рядок 50 34 5 none'], after: ['Другий_рядок 50 52 5 none', '⌨️ 50 86 22 pulse'] },
      prompt: 'Щоб почати новий рядок, натисни…', correct: 'enter',
      options: [ { id: 'shift', emoji: '⇧', label: 'Shift' }, { id: 'back', emoji: '⌫', label: 'Backspace' }, { id: 'enter', emoji: '⏎', label: 'Enter' } ],
      explain: 'Enter переносить курсор на новий рядок.' },
    { picture: '🅰️', scene: { bg: 'desk', before: ['київ 50 46 8 none'], after: ['Київ 50 42 8 none', '⌨️ 50 86 22 pulse'] },
      prompt: 'Щоб написати одну велику літеру, тримай…', correct: 'shift',
      options: [ { id: 'shift', emoji: '⇧', label: 'Shift' }, { id: 'space', emoji: '␣', label: 'Пробіл' }, { id: 'enter', emoji: '⏎', label: 'Enter' } ],
      explain: 'Тримай Shift і натисни літеру — вона стане великою.' },
    { picture: '🔠', scene: { bg: 'desk', before: ['привіт 50 46 8 none'], after: ['ПРИВІТ 50 42 8 none', '⌨️ 50 86 22 pulse'] },
      prompt: 'Щоб усі літери стали великими, увімкни…', correct: 'caps',
      options: [ { id: 'back', emoji: '⌫', label: 'Backspace' }, { id: 'caps', emoji: '⇪', label: 'Caps Lock' }, { id: 'space', emoji: '␣', label: 'Пробіл' } ],
      explain: 'Caps Lock вмикає великі літери, поки його не вимкнеш.' },
    { picture: '👉', scene: { bg: 'desk', actors: ['сло|во 46 42 8 none'], after: ['➡️ 70 42 11 float', '⌨️ 50 86 22 pulse'] },
      prompt: 'Щоб посунути курсор праворуч, натисни…', correct: 'right',
      options: [ { id: 'left', emoji: '⬅️', label: 'Стрілка ліворуч' }, { id: 'right', emoji: '➡️', label: 'Стрілка праворуч' }, { id: 'up', emoji: '⬆️', label: 'Стрілка вгору' } ],
      explain: 'Стрілки рухають курсор у різні боки.' }
  ]
};
