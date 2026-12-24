/**
 * Стан уроку, спільний для всіх модулів.
 * Власний стан кожного завдання (картки, програма робота…) живе в модулі завдання.
 * Що з цього зберігається на пристрої, вирішує core/progress.js (ім’я — ні).
 */
import { emit } from './events.js';

export const session = {
  /** @type {Set<string>} обрані для проходження завдання */
  selected: new Set(),
  /** @type {Set<string>} виконані завдання */
  completed: new Set(),
  /** @type {Set<string>} завдання, за які в саду вже росте рослина (лишаються й на новому уроці) */
  garden: new Set(),
  /** рівень складності: 'easy' | 'normal' | 'hard' */
  level: 'normal',
  /** @type {{ id: string, keys: string[], level: string } | null} урок, відкритий за посиланням учителя */
  lesson: null,
  /** ім’я на сертифікатах ('' — лінія для вписування ручкою) */
  studentName: '',
  soundEnabled: false,
  /** м'які анімації успіху (конфеті, іскорки, реакції Робо) */
  effectsEnabled: true,
  /** зірочки, зароблені за урок */
  stars: 0,
  /** true, поки триває анімація (наприклад, робот іде) — навігація тимчасово вимкнена */
  busy: false
};

export function completeTask(key) {
  if (session.completed.has(key)) return;
  session.completed.add(key);
  session.garden.add(key);
  emit('task:completed', { key });
  addStars(3);
}

/** Чи можна зараз обрати завдання: запитання від учителя є не завжди. */
export const isAvailable = task => !task.available || task.available();

export const isCompleted = key => session.completed.has(key);

export function setStudentName(name) {
  session.studentName = name;
  emit('name:changed', { name });
}

export function setSelected(keys) {
  session.selected = new Set(keys);
  emit('selection:changed');
}

/** Змінити складність: завдання починаються спочатку, виконані лишаються виконаними. */
export function setLevel(level) {
  if (session.level === level) return;
  session.level = level;
  emit('level:changed', { level });
}

export function toggleSelected(key) {
  session.selected.has(key) ? session.selected.delete(key) : session.selected.add(key);
  emit('selection:changed');
}

/**
 * Правильна відповідь / вдалий крок. target — елемент, від якого «злітає» зірочка.
 * @param {HTMLElement | null} [target]
 * @param {string} [topic]  про що була задачка — для підсумку вчителя
 */
export function reportCorrect(target = null, topic = '') {
  addStars(1, target);
  emit('answer:correct', { target, topic });
}

/** Невдала спроба — лише м'яка підтримка, без покарань. */
export function reportHint() {
  emit('answer:hint');
}

/** Дитина сама попросила підказку. Робо не коментує, а вчитель побачить це в підсумку. */
export function reportHelp() {
  emit('help:used');
}

export function addStars(count, target = null) {
  session.stars += count;
  emit('stars:changed', { stars: session.stars, added: count, target });
}

export function setBusy(value) {
  session.busy = value;
}

/** Скидає прогрес (обрані завдання залишаються). */
export function resetProgress() {
  session.completed.clear();
  session.garden.clear();
  session.busy = false;
  session.stars = 0;
  emit('session:reset');
  emit('stars:changed', { stars: 0, added: 0, target: null });
}
