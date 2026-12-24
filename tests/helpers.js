/** Спільне для тестів, які відкривають сторінку кілька разів. */
import { vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const $ = s => document.querySelector(s);

/** Відкрити сторінку заново: нові модулі, та сама памʼять пристрою. */
export async function openPage(hash = '') {
  vi.resetModules();
  window.history.replaceState(null, '', `/${hash}`);
  const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
  document.body.innerHTML = html.split('<body')[1].split('>').slice(1).join('>').split('</body>')[0];
  window.scrollTo = () => {};
  window.print = vi.fn();
  HTMLCanvasElement.prototype.getContext = () => null;
  globalThis.fetch = vi.fn(async () => { throw new Error('offline'); });
  const { createApp } = await import('../src/app.js');
  const { TASKS: tasks } = await import('../src/tasks/registry.js');
  return createApp(tasks);
}
export const only = (...keys) => {
  $('[data-action="pick-none"]').click();
  keys.forEach(k => $(`[data-task-key="${k}"]`).click());
  $('[data-action="start"]').click();
};
export const solveQuiz = root => {
  for (let i = 0; i < 100; i++) {
    const btn = root.querySelector('[data-quiz-next]') || root.querySelector('[data-opt]:not([disabled])');
    if (!btn) return;
    btn.click();
  }
};
