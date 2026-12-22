/** Версія 2.3: сцени, картинки, судоку, шифр, розмови, сад і пори року. */
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { QUIZ_CATEGORIES } from '../src/data/quizzes/index.js';
import { SUDOKU_PUZZLES } from '../src/data/sudoku-puzzles.js';
import { CIPHER_WORDS } from '../src/data/cipher-words.js';
import { TALKS } from '../src/data/talks.js';
import { parseGrid, findConflict, countSolutions } from '../src/features/sudoku/sudoku-engine.js';
import { encode } from '../src/features/cipher/cipher.js';
import { parseActor, MOTIONS } from '../src/ui/scene/scene.js';
import { BACKGROUNDS } from '../src/ui/scene/backgrounds.js';
import { CARD_TYPES } from '../src/ui/scene/cards.js';
import { PEOPLE, PERSON_MOODS } from '../src/ui/people.js';
import { graphemes, hasPicture, codeOf } from '../src/ui/pictures.js';
import { seasonForMonth } from '../src/ui/seasons.js';

const $ = s => document.querySelector(s);

/** Перевіряє одну сцену: фон, рухи, числа, імена людей. */
function checkScene(scene) {
  expect(BACKGROUNDS[scene.bg], `фон ${scene.bg}`).toBeDefined();
  if (scene.bgAfter) expect(BACKGROUNDS[scene.bgAfter], `фон ${scene.bgAfter}`).toBeDefined();
  if (scene.card) expect(CARD_TYPES).toContain(scene.card.type);
  for (const line of [...(scene.actors || []), ...(scene.before || []), ...(scene.after || [])]) {
    const a = parseActor(line);
    expect(MOTIONS, line).toContain(a.motion);
    for (const v of [a.x, a.y, a.size]) expect(v >= 0 && v <= 100, line).toBe(true);
    if (a.what.startsWith('@') && a.what.includes(':')) {
      const [name, mood] = a.what.slice(1).split(':');
      expect(PEOPLE, line).toContain(name);
      expect(PERSON_MOODS, line).toContain(mood);
    }
    if (a.what.startsWith('@')) expect(hasPicture(a.what), line).toBe(true);
  }
}

describe('сцени й картинки', () => {
  const rounds = QUIZ_CATEGORIES.flatMap(c => c.rounds.map((r, i) => [`${c.key} #${i + 1}`, r]));
  it.each(rounds.filter(([, r]) => r.scene))('%s: сцена описана правильно', (_, r) => checkScene(r.scene));
  it('у кожної задачки є що показати: сцена, картинка, ряд або картинки у відповідях', () => {
    rounds.forEach(([name, r]) => expect(r.scene || r.picture || r.sequence || r.options.every(o => o.emoji), name).toBeTruthy());
  });
  it('усі емодзі у відповідях мають обʼємні картинки', () => {
    const missing = rounds.flatMap(([, r]) => r.options.map(o => o.emoji))
      .filter(e => /\p{Extended_Pictographic}|@/u.test(e) && !hasPicture(e) && !graphemes(e).every(hasPicture));
    expect(missing).toEqual([]);
  });
  it('код картинки не містить службового FE0F', () => expect(codeOf('🐻‍❄️')).toBe('1f43b-200d-2744'));
});

describe('судоку', () => {
  it.each(SUDOKU_PUZZLES.map(p => [p.id, p]))('%s: один розвʼязок, і саме записаний', (_, p) => {
    const given = parseGrid(p.given);
    const solution = parseGrid(p.solution);
    expect(given.length).toBe(16);
    given.forEach((v, i) => { if (v) expect(v).toBe(solution[i]); });
    solution.forEach((v, i) => expect(findConflict(solution, i, v)).toBeNull());
    expect(countSolutions(given)).toBe(1);
  });
});

describe('шифр і розмови', () => {
  it.each(CIPHER_WORDS.map(w => [w.word, w]))('%s: кожна літера є в ключі, картинки не повторюються', (_, w) => {
    expect(encode(w).every(Boolean)).toBe(true);
    expect(new Set(w.key.map(k => k[0])).size).toBe(w.key.length);
    expect(new Set(w.key.map(k => k[1])).size).toBe(w.key.length);
    checkScene(w.scene);
  });
  it.each(TALKS.map(t => [t.prompt, t]))('%s', (_, t) => {
    expect(BACKGROUNDS[t.bg]).toBeDefined();
    expect(PEOPLE).toContain(t.name);
    expect(t.options.filter(o => o.good).length).toBe(1);
    [t, ...t.options].forEach(o => expect(PERSON_MOODS).toContain(o.mood));
    t.options.forEach(o => expect(o.text && o.reply && o.why).toBeTruthy());
  });
});

it('пора року — за місяцем', () => {
  expect([0, 3, 6, 9, 11].map(m => seasonForMonth(m).id)).toEqual(['winter', 'spring', 'summer', 'autumn', 'winter']);
});

describe('проходження нових ігор', () => {
  let app;
  const next = key => $(`#sec-${key} [data-nav="next"]`);
  beforeAll(async () => {
    const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
    document.body.innerHTML = html.split('<body')[1].split('>').slice(1).join('>').split('</body>')[0];
    window.scrollTo = () => {};
    HTMLCanvasElement.prototype.getContext = () => null;
    globalThis.fetch = vi.fn(async () => { throw new Error('offline'); });
    const { createApp } = await import('../src/app.js');
    const { TASKS } = await import('../src/tasks/registry.js');
    app = createApp(TASKS);
    $('[data-action="pick-none"]').click();
    ['sudoku', 'cipher', 'talk'].forEach(k => $(`[data-task-key="${k}"]`).click());
    $('[data-action="start"]').click();
  });

  // Дочекатися зірочок, що ще летять, перш ніж закриється тестове вікно
  afterAll(() => new Promise(done => setTimeout(done, 900)));

  it('судоку: повтор не ставиться, правильні картинки заповнюють поле, у саду виростає рослина', () => {
    const p = SUDOKU_PUZZLES[0];
    const solution = parseGrid(p.solution);
    $('#sec-sudoku [data-symbol="1"]').click();
    expect($('#sec-sudoku').textContent).toContain('вже є у цьому рядку');
    expect($('#garden-strip').classList.contains('hidden')).toBe(true);
    parseGrid(p.given).forEach((v, i) => {
      if (v) return;
      $(`#sec-sudoku [data-cell="${i}"]`).click();
      $(`#sec-sudoku [data-symbol="${solution[i]}"]`).click();
    });
    expect(next('sudoku').disabled).toBe(false);
    expect(document.querySelectorAll('#garden-strip .garden-plant').length).toBe(1);
    next('sudoku').click();
  });

  it('шифр: чужа літера — підказка, усі слова розгадано — далі', () => {
    $('#sec-cipher [data-letter="О"]').click();
    expect($('#sec-cipher').textContent).toContain('Зараз шукаємо');
    CIPHER_WORDS.forEach((w, i) => {
      [...w.word].forEach(ch => $(`#sec-cipher [data-letter="${ch}"]`).click());
      if (i < CIPHER_WORDS.length - 1) $('#sec-cipher [data-action="next-word"]').click();
    });
    expect(next('cipher').disabled).toBe(false);
    next('cipher').click();
  });

  it('розмови: будь-яка відповідь дає реакцію, добра — веде далі', () => {
    TALKS.forEach((t, i) => {
      const other = t.options.findIndex(o => !o.good);
      $(`#sec-talk [data-say="${other}"]`).click();
      expect($('#sec-talk .talk-bubble').textContent).toContain(t.options[other].reply);
      expect($('#sec-talk [data-action="next-talk"]')).toBeNull();
      $(`#sec-talk [data-say="${t.options.findIndex(o => o.good)}"]`).click();
      if (i < TALKS.length - 1) $('#sec-talk [data-action="next-talk"]').click();
    });
    expect(next('talk').disabled).toBe(false);
    next('talk').click();
    expect(document.querySelectorAll('#sec-award .garden-plant').length).toBe(3);
    expect($('#garden-strip').classList.contains('hidden')).toBe(true);
  });

  it('кнопка «Ефекти» зупиняє анімації, «Пройти ще раз» очищає сад', () => {
    $('#effects-toggle').click();
    expect(document.documentElement.classList.contains('fx-off')).toBe(true);
    $('#effects-toggle').click();
    expect(document.documentElement.classList.contains('fx-off')).toBe(false);
    $('[data-action="restart"]').click();
    expect(app.session.completed.size).toBe(0);
    expect(document.querySelectorAll('#garden-strip .garden-plant').length).toBe(0);
  });
});
