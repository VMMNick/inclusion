/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'jobs', icon: '👷', title: 'Професії', label: 'Професії', theme: 'peach',
  desc: 'Хто чим займається?', intro: 'Хто ким працює? Обери правильну професію.',
  skill: 'знає різні професії', hint: 'Подумай, хто цим займається щодня.',
  rounds: [
    { picture: '🏥', scene: { bg: 'hospital', actors: ['🛏️ 26 74 20 none', '🩺 74 40 12 sway'], before: ['❓ 52 52 20 float'], after: ['🧑‍⚕️ 52 60 33 nod'] },
      prompt: 'Хто лікує людей?', correct: 'doctor',
      options: [ { id: 'doctor', emoji: '🧑‍⚕️', label: 'Лікар' }, { id: 'pilot', emoji: '🧑‍✈️', label: 'Пілот' }, { id: 'baker', emoji: '🧑‍🍳', label: 'Пекар' } ],
      explain: 'Лікар допомагає, коли людина захворіла.' },
    { picture: '🔥', scene: { bg: 'city', actors: ['🔥 20 62 17 pulse'], before: ['❓ 52 52 20 float'], after: ['🚒 74 72 25 none', '🧑‍🚒 47 62 31 nod', '💧 32 55 8 float'] },
      prompt: 'Хто гасить пожежі?', correct: 'fire',
      options: [ { id: 'teacher', emoji: '🧑‍🏫', label: 'Вчитель' }, { id: 'fire', emoji: '🧑‍🚒', label: 'Пожежник' }, { id: 'farmer', emoji: '🧑‍🌾', label: 'Фермер' } ],
      explain: 'Пожежники — сміливі рятувальники.' },
    { picture: '🍞', scene: { bg: 'kitchen', actors: ['🍞 76 58 15 float', '🥖 20 58 14 sway'], before: ['❓ 50 48 20 float'], after: ['🧑‍🍳 50 60 33 nod'] },
      prompt: 'Хто пече хліб?', correct: 'baker',
      options: [ { id: 'coder', emoji: '🧑‍💻', label: 'Програміст' }, { id: 'doctor', emoji: '🧑‍⚕️', label: 'Лікар' }, { id: 'baker', emoji: '🧑‍🍳', label: 'Пекар' } ],
      explain: 'Пекар щоранку пече свіжий хліб.' },
    { picture: '📚', scene: { bg: 'classroom', actors: ['📚 18 66 13 none', '2+2=4 45 24 6 none'], before: ['❓ 54 60 20 float'], after: ['🧑‍🏫 56 64 32 nod'] },
      prompt: 'Хто навчає дітей у школі?', correct: 'teacher',
      options: [ { id: 'teacher', emoji: '🧑‍🏫', label: 'Вчитель' }, { id: 'fire', emoji: '🧑‍🚒', label: 'Пожежник' }, { id: 'pilot', emoji: '🧑‍✈️', label: 'Пілот' } ],
      explain: 'Вчитель допомагає дітям дізнаватись нове.' },
    { picture: '💻', scene: { bg: 'desk', actors: ['1010 50 38 7 twinkle'], before: ['❓ 50 74 17 float'], after: ['🧑‍💻 50 72 28 nod'] },
      prompt: 'Хто пише програми для комп’ютерів?', correct: 'coder',
      options: [ { id: 'baker', emoji: '🧑‍🍳', label: 'Пекар' }, { id: 'coder', emoji: '🧑‍💻', label: 'Програміст' }, { id: 'farmer', emoji: '🧑‍🌾', label: 'Фермер' } ],
      explain: 'Програміст складає алгоритми — як ти в цій лабораторії!' },
    { picture: '✈️', scene: { bg: 'sky', actors: ['✈️ 50 36 21 float'], before: ['❓ 50 74 16 float'], after: ['🧑‍✈️ 50 74 26 nod'] },
      prompt: 'Хто керує літаком?', correct: 'pilot',
      options: [ { id: 'pilot', emoji: '🧑‍✈️', label: 'Пілот' }, { id: 'teacher', emoji: '🧑‍🏫', label: 'Вчитель' }, { id: 'doctor', emoji: '🧑‍⚕️', label: 'Лікар' } ],
      explain: 'Пілот веде літак небом.' }
  ]
};
