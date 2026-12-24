/**
 * Завдання «Лампочки-код»: учень вмикає лампочки 8 · 4 · 2 · 1, щоб скласти число.
 * Так комп'ютер записує числа нулями й одиницями (двійковий код).
 * Числа йдуть від простого до складного. Можна вільно дописувати (від 1 до 15).
 */

/** Значення лампочок зліва направо */
export const LAMP_VALUES = [8, 4, 2, 1];

/** @type {{target:number, emoji:string, story:string}[]} */
export const BINARY_ROUNDS = [
  { target: 2,  emoji: '🍎', story: 'Робо хоче 2 яблука.' },
  { target: 3,  emoji: '🎈', story: 'На святі потрібно 3 кульки.' },
  { target: 5,  emoji: '⭐', story: 'Збери 5 зірочок.' },
  { target: 8,  emoji: '🐟', story: 'В акваріумі плавають 8 рибок.' },
  { target: 11, emoji: '🌸', story: 'На клумбі розквітло 11 квіток.' },
  { target: 15, emoji: '🍪', story: 'Мама спекла 15 печивок.' }
];

/** Додаткові числа для складнішого рівня */
export const HARD_BINARY_ROUNDS = [
  { target: 13, emoji: '🍄', story: 'У лісі виросло 13 грибів.' },
  { target: 10, emoji: '🐝', story: 'До вулика прилетіло 10 бджіл.' }
];

/** Числа для рівня складності. */
export const binaryRounds = level =>
  level === 'easy' ? BINARY_ROUNDS.slice(0, 3) : level === 'hard' ? [...BINARY_ROUNDS.slice(2), ...HARD_BINARY_ROUNDS] : BINARY_ROUNDS;
