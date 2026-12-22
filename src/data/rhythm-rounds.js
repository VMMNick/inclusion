/**
 * «Повтори ритм»: ряд інструментів, який учень повторює.
 * Рядок — інструменти за номерами з PADS: '010' → барабан, дзвіночок, барабан.
 */
export const PADS = [
  { emoji: '🥁', name: 'Барабан', freq: 196 },
  { emoji: '🔔', name: 'Дзвіночок', freq: 784 },
  { emoji: '🎺', name: 'Труба', freq: 392 },
  { emoji: '🎹', name: 'Піаніно', freq: 523.25 }
];

const ROUNDS = {
  easy: ['01', '001', '011', '0101'],
  normal: ['001', '012', '0101', '0012', '01201'],
  hard: ['0012', '0123', '01012', '02013', '012300']
};

/** @returns {number[][]} */
export const rhythmRounds = level => (ROUNDS[level] || ROUNDS.normal).map(r => [...r].map(Number));
