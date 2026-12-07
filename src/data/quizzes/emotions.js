/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'emotions', icon: '😊', title: 'Мої емоції', label: 'Емоції', theme: 'rose',
  desc: 'Як почувається герой?', intro: 'Прочитай про ситуацію. Як почувається дитина або що можна зробити?',
  skill: 'розпізнає емоції і знає, як собі допомогти', hint: 'Уяви, що це сталося з тобою. Що б ти відчув?',
  rounds: [
    { picture: '🎁', prompt: 'Марійці подарували подарунок, про який вона мріяла. Як вона почувається?', correct: 'joy',
      options: [ { id: 'joy', emoji: '😊', label: 'Радіє' }, { id: 'sad', emoji: '😢', label: 'Сумує' }, { id: 'angry', emoji: '😠', label: 'Злиться' } ],
      explain: 'Коли збувається мрія, ми радіємо.' },
    { picture: '🧸', prompt: 'Тарас загубив улюблену іграшку. Як він почувається?', correct: 'sad',
      options: [ { id: 'joy', emoji: '😊', label: 'Радіє' }, { id: 'sad', emoji: '😢', label: 'Сумує' }, { id: 'calm', emoji: '😌', label: 'Спокійний' } ],
      explain: 'Коли губимо щось дороге, буває сумно. Це нормально.' },
    { picture: '⛈️', prompt: 'За вікном гримить грім. Олі страшно. Що можна зробити?', correct: 'adult',
      options: [ { id: 'adult', emoji: '🤗', label: 'Підійти до дорослого' }, { id: 'hide', emoji: '🙈', label: 'Нікому не казати' }, { id: 'run', emoji: '🏃', label: 'Вибігти надвір' } ],
      explain: 'Коли страшно, дорослий поруч допоможе заспокоїтися.' },
    { picture: '🧱', prompt: 'Хтось зламав вежу, яку будував Петро. Він злиться. Що допоможе заспокоїтись?', correct: 'breathe',
      options: [ { id: 'breathe', emoji: '🌬️', label: 'Повільно подихати' }, { id: 'push', emoji: '👊', label: 'Штовхнути когось' }, { id: 'shout', emoji: '📢', label: 'Кричати' } ],
      explain: 'Повільний вдих і видих допомагають злості минути. А потім можна сказати словами, що тебе засмутило.' },
    { picture: '🔊', prompt: 'У залі дуже гучно, і Андрію неприємно. Що він може зробити?', correct: 'quiet',
      options: [ { id: 'quiet', emoji: '🎧', label: 'Попросити тихе місце' }, { id: 'stay', emoji: '😖', label: 'Терпіти мовчки' }, { id: 'nothing', emoji: '🤷', label: 'Нічого не робити' } ],
      explain: 'Можна сказати дорослому «мені гучно» і попросити тихе місце або навушники.' },
    { picture: '🏆', prompt: 'Соня вперше сама зав’язала шнурки. Як вона почувається?', correct: 'proud',
      options: [ { id: 'proud', emoji: '😎', label: 'Пишається собою' }, { id: 'scared', emoji: '😨', label: 'Боїться' }, { id: 'bored', emoji: '🥱', label: 'Нудьгує' } ],
      explain: 'Коли щось вийшло вперше, ми пишаємося собою. Ти теж молодець!' }
  ]
};
