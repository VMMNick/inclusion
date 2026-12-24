/**
 * Завдання «Робот-помічник»: рівні поля.
 * Координати — [рядок, стовпчик], рахуються з нуля від лівого верхнього кута.
 * @type {import('../types.js').RobotLevel[]}
 */
export const ROBOT_LEVELS = [
  { size: 5, start: [2, 0], star: [2, 3], rocks: [] },
  { size: 5, start: [4, 0], star: [1, 2], rocks: [[2, 1], [4, 2]] },
  { size: 5, start: [1, 0], star: [1, 4], rocks: [[0, 2], [1, 2], [2, 2]] }
];

/** Додаткові поля для складнішого рівня: більше каміння, довший шлях. */
export const HARD_ROBOT_LEVELS = [
  { size: 5, start: [4, 0], star: [0, 4], rocks: [[3, 0], [3, 1], [3, 3], [1, 1], [1, 2], [1, 3], [1, 4]] },
  { size: 6, start: [0, 0], star: [5, 5], rocks: [[0, 1], [2, 0], [1, 2], [2, 2], [3, 2], [1, 4], [5, 4], [3, 5]] }
];

/** Поля для рівня складності. */
export const robotLevels = level =>
  level === 'easy' ? ROBOT_LEVELS.slice(0, 2) : level === 'hard' ? [...ROBOT_LEVELS.slice(1), ...HARD_ROBOT_LEVELS] : ROBOT_LEVELS;

/** Команди робота: зсув, емодзі-кнопка, назва для екранного читача. */
export const DIRS = {
  up:    { d: [-1, 0], e: '⬆️', name: 'вгору' },
  down:  { d: [1, 0],  e: '⬇️', name: 'вниз' },
  left:  { d: [0, -1], e: '⬅️', name: 'ліворуч' },
  right: { d: [0, 1],  e: '➡️', name: 'праворуч' }
};

/** Найдовша програма, яку можна скласти. */
export const ROBOT_MAX_STEPS = 20;
