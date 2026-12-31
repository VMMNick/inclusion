/** Редактор власних запитань учителя: текст, картинка з набору або власне фото. Відкривається з вікна «Для вчителя». */
import template from './own-editor.html?raw';
import { $, escapeHTML, focusQuietly } from '../../core/dom.js';
import { emit } from '../../core/events.js';
import { own, saveOwn, cleanOwn, LIMITS } from '../../core/own-tasks.js';
import { PICTURE_GROUPS } from '../../data/picture-groups.js';
import { createDialog } from '../../ui/dialog.js';
import { photoPicture } from '../../ui/pictures.js';

const blank = () => ({ prompt: '', pic: '', photo: '', correct: 0, options: Array.from({ length: LIMITS.options }, () => ({ label: '', pic: '', photo: '' })) });
const art = item => (item.photo ? `<img class="pic" src="${item.photo}" alt="" />` : item.pic ? photoPicture(item.pic) : '<span class="text-2xl">🖼️</span>');

/** Зменшити фото до 256 px і стиснути, щоб воно вмістилось у памʼять браузера. */
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 256 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.82, 0.6, 0.4]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.length <= LIMITS.photo) return data;
    }
    return '';
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** @param {{ onClose: () => void }} opts */
export function mountOwnEditor({ onClose }) {
  const dialog = createDialog({ id: 'own-editor', title: '✏️ Мої запитання', body: template, className: 'max-w-3xl', onOpen: () => showList(), onClose });
  const { el } = dialog;
  const part = role => $(`[data-role="${role}"]`, el);
  const note = text => { part('own-note').textContent = text; };
  let draft = blank();
  let index = -1;
  let picking = '';

  const target = () => (picking === 'prompt' ? draft : draft.options[Number(picking)]);

  function save(tasks, message) {
    const before = own.tasks;
    if (saveOwn(tasks)) note(message);
    else {
      saveOwn(before);
      note('Не вдалося зберегти: у памʼяті браузера бракує місця. Приберіть частину фото.');
    }
    emit('own:changed');
  }
  function showList() {
    part('form-view').classList.add('hidden');
    part('list-view').classList.remove('hidden');
    note(own.fromLink ? 'Зараз відкрито запитання з посилання. Якщо їх змінити, вони збережуться на цьому пристрої.' : '');
    renderList();
  }
  function renderList() {
    part('own-list').innerHTML = own.tasks.map((t, i) => `<li class="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-lavender-mid px-3 py-2">
        <span class="text-3xl" aria-hidden="true">${art(t)}</span><span class="flex-1 min-w-0 font-bold">${escapeHTML(t.prompt)}</span>
        <button type="button" data-edit="${i}" class="choice" aria-label="Змінити: ${escapeHTML(t.prompt)}">Змінити</button>
        <button type="button" data-remove="${i}" class="choice" aria-label="Видалити: ${escapeHTML(t.prompt)}">Видалити</button></li>`).join('')
      || '<li class="font-bold text-lavender-deep">Тут поки що порожньо.</li>';
    $('[data-action="own-export"]', el).disabled = !own.tasks.length;
    $('[data-action="own-add"]', el).disabled = own.tasks.length >= LIMITS.tasks;
  }
  function openForm(i) {
    index = i;
    const source = own.tasks[i];
    draft = blank();
    if (source) {
      Object.assign(draft, { ...source, options: draft.options.map((o, k) => ({ ...o, ...source.options[k] })) });
    }
    picking = '';
    note('');
    part('list-view').classList.add('hidden');
    part('form-view').classList.remove('hidden');
    $('#own-prompt', el).value = draft.prompt;
    renderForm();
    $('#own-prompt', el).focus();
  }
  function renderForm() {
    const button = $('[data-pick="prompt"]', el);
    button.innerHTML = art(draft);
    button.setAttribute('aria-label', 'Картинка до запитання');
    button.setAttribute('aria-expanded', String(picking === 'prompt'));
    part('own-options').innerHTML = draft.options.map((o, i) => `<div class="flex items-center gap-2">
        <input type="radio" name="own-correct" value="${i}" ${draft.correct === i ? 'checked' : ''} class="w-6 h-6 flex-none" aria-label="Відповідь ${i + 1} правильна" />
        <button type="button" data-pick="${i}" class="own-pic" aria-expanded="${picking === String(i)}" aria-label="Картинка до відповіді ${i + 1}">${art(o)}</button>
        <input type="text" data-label="${i}" maxlength="${LIMITS.label}" value="${escapeHTML(o.label)}" autocomplete="off" aria-label="Відповідь ${i + 1}"
          placeholder="${i < 2 ? `Відповідь ${i + 1}` : 'Можна лишити порожнім'}" class="own-input" /></div>`).join('');
    const box = part('own-pictures');
    box.classList.toggle('hidden', !picking);
    box.innerHTML = picking ? `<div class="flex flex-wrap gap-2 mb-3">
        <label class="choice cursor-pointer focus-within:ring-4 focus-within:ring-lavender-mid">Своє фото<input type="file" data-role="own-photo" accept="image/*" class="sr-only" /></label>
        <button type="button" data-picture="" class="choice">Без картинки</button></div>
      <div class="max-h-64 overflow-y-auto" tabindex="0" role="group" aria-label="Картинки">${PICTURE_GROUPS.map(g => `<p class="font-bold mt-2">${g.title}</p><div class="flex flex-wrap gap-1">${
        g.pics.map((p, n) => `<button type="button" data-picture="${p}" class="own-pic" aria-label="${g.title}, картинка ${n + 1}">${photoPicture(p)}</button>`).join('')}</div>`).join('')}</div>` : '';
  }
  function choosePicture(change) {
    Object.assign(target(), { pic: '', photo: '' }, change);
    const from = picking;
    picking = '';
    renderForm();
    focusQuietly($(`[data-pick="${from}"]`, el));
  }

  el.addEventListener('input', e => {
    if (e.target.id === 'own-prompt') draft.prompt = e.target.value;
    if (e.target.dataset.label) draft.options[e.target.dataset.label].label = e.target.value;
    if (e.target.name === 'own-correct') draft.correct = Number(e.target.value);
  });
  el.addEventListener('change', async e => {
    const [file] = e.target.files || [];
    if (!file) return;
    if (e.target.dataset.role === 'own-photo') {
      const photo = await shrinkPhoto(file).catch(() => '');
      if (photo) choosePicture({ photo }); else note('Це фото не відкрилося. Спробуйте інше, у форматі JPG або PNG.');
      return;
    }
    const tasks = cleanOwn(await file.text().then(JSON.parse).catch(() => null));
    e.target.value = '';
    if (!tasks.length) { note('У цьому файлі немає запитань.'); return; }
    const all = [...own.tasks, ...tasks];
    save(all, all.length > LIMITS.tasks ? `Додано не все: можна зберегти до ${LIMITS.tasks} запитань.` : `Додано запитань: ${tasks.length}.`);
    renderList();
  });
  el.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const { edit, remove, pick, picture, action } = button.dataset;
    if (edit !== undefined) openForm(Number(edit));
    else if (remove !== undefined) {
      save(own.tasks.filter((_, i) => i !== Number(remove)), 'Запитання видалено.');
      renderList();
      focusQuietly($('[data-action="own-add"]', el));
    } else if (pick !== undefined) {
      picking = picking === pick ? '' : pick;
      renderForm();
      focusQuietly($(`[data-pick="${pick}"]`, el));
    } else if (picture !== undefined) choosePicture({ pic: picture });
    else if (action === 'own-add') openForm(-1);
    else if (action === 'own-cancel') { showList(); focusQuietly($('[data-action="own-add"]', el)); }
    else if (action === 'own-export') {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(own.tasks)], { type: 'application/json' }));
      link.download = 'moi-zapytannia.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
  });
  part('form-view').addEventListener('submit', e => {
    e.preventDefault();
    const [task] = cleanOwn([draft]);
    if (!draft.prompt.trim()) { note('Напишіть запитання.'); $('#own-prompt', el).focus(); return; }
    if (!task) { note('Потрібні щонайменше дві відповіді, і правильна має бути заповнена.'); return; }
    const tasks = [...own.tasks];
    if (index < 0) tasks.push(task); else tasks[index] = task;
    save(tasks, 'Запитання збережено.');
    const message = part('own-note').textContent;
    showList();
    note(message);
    focusQuietly($('[data-action="own-add"]', el));
  });
  return dialog;
}
