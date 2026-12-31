/** Форма слова після числа: plural(3, 'крок', 'кроки', 'кроків') → 'кроки'. */
export function plural(n, one, few, many) {
  const [last, tens] = [n % 10, n % 100];
  if (last === 1 && tens !== 11) return one;
  return last >= 2 && last <= 4 && (tens < 12 || tens > 14) ? few : many;
}
