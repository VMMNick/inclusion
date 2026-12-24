/**
 * Рівні складності. Чисті функції: з одних даних роблять легший або складніший набір.
 *   easy   — менше задачок і менше варіантів
 *   normal — дані такі, як записано в src/data/
 *   hard   — додаткові задачки й менше підказок
 */
export const LEVELS = [
  { id: 'easy', icon: '🌱', label: 'Легший' },
  { id: 'normal', icon: '🌿', label: 'Звичайний' },
  { id: 'hard', icon: '🌳', label: 'Складніший' }
];

const EASY_ROUNDS = 4;

/** Лише два варіанти: правильний і один із решти. Порядок — як у даних. */
export function twoOptions(round, index = 0) {
  const wrong = round.options.filter(o => o.id !== round.correct);
  const keep = wrong[index % wrong.length];
  return { ...round, options: round.options.filter(o => o.id === round.correct || o === keep) };
}

/** Задачки вікторини: rounds — звичайні, hardRounds — додаткові складніші. */
export function quizRounds({ rounds, hardRounds = [] }, level) {
  if (level === 'easy') return rounds.slice(0, EASY_ROUNDS).map(twoOptions);
  return level === 'hard' ? [...rounds, ...hardRounds] : rounds;
}

/** Рівень сортування: для легшого — по три картки на коробку. */
export function sortingLevel(data, level) {
  if (level !== 'easy') return data;
  return { ...data, items: data.categories.flatMap(c => data.items.filter(i => i.category === c.id).slice(0, 3)) };
}

/** Початковий порядок кроків алгоритму. Легший: перший крок уже стоїть на місці, решта — поруч зі своїми місцями. */
export function algorithmStart(topic, level) {
  if (level !== 'easy') return [...topic.start];
  const ids = topic.steps.map(s => s.id);
  for (let i = 1; i + 1 < ids.length; i += 2) [ids[i], ids[i + 1]] = [ids[i + 1], ids[i]];
  return ids;
}

/** Набори пар. Легший: по три пари, жодна не стоїть навпроти своєї. */
export function matchSets(sets, hardSet, level) {
  if (level === 'hard') return [hardSet, ...sets];
  if (level !== 'easy') return sets;
  return sets.map(s => {
    const pairs = s.pairs.slice(0, 3);
    return { ...s, pairs, rightOrder: [pairs[1].id, pairs[2].id, pairs[0].id] };
  });
}

/** Умова судоку. Легша: кожну другу порожню клітинку вже заповнено. */
export function sudokuGiven(puzzle, level) {
  if (level !== 'easy') return puzzle.given;
  let empty = 0;
  return [...puzzle.given].map((ch, i) => (ch === '.' && empty++ % 2 ? puzzle.solution[i] : ch)).join('');
}
