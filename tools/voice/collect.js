/**
 * Проходить кожне завдання на кожному рівні, натискає все підряд і записує кожне речення,
 * яке прочитала б кнопка «Прочитати». Результат: tools/voice/texts.json — { завдання: [речення] }.
 */
import { it, vi, expect } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { $, openPage } from '../../tests/helpers.js';
import { TASKS } from '../../src/tasks/registry.js';
import { SORTING_LEVELS } from '../../src/data/sorting-levels.js';
import { ALGO_TOPICS } from '../../src/data/algorithm-topics.js';
import { SUDOKU_PUZZLES } from '../../src/data/sudoku-puzzles.js';
import { MATCH_SETS, HARD_MATCH_SET } from '../../src/data/match-sets.js';
import { TALKS } from '../../src/data/talks.js';
import { cipherWords } from '../../src/data/cipher-words.js';
import { binaryRounds } from '../../src/data/binary-rounds.js';
import { rhythmRounds } from '../../src/data/rhythm-rounds.js';
import { treasureRounds } from '../../src/data/treasure-map.js';
import { shopLevel, amountFor } from '../../src/data/shop-rounds.js';
import { robotLevels } from '../../src/data/robot-levels.js';
import { shortestProgram } from '../../src/features/print/sheets.js';
import { lampsFor } from '../../src/features/binary/binary.js';
import { MASCOT } from '../../src/data/mascot.js';

let rnd = 7;
const random = n => { rnd = (rnd * 48271) % 2147483647; return rnd % n; };

/** Однотипні речення записуємо частинами: у застосунку їх складає splitPhrases */
const PHRASES = [/, (правильно|спробуй іншу відповідь|прибрано підказкою)$/, /^Цей варіант точно/, /^\S+ \d+ з \d+$/, /^\d+ з \d+$/,
  /^(Р|р)ядок \d, стовпчик/, /^(Робот|Зірочка|Каміння):/, /^Зараз \d+ — це/, /^Треба \d+: бракує/, /^Разом світиться/, /^Лампочка \d/, /^Код:/,
  /, (пару знайдено|обрано|варто переглянути|виконано|прочитано)$/, /^Програма робота/, /: \d+ грив/, /^(Зіграно|На своїх місцях:?) \d+ з \d+/];
const inPhrases = s => PHRASES.some(re => re.test(s.replace(/[.!]+$/, '')));

it.each(['easy', 'normal', 'hard'])('тексти рівня %s', async level => {
  const texts = {};
  const { readableParts, spokenText } = await import('../../src/core/speech.js');
  const { splitSentences, splitPhrases, plainSentence } = await import('../../src/core/recorded-voice.js');
  const add = (key, text) => { const set = (texts[key] ||= new Set()); splitSentences(text).forEach(s => (inPhrases(s) ? splitPhrases(s) : [s]).forEach(x => set.add(plainSentence(x)))); };
  const app = await openPage();
  $('#effects-toggle').click();
  $(`[data-pick-level="${level}"]`).click();
  Element.prototype.scrollIntoView = () => {};
  vi.useFakeTimers();

  add('common', 'Привіт! Я прочитаю тобі завдання.');
  Object.values(MASCOT).flat().filter(v => typeof v === 'string').forEach(v => add('common', spokenText(v)));
  document.querySelectorAll('#calm [data-speak-scope], #sec-welcome [data-speak-scope]').forEach(el => readableParts(el).forEach(p => add('common', p.text)));
  $('#calm-open').click();
  readableParts($('#calm [data-speak-scope]')).forEach(p => add('common', p.text));
  $('#calm [data-dialog-close]').click();
  add('common', 'Учитель підготував для тебе урок. Ось його завдання. Поспішати не треба — працюй у своєму темпі.');
  add('common', 'Вдихай носом, коли коло росте. Видихай ротом, коли воно меншає.');
  for (let n = 0; n <= TASKS.length; n++) add('common', `${n}. з ${n || 1}. Зараз ${n}`);
  // У завданнях від учителя запис є лише для незмінних слів
  add('common', 'Завдання від учителя. Прочитай запитання й обери відповідь. Правильно! Спробуй ще раз. Подивись на картинки й прочитай варіанти ще раз. Усі задачки розв’язано! Натисни «Далі».'.replace(/[«»]/g, ' ').replace(/\s+/g, ' ').replace(' .', '.'));

  const { PLAN_END } = await import('../../src/core/plan.js');
  add('common', `${PLAN_END.title}. зараз. потім. готово`);
  const listenPlan = () => readableParts($('#plan-strip')).forEach(p => add('common', p.text));

  // Числа, які залежать від дій дитини: усіх поєднань натисканням не збереш
  for (let n = 0; n <= 150; n++) add('shop', spokenText(`${n} грн`));
  for (let n = 0; n < 16; n++) add('binary', `Код: ${n.toString(2).padStart(4, '0')}. Зараз ${n} — це більше, ніж ${n}. Треба ${n}: бракує ${n}. Разом світиться: ${n}`);
  for (let n = 1; n <= 6; n++) ['sudoku', 'robot'].forEach(key => add(key, `Рядок ${n}, стовпчик ${n}: порожньо`));
  for (let n = 0; n <= 20; n++) add('robot', `Програма робота (кроків: ${n}):`);

  for (const task of app.tasks) {
    if (task.key === 'own') continue;
    const sec = $(`#sec-${task.key}`);
    const started = performance.now();
    const all = s => [...sec.querySelectorAll(s)];
    const one = s => sec.querySelector(s);
    app.router.goTo(app.tasks.indexOf(task) + 1);
    add('common', spokenText(task.title));
    // Після натискання часто змінюється лише рамка кнопки: той самий текст удруге не розбираємо
    const heard = new Set();
    const listen = () => {
      const now = sec.textContent;
      if (heard.has(now)) return;
      heard.add(now);
      [sec.querySelector('h2'), ...all('[data-role="intro"], [data-role="body"]')].flatMap(readableParts).forEach(p => add(task.key, p.text));
      all('[data-speak-scope]').flatMap(readableParts).forEach(p => add(task.key, p.text));
    };
    const click = async el => { if (!el || el.disabled) return; el.click(); listen(); if (app.session.busy || task.key === 'rhythm') { await vi.runAllTimersAsync(); listen(); } };
    listen();
    listenPlan();
    // Вікторини: кожен неправильний варіант, підказка, правильна відповідь
    const quiz = async () => {
      for (let guard = 0; guard < 30; guard++) {
        const count = all('[data-opt]').length;
        // Кожна підказка називає інший варіант, залежно від того, що вже пробували
        const labels = all('[data-opt]').map(b => b.querySelector('.option-label').textContent);
        labels.forEach(l => add(task.key, spokenText(`Цей варіант точно не підходить: «${l}»`)));
        if (count > 2) await click(one('[data-quiz-hint]'));
        for (let i = 0; i < count && !one('[data-quiz-next]') && !all('[data-opt]').every(b => b.disabled); i++) await click(one('[data-opt]:not([disabled])'));
        if (!one('[data-quiz-next]')) break;
        await click(one('[data-quiz-next]'));
      }
    };
    const monkey = async (n, selector = '[data-role="body"] button') => {
      for (let i = 0; i < n; i++) {
        const free = all(selector).filter(b => !b.disabled && !b.dataset.speak);
        if (!free.length) return;
        await click(free[random(free.length)]);
      }
    };
    if (one('[data-role="quiz"]')) { all('[data-car-tab]').forEach(b => b.click()); await quiz(); }

    if (task.key === 'sorting') {
      for (const l of SORTING_LEVELS) {
        await click(one(`[data-level="${l.id}"]`));
        await click(one('[data-action="check"]'));
        const items = all('[data-card]').map(c => c.dataset.card);
        const byId = id => l.items.find(i => i.id === id);
        for (const wrongs of [items.length, 3, 2, 1, 0]) {
          for (const [i, id] of items.entries()) {
            const right = byId(id).category;
            const zone = i < wrongs ? l.categories.find(c => c.id !== right).id : right;
            await click(one(`[data-card="${id}"]`));
            await click(one(`[data-zone="${zone}"]`));
          }
          await click(one('[data-action="check"]'));
        }
      }
    }
    if (task.key === 'algo') {
      for (const t of ALGO_TOPICS) {
        await click(all('[data-topic]').find(b => b.dataset.topic === t.id));
        await click(one('[data-action="check"]'));
        await monkey(25);
        await click(all('[data-topic]').find(b => b.dataset.topic === t.id));
        const want = t.steps.map(s => s.id);
        for (let i = 0; i < 40; i++) {
          const order = all('[data-move="up"]').map(b => b.dataset.id);
          const at = order.findIndex((id, k) => id !== want[k]);
          if (at < 0) break;
          await click(one(`[data-move="up"][data-id="${want[at]}"]`));
          if (i % 2) await click(one('[data-action="check"]'));
        }
        await click(one('[data-action="check"]'));
      }
    }
    if (task.key === 'robot') {
      for (const L of robotLevels(level)) {
        await click(one('[data-action="run"]'));
        for (const cmd of ['left', 'up', 'down', 'right']) {
          for (let n = 1; n <= 5; n++) {
            await click(one('[data-action="clear"]'));
            for (let i = 0; i < n; i++) await click(one(`[data-cmd="${cmd}"]`));
            await click(one('[data-action="run"]'));
          }
        }
        for (let i = 0; i < 14; i++) await click(one('[data-cmd="left"]'));
        await click(one('[data-action="clear"]'));
        for (const cmd of shortestProgram(L)) await click(one(`[data-cmd="${cmd}"]`));
        await click(one('[data-action="run"]'));
        await click(one('[data-action="next-level"]'));
      }
    }
    if (task.key === 'binary') {
      for (const r of binaryRounds(level)) {
        for (let mask = 0; mask < 16; mask++) {
          const now = () => all('[data-lamp]').map(b => b.getAttribute('aria-pressed') === 'true');
          if (mask === r.target) continue;
          for (let i = 0; i < 4; i++) if (now()[i] !== lampsFor(mask)[i]) await click(one(`[data-lamp="${i}"]`));
          if (one('[data-action="next-round"]')) break;
        }
        for (let i = 0; i < 4; i++) if ((all('[data-lamp]')[i].getAttribute('aria-pressed') === 'true') !== lampsFor(r.target)[i]) await click(one(`[data-lamp="${i}"]`));
        await click(one('[data-action="next-round"]'));
      }
    }
    if (task.key === 'match') {
      for (const s of [...MATCH_SETS, HARD_MATCH_SET]) {
        await click(all('[data-set]').find(b => b.dataset.set === s.id));
        if (!all('[data-set]').some(b => b.dataset.set === s.id)) continue;
        const ids = all('[data-side="left"]').map(b => b.dataset.pair);
        for (const [a, b] of [['left', 'right'], ['right', 'left']]) {
          for (const id of ids) {
            await click(one(`[data-side="${a}"][data-pair="${id}"]`));
            await click(one(`[data-side="${b}"][data-pair="${ids.find(x => x !== id)}"]`));
            await click(one(`[data-side="${a}"][data-pair="${id}"]`));
          }
        }
        for (const id of ids) { await click(one(`[data-side="left"][data-pair="${id}"]`)); await click(one(`[data-side="right"][data-pair="${id}"]`)); }
      }
    }
    if (task.key === 'sudoku') {
      for (const p of SUDOKU_PUZZLES) {
        await click(all('[data-puzzle]').find(b => b.dataset.puzzle === p.id));
        await monkey(80);
        await click(all('[data-puzzle]').find(b => b.dataset.puzzle === p.id));
        for (let i = 0; i < 16; i++) { await click(one(`[data-cell="${i}"]`)); await click(one(`[data-symbol="${p.solution[i]}"]`)); }
      }
    }
    if (task.key === 'cipher') {
      for (const w of cipherWords(level)) {
        for (const ch of w.word) {
          for (const b of all('[data-letter]').map(x => x.dataset.letter)) if (b !== ch) await click(one(`[data-letter="${b}"]`));
          await click(one(`[data-letter="${ch}"]`));
        }
        await click(one('[data-action="next-word"]'));
      }
    }
    if (task.key === 'talk') {
      for (const t of TALKS) {
        for (let i = 0; i < t.options.length; i++) await click(one(`[data-say="${i}"]`));
        await click(one('[data-action="next-talk"]'));
      }
    }
    if (task.key === 'stories') {
      for (const id of all('[data-story]').map(b => b.dataset.story)) {
        await click(one(`[data-story="${id}"]`));
        while (one('[data-action="page-next"]')) await click(one('[data-action="page-next"]'));
        for (let i = 0; i < 3; i++) await click(one(`[data-idea="${i}"]`));
      }
    }
    if (task.key === 'rhythm') {
      for (const r of rhythmRounds(level)) {
        await click(one('[data-action="play"]'));
        await monkey(10, '[data-pad]');
        await click(one('[data-action="play"]'));
        for (const p of r) { await click(one(`[data-pad="${(p + 1) % 4}"]`)); }
        for (let k = 0; k < 2 && !one('[data-action="next-rhythm"]'); k++) for (const p of r) await click(one(`[data-pad="${p}"]`));
        await click(one('[data-action="next-rhythm"]'));
      }
    }
    if (task.key === 'treasure') {
      for (const r of treasureRounds(level)) {
        const attr = r.type === 'name' ? 'data-address' : 'data-map';
        for (const v of all(`[${attr}]`).map(b => b.getAttribute(attr))) if (v !== r.at) await click(one(`[${attr}="${v}"]`));
        await click(one(`[${attr}="${r.at}"]`));
        await click(one('[data-action="next-map"]'));
      }
    }
    if (task.key === 'shop') {
      const { rounds, coins } = shopLevel(level);
      for (const r of rounds) {
        for (const c of coins) {
          for (let i = 0; i < 3; i++) await click(one(`[data-coin="${c}"]`));
          await click(one('[data-action="pay"]'));
          for (let i = 0; i < 3; i++) await click(all('[data-tray]').at(-1));
        }
        let rest = amountFor(r);
        for (const c of [...coins].sort((a, b) => b - a)) while (rest >= c) { await click(one(`[data-coin="${c}"]`)); rest -= c; }
        await click(one('[data-action="pay"]'));
        await click(one('[data-action="next-buy"]'));
      }
    }
    if (process.env.VOICE_DEBUG) console.log(level, task.key, Math.round(performance.now() - started), 'мс', texts[task.key]?.size);
    expect(app.session.completed.has(task.key), `${task.key} пройдено`).toBe(true);
  }
  vi.useRealTimers();
  mkdirSync(resolve(__dirname, 'out'), { recursive: true });
  writeFileSync(resolve(__dirname, `out/texts-${level}.json`), JSON.stringify(Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, [...v]])), null, 1));
});
