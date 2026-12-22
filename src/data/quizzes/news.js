const TRUE_FICTION = [
  { id: 'true', emoji: '✅', label: 'Схоже на правду' },
  { id: 'fiction', emoji: '🎭', label: 'Схоже на вигадку' }
];

/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'news', icon: '📰', title: 'Правда чи вигадка?', label: 'Новини', theme: 'peach',
  desc: 'Як перевірити новину.',
  intro: 'Не все, що пишуть, — правда. Навчимося перевіряти новини, як справжні детективи.',
  skill: 'вміє перевіряти новини', hint: 'Спитай себе: хто це написав і звідки він знає?',
  rounds: [
    { picture: '📰', scene: { bg: 'desk', card: { type: 'news', source: 'СуперШок', title: 'ШОК! Слон з’їв хмару!!!', pic: '🐘', stamp: 'Вигадка' } },
      prompt: 'Прочитай новину. На що вона схожа?', correct: 'fiction', options: TRUE_FICTION,
      explain: 'Хмара — це крапельки води, її не можна з’їсти. А слово «ШОК» і багато !!! мають насторожити.' },
    { picture: '🐼', scene: { bg: 'desk', card: { type: 'news', source: 'Сайт зоопарку', title: 'У зоопарку народилося панденя', pic: '🐼', stamp: 'Може бути правдою' } },
      prompt: 'Прочитай новину. На що вона схожа?', correct: 'true', options: TRUE_FICTION,
      explain: 'Так буває, і пише про це сам зоопарк. Але й таку новину можна перевірити.' },
    { picture: '🕵️', scene: { bg: 'room', actors: ['📰 38 58 22 sway'], before: ['❓ 66 46 16 float'], after: ['🔍 52 56 20 swim', '✅ 78 40 13 pulse'] },
      prompt: 'Що подивитися найперше?', correct: 'source',
      options: [ { id: 'source', emoji: '🔍', label: 'Хто це написав' }, { id: 'color', emoji: '🎨', label: 'Якого кольору сайт' }, { id: 'likes', emoji: '❤️', label: 'Скільки вподобань' } ],
      explain: 'Автор і сайт — це джерело. Вподобання не роблять новину правдою.' },
    { picture: '📚', scene: { bg: 'classroom', actors: ['📰 24 62 17 sway'], after: ['📰 45 32 13 drop', '📖 60 32 12 drop', '@Вчителька:радість 82 56 44 nod'] },
      prompt: 'Як перевірити новину?', correct: 'compare',
      options: [ { id: 'compare', emoji: '📚', label: 'Пошукати її в інших надійних місцях' }, { id: 'share', emoji: '📨', label: 'Швидко переслати всім' }, { id: 'guess', emoji: '🎲', label: 'Вгадати' } ],
      explain: 'Якщо про подію пишуть кілька надійних джерел, це більше схоже на правду.' },
    { picture: '📅', scene: { bg: 'desk', card: { type: 'news', source: 'Старий допис, 2015 рік', title: 'Завтра випаде перший сніг!', pic: '🌨️', stamp: 'Стара новина' } },
      prompt: 'Подивись уважно. Що не так із цією новиною?', correct: 'old',
      options: [ { id: 'old', emoji: '📅', label: 'Вона дуже стара' }, { id: 'snow', emoji: '❄️', label: 'Снігу не буває' }, { id: 'short', emoji: '📏', label: 'Вона коротка' } ],
      explain: 'Новина з 2015 року не розповідає про завтра. Завжди дивимося на дату.' },
    { picture: '📨', scene: { bg: 'room', actors: ['📱 60 70 13 none'], before: ['@Тарас:подив 40 60 38 breathe', '❓ 62 36 12 float'], after: ['@Тарас:спокій 40 60 38 breathe', '✋ 62 36 13 wave'] },
      prompt: 'Ти не знаєш, чи новина правдива. Чи варто її пересилати?', correct: 'wait',
      options: [ { id: 'send', emoji: '📨', label: 'Так, одразу всім' }, { id: 'wait', emoji: '✋', label: 'Ні, спершу перевірити' } ],
      explain: 'Спершу перевіряємо, потім ділимося. Так вигадки не розходяться далі.' }
  ]
};
