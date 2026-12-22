/** Друк карток для уроку: аркуші із завданнями й останній аркуш із відповідями. */
import { $, htmlToElement } from '../../core/dom.js';
import { picture } from '../../ui/pictures.js';
import { hasSheet, sheetFor } from './sheets.js';

export { hasSheet };

/** @param {import('../../types.js').TaskModule[]} tasks */
export function sheetsHTML(tasks, level) {
  const sheets = tasks.filter(hasSheet).map(task => ({ task, ...sheetFor(task, level) }));
  const pages = sheets.map(({ task, html }) => `<section class="sheet">
      <p class="sheet-name"><span>Ім’я: <span class="line"></span></span><span>Лабораторія логіки</span></p>
      <h2>${picture(task.icon)} ${task.title}</h2>${html}</section>`);
  const answers = sheets.filter(s => s.answers.length).map(({ task, answers: list }) =>
    `<div><b>${task.title}</b><ol style="list-style:decimal;padding-left:6mm">${list.map(a => `<li>${a}</li>`).join('')}</ol></div>`);
  if (answers.length) pages.push(`<section class="sheet"><h2>Відповіді для вчителя</h2><div class="answers">${answers.join('')}</div></section>`);
  // Картинки потрібні одразу, інакше на папері будуть порожні місця
  return pages.join('').replaceAll(' loading="lazy"', '');
}

export async function printSheets(tasks, level) {
  let root = $('#print-root');
  if (!root) {
    root = htmlToElement('<div id="print-root" lang="uk"></div>');
    document.body.append(root);
  }
  root.innerHTML = sheetsHTML(tasks, level);
  await Promise.all([...root.querySelectorAll('img')].map(img => img.decode?.().catch(() => {})));
  document.body.classList.add('print-sheets');
  // Після друку сторінка знову друкує сертифікати, як і раніше
  const done = () => {
    document.body.classList.remove('print-sheets');
    window.removeEventListener('afterprint', done);
    document.removeEventListener('pointerdown', done);
  };
  window.addEventListener('afterprint', done);
  document.addEventListener('pointerdown', done);
  window.print();
}
