/**
 * «Тиха пауза»: спокійний екран із повільним диханням. Відкривається й закривається лише за бажанням дитини.
 * Немає відліку й «завдання» — дихати можна скільки завгодно. Без ефектів коло не рухається, лишається порада.
 */
import { $ } from '../../core/dom.js';
import { session } from '../../core/session.js';
import { stopSpeaking } from '../../core/speech.js';
import { effectsOn } from '../../ui/effects.js';
import { createDialog } from '../../ui/dialog.js';
import { speakButton } from '../../ui/speak-button.js';

/** Вдих коротший за видих — так дихання заспокоює. Ті самі числа — у styles/comfort.css (calm-breathe). */
export const INHALE_MS = 4000;
export const EXHALE_MS = 6000;

export function mountCalm() {
  let timer = null;
  const dialog = createDialog({
    id: 'calm', title: '🌿 Тиха пауза', className: 'max-w-xl text-center',
    body: `<div class="calm-stage" aria-hidden="true"><div class="calm-ring"></div><div class="calm-circle"><span data-role="calm-word"></span></div></div>
      <div data-speak-scope class="flex items-center justify-center gap-3">
        <p data-role="calm-text" class="text-xl font-bold">Вдихай носом, коли коло росте. Видихай ротом, коли воно меншає.</p>${speakButton('message')}</div>
      <p class="mt-2 text-lg">Відпочивай, скільки потрібно. Завдання зачекає.</p>
      <button type="button" data-dialog-close class="mt-5 px-8 py-4 rounded-full bg-mint-deep text-white text-xl font-extrabold hover:opacity-90">Мені краще, повертаюсь</button>`,
    onOpen: start, onClose: stop
  });
  const { el } = dialog;
  const word = $('[data-role="calm-word"]', el);

  function start() {
    const moving = effectsOn();
    el.classList.toggle('is-breathing', moving);
    $('[data-role="calm-text"]', el).textContent = moving
      ? 'Вдихай носом, коли коло росте. Видихай ротом, коли воно меншає.'
      : 'Повільно вдихни носом. Ще повільніше видихни ротом. Зроби так кілька разів.';
    word.textContent = moving ? '' : '🌿';
    if (!moving) return;
    const phase = inhale => {
      word.textContent = inhale ? 'Вдих' : 'Видих';
      timer = setTimeout(() => phase(!inhale), inhale ? INHALE_MS : EXHALE_MS);
    };
    phase(true);
  }
  function stop() {
    clearTimeout(timer);
    el.classList.remove('is-breathing');
    stopSpeaking();
  }

  $('#calm-open').addEventListener('click', () => { if (!session.busy) dialog.open(); });
  return dialog;
}
