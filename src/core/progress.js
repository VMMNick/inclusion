/**
 * Зберігає прогрес на пристрої дитини й повертає його після відкриття сторінки.
 * Зберігаємо: виконані завдання, сад, зірочки, вибір завдань і рівень. Імʼя НЕ зберігаємо.
 */
import { on } from './events.js';
import { session, setSelected } from './session.js';
import { load, store } from './storage.js';
import { LEVELS } from './levels.js';

const listOf = (value, known) => (Array.isArray(value) ? [...new Set(value)].filter(k => known.includes(k)) : []);

/**
 * @param {string[]} known  ключі наявних завдань
 * @param {string[]} [available]  завдання, які зараз можна обрати (власні запитання є не завжди)
 * @param {ReturnType<typeof import('./lesson.js').parseLesson>} lesson
 */
export function restoreProgress(known, lesson, available = known) {
  const saved = load('progress');
  const completed = listOf(saved.completed, known);
  session.garden = new Set([...listOf(saved.garden, known), ...completed]);
  session.stars = Number.isInteger(saved.stars) && saved.stars > 0 ? saved.stars : 0;
  // Новий урок від учителя: його завдання треба пройти знову, а сад і зірочки лишаються
  const freshLesson = lesson && saved.lesson !== lesson.id;
  session.completed = new Set(completed.filter(k => !(freshLesson && lesson.keys.includes(k))));
  session.lesson = lesson;
  if (lesson) {
    session.level = lesson.level;
    setSelected(lesson.keys);
  } else {
    applyChoice(available);
  }
}

/** Вибір, який дитина зробила сама (поза уроком учителя). */
export function applyChoice(known) {
  const choice = load('choice');
  session.level = LEVELS.some(l => l.id === choice.level) ? choice.level : 'normal';
  const selected = listOf(choice.selected, known);
  setSelected(selected.length ? selected : known);
}

/** @param {() => string[]} available */
export function watchProgress(available) {
  let lessonId = session.lesson?.id ?? load('progress').lesson ?? null;
  const saveProgress = () => {
    lessonId = session.lesson?.id ?? lessonId;
    store('progress', { completed: [...session.completed], garden: [...session.garden], stars: session.stars, lesson: lessonId });
  };
  const saveChoice = () => {
    if (session.lesson) return;
    // «Обрано все» записуємо як null, щоб нові завдання теж були обрані
    const all = session.selected.size === available().length;
    store('choice', { level: session.level, selected: all ? null : [...session.selected] });
  };
  on('stars:changed', saveProgress);
  on('task:completed', saveProgress);
  on('session:reset', saveProgress);
  on('selection:changed', saveChoice);
  on('level:changed', saveChoice);
}
