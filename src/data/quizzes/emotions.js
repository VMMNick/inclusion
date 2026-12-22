/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'emotions', icon: '😊', title: 'Мої емоції', label: 'Емоції', theme: 'rose',
  desc: 'Як почувається герой?', intro: 'Прочитай про ситуацію. Як почувається дитина або що можна зробити?',
  skill: 'розпізнає емоції і знає, як собі допомогти', hint: 'Уяви, що це сталося з тобою. Що б ти відчув?',
  rounds: [
    { picture: '🎁', scene: { bg: 'holiday', actors: ['🎁 64 72 18 bounce'], before: ['@Марійка 38 60 38 breathe'], after: ['@Марійка:радість 38 60 38 bounce', '🎈 84 44 16 rise'] },
      prompt: 'Марійці подарували подарунок, про який вона мріяла. Як вона почувається?', correct: 'joy',
      options: [ { id: 'joy', emoji: '😊', label: 'Радіє' }, { id: 'sad', emoji: '😢', label: 'Сумує' }, { id: 'angry', emoji: '😠', label: 'Злиться' } ],
      explain: 'Коли збувається мрія, ми радіємо.' },
    { picture: '🧸', scene: { bg: 'room', actors: ['@Тарас:сум 42 60 38 breathe'], after: ['🧸 82 76 14 none'] },
      prompt: 'Тарас загубив улюблену іграшку. Як він почувається?', correct: 'sad',
      options: [ { id: 'joy', emoji: '😊', label: 'Радіє' }, { id: 'sad', emoji: '😢', label: 'Сумує' }, { id: 'calm', emoji: '😌', label: 'Спокійний' } ],
      explain: 'Коли губимо щось дороге, буває сумно. Це нормально.' },
    { picture: '⛈️', scene: { bg: 'storm', before: ['@Оля:страх 42 60 38 shake'], after: ['@Оля:спокій 38 62 38 breathe', '@Мама:спокій 58 55 46 breathe', '💙 49 18 9 pulse'] },
      prompt: 'За вікном гримить грім. Олі страшно. Що можна зробити?', correct: 'adult',
      options: [ { id: 'adult', emoji: '🤗', label: 'Підійти до дорослого' }, { id: 'hide', emoji: '🙈', label: 'Нікому не казати' }, { id: 'run', emoji: '🏃', label: 'Вибігти надвір' } ],
      explain: 'Коли страшно, дорослий поруч допоможе заспокоїтися.' },
    { picture: '🧱', scene: { bg: 'room', actors: ['🧱 64 80 10 none', '🧱 74 82 10 none', '🧱 69 72 9 sway'], before: ['@Петрик:злість 34 60 38 shake'], after: ['@Петрик:спокій 34 60 38 breathe', '💨 54 36 12 breathe'] },
      prompt: 'Хтось зламав вежу, яку будував Петро. Він злиться. Що допоможе заспокоїтись?', correct: 'breathe',
      options: [ { id: 'breathe', emoji: '🌬️', label: 'Повільно подихати' }, { id: 'push', emoji: '👊', label: 'Штовхнути когось' }, { id: 'shout', emoji: '📢', label: 'Кричати' } ],
      explain: 'Повільний вдих і видих допомагають злості минути. А потім можна сказати словами, що тебе засмутило.' },
    { picture: '🔊', scene: { bg: 'hall', actors: ['🔊 12 40 14 pulse', '🔊 88 40 14 pulse 1 flip'], before: ['@Андрій:гучно 50 60 38 shake'], after: ['@Андрій:спокій:навушники 50 60 38 breathe'] },
      prompt: 'У залі дуже гучно, і Андрію неприємно. Що він може зробити?', correct: 'quiet',
      options: [ { id: 'quiet', emoji: '🎧', label: 'Попросити тихе місце' }, { id: 'stay', emoji: '😖', label: 'Терпіти мовчки' }, { id: 'nothing', emoji: '🤷', label: 'Нічого не робити' } ],
      explain: 'Можна сказати дорослому «мені гучно» і попросити тихе місце або навушники.' },
    { picture: '🏆', scene: { bg: 'room', actors: ['👟 64 80 16 bounce'], before: ['@Соня 40 60 38 breathe'], after: ['@Соня:гордість 40 60 38 bounce', '⭐ 82 36 12 spin'] },
      prompt: 'Соня вперше сама зав’язала шнурки. Як вона почувається?', correct: 'proud',
      options: [ { id: 'proud', emoji: '😎', label: 'Пишається собою' }, { id: 'scared', emoji: '😨', label: 'Боїться' }, { id: 'bored', emoji: '🥱', label: 'Нудьгує' } ],
      explain: 'Коли щось вийшло вперше, ми пишаємося собою. Ти теж молодець!' }
  ]
};
