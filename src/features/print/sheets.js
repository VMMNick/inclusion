/**
 * Завдання на папері. Кожна функція повертає { html, answers } з тих самих даних, що й екран.
 * Нова механіка: додай сюди функцію з ключем завдання. Вікторини друкуються самі.
 */
import { QUIZ_CATEGORIES } from '../../data/quizzes/index.js';
import { SORTING_LEVELS } from '../../data/sorting-levels.js';
import { ALGO_TOPICS } from '../../data/algorithm-topics.js';
import { robotLevels, DIRS } from '../../data/robot-levels.js';
import { binaryRounds, LAMP_VALUES } from '../../data/binary-rounds.js';
import { MATCH_SETS, HARD_MATCH_SET } from '../../data/match-sets.js';
import { SUDOKU_PUZZLES } from '../../data/sudoku-puzzles.js';
import { cipherWords } from '../../data/cipher-words.js';
import { CARS } from '../../data/cars.js';
import { STORIES, storyPages } from '../../data/stories.js';
import { own } from '../../core/own-tasks.js';
import { ownRounds } from '../own/own.js';
import { TALKS } from '../../data/talks.js';
import { PADS, rhythmRounds } from '../../data/rhythm-rounds.js';
import { COLS, ROWS, LANDMARKS, treasureRounds } from '../../data/treasure-map.js';
import { shopLevel, amountFor } from '../../data/shop-rounds.js';
import { quizRounds, sortingLevel, algorithmStart, matchSets, sudokuGiven } from '../../core/levels.js';
import { escapeHTML } from '../../core/dom.js';
import { picture, pictureFor } from '../../ui/pictures.js';
import { encode } from '../cipher/cipher.js';
import { lampsCode, lampsFor } from '../binary/binary.js';
import { questionText } from '../treasure/treasure.js';
import { rightColumn } from '../match/match.js';

const byHard = (list, level) => (level === 'hard' ? list.at(-1) : list[0]);
const q = (n, title, inner) => `<div class="q"><p>${n}. ${title}</p>${inner}</div>`;
const opts = list => `<div class="opts">${list.join('')}</div>`;
const line = '<span class="line"></span>';

/** Текст зі сцени (чат, новина, пароль), без якого запитання не зрозуміти. */
function cardText(scene) {
  const c = scene?.card;
  if (!c) return '';
  // Лише те, що видно ДО відповіді: reply і stamp її підказали б
  const parts = [c.from || c.source, ...(c.lines || []), c.title, c.value].filter(Boolean);
  return parts.length ? `<div class="opts" style="margin-bottom:2mm"><i>${parts.map(escapeHTML).join('<br>')}</i></div>` : '';
}

function quizSheet(category, level) {
  const rounds = quizRounds(category, level);
  const art = r => pictureFor([...(r.sequence || []), ...r.options.map(o => o.emoji)]);
  return {
    html: rounds.map((r, i) => q(i + 1, r.prompt, `${cardText(r.scene)}${
      r.sequence ? `<div class="big">${r.sequence.map(e => art(r)(e)).join(' ')} ?</div>` : r.picture ? `<div class="big">${picture(r.picture)}</div>` : ''
    }${opts(r.options.map(o => `<span class="opt">${/\p{Extended_Pictographic}|@/u.test(o.emoji) ? `<span class="big">${art(r)(o.emoji)}</span>` : ''}${o.label}</span>`))}`)).join(''),
    answers: rounds.map(r => r.options.find(o => o.id === r.correct).label)
  };
}

const gridTable = (size, cell) => `<table class="grid-table">${Array.from({ length: size }, (_, r) =>
  `<tr>${Array.from({ length: size }, (_, c) => `<td>${cell(r, c)}</td>`).join('')}</tr>`).join('')}</table>`;

/** Найкоротша програма робота — для аркуша з відповідями. */
export function shortestProgram(L) {
  const key = p => p.join(',');
  const rocks = new Set(L.rocks.map(key));
  const seen = new Set([key(L.start)]);
  const queue = [[L.start, []]];
  while (queue.length) {
    const [pos, program] = queue.shift();
    if (key(pos) === key(L.star)) return program;
    for (const [name, { d }] of Object.entries(DIRS)) {
      const next = [pos[0] + d[0], pos[1] + d[1]];
      if (next.some(v => v < 0 || v >= L.size) || rocks.has(key(next)) || seen.has(key(next))) continue;
      seen.add(key(next));
      queue.push([next, [...program, name]]);
    }
  }
  return [];
}

/** @type {Record<string, (level: string, extra?: object) => { html: string, answers: string[] }>} */
const SHEETS = {
  sorting(level) {
    const l = sortingLevel(byHard(SORTING_LEVELS, level), level);
    const mixed = [...l.items].sort((a, b) => a.name.localeCompare(b.name, 'uk'));
    return {
      html: `<p>Виріж картки й поклади кожну у свою коробку.</p><div class="cut">${mixed.map(i => `<div><span class="big">${picture(i.emoji)}</span>${i.name}</div>`).join('')}</div>
        <div class="boxes">${l.categories.map(c => `<div><b>${picture(c.emoji)} ${c.name}</b><br>${c.hint}</div>`).join('')}</div>`,
      answers: l.categories.map(c => `${c.name}: ${l.items.filter(i => i.category === c.id).map(i => i.name.toLowerCase()).join(', ')}`)
    };
  },
  algo(level) {
    const topics = level === 'hard' ? [ALGO_TOPICS.at(-1), ALGO_TOPICS[0]] : ALGO_TOPICS.slice(0, 2);
    return {
      html: topics.map((t, i) => q(i + 1, `${t.title}. Постав номери кроків.`, `<div class="rows">${algorithmStart(t, level).map(id => {
        const s = t.steps.find(x => x.id === id);
        return `<div><span class="cell"></span><span class="big">${picture(s.emoji)}</span>${s.text}</div>`;
      }).join('')}</div>`)).join(''),
      answers: topics.map(t => t.steps.map((s, i) => `${i + 1}) ${s.text}`).join('; '))
    };
  },
  robot(level) {
    const levels = robotLevels(level);
    return {
      html: `<p>Намалюй стрілками шлях робота до зірочки. Через каміння йти не можна.</p>${levels.map((L, i) => q(i + 1, `Програма: ${line}${line}`,
        gridTable(L.size, (r, c) => {
          const is = p => p[0] === r && p[1] === c;
          return is(L.start) ? picture('🤖') : is(L.star) ? picture('⭐') : L.rocks.some(is) ? picture('🪨') : '';
        }))).join('')}`,
      answers: levels.map(L => `наприклад, ${shortestProgram(L).map(d => DIRS[d].name).join(', ')}`)
    };
  },
  binary(level) {
    const rounds = binaryRounds(level);
    return {
      html: `<p>Розфарбуй лампочки, щоб разом вийшло потрібне число. Під розфарбованою напиши 1, під порожньою — 0.</p>${rounds.map((r, i) => q(i + 1, `${r.story} Число ${r.target}.`,
        `<div class="opts">${LAMP_VALUES.map(v => `<span style="text-align:center"><span class="cell" style="border-radius:50%">${v}</span><br><span class="line" style="min-width:10mm"></span></span>`).join('')}</div>`)).join('')}`,
      answers: rounds.map(r => `${r.target} — ${lampsCode(lampsFor(r.target))}`)
    };
  },
  match(level) {
    const sets = matchSets(MATCH_SETS, HARD_MATCH_SET, level).slice(0, 2);
    return {
      html: sets.map((s, n) => q(n + 1, `${s.title}. З’єднай пари лініями.`, `<div class="rows">${s.pairs.map((p, i) => {
        const r = rightColumn(s)[i];
        return `<div style="justify-content:space-between"><span>${picture(p.left.emoji)} ${p.left.label} •</span><span>• ${picture(r.right.emoji)} ${r.right.label}</span></div>`;
      }).join('')}</div>`)).join(''),
      answers: sets.map(s => s.pairs.map(p => `${p.left.label} — ${p.right.label.toLowerCase()}`).join('; '))
    };
  },
  sudoku(level) {
    const p = byHard(SUDOKU_PUZZLES, level);
    const given = sudokuGiven(p, level);
    const art = pictureFor(p.symbols.map(s => s.emoji));
    const show = ch => (ch === '.' ? '' : art(p.symbols[ch - 1].emoji));
    const blanks = [...given].flatMap((ch, i) => (ch === '.' ? [Number(p.solution[i])] : []));
    return {
      html: `<p>У кожному рядку, стовпчику й квадраті 2×2 картинки не повторюються. Виріж картинки внизу й поклади на порожні місця.</p>${gridTable(4, (r, c) => show(given[r * 4 + c]))}
        <br><div class="cut">${blanks.sort().map(v => `<div><span class="big">${art(p.symbols[v - 1].emoji)}</span></div>`).join('')}</div>`,
      answers: [p.solution.match(/.{4}/g).map(row => [...row].map(ch => p.symbols[ch - 1].label.toLowerCase()).join(', ')).join('; ')]
    };
  },
  cipher(level) {
    const words = cipherWords(level);
    return {
      html: `<p>Кожна картинка — це літера. Знайди її в ключі й запиши.</p>${words.map((w, i) => q(i + 1, w.clue,
        `<div class="opts">${encode(w).map(([pic]) => `<span style="text-align:center"><span class="big">${picture(pic)}</span><br><span class="cell"></span></span>`).join('')}</div>
         <p style="margin-top:2mm">Ключ: ${w.key.map(([pic, letter]) => `${picture(pic)} = ${letter}`).join(' &nbsp; ')}</p>`)).join('')}`,
      answers: words.map(w => w.word)
    };
  },
  talk() {
    return {
      html: TALKS.map((t, i) => q(i + 1, `${t.name} каже: «${escapeHTML(t.says)}» ${t.prompt}`, opts(t.options.map(o => `<span class="opt">${escapeHTML(o.text)}</span>`)))).join(''),
      answers: TALKS.map(t => { const good = t.options.find(o => o.good); return `«${good.text}» ${good.why}`; })
    };
  },
  stories(level) {
    const list = level === 'hard' ? STORIES : STORIES.slice(0, 3);
    // Людина з першої сцени сторінки — цього досить, щоб упізнати історію на папері
    const people = page => page.scene.actors.filter(a => a.startsWith('@')).map(a => picture(a.split(' ')[0])).join('');
    return {
      html: list.map(s => `<div class="story"><h3>${picture(s.icon)} ${s.title}</h3><div class="panels">${storyPages(s, level).map((p, i) =>
        `<div><span class="big">${people(p)}</span><p>${i + 1}. ${escapeHTML(p.text)}</p></div>`).join('')}</div>
        <p><b>Що я хочу спробувати?</b></p>${opts(s.ideas.map(o => `<span class="opt"><span class="big">${picture(o.emoji)}</span>${escapeHTML(o.text)}</span>`))}</div>`).join(''),
      answers: []
    };
  },
  cars(level, { photos = {} } = {}) {
    const cars = level === 'easy' ? CARS.slice(0, 4) : CARS;
    const countries = [...new Set(cars.map(c => c.country))].sort((a, b) => a.localeCompare(b, 'uk'));
    return {
      html: `<p>Виріж картки. Розклади машини за країнами.</p><div class="cut cars">${cars.map(c =>
        `<div>${photos[c.id] ? `<img class="car-photo" src="${escapeHTML(photos[c.id])}" alt="" />` : '<span class="car-photo car-blank">Наклей фото або намалюй</span>'}<b>${c.brand}</b><span>${c.model}</span></div>`).join('')}</div>
        <div class="boxes">${countries.map(c => `<div class="low"><b>${c}</b></div>`).join('')}</div>
        ${level === 'easy' ? '' : q(1, 'Яка твоя улюблена машина? Чому?', line + line)}`,
      answers: countries.map(c => `${c}: ${cars.filter(x => x.country === c).map(x => x.brand).join(', ')}`)
    };
  },
  own(level) {
    const rounds = ownRounds(own.tasks, level);
    const pic = o => (o.photo ? `<img class="own-print" src="${o.photo}" alt="" />` : o.emoji || o.picture ? `<span class="big">${picture(o.emoji || o.picture)}</span>` : '');
    return {
      html: rounds.map((r, i) => q(i + 1, r.prompt, `${pic(r)}${opts(r.options.map(o => `<span class="opt">${pic(o)}${o.label}</span>`))}`)).join(''),
      answers: rounds.map(r => r.options.find(o => o.id === r.correct).label)
    };
  },
  rhythm(level) {
    const rounds = rhythmRounds(level);
    const moves = ['плесни в долоні', 'клацни пальцями', 'тупни ногою', 'постукай по столу'];
    const used = [...new Set(rounds.flat())].sort();
    return {
      html: `<p>${used.map(i => `${picture(PADS[i].emoji)} — ${moves[i]}`).join(' &nbsp; ')}</p>${rounds.map((r, i) => q(i + 1, 'Зіграй ритм:', `<div class="big">${r.map(p => picture(PADS[p].emoji)).join(' ')}</div>`)).join('')}
        ${q(rounds.length + 1, 'Вигадай свій ритм:', line + line)}`,
      answers: []
    };
  },
  treasure(level) {
    const rounds = treasureRounds(level);
    return {
      html: `<table class="grid-table"><tr><th></th>${COLS.map(c => `<th>${c}</th>`).join('')}</tr>${Array.from({ length: ROWS }, (_, r) =>
        `<tr><th>${r + 1}</th>${COLS.map(c => { const l = LANDMARKS.find(x => x.at === `${c}${r + 1}`); return `<td>${l ? picture(l.emoji) : ''}</td>`; }).join('')}</tr>`).join('')}</table><br>
        ${rounds.map((r, i) => q(i + 1, r.type === 'find' ? `Постав номер ${i + 1} у клітинці ${r.at}.` : `${questionText(r).replace('Натисни клітинку, де скарб.', 'Де скарб?')} Клітинка:`, r.type === 'find' ? '' : line)).join('')}`,
      answers: rounds.map(r => r.at)
    };
  },
  shop(level) {
    const { rounds, coins } = shopLevel(level);
    return {
      html: `<p>Гроші: ${coins.map(c => `${c} грн`).join(', ')}. Намалюй, які монети чи папірці ти даси.</p>${rounds.map((r, i) => q(i + 1,
        `${r.goods.map(g => `<span class="big">${picture(g.emoji)}</span> ${g.name} — ${g.price} грн`).join(' &nbsp; + &nbsp; ')}. ${r.pay ? `Покупець дав ${r.pay} грн. Яка решта?` : 'Скільки заплатити?'}`,
        `<div style="border:.4mm dashed #888;border-radius:3mm;height:20mm"></div>`)).join('')}`,
      answers: rounds.map(r => `${amountFor(r)} грн`)
    };
  }
};

const quizByKey = key => QUIZ_CATEGORIES.find(c => c.key === key);

/** Чи можна зробити завдання на папері (нова механіка — лише якщо для неї є функція вище). */
export const hasSheet = task => task.key in SHEETS || !!quizByKey(task.key);

/** @param {{ photos?: Record<string, string> }} [extra]  фото машин, які вдалося завантажити */
export const sheetFor = (task, level, extra) => (SHEETS[task.key] ? SHEETS[task.key](level, extra) : quizSheet(quizByKey(task.key), level));
