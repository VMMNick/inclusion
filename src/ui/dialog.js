/**
 * Спливне вікно: фокус лишається всередині, Esc або клік по фону — закрити.
 */
import { $, $$, htmlToElement, focusQuietly } from '../core/dom.js';

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), a[href], [tabindex="0"]';

/**
 * @param {{ id: string, title: string, body: string, className?: string, onOpen?: () => void, onClose?: () => void }} opts
 */
export function createDialog({ id, title, body, className = 'max-w-2xl', onOpen, onClose }) {
  const el = htmlToElement(`
    <div id="${id}" class="dialog no-print hidden fixed inset-0 z-50 bg-ink/40 overflow-y-auto p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
      <div class="${className} mx-auto my-2 sm:my-6 bg-white rounded-4xl border-2 border-lavender-mid p-5 sm:p-8">
        <div class="flex items-start justify-between gap-3 mb-4">
          <h2 id="${id}-title" tabindex="-1" class="min-w-0 text-lg sm:text-2xl font-extrabold">${title}</h2>
          <button type="button" data-dialog-close class="flex-none px-4 py-2 rounded-full bg-white border-2 border-lavender-mid font-bold hover:bg-lavender-soft"><span aria-hidden="true">✕</span><span class="sr-only sm:not-sr-only"> Закрити</span></button>
        </div>
        ${body}
      </div>
    </div>`);
  document.body.append(el);
  let lastFocus = null;
  const isOpen = () => !el.classList.contains('hidden');

  function open() {
    if (isOpen()) return;
    lastFocus = document.activeElement;
    el.classList.remove('hidden');
    document.documentElement.classList.add('dialog-open');
    onOpen?.();
    focusQuietly($('h2', el));
  }
  function close() {
    if (!isOpen()) return;
    el.classList.add('hidden');
    document.documentElement.classList.remove('dialog-open');
    onClose?.();
    if (lastFocus && document.contains(lastFocus)) focusQuietly(lastFocus);
  }

  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-dialog-close]')) close(); });
  document.addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = $$(FOCUSABLE, el).filter(x => !x.closest('.hidden'));
    const [first, last] = [items[0], items[items.length - 1]];
    const now = document.activeElement;
    const outside = !el.contains(now);
    if (e.shiftKey && (now === first || outside || now === $('h2', el))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (now === last || outside)) { e.preventDefault(); first.focus(); }
  });
  return { el, open, close, isOpen };
}
