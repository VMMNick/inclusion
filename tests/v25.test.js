/** Версія 2.5: розклад, історії, власні запитання, підсумок, фото, записаний голос. */
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { $, openPage, only, solveQuiz } from './helpers.js';
import { lessonPlan, PLAN_END } from '../src/core/plan.js';
import { STORIES, storyPages } from '../src/data/stories.js';
import { PICTURE_GROUPS } from '../src/data/picture-groups.js';
import credits from '../src/data/photo-credits.json';
import { cleanOwn, encodeOwn, decodeOwn, LIMITS } from '../src/core/own-tasks.js';
import { ownRounds } from '../src/features/own/own.js';
import { lessonLink, parseLesson, ownFromHash } from '../src/core/lesson.js';
import { clipKey, splitSentences, splitPhrases } from '../src/core/recorded-voice.js';
import { spokenText } from '../src/core/speech.js';
import { plural } from '../src/core/words.js';
import { hasPhoto, hasPicture, pictureFor, picture, codeOf } from '../src/ui/pictures.js';
import { sheetsHTML, planHTML } from '../src/features/print/print-sheets.js';

const src = path => resolve(__dirname, '../src', path);
const OWN = [{ prompt: 'Що беремо на малювання?', pic: '🎨', photo: '', correct: 1, options: [{ label: 'М’яч', pic: '⚽', photo: '' }, { label: 'Фарби', pic: '🎨', photo: '' }] }];

describe('розклад', () => {
  const tasks = ['a', 'b', 'c', 'd'].map(key => ({ key, icon: '⭐', title: key }));
  const state = (current, ...completed) => ({ selected: new Set(['a', 'b', 'd']), completed: new Set(completed), current });

  it('показує зараз, потім і готово лише з обраних завдань', () => {
    const p = lessonPlan(tasks, state('b', 'a'));
    expect([p.now.key, p.next.key, p.done.map(t => t.key)]).toEqual(['b', 'd', ['a']]);
    expect(p.items.map(i => i.status)).toEqual(['done', 'now', 'later']);
  });
  it('після останнього завдання — нагорода', () => {
    expect(lessonPlan(tasks, state('d')).next).toBe(PLAN_END);
    expect(lessonPlan(tasks, state('')).now).toBe(null);
  });
});

describe('соціальні історії', () => {
  it.each(STORIES.map(s => [s.id, s]))('%s: є сторінки, поради й картинки', (_, s) => {
    expect(storyPages(s, 'easy').length).toBeGreaterThanOrEqual(3);
    expect(storyPages(s, 'easy').length).toBeLessThanOrEqual(storyPages(s, 'normal').length);
    expect(s.ideas).toHaveLength(3);
    [s.icon, ...s.ideas.map(i => i.emoji)].forEach(e => expect(hasPicture(e), e).toBe(true));
  });
  it('описують, а не наказують', () => {
    const all = STORIES.flatMap(s => [...s.pages, ...s.ideas].map(x => x.text)).join(' ');
    expect(all).not.toMatch(/мусиш|повинен|повинна|ніколи|не можна|заборон/i);
  });
});

describe('фото', () => {
  it('кожне фото має автора, а кожен автор — фото', () => {
    const files = readdirSync(src('assets/photos')).filter(f => f.endsWith('.webp')).map(f => f.replace('.webp', '')).sort();
    expect(credits.map(c => codeOf(c[0])).sort()).toEqual(files);
    credits.forEach(([, author, page]) => { expect(author).toBeTruthy(); expect(page).toMatch(/^https:/); });
  });
  it('поруч стоять або всі фото, або всі малюнки: жодна картинка не підказує', () => {
    expect(hasPhoto('🐱') && hasPhoto('🐶') && !hasPhoto('🔺')).toBe(true);
    expect(pictureFor(['🐱', '🐶'])('🐱')).toContain('pic-photo');
    expect(pictureFor(['🐱', '🔺'])).toBe(picture);
  });
  it('усі картинки для вчителя існують', () => {
    PICTURE_GROUPS.flatMap(g => g.pics).forEach(p => expect(hasPicture(p), p).toBe(true));
  });
});

describe('власні запитання вчителя', () => {
  it('проходять через посилання без змін', () => {
    expect(decodeOwn(encodeOwn(OWN))).toEqual(OWN);
    const link = lessonLink(['math', 'own'], 'easy', new URL('https://example.org/app/'), encodeOwn(OWN));
    const hash = new URL(link).hash;
    expect(parseLesson(hash, ['math', 'own'])).toMatchObject({ keys: ['math', 'own'], level: 'easy' });
    expect(decodeOwn(ownFromHash(hash))).toEqual(OWN);
  });
  it('зіпсовані й чужі дані відкидаються або обрізаються', () => {
    expect(decodeOwn('%%%')).toEqual([]);
    expect(cleanOwn('x')).toEqual([]);
    expect(cleanOwn([null, { prompt: 'a', options: [{ label: 'b' }], correct: 0 }, { ...OWN[0], correct: 7 }])).toEqual([]);
    expect(cleanOwn(Array(99).fill(OWN[0]))).toHaveLength(LIMITS.tasks);
    const [t] = cleanOwn([{ ...OWN[0], prompt: 'я'.repeat(999), photo: 'https://example.org/x.png', pic: '<img>' }]);
    expect([t.prompt.length, t.photo, t.pic]).toEqual([LIMITS.prompt, '', '']);
  });
  it('текст учителя не стає розміткою', () => {
    const [r] = ownRounds(cleanOwn([{ ...OWN[0], prompt: '<img src=x onerror=1>', options: [{ label: '<b>1</b>' }, { label: '2' }] }]), 'normal');
    expect(r.prompt).toBe('&lt;img src=x onerror=1&gt;');
    expect(r.options[0].label).toBe('&lt;b&gt;1&lt;/b&gt;');
  });
});

describe('застосунок', () => {
  beforeEach(() => localStorage.clear());

  it('урок із власним запитанням: розклад, проходження, підсумок без імен', async () => {
    const app = await openPage(`#lesson=math,own&own=${encodeOwn(OWN)}`);
    expect([...app.session.selected]).toEqual(['own', 'math']);
    $('[data-action="start"]').click();
    expect($('#plan-strip').textContent).toMatch(/Зараз[\s\S]*Завдання від учителя[\s\S]*Потім/);
    expect($('#sec-own').textContent).toContain('Що беремо на малювання?');
    solveQuiz($('#sec-own'));
    expect($('#plan-strip').textContent).toContain('1 з 2');
    expect(app.session.completed.has('own')).toBe(true);
    const { report } = JSON.parse(localStorage.getItem('logic-lab:v1'));
    expect(report.own).toMatchObject({ own: 0, helped: 1, done: true, topics: ['Що беремо на малювання?'] });
  });

  it('без власних запитань завдання вчителя не видно', async () => {
    await openPage();
    expect($('[data-task-key="own"]')?.closest('.hidden') || !$('[data-task-key="own"]')).toBeTruthy();
  });

  it('історію прочитано до кінця — завдання виконано, помилитися не можна', async () => {
    const app = await openPage();
    only('stories');
    const sec = $('#sec-stories');
    for (let i = 0; i < 12 && sec.querySelector('[data-action="page-next"]'); i++) sec.querySelector('[data-action="page-next"]').click();
    sec.querySelector('[data-idea="0"]').click();
    expect(app.session.completed.has('stories')).toBe(true);
  });

  it('друк: розклад і картки «Машин»', async () => {
    const { tasks } = await openPage();
    const picked = tasks.filter(t => ['cars', 'math'].includes(t.key));
    expect(planHTML(picked)).toMatch(/Зараз[\s\S]*Готово[\s\S]*Перерва/);
    const html = sheetsHTML(picked, 'normal', { photos: {} });
    expect(html).toContain('Відповіді для вчителя');
    expect(html).not.toContain('undefined');
  });
});

describe('записаний голос', () => {
  it('числа узгоджені зі словами', () => {
    expect([1, 2, 5, 11, 12, 21, 43, 111].map(n => plural(n, 'а', 'б', 'в')).join('')).toBe('абвввабв');
    expect(spokenText('Рівно 43 грн. Дякуємо!')).toBe('Рівно 43 гривні. Дякуємо!');
    expect(spokenText('Легко · 2 коробки')).toBe('Легко, 2 коробки');
  });
  it('крапка в кінці не змінює ключа, а довге речення ділиться на частини', () => {
    expect(clipKey('Кіт.')).toBe(clipKey(' Кіт'));
    expect(clipKey('Кіт?')).not.toBe(clipKey('Кіт'));
    expect(splitSentences('Правильно! Це кіт.')).toEqual(['Правильно!', 'Це кіт.']);
    expect(splitPhrases('Рядок 1, стовпчик 2: Кіт')).toEqual(['Рядок 1', 'стовпчик 2', 'Кіт']);
    expect(splitPhrases('Слово 1 з 3')).toEqual(['Слово 1', 'з 3']);
  });

  const index = JSON.parse(readFileSync(src('assets/voice/index.json'), 'utf8'));
  it('кожен запис лежить у межах свого файлу й починається з кадру MP3', () => {
    const files = index.packs.map(n => readFileSync(src(`assets/voice/${n}.mp3`)));
    expect(files.reduce((sum, f) => sum + f.length, 0)).toBe(index.bytes);
    for (const [n, start, length] of Object.values(index.clips)) {
      expect(start + length <= files[n].length && length > 200).toBe(true);
      expect(files[n][start] === 0xff && (files[n][start + 1] & 0xe0) === 0xe0).toBe(true);
    }
  });

  /** Після зміни тексту запис треба оновити: tools/voice/README.md */
  it('інструкції й запитання на екрані мають записи', async () => {
    localStorage.clear();
    const app = await openPage();
    const { readableParts } = await import('../src/core/speech.js');
    const has = s => clipKey(s) in index.clips;
    const missing = app.tasks.filter(t => t.key !== 'own').flatMap(t => {
      const sec = $(`#sec-${t.key}`);
      return [sec.querySelector('h2'), ...sec.querySelectorAll('[data-role="intro"], [data-role="body"]')].flatMap(readableParts)
        .flatMap(p => splitSentences(p.text)).filter(s => !has(s) && !splitPhrases(s).every(has)).map(s => `${t.key}: ${s}`);
    });
    expect(missing).toEqual([]);
  });

  it('набір голосу не завеликий для телефона', () => {
    index.packs.forEach(n => {
      const file = src(`assets/voice/${n}.mp3`);
      expect(existsSync(file) && statSync(file).size < 2.5e6, n).toBe(true);
    });
  });
});
