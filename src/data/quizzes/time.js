/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'time', icon: '🗓️', title: 'Пори року і час', label: 'Час', theme: 'peach',
  desc: 'Дні, місяці, пори року.', intro: 'Що ти знаєш про час і пори року?',
  skill: 'орієнтується в днях тижня і порах року', hint: 'Пригадай, як іде час по порядку.',
  rounds: [
    { picture: '❄️', scene: { bg: 'snow', before: ['⛄ 40 64 22 sway'], bgAfter: 'spring', after: ['🌸 70 60 18 sway', '🦋 58 34 12 float'] },
      prompt: 'Яка пора року настає після зими?', correct: 'spring',
      options: [ { id: 'summer', emoji: '☀️', label: 'Літо' }, { id: 'spring', emoji: '🌸', label: 'Весна' }, { id: 'autumn', emoji: '🍂', label: 'Осінь' } ],
      explain: 'Зима → весна → літо → осінь.' },
    { picture: '🍁', scene: { bg: 'plain', before: ['🍁 50 50 24 sway'], bgAfter: 'autumn', after: ['🍁 34 52 12 fall', '🍂 58 48 13 fall 2', '🍁 76 54 11 fall 4'] },
      prompt: 'Коли з дерев опадає листя?', correct: 'autumn',
      options: [ { id: 'autumn', emoji: '🍂', label: 'Восени' }, { id: 'spring', emoji: '🌸', label: 'Навесні' }, { id: 'summer', emoji: '☀️', label: 'Влітку' } ],
      explain: 'Восени листя жовтіє і опадає.' },
    { picture: '📅', scene: { bg: 'room', actors: ['📅 50 52 26 float'], after: ['1 18 84 7 none', '2 29 84 7 none', '3 40 84 7 none', '4 51 84 7 none', '5 62 84 7 none', '6 73 84 7 none', '7 84 84 7 pulse'] },
      prompt: 'Скільки днів у тижні?', correct: 'n7',
      options: [ { id: 'n5', emoji: '5', label: 'П’ять' }, { id: 'n7', emoji: '7', label: 'Сім' }, { id: 'n10', emoji: '10', label: 'Десять' } ],
      explain: 'Понеділок, вівторок, середа, четвер, п’ятниця, субота, неділя — сім днів.' },
    { picture: '🗓️', scene: { bg: 'classroom', actors: ['Понеділок 45 24 6 none'], before: ['❓ 45 60 16 float'], after: ['➡️ 45 46 9 none', 'Вівторок 45 72 8 pulse'] },
      prompt: 'Який день настає після понеділка?', correct: 'tue',
      options: [ { id: 'sun', emoji: '7️⃣', label: 'Неділя' }, { id: 'tue', emoji: '2️⃣', label: 'Вівторок' }, { id: 'wed', emoji: '3️⃣', label: 'Середа' } ],
      explain: 'Понеділок — перший день, вівторок — другий.' },
    { picture: '✨', scene: { bg: 'morning', before: ['✨ 50 40 20 twinkle'], bgAfter: 'night', after: ['🌙 72 24 17 float', '⭐ 30 24 8 twinkle', '⭐ 46 14 6 twinkle 1', '🌟 18 38 7 twinkle 2'] },
      prompt: 'Коли на небі видно зірки?', correct: 'night',
      options: [ { id: 'morning', emoji: '🌅', label: 'Вранці' }, { id: 'day', emoji: '☀️', label: 'Вдень' }, { id: 'night', emoji: '🌙', label: 'Вночі' } ],
      explain: 'Удень зірки є, але сонце світить яскравіше, тому їх видно вночі.' },
    { picture: '🎂', scene: { bg: 'holiday', actors: ['🎂 50 64 25 none', '🎈 22 48 17 rise', '🎈 78 46 17 rise 2'], after: ['12 50 28 11 pulse'] },
      prompt: 'Скільки місяців у році?', correct: 'n12',
      options: [ { id: 'n7', emoji: '7', label: 'Сім' }, { id: 'n10', emoji: '10', label: 'Десять' }, { id: 'n12', emoji: '12', label: 'Дванадцять' } ],
      explain: 'Від січня до грудня — 12 місяців.' }
  ]
};
