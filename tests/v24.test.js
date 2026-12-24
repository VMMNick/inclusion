/** Версія 2.4: рівні складності, збереження, урок за посиланням, озвучення, друк і нові ігри. */
import { describe, it, expect } from 'vitest';
import { LEVELS, quizRounds, sortingLevel, algorithmStart, matchSets, sudokuGiven } from '../src/core/levels.js';
import { parseLesson, lessonLink, SITE_URL } from '../src/core/lesson.js';
import { pickVoice, spokenText, readableParts } from '../src/core/speech.js';
import { QUIZ_CATEGORIES } from '../src/data/quizzes/index.js';
import { HARD_ROUNDS } from '../src/data/quizzes/hard-rounds.js';
import { SORTING_LEVELS } from '../src/data/sorting-levels.js';
import { ALGO_TOPICS } from '../src/data/algorithm-topics.js';
import { MATCH_SETS, HARD_MATCH_SET } from '../src/data/match-sets.js';
import { SUDOKU_PUZZLES } from '../src/data/sudoku-puzzles.js';
import { parseGrid, countSolutions } from '../src/features/sudoku/sudoku-engine.js';
import { cipherWords } from '../src/data/cipher-words.js';
import { encode } from '../src/features/cipher/cipher.js';
import { binaryRounds } from '../src/data/binary-rounds.js';
import { robotLevels, ROBOT_MAX_STEPS } from '../src/data/robot-levels.js';
import { runProgram } from '../src/features/robot/robot-engine.js';
import { carRounds } from '../src/features/cars/cars.js';
import { PADS, rhythmRounds } from '../src/data/rhythm-rounds.js';
import { LANDMARKS, treasureRounds } from '../src/data/treasure-map.js';
import { followPath, parseCell, isOnMap } from '../src/features/treasure/treasure-engine.js';
import { shopLevel, amountFor } from '../src/data/shop-rounds.js';
import { hasSheet, sheetFor, shortestProgram } from '../src/features/print/sheets.js';
import { sheetsHTML } from '../src/features/print/print-sheets.js';
import { hasPicture, graphemes } from '../src/ui/pictures.js';
import { isAvailable } from '../src/core/session.js';
import { TASKS } from '../src/tasks/registry.js';

const IDS = LEVELS.map(l => l.id);

describe('рівні складності', () => {
  const hard = Object.entries(HARD_ROUNDS).flatMap(([key, rounds]) => rounds.map((r, i) => [`${key} #${i + 1}`, r]));

  it('у кожної вікторини є складніші задачки', () => {
    expect(Object.keys(HARD_ROUNDS).sort()).toEqual(QUIZ_CATEGORIES.map(c => c.key).sort());
  });
  it.each(hard)('%s: дані складнішої задачки цілісні', (_, r) => {
    const ids = r.options.map(o => o.id);
    expect(ids).toContain(r.correct);
    expect(new Set(ids).size).toBe(ids.length);
    r.options.forEach(o => expect(o.label).toBeTruthy());
    expect(r.explain && r.prompt).toBeTruthy();
    expect(r.picture || r.sequence || r.options.every(o => o.emoji)).toBeTruthy();
    const pics = [r.picture, ...r.options.map(o => o.emoji)].filter(e => e && /\p{Extended_Pictographic}/u.test(e));
    pics.forEach(e => expect(graphemes(e).every(hasPicture), e).toBe(true));
  });
  it('легша вікторина: до 4 задачок, два варіанти, правильний лишається й не завжди перший', () => {
    const rounds = [...QUIZ_CATEGORIES.map(c => quizRounds(c, 'easy')), carRounds('easy')];
    rounds.forEach(list => {
      expect(list.length).toBeLessThanOrEqual(4);
      list.forEach(r => { expect(r.options.length).toBe(2); expect(r.options.map(o => o.id)).toContain(r.correct); });
    });
    const first = rounds.flat().filter(r => r.options[0].id === r.correct).length / rounds.flat().length;
    expect(first).toBeGreaterThan(0.25);
    expect(first).toBeLessThan(0.75);
  });
  it('машини на складнішому рівні мають чотири різні марки', () => {
    carRounds('hard').forEach(r => expect(new Set(r.options.map(o => o.label)).size).toBe(4));
  });
  it('легше сортування: у кожній коробці три картки', () => {
    SORTING_LEVELS.forEach(l => expect(sortingLevel(l, 'easy').items.length).toBe(l.categories.length * 3));
  });
  it('легший алгоритм — ті самі кроки, перемішані', () => {
    ALGO_TOPICS.forEach(t => {
      const start = algorithmStart(t, 'easy');
      expect([...start].sort()).toEqual(t.steps.map(s => s.id).sort());
      expect(start).not.toEqual(t.steps.map(s => s.id));
    });
  });
  it.each(IDS)('пари (%s): жодна не стоїть навпроти своєї', level => {
    matchSets(MATCH_SETS, HARD_MATCH_SET, level).forEach(s => {
      expect([...s.rightOrder].sort()).toEqual(s.pairs.map(p => p.id).sort());
      s.rightOrder.forEach((id, i) => expect(id).not.toBe(s.pairs[i].id));
    });
  });
  it('легше судоку має один розвʼязок і менше порожніх клітинок', () => {
    SUDOKU_PUZZLES.forEach(p => {
      const given = sudokuGiven(p, 'easy');
      expect(countSolutions(parseGrid(given))).toBe(1);
      expect(given.split('.').length).toBeLessThan(p.given.split('.').length);
      expect(given).toContain('.');
    });
  });
  it.each(IDS)('шифр, лампочки й робот (%s) можна пройти', level => {
    cipherWords(level).forEach(w => {
      expect(encode(w).every(Boolean), w.word).toBe(true);
      expect(new Set(w.key.map(k => k[1])).size).toBe(w.key.length);
      expect(new Set(w.key.map(k => k[0])).size).toBe(w.key.length);
    });
    binaryRounds(level).forEach(r => expect(r.target > 0 && r.target < 16).toBe(true));
    robotLevels(level).forEach(L => {
      const program = shortestProgram(L);
      expect(program.length).toBeLessThanOrEqual(ROBOT_MAX_STEPS);
      expect(runProgram(L, program).reachedStar).toBe(true);
    });
  });
});

describe('дані нових ігор', () => {
  it.each(IDS)('ритм (%s): інструменти існують', level => {
    rhythmRounds(level).flat().forEach(p => expect(PADS[p]).toBeDefined());
  });
  it.each(IDS)('карта (%s): адреси на полі, шлях веде до скарбу', level => {
    treasureRounds(level).forEach(r => {
      expect(isOnMap(parseCell(r.at))).toBe(true);
      if (r.type === 'path') {
        expect(LANDMARKS.some(l => l.at === r.from)).toBe(true);
        expect(followPath(r.from, r.moves)).toBe(r.at);
      }
      if (r.type === 'name') { expect(LANDMARKS.some(l => l.at === r.at)).toBe(true); expect(r.options).toContain(r.at); }
    });
  });
  it.each(IDS)('крамниця (%s): суму можна скласти грошима з гаманця', level => {
    const { rounds, coins } = shopLevel(level);
    rounds.forEach(r => {
      let rest = amountFor(r);
      expect(rest).toBeGreaterThan(0);
      let used = 0;
      [...coins].sort((a, b) => b - a).forEach(c => { while (rest >= c) { rest -= c; used += 1; } });
      expect(rest).toBe(0);
      expect(used).toBeLessThanOrEqual(15);
    });
  });
});

describe('урок за посиланням', () => {
  const known = ['math', 'robot', 'shop'];
  it('читає завдання й рівень, невідоме пропускає', () => {
    expect(parseLesson('#lesson=robot,xxx,math&level=easy', known)).toEqual({ id: 'math,robot:easy', keys: ['math', 'robot'], level: 'easy' });
    expect(parseLesson('#lesson=math%2Cshop&level=zzz', known)).toMatchObject({ keys: ['math', 'shop'], level: 'normal' });
    expect(parseLesson('', known)).toBeNull();
    expect(parseLesson('#lesson=xxx', known)).toBeNull();
  });
  it('створене посилання відкривається тим самим уроком; з файлу веде на сайт', () => {
    const link = lessonLink(['math', 'shop'], 'hard', { protocol: 'https:', href: 'https://a.b/c/#lesson=robot' });
    expect(link.startsWith('https://a.b/c/#')).toBe(true);
    expect(parseLesson(new URL(link).hash, known)).toMatchObject({ keys: ['math', 'shop'], level: 'hard' });
    expect(lessonLink(['math'], 'normal', { protocol: 'file:', href: 'file:///D:/logic-lab.html' })).toBe(`${SITE_URL}#lesson=math`);
  });
});

describe('озвучення', () => {
  it('бере лише український голос', () => {
    const ru = { name: 'Irina', lang: 'ru-RU', localService: true };
    const uk = { name: 'Lesya', lang: 'uk_UA', localService: true };
    const net = { name: 'Polina Online (Natural)', lang: 'uk-UA', localService: false };
    expect(pickVoice([ru])).toBeNull();
    expect(pickVoice([ru, uk])).toBe(uk);
    expect(pickVoice([uk, net], true)).toBe(net);
    expect(pickVoice([uk, net], false)).toBe(uk);
  });
  it('перетворює знаки на слова й прибирає емодзі', () => {
    expect(spokenText('Синій + жовтий = ?')).toBe('Синій плюс жовтий = скільки?'.replace(' = ', ' дорівнює '));
    expect(spokenText('20 − 13 = 7 грн 🎉')).toBe('20 мінус 13 дорівнює 7 гривень');
    expect(spokenText('🎉 ✅')).toBe('');
  });
  it('читає лише видиме, кнопки — за підписом', () => {
    const root = document.createElement('div');
    root.innerHTML = '<p>Питання <b>тут</b></p><p class="hidden">ні</p><span aria-hidden="true">ні</span><button aria-label="Так">x</button><button data-speak="message">ні</button>';
    expect(readableParts(root).map(p => p.text)).toEqual(['Питання тут', 'Так']);
  });
});

describe('картки для друку', () => {
  it.each(TASKS.filter(t => hasSheet(t) && isAvailable(t)).flatMap(t => IDS.map(l => [t.key, l, t])))('%s, %s', (_, level, task) => {
    const { html, answers } = sheetFor(task, level);
    expect(html).not.toMatch(/undefined|NaN|\[object/);
    expect(answers.join()).not.toMatch(/undefined|NaN/);
    expect(html.length).toBeGreaterThan(200);
  });
  it('картки є для всіх завдань; картинки вантажаться одразу; відповідь із чату не надрукована', () => {
    expect(TASKS.filter(t => !hasSheet(t)).map(t => t.key)).toEqual([]);
    const html = sheetsHTML(TASKS, 'normal');
    expect(html).not.toContain('loading="lazy"');
    expect(html).toContain('Відповіді для вчителя');
    expect(html).toContain('А де ти живеш?');
    expect(html.split('Відповіді для вчителя')[0]).not.toContain('Фото — лише для своїх');
  });
});
