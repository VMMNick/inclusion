/**
 * «Налаштування»: розмір тексту, шрифт, кольори, рухи, голос. Зберігаються на пристрої.
 * Вигляд змінюють атрибути data-… на <html> (правила — у styles/comfort.css).
 */
import template from './settings.html?raw';
import { $, $$ } from '../../core/dom.js';
import { on } from '../../core/events.js';
import { session } from '../../core/session.js';
import { load, store } from '../../core/storage.js';
import { speech, speakParts } from '../../core/speech.js';
import { createDialog } from '../../ui/dialog.js';

const OPTIONS = { text: ['m', 'l', 'xl'], font: ['normal', 'easy'], colors: ['normal', 'calm'], rate: ['normal', 'slow'] };
const RATES = { normal: 0.9, slow: 0.7 };

/** Лише відомі значення; усе інше — перше зі списку. */
export const cleanSettings = saved => Object.fromEntries(
  Object.entries(OPTIONS).map(([name, values]) => [name, values.includes(saved[name]) ? saved[name] : values[0]]));

export function mountSettings() {
  const settings = cleanSettings(load('settings'));
  const dialog = createDialog({ id: 'settings', title: '⚙️ Налаштування', body: template });
  const { el } = dialog;

  function apply() {
    for (const name of ['text', 'font', 'colors']) document.documentElement.dataset[name] = settings[name];
    speech.rate = RATES[settings.rate];
    for (const group of $$('[data-setting]', el)) {
      $$('[data-value]', group).forEach(b => b.setAttribute('aria-pressed', String(settings[group.dataset.setting] === b.dataset.value)));
    }
  }
  function renderVoice() {
    $('[data-role="voice-on"]', el).classList.toggle('hidden', !speech.voice);
    $('[data-role="voice-off"]', el).classList.toggle('hidden', !!speech.voice);
    $('[data-role="voice-name"]', el).textContent = speech.voice ? `Голос: ${speech.voice.name}` : '';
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
  });
  $('#settings-open').addEventListener('click', () => { if (!session.busy) dialog.open(); });
  on('voice:changed', renderVoice);
  renderVoice();
  apply();
  return dialog;
}
