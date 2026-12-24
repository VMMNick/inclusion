/** Логіка «Карти скарбів» без DOM: адреси клітинок і шлях за вказівками. */
import { COLS, ROWS, MOVES } from '../../data/treasure-map.js';

/** 'В3' → [2, 2]: стовпчик і рядок від нуля. */
export const parseCell = cell => [COLS.indexOf(cell[0]), Number(cell.slice(1)) - 1];
export const cellName = (col, row) => `${COLS[col]}${row + 1}`;
export const isOnMap = ([col, row]) => col >= 0 && row >= 0 && col < COLS.length && row < ROWS;

/** Куди веде шлях; null — вийшли за край карти. */
export function followPath(from, moves) {
  let [col, row] = parseCell(from);
  for (const [dir, count] of moves) {
    col += MOVES[dir].d[0] * count;
    row += MOVES[dir].d[1] * count;
    if (!isOnMap([col, row])) return null;
  }
  return cellName(col, row);
}

const cellsWord = n => (n === 1 ? 'клітинку' : n < 5 ? 'клітинки' : 'клітинок');
export const movesText = moves => moves.map(([dir, n]) => `${n} ${cellsWord(n)} ${MOVES[dir].name}`).join(', потім ');
