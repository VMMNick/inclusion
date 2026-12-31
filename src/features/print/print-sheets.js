/** Друк карток для уроку: аркуші із завданнями й останній аркуш із відповідями. */
import { $, htmlToElement } from '../../core/dom.js';
import { isAvailable } from '../../core/session.js';
import { picture } from '../../ui/pictures.js';
import { carPhotoUrls } from '../cars/cars.js';
import { hasSheet, sheetFor } from './sheets.js';

export { hasSheet };

/** @param {import('../../types.js').TaskModule[]} tasks */
export function sheetsHTML(tasks, level, extra) {
  const sheets = tasks.filter(t => hasSheet(t) && isAvailable(t)).map(task => ({ task, ...sheetFor(task, level, extra) }));
  const pages = sheets.map(({ task, html }) => `<section class="sheet">
      <p class="sheet-name"><span>Ім’я: <span class="line"></span></span><span>Лабораторія логіки</span></p>
      <h2>${picture(task.icon)} ${task.title}</h2>${html}</section>`);
  const answers = sheets.filter(s => s.answers.length).map(({ task, answers: list }) =>
    `<div><b>${task.title}</b><ol style="list-style:decimal;padding-left:6mm">${list.map(a => `<li>${a}</li>`).join('')}</ol></div>`);
  if (answers.length) pages.push(`<section class="sheet"><h2>Відповіді для вчителя</h2><div class="answers">${answers.join('')}</div></section>`);
  // Картинки потрібні одразу, інакше на папері будуть порожні місця
  return pages.join('').replaceAll(' loading="lazy"', '');
}

/**
 * Розклад на стіл або стіну: дошка «Зараз / Потім / Готово» і картки, які дитина перекладає.
 * @param {import('../../types.js').TaskModule[]} tasks
 */
export function planHTML(tasks) {
  const cards = [...tasks.map(t => [t.icon, t.title]), ['🌿', 'Перерва'], ['💧', 'Попити води'], ['🏅', 'Кінець уроку']];
  return `<section class="sheet"><h2>Мій розклад</h2><div class="plan-board">${['Зараз', 'Потім', 'Готово'].map(w => `<div><b>${w}</b></div>`).join('')}</div>
      <p>Поклади картку в «Зараз». Коли завдання зроблено, переклади її в «Готово».</p></section>
    <section class="sheet"><h2>Картки для розкладу</h2><div class="cut">${cards.map(([icon, title]) => `<div><span class="big">${picture(icon)}</span>${title}</div>`).join('')}</div></section>`
    .replaceAll(' loading="lazy"', '');
}

export const printPlan = tasks => printHTML(planHTML(tasks));

export async function printSheets(tasks, level) {
  // Фото машин — з інтернету: чекаємо їх недовго, без них на картці лишиться місце для малюнка
  const wait = new Promise(resolve => setTimeout(resolve, 4000, {}));
  const photos = tasks.some(t => t.key === 'cars') ? await Promise.race([carPhotoUrls(), wait]) : {};
  await printHTML(sheetsHTML(tasks, level, { photos }));
}

async function printHTML(html) {
  let root = $('#print-root');
  if (!root) {
    root = htmlToElement('<div id="print-root" lang="uk"></div>');
    document.body.append(root);
  }
  root.innerHTML = html;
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
