/**
 * Урок за посиланням: «…/#lesson=math,robot,shop&level=easy».
 * Перелік завдань і рівень записано в самому посиланні, тому сервер не потрібен.
 */
import { LEVELS } from './levels.js';

/** Адреса сайту — для посилань, створених із файлу на флешці. */
export const SITE_URL = 'https://vmmnick.github.io/inclusion/';

/**
 * @param {string} hash            location.hash
 * @param {string[]} knownKeys     ключі наявних завдань
 * @returns {{ id: string, keys: string[], level: string } | null}
 */
export function parseLesson(hash, knownKeys) {
  const params = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  const wanted = new Set((params.get('lesson') || '').split(',').map(k => k.trim()));
  const keys = knownKeys.filter(k => wanted.has(k));
  if (!keys.length) return null;
  const own = keys.includes('own') ? params.get('own') || '' : '';
  const level = LEVELS.some(l => l.id === params.get('level')) ? params.get('level') : 'normal';
  return { id: `${keys.join(',')}:${level}${own ? `:${own}` : ''}`, keys, level };
}

/** Власні запитання вчителя, записані в посиланні (core/own-tasks.js). */
export const ownFromHash = hash => new URLSearchParams(String(hash || '').replace(/^#/, '')).get('own') || '';

/** Посилання на урок. З файлу на диску веде на сайт: чужий диск учні не відкриють. */
export function lessonLink(keys, level, here = window.location, own = '') {
  const base = here.protocol === 'file:' ? SITE_URL : here.href.split('#')[0];
  return `${base}#lesson=${keys.join(',')}${level === 'normal' ? '' : `&level=${level}`}${own ? `&own=${own}` : ''}`;
}
