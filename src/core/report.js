/**
 * Підсумок для вчителя: що вийшло самостійно, а де знадобилася підказка.
 * Без оцінок, часу й імен. Зберігається лише на цьому пристрої; учитель може стерти його будь-коли.
 *
 * «З підказкою» — відповідь, перед якою була невдала спроба або натиснута кнопка 💡.
 */
import { on } from './events.js';
import { load, store } from './storage.js';

const MAX_TOPICS = 12;

/**
 * @typedef {{ own: number, helped: number, done: boolean, topics: string[] }} TaskReport
 * @returns {Record<string, TaskReport>}
 */
export function readReport(known) {
  const saved = load('report');
  const count = v => (Number.isInteger(v) && v > 0 ? v : 0);
  return Object.fromEntries(known.filter(k => saved[k] && typeof saved[k] === 'object').map(k => [k, {
    own: count(saved[k].own), helped: count(saved[k].helped), done: saved[k].done === true,
    topics: Array.isArray(saved[k].topics) ? saved[k].topics.filter(t => typeof t === 'string').slice(0, MAX_TOPICS) : []
  }]));
}

export const clearReport = () => store('report', {});

/** @param {string[]} known */
export function watchReport(known) {
  let key = '';
  let helped = false;
  const update = change => {
    if (!key) return;
    const all = readReport(known);
    const item = all[key] || { own: 0, helped: 0, done: false, topics: [] };
    change(item);
    store('report', { ...all, [key]: item });
  };
  on('page:changed', e => { key = known.includes(e.key) ? e.key : ''; helped = false; });
  const help = () => { helped = true; };
  on('answer:hint', help);
  on('help:used', help);
  on('answer:correct', ({ topic } = {}) => {
    update(item => {
      if (!helped) { item.own += 1; return; }
      item.helped += 1;
      if (topic) item.topics = [...new Set([...item.topics, topic])].slice(-MAX_TOPICS);
    });
    helped = false;
  });
  on('task:completed', e => { if (e.key === key) update(item => { item.done = true; }); });
  on('level:changed', () => { helped = false; });
}
