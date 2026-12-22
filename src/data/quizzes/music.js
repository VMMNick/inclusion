/** @type {import('../../types.js').QuizCategory} */
export default {
  key: 'music', icon: '🎵', title: 'Музична скринька', label: 'Музика', theme: 'teal',
  desc: 'Ноти та інструменти.', intro: 'Послухай серцем! Що ти знаєш про музику?',
  skill: 'знає ноти й музичні інструменти', hint: 'Уяви, як грає цей інструмент.',
  rounds: [
    { picture: '🎼', scene: { bg: 'stage', actors: ['🎼 50 50 28 float', '🎵 24 44 10 float 1', '🎶 78 42 10 float 2'], after: ['7 78 74 9 none'] },
      prompt: 'Скільки нот: до, ре, мі, фа, соль, ля, сі?', correct: 'n7',
      options: [ { id: 'n5', emoji: '5', label: 'П’ять' }, { id: 'n7', emoji: '7', label: 'Сім' }, { id: 'n10', emoji: '10', label: 'Десять' } ],
      explain: 'Нот сім — як днів у тижні.' },
    { picture: '🎶', scene: { bg: 'stage', actors: ['🎶 28 38 12 float', '🎵 74 34 11 float 1'], before: ['❓ 50 60 20 sway'], after: ['🎹 50 66 30 bounce'] },
      prompt: 'У якого інструмента є чорні й білі клавіші?', correct: 'piano',
      options: [ { id: 'piano', emoji: '🎹', label: 'Піаніно' }, { id: 'drum', emoji: '🥁', label: 'Барабан' }, { id: 'trumpet', emoji: '🎺', label: 'Труба' } ],
      explain: 'На піаніно грають, натискаючи клавіші.' },
    { picture: '🏹', scene: { bg: 'stage', actors: ['🎵 26 40 11 float'], before: ['❓ 50 60 20 sway'], after: ['🎻 50 60 32 sway', '🎶 76 34 12 float 1'] },
      prompt: 'На якому інструменті грають смичком?', correct: 'violin',
      options: [ { id: 'trumpet', emoji: '🎺', label: 'Труба' }, { id: 'violin', emoji: '🎻', label: 'Скрипка' }, { id: 'drum', emoji: '🥁', label: 'Барабан' } ],
      explain: 'Смичок ковзає по струнах скрипки.' },
    { picture: '💨', scene: { bg: 'stage', actors: ['💨 28 52 17 swim'], before: ['❓ 56 60 20 sway'], after: ['🎺 54 58 30 sway', '🎶 80 34 12 float 1'] },
      prompt: 'У який інструмент треба дмухати?', correct: 'trumpet',
      options: [ { id: 'piano', emoji: '🎹', label: 'Піаніно' }, { id: 'violin', emoji: '🎻', label: 'Скрипка' }, { id: 'trumpet', emoji: '🎺', label: 'Труба' } ],
      explain: 'Труба — духовий інструмент.' },
    { picture: '🥢', scene: { bg: 'stage', actors: ['🥢 34 44 16 shake'], before: ['❓ 54 62 20 sway'], after: ['🥁 54 64 30 bounce', '🎶 80 34 12 float 1'] },
      prompt: 'По якому інструменту б’ють паличками?', correct: 'drum',
      options: [ { id: 'drum', emoji: '🥁', label: 'Барабан' }, { id: 'violin', emoji: '🎻', label: 'Скрипка' }, { id: 'piano', emoji: '🎹', label: 'Піаніно' } ],
      explain: 'Барабан — ударний інструмент.' },
    { picture: '💙💛', scene: { bg: 'field', actors: ['🇺🇦 18 48 20 none'], before: ['❓ 52 58 20 sway'], after: ['🪕 52 58 36 sway', '🎶 78 34 12 float 1', '🌻 88 74 18 sway'] },
      prompt: 'Який інструмент — український народний, з багатьма струнами?', correct: 'bandura',
      options: [ { id: 'bandura', emoji: '🪕', label: 'Бандура' }, { id: 'drum', emoji: '🥁', label: 'Барабан' }, { id: 'trumpet', emoji: '🎺', label: 'Труба' } ],
      explain: 'Бандура — славетний український інструмент, на ній грали кобзарі.' }
  ]
};
