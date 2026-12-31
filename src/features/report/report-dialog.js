/** «Підсумок» для вчителя: що вийшло самостійно, а де знадобилася підказка (core/report.js). */
import { $, escapeHTML } from '../../core/dom.js';
import { readReport, clearReport } from '../../core/report.js';
import { createDialog } from '../../ui/dialog.js';
import { picture } from '../../ui/pictures.js';

const plain = text => escapeHTML(text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());

/** @param {import('../../types.js').TaskModule[]} tasks */
export function reportHTML(tasks, report) {
  const rows = tasks.filter(t => report[t.key]);
  if (!rows.length) return '<p class="text-lg font-bold">Тут поки що порожньо. Підсумок з’явиться після перших відповідей.</p>';
  return `<ul class="grid gap-3">${rows.map(t => {
    const r = report[t.key];
    return `<li class="rounded-3xl border-2 border-lavender-mid px-4 py-3">
        <p class="text-lg font-extrabold"><span aria-hidden="true">${picture(t.icon)}</span> ${t.title}</p>
        <p>${r.done ? 'Пройдено до кінця.' : 'Почато.'} Самостійно: <b>${r.own}</b>. З підказкою: <b>${r.helped}</b>.</p>
        ${r.topics.length ? `<p class="mt-1 font-bold">Де допомогла підказка:</p><ul class="list-disc pl-6">${r.topics.map(x => `<li>${plain(x)}</li>`).join('')}</ul>` : ''}</li>`;
  }).join('')}</ul>`;
}

/** @param {{ tasks: import('../../types.js').TaskModule[], onClose: () => void }} opts */
export function mountReport({ tasks, onClose }) {
  const dialog = createDialog({
    id: 'report', title: '📊 Підсумок', className: 'max-w-3xl', onOpen: render, onClose,
    body: `<p class="mb-4 text-base text-ink/80">Без оцінок та імен. Тут видно всіх, хто працював на цьому пристрої, тому перед новою дитиною підсумок варто стерти.</p>
      <div data-role="report-list"></div>
      <div data-role="report-tools" class="mt-5 flex flex-wrap items-center gap-3"></div>`
  });
  const { el } = dialog;
  const tools = $('[data-role="report-tools"]', el);

  function render(confirming = false) {
    const report = readReport(tasks.map(t => t.key));
    $('[data-role="report-list"]', el).innerHTML = reportHTML(tasks, report);
    tools.innerHTML = !Object.keys(report).length ? '' : confirming === true
      ? '<b>Стерти підсумок?</b><button type="button" data-action="report-keep" class="choice">Ні, залишити</button><button type="button" data-action="report-clear" class="choice">Так, стерти</button>'
      : '<button type="button" data-action="report-ask" class="choice">Стерти підсумок</button>';
  }
  tools.addEventListener('click', e => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'report-clear') clearReport();
    render(action === 'report-ask');
    ($('[data-action="report-keep"], [data-action="report-ask"]', tools) || $('h2', el)).focus();
  });
  return dialog;
}
