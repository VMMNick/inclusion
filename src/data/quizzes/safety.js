import { SAFE_UNSAFE } from './shared-options.js';

/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'safety', icon: '🛡️', title: 'Безпека в інтернеті', label: 'Безпека', theme: 'sky',
  desc: 'Паролі, чати, посилання.', intro: 'Прочитай, що відбувається. Це безпечно? Що краще зробити?',
  skill: 'знає правила безпеки в інтернеті', hint: 'Подумай: чи сказав би ти це незнайомій людині на вулиці?',
  rounds: [
    { picture: '🏠', scene: { bg: 'desk', card: { type: 'chat', from: 'Незнайомець у грі', face: '👤', lines: ['Привіт! Класно граєш!', 'А де ти живеш? Яка твоя адреса?'], reply: 'Я не кажу адресу незнайомцям.' } },
      prompt: 'Незнайомець у грі питає твою адресу. Сказати йому?', correct: 'unsafe', options: SAFE_UNSAFE,
      explain: 'Адресу, телефон і школу незнайомцям не кажемо ніколи.' },
    { picture: '👨‍👩‍👧', scene: { bg: 'room', actors: ['💻 80 80 16 none'], before: ['@Соня:страх 42 60 38 breathe'], after: ['@Соня:спокій 36 62 38 breathe', '@Мама:радість 58 55 46 breathe', '💙 47 18 9 pulse'] },
      prompt: 'В інтернеті щось налякало — розповісти про це батькам.', correct: 'safe', options: SAFE_UNSAFE,
      explain: 'Так! Дорослі завжди допоможуть.' },
    { picture: '🎁', scene: { bg: 'desk', card: { type: 'news', source: 'Реклама', title: 'Ти виграв телефон! Тисни швидше!', pic: '🎁', stamp: 'Закриваємо' } },
      prompt: 'Натиснути на яскраву рекламу «Ти виграв телефон!».', correct: 'unsafe', options: SAFE_UNSAFE,
      explain: 'Така реклама часто обманює. Краще її закрити.' },
    { picture: '🔑', scene: { bg: 'desk', actors: ['🔑 50 42 18 sway'], after: ['🔒 66 44 14 drop', '@Мама 88 58 44 nod'] },
      prompt: 'Мати пароль, який знаєш тільки ти і батьки.', correct: 'safe', options: SAFE_UNSAFE,
      explain: 'Так! Пароль — це секрет.' },
    { picture: '📸', scene: { bg: 'desk', card: { type: 'chat', from: 'Гравець_777', face: '👤', lines: ['Давай дружити!', 'Надішли мені своє фото 📷'], reply: 'Ні. Фото — лише для своїх.' } },
      prompt: 'Надіслати своє фото незнайомому другові з гри.', correct: 'unsafe', options: SAFE_UNSAFE,
      explain: 'Свої фото надсилаємо тільки тим, кого знаємо в житті, і з дозволу батьків.' },
    { picture: '📥', scene: { bg: 'desk', actors: ['🎮 50 42 18 float'], before: ['📥 68 44 11 bounce'], after: ['@Тато 13 58 44 nod', '✅ 68 40 13 pulse'] },
      prompt: 'Спитати дорослого, перш ніж завантажити нову гру.', correct: 'safe', options: SAFE_UNSAFE,
      explain: 'Так! Дорослий допоможе перевірити, чи гра безпечна.' },
    { picture: '🔑', scene: { bg: 'desk', card: { type: 'password', value: '12345', level: 1 } },
      prompt: 'Чи надійний такий пароль?', correct: 'weak',
      options: [ { id: 'strong', emoji: '💪', label: 'Так, надійний' }, { id: 'weak', emoji: '🥚', label: 'Ні, його легко вгадати' } ],
      explain: 'Пароль 12345 вгадують першим. Його краще змінити.' },
    { picture: '🔐', scene: { bg: 'desk', actors: ['🔒 50 48 24 breathe'], after: ['🐢 24 74 14 nod', '🍋 40 76 11 bounce', '🚲 60 76 14 none', '🌧️ 78 74 13 float'] },
      prompt: 'Який пароль найважче вгадати?', correct: 'long',
      options: [ { id: 'name', emoji: '👧', label: 'Своє ім’я' }, { id: 'long', emoji: '🐢', label: 'Кілька випадкових слів і цифри' }, { id: 'date', emoji: '🎂', label: 'День народження' } ],
      explain: 'Довгий пароль із випадкових слів легко запам’ятати, але важко вгадати.' },
    { picture: '🔗', scene: { bg: 'desk', card: { type: 'chat', from: 'Невідомий номер', face: '👤', lines: ['Твій акаунт закриють!', 'Терміново тисни сюди 👉 pryz-tobi.example'], reply: 'Не натискаю. Покажу мамі.' } },
      prompt: 'Прийшло таке повідомлення. Що зробити?', correct: 'show',
      options: [ { id: 'click', emoji: '👆', label: 'Швидко натиснути' }, { id: 'show', emoji: '👩', label: 'Показати дорослому' }, { id: 'send', emoji: '📨', label: 'Переслати друзям' } ],
      explain: 'Нас лякають і підганяють, щоб ми не встигли подумати. Можна зупинитися й покликати дорослого.' },
    { picture: '💬', scene: { bg: 'desk', card: { type: 'chat', from: 'Новий друг', face: '👤', lines: ['Давай зустрінемось у парку!', 'Тільки батькам не кажи 🤫'], reply: 'Я розповім батькам.' } },
      prompt: 'Незнайомий із чату просить зустрітися і мовчати. Що зробити?', correct: 'tell',
      options: [ { id: 'go', emoji: '🚶', label: 'Піти самому' }, { id: 'secret', emoji: '🤫', label: 'Зберегти таємницю' }, { id: 'tell', emoji: '👨‍👩‍👧', label: 'Розповісти батькам' } ],
      explain: 'Якщо незнайомець просить мовчати, про це обов’язково треба сказати дорослим.' }
  ]
};
