/**
 * Памʼять пристрою (localStorage). Дані лишаються в цьому браузері й нікуди не надсилаються.
 * Якщо браузер забороняє зберігання (приватний режим, шкільні обмеження), застосунок просто працює без памʼяті.
 */
const KEY = 'logic-lab:v1';

function readAll() {
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

/** @param {'progress'|'choice'|'settings'|'own'|'report'} part */
export const load = part => {
  const value = readAll()[part];
  return value && typeof value === 'object' ? value : {};
};

/** @param {'progress'|'choice'|'settings'|'own'|'report'} part */
export function store(part, value) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [part]: value }));
  } catch {
    /* немає памʼяті — працюємо без неї */
  }
}
