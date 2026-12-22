/** Логіка судоку 4×4 без DOM. Поле — масив із 16 цифр 0–4 (0 — порожньо). */

export const parseGrid = str => [...str].map(ch => (ch === '.' ? 0 : Number(ch)));
export const rowOf = i => Math.floor(i / 4);
export const colOf = i => i % 4;
export const blockOf = i => Math.floor(rowOf(i) / 2) * 2 + Math.floor(colOf(i) / 2);

/**
 * Де вже стоїть така сама картинка, якщо поставити value в клітинку i.
 * @returns {{ index: number, where: 'row'|'col'|'block' } | null}
 */
export function findConflict(grid, i, value) {
  for (const [where, of] of /** @type {const} */ ([['row', rowOf], ['col', colOf], ['block', blockOf]])) {
    const index = grid.findIndex((v, j) => j !== i && v === value && of(j) === of(i));
    if (index >= 0) return { index, where };
  }
  return null;
}

/** Кількість розвʼязків (рахуємо щонайбільше до limit). */
export function countSolutions(grid, limit = 2) {
  const i = grid.indexOf(0);
  if (i < 0) return 1;
  let total = 0;
  for (let v = 1; v <= 4 && total < limit; v++) {
    if (findConflict(grid, i, v)) continue;
    const next = [...grid];
    next[i] = v;
    total += countSolutions(next, limit - total);
  }
  return total;
}
