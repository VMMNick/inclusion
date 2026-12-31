/**
 * «Розклад у картинках»: Зараз → Потім → Готово. Дитина бачить, що буде далі й скільки вже зроблено.
 * Смужка стоїть над кожним завданням; повний план відкривається кнопкою. Вимикається в налаштуваннях.
 */
import { $, htmlToElement } from '../../core/dom.js';
import { on } from '../../core/events.js';
import { session } from '../../core/session.js';
import { lessonPlan, PLAN_END } from '../../core/plan.js';
import { createDialog } from '../../ui/dialog.js';
import { picture } from '../../ui/pictures.js';
import { speakButton } from '../../ui/speak-button.js';

const STATUS = {
  done: { cls: 'bg-mint-soft border-mint-mid', word: 'готово', mark: '✅' },
  now: { cls: 'bg-lavender-soft border-lavender-deep', word: 'зараз', mark: '👉' },
  later: { cls: 'bg-white border-lavender-mid', word: 'потім', mark: '' }
};

/** @param {import('../../types.js').TaskModule[]} tasks */
export function mountPlan(tasks) {
  const strip = htmlToElement('<section id="plan-strip" class="plan-strip no-print hidden" aria-label="Розклад у картинках" data-speak-scope></section>');
  $('#app').prepend(strip);
  let current = '';
  const plan = () => lessonPlan(tasks, { ...session, current });
  const dialog = createDialog({ id: 'plan', title: '🗓️ Мій план', onOpen: renderList,
    body: '<div data-speak-scope><div class="mb-3">' + speakButton('message') + '</div><ol data-role="plan-list" class="grid gap-3"></ol></div>' });

  function cell(name, cls, item, text = item.title) {
    return `<div class="plan-cell ${cls}"><p class="plan-word">${name}</p><span class="plan-pic" aria-hidden="true">${picture(item.icon)}</span><p class="plan-name">${text}</p></div>`;
  }
  function render() {
    const p = plan();
    strip.classList.toggle('hidden', !p.now);
    if (!p.now) return;
    const last = p.done.filter(t => t.key !== current).at(-1);
    const nowDone = session.completed.has(current);
    strip.innerHTML = `
      ${cell('Зараз', 'plan-now', p.now)}<span class="plan-arrow" aria-hidden="true">➜</span>
      ${cell('Потім', 'plan-next', p.next)}<span class="plan-arrow" aria-hidden="true">➜</span>
      ${cell('Готово', `plan-done ${nowDone ? 'is-fresh' : ''}`, { icon: nowDone ? p.now.icon : last?.icon || '⬜' }, `${p.done.length} з ${p.items.length}`)}
      <div class="plan-tools">${speakButton('message')}<button type="button" data-action="plan-open" class="choice">🗓️ <span>Весь план</span></button></div>`;
  }
  function renderList() {
    const p = plan();
    const row = (item, s) => `<li class="flex items-center gap-4 rounded-3xl border-2 px-4 py-3 ${s.cls}"${s === STATUS.now ? ' aria-current="step"' : ''}>
        <span class="text-4xl" aria-hidden="true">${picture(item.icon)}</span><p class="flex-1 text-lg font-bold">${item.title}</p>
        <p class="font-bold">${s.word} <span aria-hidden="true">${s.mark}</span></p></li>`;
    $('[data-role="plan-list"]', dialog.el).innerHTML = p.items.map(i => row(i.task, STATUS[i.status])).join('') + row(PLAN_END, STATUS.later);
  }

  strip.addEventListener('click', e => { if (e.target.closest('[data-action="plan-open"]') && !session.busy) dialog.open(); });
  on('page:changed', ({ key }) => { current = key || ''; render(); });
  ['task:completed', 'session:reset', 'selection:changed'].forEach(type => on(type, render));
  return dialog;
}
