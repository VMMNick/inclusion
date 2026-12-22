/**
 * «Крамниця»: гривні й решта. Гроші іграшкові, ціни круглі.
 *   goods — що купуємо; pay — скільки дав покупець (тоді рахуємо решту).
 * coins — які гроші лежать у гаманці на цьому рівні.
 */
const G = {
  cookie: { emoji: '🍪', name: 'печиво' }, apple: { emoji: '🍎', name: 'яблуко' }, juice: { emoji: '🥛', name: 'молоко' },
  bread: { emoji: '🍞', name: 'хліб' }, banana: { emoji: '🍌', name: 'банан' }, ball: { emoji: '🎈', name: 'кулька' },
  book: { emoji: '📖', name: 'книжка' }, toy: { emoji: '🧸', name: 'ведмедик' }, pencil: { emoji: '✏️', name: 'олівець' }
};
const item = (key, price) => ({ ...G[key], price });

const LEVELS = {
  easy: { coins: [1, 2, 5], rounds: [
    { goods: [item('cookie', 3)] }, { goods: [item('apple', 5)] }, { goods: [item('ball', 6)] }, { goods: [item('pencil', 8)] }
  ] },
  normal: { coins: [1, 2, 5, 10], rounds: [
    { goods: [item('banana', 7)] }, { goods: [item('juice', 13)] }, { goods: [item('bread', 18)] },
    { goods: [item('cookie', 6)], pay: 10 }, { goods: [item('juice', 13)], pay: 20 }
  ] },
  hard: { coins: [1, 2, 5, 10, 20], rounds: [
    { goods: [item('book', 37)] }, { goods: [item('apple', 8), item('bread', 16)] },
    { goods: [item('toy', 32)], pay: 50 }, { goods: [item('juice', 17), item('cookie', 9)], pay: 50 },
    { goods: [item('book', 45), item('pencil', 12)], pay: 100 }
  ] }
};

export const shopLevel = level => LEVELS[level] || LEVELS.normal;

/** Скільки разом коштують товари. */
export const priceOf = round => round.goods.reduce((sum, g) => sum + g.price, 0);

/** Яку суму треба викласти: ціну або решту. */
export const amountFor = round => (round.pay ? round.pay - priceOf(round) : priceOf(round));
