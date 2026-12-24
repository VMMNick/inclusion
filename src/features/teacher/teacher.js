/**
 * «Для вчителя»: зібрати урок із кількох завдань, поділитися посиланням або надрукувати картки.
 */
import template from './teacher.html?raw';
import { $, $$ } from '../../core/dom.js';
import { session, isAvailable } from '../../core/session.js';
import { lessonLink } from '../../core/lesson.js';
import { createDialog } from '../../ui/dialog.js';
import { levelPickerHTML } from '../../ui/level-picker.js';
import { picture } from '../../ui/pictures.js';
import { own, encodeOwn, hasPhotos } from '../../core/own-tasks.js';
import { on } from '../../core/events.js';
import { mountOwnEditor } from '../own/own-editor.js';
import { mountReport } from '../report/report-dialog.js';
import { printSheets, printPlan, hasSheet } from '../print/print-sheets.js';

/** @param {import('../../types.js').TaskModule[]} tasks */
export function mountTeacher(tasks) {
  const chosen = new Set();
  let level = 'normal';
  const dialog = createDialog({ id: 'teacher', title: '📋 Урок для класу', body: template, className: 'max-w-3xl', onOpen: () => { level = session.level; render(); } });
  const { el } = dialog;
  const part = role => $(`[data-role="${role}"]`, el);
  const link = /** @type {HTMLInputElement} */ ($('#lesson-link', el));
  const note = text => { part('note').textContent = text; };

  // Редактор і підсумок — окремі вікна: закрили їх, і вчитель знову тут
  const editor = mountOwnEditor({ onClose: () => dialog.open() });
  const report = mountReport({ tasks, onClose: () => dialog.open() });

  const renderTasks = () => { part('tasks').innerHTML = tasks.filter(isAvailable).map(t => `<label class="flex items-center gap-3 rounded-2xl border-2 border-lavender-mid px-3 py-2 font-bold cursor-pointer hover:bg-lavender-soft">
      <input type="checkbox" value="${t.key}" ${chosen.has(t.key) ? 'checked' : ''} class="w-6 h-6 flex-none" /><span class="text-2xl" aria-hidden="true">${picture(t.icon)}</span> ${t.title}</label>`).join(''); };
  renderTasks();
  on('own:changed', () => {
    if (own.tasks.length) chosen.add('own'); else chosen.delete('own');
    renderTasks();
    render();
  });

  /** У порядку застосунку — так завдання й ітимуть на уроці */
  const picked = () => tasks.filter(t => chosen.has(t.key));

  function render() {
    part('levels').innerHTML = levelPickerHTML(level);
    part('empty').classList.toggle('hidden', chosen.size > 0);
    part('ready').classList.toggle('hidden', chosen.size === 0);
    if (chosen.size) link.value = lessonLink(picked().map(t => t.key), level, window.location, chosen.has('own') ? encodeOwn(own.tasks) : '');
    part('photo-note').classList.toggle('hidden', !(chosen.has('own') && hasPhotos(own.tasks)));
    $('[data-action="print-sheets"]', el).disabled = !picked().some(hasSheet);
    const noPaper = picked().filter(t => !hasSheet(t)).map(t => `«${t.title}»`);
    note(noPaper.length ? `Без карток для друку: ${noPaper.join(', ')}. Їх можна пройти лише на екрані.` : '');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link.value);
    } catch {
      link.select();
      if (!document.execCommand?.('copy')) { note('Не вдалося скопіювати. Посилання виділено — натисни Ctrl + C.'); return; }
    }
    note('Посилання скопійовано ✅');
  }

  el.addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    chosen.clear();
    $$('input:checked', el).forEach(i => chosen.add(i.value));
    render();
  });
  el.addEventListener('click', e => {
    const lvl = e.target.closest('[data-pick-level]');
    if (lvl) {
      level = lvl.dataset.pickLevel;
      render();
      $(`[data-pick-level="${level}"]`, el).focus();
      return;
    }
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'copy') copy();
    if (action === 'print-sheets') printSheets(picked(), level);
    if (action === 'print-plan') printPlan(picked());
    if (action === 'own') { dialog.close(); editor.open(); }
    if (action === 'report') { dialog.close(); report.open(); }
  });
  $('#teacher-open').addEventListener('click', dialog.open);
  return dialog;
}
