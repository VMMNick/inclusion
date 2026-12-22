/** Вибір складності: три кнопки. Клік обробляє той, хто їх показує (data-pick-level). */
import { LEVELS } from '../core/levels.js';
import { picture } from './pictures.js';

export const levelPickerHTML = current => LEVELS.map(l => `<button type="button" data-pick-level="${l.id}" aria-pressed="${l.id === current}" class="choice">
    <span aria-hidden="true">${picture(l.icon)}</span> ${l.label}</button>`).join('');
