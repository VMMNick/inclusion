/**
 * Кнопка «Прочитати вголос». Натискання обробляє core/speech.js.
 * Кнопку видно лише тоді, коли на пристрої є український голос (клас has-voice на <html>).
 *   section  — увесь розділ: назва, пояснення й саме завдання
 *   question — запитання з варіантами (найближчий data-speak-scope)
 *   message  — одне повідомлення (найближчий data-speak-scope)
 */
const LABELS = { section: 'Прочитати завдання вголос', question: 'Прочитати запитання вголос', message: 'Прочитати повідомлення вголос' };

/** @param {'section'|'question'|'message'} scope */
export const speakButton = scope =>
  `<button type="button" class="speak ${scope === 'section' ? 'speak-wide' : ''}" data-speak="${scope}" aria-pressed="false" aria-label="${LABELS[scope]}"
    ><span class="speak-icon" aria-hidden="true"></span>${scope === 'section' ? '<span aria-hidden="true">Прочитати</span>' : ''}</button>`;
