/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'traffic', icon: '🚦', title: 'Безпечна дорога', label: 'Дорога', theme: 'butter',
  desc: 'Світлофор, зебра, шолом.', intro: 'Як безпечно поводитися на дорозі?',
  skill: 'знає правила безпечної дороги', hint: 'Подумай, як зробити так, щоб нікому не було небезпечно.',
  rounds: [
    { picture: '🚦', scene: { bg: 'crossing', before: ['@світлофор 24 44 24 none'], after: ['@зелене 24 44 24 none', '@Оля:радість 56 62 34 walk'] },
      prompt: 'На яке світло світлофора можна переходити дорогу?', correct: 'green',
      options: [ { id: 'red', emoji: '🔴', label: 'Червоне' }, { id: 'yellow', emoji: '🟡', label: 'Жовте' }, { id: 'green', emoji: '🟢', label: 'Зелене' } ],
      explain: 'Зелене світло — можна йти, але все одно уважно.' },
    { picture: '🛑', scene: { bg: 'crossing', before: ['@червоне 28 44 24 none'], after: ['@червоне 28 44 24 none', '@Тарас 74 60 34 breathe', '✋ 90 40 12 wave'] },
      prompt: 'Що означає червоне світло?', correct: 'stop',
      options: [ { id: 'stop', emoji: '✋', label: 'Стій' }, { id: 'go', emoji: '🚶', label: 'Йди' }, { id: 'run', emoji: '🏃', label: 'Біжи' } ],
      explain: 'Червоне світло — стоп! Чекаємо.' },
    { picture: '🛣️', scene: { bg: 'road', before: ['🚗 50 70 21 drive', '❓ 50 28 14 float'], bgAfter: 'crossing', after: ['@Петрик:радість 42 64 32 walk', '@Мама 58 58 40 walk'] },
      prompt: 'Де правильно переходити дорогу?', correct: 'zebra',
      options: [ { id: 'any', emoji: '🚗', label: 'Будь-де між машинами' }, { id: 'zebra', emoji: '🦓', label: 'По пішохідному переходу' }, { id: 'corner', emoji: '↩️', label: 'Через поворот' } ],
      explain: 'Пішохідний перехід ще називають «зеброю» — через смужки.' },
    { picture: '👀', scene: { bg: 'crossing', actors: ['@Соня 50 60 36 nod'], after: ['⬅️ 26 46 12 float', '➡️ 74 46 12 float'] },
      prompt: 'Що зробити перед тим, як переходити дорогу?', correct: 'look',
      options: [ { id: 'look', emoji: '⬅️➡️', label: 'Подивитися ліворуч і праворуч' }, { id: 'phone', emoji: '📱', label: 'Дивитися в телефон' }, { id: 'run', emoji: '🏃', label: 'Швидко бігти' } ],
      explain: 'Спочатку переконайся, що машин немає.' },
    { picture: '🚲', scene: { bg: 'park', actors: ['🚲 36 74 27 none'], before: ['❓ 58 36 14 float'], after: ['@Андрій:радість:шолом 60 60 36 nod'] },
      prompt: 'Що треба вдягнути, коли їдеш на велосипеді?', correct: 'helmet',
      options: [ { id: 'hat', emoji: '🎩', label: 'Капелюх' }, { id: 'helmet', emoji: '@шолом', label: 'Шолом' }, { id: 'crown', emoji: '👑', label: 'Корону' } ],
      explain: 'Шолом захищає голову.' },
    { picture: '⚽', scene: { bg: 'plain', actors: ['⚽ 50 66 16 bounce'], bgAfter: 'park', after: ['@Тарас:радість 28 62 34 nod', '@Марійка:радість 74 62 34 nod 1'] },
      prompt: 'Де можна гратися з м’ячем?', correct: 'park',
      options: [ { id: 'road', emoji: '🛣️', label: 'На дорозі' }, { id: 'park', emoji: '🏞️', label: 'На майданчику' }, { id: 'parking', emoji: '🅿️', label: 'На парковці' } ],
      explain: 'Гратися треба на майданчику, подалі від машин.' }
  ]
};
