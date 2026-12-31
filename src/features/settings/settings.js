/**
 * «Налаштування»: розмір тексту, шрифт, кольори, рухи, голос. Зберігаються на пристрої.
 * Вигляд змінюють атрибути data-… на <html> (правила — у styles/comfort.css).
 */
import template from './settings.html?raw';
import CREDITS from '../../data/photo-credits.json';
import { $, $$, escapeHTML } from '../../core/dom.js';
import { on } from '../../core/events.js';
import { session } from '../../core/session.js';
import { load, store } from '../../core/storage.js';
import { speech, speakParts } from '../../core/speech.js';
import { setPictureStyle } from '../../ui/pictures.js';
import { saveAllVoice, voiceSizeMB } from '../../core/recorded-voice.js';
import { createDialog } from '../../ui/dialog.js';

const OPTIONS = { text: ['m', 'l', 'xl'], font: ['normal', 'easy'], colors: ['normal', 'calm'], pics: ['photo', 'drawn'], plan: ['on', 'off'], source: ['device', 'recorded'], rate: ['normal', 'slow'] };
const RATES = { normal: 0.9, slow: 0.7 };

/** Лише відомі значення; усе інше — перше зі списку. */
export const cleanSettings = saved => Object.fromEntries(
  Object.entries(OPTIONS).map(([name, values]) => [name, values.includes(saved[name]) ? saved[name] : values[0]]));

export function mountSettings() {
  const settings = cleanSettings(load('settings'));
  const dialog = createDialog({ id: 'settings', title: '⚙️ Налаштування', body: template });
  const { el } = dialog;
  $('[data-role="credits"]', el).innerHTML = `<li>Open Images, ліцензія <a class="underline" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a>. Тло прибрано, фото обрізано й зменшено.</li>${
    CREDITS.map(([emoji, author, page]) => `<li><span aria-hidden="true">${emoji}</span> <a class="underline" href="${escapeHTML(page)}" target="_blank" rel="noopener">${escapeHTML(author)}</a></li>`).join('')}`;

  function apply() {
    for (const name of ['text', 'font', 'colors', 'plan']) document.documentElement.dataset[name] = settings[name];
    setPictureStyle(settings.pics);
    speech.source = settings.source;
    speech.rate = RATES[settings.rate];
    for (const group of $$('[data-setting]', el)) {
      $$('[data-value]', group).forEach(b => b.setAttribute('aria-pressed', String(settings[group.dataset.setting] === b.dataset.value)));
    }
  }
  function renderVoice() {
    const any = !!speech.voice || speech.recorded;
    $('[data-role="voice-on"]', el).classList.toggle('hidden', !any);
    $('[data-role="voice-off"]', el).classList.toggle('hidden', any);
    // Обирати є з чого, лише коли є обидва голоси
    $('[data-setting="source"]', el).classList.toggle('hidden', !(speech.voice && speech.recorded));
    const recorded = speech.recorded && (!speech.voice || settings.source === 'recorded');
    $('[data-role="voice-name"]', el).textContent = recorded ? 'Звучить записаний комп’ютерний голос.' : speech.voice ? `Голос: ${speech.voice.name}` : '';
    $('[data-role="voice-save"]', el).classList.toggle('hidden', !(speech.recorded && navigator.serviceWorker?.controller));
  }

  async function saveVoice(e) {
    const button = e.currentTarget;
    const note = text => { $('[data-role="voice-save-note"]', el).textContent = text; };
    button.disabled = true;
    try {
      note(`Завантажую близько ${await voiceSizeMB()} МБ…`);
      await saveAllVoice((done, total) => note(`Завантажено ${done} з ${total}.`));
      note('Готово. Голос працюватиме без інтернету.');
    } catch {
      note('Не вдалося завантажити. Перевір інтернет і спробуй ще раз.');
    }
    button.disabled = false;
  }

  el.addEventListener('click', e => {
    if (e.target.closest('[data-action="voice-sample"]')) {
      speakParts([{ el: null, text: 'Привіт! Я прочитаю тобі завдання.' }]);
      return;
    }
    const btn = e.target.closest('[data-value]');
    if (!btn) return;
    settings[btn.closest('[data-setting]').dataset.setting] = btn.dataset.value;
    store('settings', { ...load('settings'), ...settings });
    apply();
    renderVoice();
  });
  $('[data-action="voice-save"]', el).addEventListener('click', saveVoice);
  $('#settings-open').addEventListener('click', () => { if (session.busy) return; renderVoice(); dialog.open(); });
  on('voice:changed', renderVoice);
  renderVoice();
  apply();
  return dialog;
}
