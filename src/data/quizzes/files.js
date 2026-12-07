/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'files', icon: '📁', title: 'Файли й папки', label: 'Файли', theme: 'sky',
  desc: 'Зберегти, папка, кошик.', intro: 'Як працювати з файлами на комп’ютері? Обери правильну відповідь.',
  skill: 'вміє працювати з файлами й папками', hint: 'Подумай, як це виглядає на справжньому столі.',
  rounds: [
    { picture: '🖼️', prompt: 'Ти намалював малюнок на комп’ютері. Що натиснути, щоб він не зник?', correct: 'save',
      options: [ { id: 'save', emoji: '💾', label: 'Зберегти' }, { id: 'close', emoji: '🚪', label: 'Закрити без збереження' }, { id: 'print', emoji: '🖨️', label: 'Друк' } ],
      explain: 'Кнопка «Зберегти» записує малюнок у файл.' },
    { picture: '🗂️', prompt: 'Де на комп’ютері зручно тримати багато файлів разом?', correct: 'folder',
      options: [ { id: 'folder', emoji: '📁', label: 'У папці' }, { id: 'trash', emoji: '🗑️', label: 'У кошику' }, { id: 'mouse', emoji: '🖱️', label: 'У мишці' } ],
      explain: 'Папка — як шухляда: в ній лежать файли.' },
    { picture: '🗑️', prompt: 'Куди потрапляє файл, коли його видалити?', correct: 'trash',
      options: [ { id: 'printer', emoji: '🖨️', label: 'У принтер' }, { id: 'trash', emoji: '🗑️', label: 'У кошик' }, { id: 'screen', emoji: '🖥️', label: 'На екран' } ],
      explain: 'Спочатку файл потрапляє в кошик. Звідти його ще можна повернути.' },
    { picture: '👆', prompt: 'Як називається стрілочка на екрані, яка рухається разом з мишкою?', correct: 'cursor',
      options: [ { id: 'cursor', emoji: '↖️', label: 'Курсор' }, { id: 'icon', emoji: '🔲', label: 'Значок' }, { id: 'window', emoji: '🪟', label: 'Вікно' } ],
      explain: 'Курсор показує, куди ти зараз вказуєш мишкою.' },
    { picture: '🏷️', prompt: 'Яка назва файлу найкраще розповідає, що всередині?', correct: 'good',
      options: [ { id: 'good', emoji: '🐱', label: 'Малюнок кота' }, { id: 'bad1', emoji: '❓', label: 'аааа' }, { id: 'bad2', emoji: '🔢', label: '12345' } ],
      explain: 'Зрозуміла назва допомагає швидко знайти файл.' },
    { picture: '↩️', prompt: 'Ти випадково стер слово. Що допоможе його повернути?', correct: 'undo',
      options: [ { id: 'undo', emoji: '↩️', label: 'Кнопка «Скасувати»' }, { id: 'off', emoji: '🔌', label: 'Вимкнути комп’ютер' }, { id: 'trash', emoji: '🗑️', label: 'Відкрити кошик' } ],
      explain: 'Кнопка «Скасувати» (або Ctrl+Z) повертає останню дію.' }
  ]
};
