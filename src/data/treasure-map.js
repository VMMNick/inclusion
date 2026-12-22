/**
 * «Карта скарбів»: поле 5×5. Стовпчики — літери, рядки — цифри: 'В3'.
 * Види задачок:
 *   find — знайти клітинку за адресою;
 *   name — назвати адресу предмета (options — варіанти, серед них at);
 *   path — рушити від предмета from за вказівками moves: [напрям, скільки клітинок].
 */
export const COLS = ['А', 'Б', 'В', 'Г', 'Д'];
export const ROWS = 5;

export const LANDMARKS = [
  { at: 'Б1', emoji: '🌋', name: 'вулкан', from: 'вулкана' },
  { at: 'Д2', emoji: '⛵', name: 'вітрильник', from: 'вітрильника' },
  { at: 'А3', emoji: '🌴', name: 'пальма', from: 'пальми' },
  { at: 'Г4', emoji: '🐢', name: 'черепаха', from: 'черепахи' },
  { at: 'Б5', emoji: '🏰', name: 'замок', from: 'замку' }
];

export const MOVES = {
  right: { d: [1, 0], name: 'праворуч' },
  left: { d: [-1, 0], name: 'ліворуч' },
  up: { d: [0, -1], name: 'вгору' },
  down: { d: [0, 1], name: 'вниз' }
};

const ROUNDS = {
  easy: [
    { type: 'find', at: 'А1' },
    { type: 'find', at: 'В2' },
    { type: 'name', at: 'А3', options: ['А3', 'Д3'] },
    { type: 'find', at: 'Г5' }
  ],
  normal: [
    { type: 'find', at: 'В3' },
    { type: 'name', at: 'Д2', options: ['Б5', 'Д2', 'Г2'] },
    { type: 'find', at: 'Д5' },
    { type: 'name', at: 'Г4', options: ['Г4', 'Д3', 'Г5'] },
    { type: 'path', from: 'А3', moves: [['right', 2]], at: 'В3' },
    { type: 'path', from: 'Б1', moves: [['right', 1], ['down', 1]], at: 'В2' }
  ],
  hard: [
    { type: 'name', at: 'Б5', options: ['Б5', 'Д2', 'Г5', 'Б4'] },
    { type: 'path', from: 'Г4', moves: [['up', 3]], at: 'Г1' },
    { type: 'path', from: 'А3', moves: [['right', 3], ['up', 1]], at: 'Г2' },
    { type: 'path', from: 'Б5', moves: [['right', 3], ['up', 2]], at: 'Д3' },
    { type: 'path', from: 'Д2', moves: [['left', 3], ['down', 2], ['right', 1]], at: 'В4' }
  ]
};

export const treasureRounds = level => ROUNDS[level] || ROUNDS.normal;
