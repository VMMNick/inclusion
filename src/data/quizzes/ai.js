const REAL_FAKE = [
  { id: 'real', emoji: '📷', label: 'Так могло бути насправді' },
  { id: 'made', emoji: '🎨', label: 'Це створена картинка' }
];

/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'ai', icon: '🧠', title: 'Що таке ШІ?', label: 'ШІ', theme: 'lavender',
  desc: 'Розумні програми та їхні помилки.',
  intro: '<b>ШІ</b> — це штучний інтелект: програма, яка вчиться на прикладах. Дізнаймося, що вона вміє.',
  skill: 'знає, що таке ШІ і чому його треба перевіряти', hint: 'Пригадай: ШІ — це програма, а не людина.',
  rounds: [
    { picture: '🤖', scene: { bg: 'desk', actors: ['🤖 50 48 27 none'], after: ['1010 24 40 5 twinkle', '0110 76 40 5 twinkle 1'] },
      prompt: 'Що таке ШІ?', correct: 'program',
      options: [ { id: 'human', emoji: '🧑', label: 'Людина в комп’ютері' }, { id: 'program', emoji: '💻', label: 'Комп’ютерна програма' }, { id: 'magic', emoji: '🪄', label: 'Чари' } ],
      explain: 'ШІ — це програма. Її створили люди.' },
    { picture: '🐱', scene: { bg: 'classroom', before: ['🤖 24 66 26 none', '❓ 45 30 12 float'], after: ['🤖 24 66 26 none', '🐱 44 30 11 drop', '🐈 58 30 12 drop', '🐈‍⬛ 58 52 12 drop', '😺 44 52 11 drop'] },
      prompt: 'Як ШІ вчиться впізнавати котів?', correct: 'examples',
      options: [ { id: 'pet', emoji: '🤚', label: 'Гладить котів' }, { id: 'examples', emoji: '🖼️', label: 'Бачить багато фото котів' }, { id: 'sleep', emoji: '😴', label: 'Спить і бачить сни' } ],
      explain: 'Програмі показують тисячі прикладів, і вона помічає, що в них схоже.' },
    { picture: '💬', scene: { bg: 'desk', card: { type: 'chat', from: 'Розумний помічник', face: '🤖', lines: ['У павука 6 лап! Я впевнений.'], reply: 'Перевірю. У книжці написано: 8.' } },
      prompt: 'Чи може ШІ помилятися?', correct: 'yes',
      options: [ { id: 'yes', emoji: '👍', label: 'Так, може' }, { id: 'no', emoji: '👎', label: 'Ні, ніколи' } ],
      explain: 'Так. ШІ може сказати неправду дуже впевнено. У павука 8 лап.' },
    { picture: '📖', scene: { bg: 'room', actors: ['🤖 28 62 27 none'], before: ['💬 54 34 14 float'], after: ['📖 56 62 17 float', '@Вчителька:радість 80 56 44 nod'] },
      prompt: 'ШІ дав відповідь. Як її перевірити?', correct: 'check',
      options: [ { id: 'trust', emoji: '🙈', label: 'Просто повірити' }, { id: 'check', emoji: '📖', label: 'Глянути в книжку або спитати дорослого' }, { id: 'again', emoji: '🔁', label: 'Запитати ШІ ще раз' } ],
      explain: 'Важливе перевіряємо в іншому місці: у книжці, на сайті музею чи в учителя.' },
    { picture: '🖼️', scene: { bg: 'plain', card: { type: 'photo', color: 'linear-gradient(#8CC4EE,#E4F3FC)', items: ['☁️ 22 30 12', '☁️ 80 64 13', '🐘 50 46 22', '🦋 78 24 9'], stamp: 'Створена картинка' } },
      prompt: 'Слон літає серед хмар. Що це за картинка?', correct: 'made', options: REAL_FAKE,
      explain: 'Слони не літають, тож це фото не справжнє. Його намалювала програма або людина.' },
    { picture: '🔍', scene: { bg: 'plain', card: { type: 'photo', color: 'linear-gradient(#CFE6F7 55%,#9CCB9C 55%)', items: ['🐕 50 58 22', '🌳 16 42 20'] } },
      prompt: 'Картинка виглядає як звичайне фото. Чи можна знати напевно, що вона справжня?', correct: 'ask',
      options: [ { id: 'sure', emoji: '😎', label: 'Так, це видно одразу' }, { id: 'ask', emoji: '🔍', label: 'Не завжди, треба дізнатися, звідки вона' } ],
      explain: 'ШІ малює дуже схоже на справжнє. Тому питаємо: хто це зняв і де опублікував?' },
    { picture: '🔒', scene: { bg: 'desk', card: { type: 'chat', from: 'Розумний помічник', face: '🤖', lines: ['Привіт! Чим допомогти?'], reply: 'Розкажи про дельфінів.' } },
      prompt: 'Що НЕ варто писати в чат із ШІ?', correct: 'private',
      options: [ { id: 'dolphin', emoji: '🐬', label: 'Питання про дельфінів' }, { id: 'private', emoji: '🏠', label: 'Свою адресу і пароль' }, { id: 'story', emoji: '📚', label: 'Прохання вигадати казку' } ],
      explain: 'Адреса, телефон і пароль — це особисте. Їх не пишемо ні людям у чаті, ні ШІ.' }
  ]
};
