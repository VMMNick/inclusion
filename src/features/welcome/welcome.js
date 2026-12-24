/**
 * Вітальний екран: вибір завдань для проходження.
 */
import template from './welcome.html?raw';
import { $, htmlToElement, focusQuietly } from '../../core/dom.js';
import { on } from '../../core/events.js';
import { roboSVG } from '../../ui/robo.js';
import { session, isAvailable, toggleSelected, setSelected, setLevel } from '../../core/session.js';
import { sounds } from '../../core/audio.js';
import { picture } from '../../ui/pictures.js';
import { themeOf } from '../../config/themes.js';
import { levelPickerHTML } from '../../ui/level-picker.js';
import { speakButton } from '../../ui/speak-button.js';

const LEAD = 'Обери завдання, які хочеш пройти. Натисни на картку, щоб увімкнути або вимкнути її. Поспішати не треба — працюй у своєму темпі.';
const LEAD_LESSON = 'Учитель підготував для тебе урок. Ось його завдання. Поспішати не треба — працюй у своєму темпі.';

/**
 * @param {import('../../types.js').TaskModule[]} tasks
 * @param {{ onStart: () => void, onRestart: () => void, onLeaveLesson: () => void }} handlers
 */
export function createWelcome(tasks, { onStart, onRestart, onLeaveLesson }) {
  const section = htmlToElement(template);
  const available = () => tasks.filter(isAvailable);
  $('[data-role="hero"]', section).innerHTML = roboSVG('wave');
  const picker = $('[data-role="picker"]', section);
  const count = $('[data-role="count"]', section);
  const startBtn = /** @type {HTMLButtonElement} */ ($('[data-action="start"]', section));

  const part = role => $(`[data-role="${role}"]`, section);
  part('speak').innerHTML = speakButton('message');
  // Збережений прогрес: лише якщо він уже був, коли сторінку відкрили
  let showResume = session.garden.size > 0;
  let confirming = false;

  function renderResume() {
    const box = part('resume');
    box.classList.toggle('hidden', !showResume);
    if (!showResume) { box.innerHTML = ''; return; }
    box.innerHTML = confirming
      ? `<p class="text-lg font-bold mb-3">Сад і зірочки зникнуть. Почати спочатку?</p>
         <div class="flex flex-wrap justify-center gap-2"><button type="button" data-action="wipe-no" class="choice">Ні, залишити</button><button type="button" data-action="wipe-yes" class="choice">Так, почати спочатку</button></div>`
      : `<p class="text-lg font-bold">🌱 З поверненням! Твій сад зберігся. Рослин: ${session.garden.size}, зірочок: ${session.stars}.</p>
         <button type="button" data-action="wipe" class="mt-2 underline font-bold">Це не мій сад, почати спочатку</button>`;
  }

  function render() {
    const lesson = session.lesson;
    const shown = available();
    part('lead').textContent = lesson ? LEAD_LESSON : LEAD;
    part('levels').innerHTML = levelPickerHTML(session.level);
    part('levels-box').classList.toggle('hidden', !!lesson);
    part('pick-buttons').classList.toggle('hidden', !!lesson);
    $('[data-action="leave-lesson"]', section).classList.toggle('hidden', !lesson);
    if (lesson) {
      picker.innerHTML = tasks.filter(t => lesson.keys.includes(t.key)).map(t => `<div class="flex gap-4 items-start rounded-3xl p-5 border-4 ${themeOf(t.theme).zone}">
          <span class="text-5xl" aria-hidden="true">${picture(t.icon)}</span>
          <span class="flex-1"><b class="block text-lg">${t.title}</b>${t.desc}</span>${session.completed.has(t.key) ? '<span class="text-2xl" aria-hidden="true">✅</span><span class="sr-only">виконано</span>' : ''}</div>`).join('');
      count.textContent = `Завдань в уроці: ${lesson.keys.length}`;
      startBtn.disabled = false;
      return;
    }
    picker.innerHTML = shown.map(t => {
      const selected = session.selected.has(t.key);
      const look = selected ? `${themeOf(t.theme).zone} border-4` : 'bg-white border-2 border-dashed border-lavender-mid opacity-70';
      return `<button type="button" data-task-key="${t.key}" aria-pressed="${selected}"
          class="card flex gap-4 items-start rounded-3xl p-5 text-left ${look}">
          <span class="text-5xl" aria-hidden="true">${picture(t.icon)}</span>
          <span class="flex-1"><b class="block text-lg">${t.title}</b>${t.desc}</span>
          <span class="text-2xl" aria-hidden="true">${selected ? '✅' : '⬜'}</span>
        </button>`;
    }).join('');
    const n = session.selected.size;
    count.textContent = n ? `Обрано завдань: ${n} з ${shown.length}` : 'Обери хоча б одне завдання 🙂';
    startBtn.disabled = n === 0;
  }

  picker.addEventListener('click', e => {
    const btn = e.target.closest('[data-task-key]');
    if (!btn) return;
    const key = btn.dataset.taskKey;
    toggleSelected(key);
    sounds.select();
    focusQuietly($(`[data-task-key="${key}"]`, picker));
  });
  $('[data-action="pick-all"]', section).addEventListener('click', () => setSelected(available().map(t => t.key)));
  $('[data-action="pick-none"]', section).addEventListener('click', () => setSelected([]));
  startBtn.addEventListener('click', () => { if (session.selected.size) onStart(); });

  section.addEventListener('click', e => {
    const level = e.target.closest('[data-pick-level]');
    if (level) {
      setLevel(level.dataset.pickLevel);
      sounds.select();
      focusQuietly($(`[data-pick-level="${session.level}"]`, section));
      return;
    }
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'wipe' || action === 'wipe-no') {
      confirming = action === 'wipe';
      renderResume();
      focusQuietly($(confirming ? '[data-action="wipe-no"]' : '[data-action="wipe"]', section));
    } else if (action === 'wipe-yes') onRestart();
    else if (action === 'leave-lesson') onLeaveLesson();
  });

  on('selection:changed', render);
  on('level:changed', render);
  on('task:completed', render);
  on('session:reset', () => { showResume = false; confirming = false; renderResume(); render(); });
  render();
  renderResume();

  return { section };
}
