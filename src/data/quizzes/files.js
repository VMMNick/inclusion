/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'files', icon: '📁', title: 'Файли й папки', label: 'Файли', theme: 'sky',
  desc: 'Зберегти, папка, кошик.', intro: 'Як працювати з файлами на комп’ютері? Обери правильну відповідь.',
  skill: 'вміє працювати з файлами й папками', hint: 'Подумай, як це виглядає на справжньому столі.',
  rounds: [
    { picture: '🖼️', scene: { bg: 'desk', actors: ['🖼️ 50 44 20 float'], after: ['💾 68 54 12 drop'] },
      prompt: 'Ти намалював малюнок на комп’ютері. Що натиснути, щоб він не зник?', correct: 'save',
      options: [ { id: 'save', emoji: '💾', label: 'Зберегти' }, { id: 'close', emoji: '🚪', label: 'Закрити без збереження' }, { id: 'print', emoji: '🖨️', label: 'Друк' } ],
      explain: 'Кнопка «Зберегти» записує малюнок у файл.' },
    { picture: '🗂️', scene: { bg: 'desk', actors: ['📄 38 38 9 float', '📄 50 36 9 float 1', '📄 62 38 9 float 2'], after: ['📁 50 52 16 pulse'] },
      prompt: 'Де на комп’ютері зручно тримати багато файлів разом?', correct: 'folder',
      options: [ { id: 'folder', emoji: '📁', label: 'У папці' }, { id: 'trash', emoji: '🗑️', label: 'У кошику' }, { id: 'mouse', emoji: '🖱️', label: 'У мишці' } ],
      explain: 'Папка — як шухляда: в ній лежать файли.' },
    { picture: '🗑️', scene: { bg: 'desk', actors: ['📄 50 38 13 float'], after: ['🗑️ 50 82 17 shake'] },
      prompt: 'Куди потрапляє файл, коли його видалити?', correct: 'trash',
      options: [ { id: 'printer', emoji: '🖨️', label: 'У принтер' }, { id: 'trash', emoji: '🗑️', label: 'У кошик' }, { id: 'screen', emoji: '🖥️', label: 'На екран' } ],
      explain: 'Спочатку файл потрапляє в кошик. Звідти його ще можна повернути.' },
    { picture: '👆', scene: { bg: 'desk', actors: ['🖱️ 76 86 13 swim'], before: ['❔ 50 42 13 float'], after: ['@курсор 50 42 9 swim'] },
      prompt: 'Як називається стрілочка на екрані, яка рухається разом з мишкою?', correct: 'cursor',
      options: [ { id: 'cursor', emoji: '@курсор', label: 'Курсор' }, { id: 'icon', emoji: '🔲', label: 'Значок' }, { id: 'window', emoji: '🪟', label: 'Вікно' } ],
      explain: 'Курсор показує, куди ти зараз вказуєш мишкою.' },
    { picture: '🏷️', scene: { bg: 'desk', actors: ['🐱 50 38 16 nod'], before: ['??? 50 58 5 none'], after: ['Малюнок_кота 50 58 4.6 none'] },
      prompt: 'Яка назва файлу найкраще розповідає, що всередині?', correct: 'good',
      options: [ { id: 'good', emoji: '🐱', label: 'Малюнок кота' }, { id: 'bad1', emoji: '❓', label: 'аааа' }, { id: 'bad2', emoji: '🔢', label: '12345' } ],
      explain: 'Зрозуміла назва допомагає швидко знайти файл.' },
    { picture: '↩️', scene: { bg: 'desk', before: ['Мій_сон_про_... 50 42 5 none'], after: ['Мій_сон_про_море 50 38 5 none', '↩️ 50 56 10 spin'] },
      prompt: 'Ти випадково стер слово. Що допоможе його повернути?', correct: 'undo',
      options: [ { id: 'undo', emoji: '↩️', label: 'Кнопка «Скасувати»' }, { id: 'off', emoji: '🔌', label: 'Вимкнути комп’ютер' }, { id: 'trash', emoji: '🗑️', label: 'Відкрити кошик' } ],
      explain: 'Кнопка «Скасувати» (або Ctrl+Z) повертає останню дію.' }
  ]
};
