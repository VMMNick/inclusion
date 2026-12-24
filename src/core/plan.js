/**
 * План уроку: що зараз, що потім і що вже готово. Чиста функція — її перевіряють тести.
 */

/** Що йде після останнього завдання. */
export const PLAN_END = { key: '', icon: '🏅', title: 'Нагорода' };

/**
 * @param {{ key: string, icon: string, title: string }[]} tasks  усі завдання в порядку застосунку
 * @param {{ selected: Set<string>, completed: Set<string>, current: string }} state
 * @returns {{ now: object, next: object, done: object[], items: { task: object, status: 'done'|'now'|'later' }[] }}
 */
export function lessonPlan(tasks, { selected, completed, current }) {
  const picked = tasks.filter(t => selected.has(t.key));
  const at = picked.findIndex(t => t.key === current);
  // «Потім» — наступне завдання, яке кнопка «Далі» справді відкриє
  return {
    now: picked[at] || null,
    next: picked[at + 1] || PLAN_END,
    done: picked.filter(t => completed.has(t.key)),
    items: picked.map(task => ({ task, status: task.key === current ? 'now' : completed.has(task.key) ? 'done' : 'later' }))
  };
}
