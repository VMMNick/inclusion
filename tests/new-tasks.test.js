/**
 * Нові завдання: «Лампочки-код» і «Знайди пару» — чиста логіка, дані й проходження в DOM.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { lampsSum, lampsCode, lampsFor } from '../src/features/binary/binary.js';
import { rightColumn, isPair } from '../src/features/match/match.js';
import { BINARY_ROUNDS, LAMP_VALUES } from '../src/data/binary-rounds.js';
import { MATCH_SETS } from '../src/data/match-sets.js';

const unique = arr => new Set(arr).size === arr.length;
const $ = s => document.querySelector(s);
const visibleSection = () => [...document.querySelectorAll('.step-section')].find(s => !s.classList.contains('hidden'))?.id;

describe('лампочки: логіка й дані', () => {
  it('сума і код', () => {
    expect(lampsSum([false, true, false, true])).toBe(5);
    expect(lampsCode([false, true, false, true])).toBe('0101');
    expect(lampsFor(11)).toEqual([true, false, true, true]);
  });
  it.each(BINARY_ROUNDS.map(r => [r.target, r]))('число %i можна скласти лампочками', (target, r) => {
    expect(target).toBeGreaterThan(0);
    expect(target).toBeLessThanOrEqual(LAMP_VALUES.reduce((a, b) => a + b, 0));
    expect(lampsSum(lampsFor(target))).toBe(target);
    expect(r.story && r.emoji).toBeTruthy();
  });
});

describe('пари: логіка й дані', () => {
  it.each(MATCH_SETS.map(s => [s.id, s]))('набір %s цілісний', (_, set) => {
    expect(unique(set.pairs.map(p => p.id))).toBe(true);
    expect([...set.rightOrder].sort()).toEqual(set.pairs.map(p => p.id).sort());
    expect(rightColumn(set).map(p => p.id)).toEqual(set.rightOrder);
    // права колонка справді перемішана — жодна пара не стоїть навпроти своєї
    set.rightOrder.forEach((id, i) => expect(id).not.toBe(set.pairs[i].id));
    set.pairs.forEach(p => expect(p.left.label && p.right.label && p.left.emoji && p.right.emoji).toBeTruthy());
  });
  it('isPair', () => {
    expect(isPair('mouse', 'mouse')).toBe(true);
    expect(isPair('mouse', 'printer')).toBe(false);
  });
});

describe('нові завдання в застосунку', () => {
  let app;
  beforeAll(async () => {
    const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
    document.body.innerHTML = html.split('<body')[1].split('>').slice(1).join('>').split('</body>')[0];
    window.scrollTo = () => {};
    window.print = vi.fn();
    Element.prototype.scrollIntoView = () => {};
    HTMLCanvasElement.prototype.getContext = () => null;
    globalThis.fetch = vi.fn(async () => { throw new Error('offline'); });
    const { createApp } = await import('../src/app.js');
    const { TASKS } = await import('../src/tasks/registry.js');
    app = createApp(TASKS);
    $('[data-action="pick-none"]').click();
    ['binary', 'match', 'emotions'].forEach(k => $(`[data-task-key="${k}"]`).click());
    $('[data-action="start"]').click();
  });

  it('лампочки: забагато — м’яка підказка, правильно — далі', () => {
    expect(visibleSection()).toBe('sec-binary');
    const sec = $('#sec-binary');
    const next = sec.querySelector('[data-nav="next"]');
    // 1-й раунд: 2. Вмикаємо 8 — більше, ніж треба
    sec.querySelector('[data-lamp="0"]').click();
    expect(sec.textContent).toContain('більше');
    expect(sec.querySelector('[data-role="code"]').textContent).toBe('1000');
    sec.querySelector('[data-lamp="0"]').click();
    expect(next.disabled).toBe(true);

    BINARY_ROUNDS.forEach((r, k) => {
      lampsFor(r.target).forEach((on, i) => { if (on) sec.querySelector(`[data-lamp="${i}"]`).click(); });
      if (k < BINARY_ROUNDS.length - 1) {
        expect(next.disabled).toBe(true);
        sec.querySelector('[data-action="next-round"]').click();
      }
    });
    expect(next.disabled).toBe(false);
    expect(sec.querySelector('[data-cert-slot]').textContent).toContain('Знавець двійкового коду');
    next.click();
    expect(visibleSection()).toBe('sec-match');
  });

  it('пари: невдала пара не скидає вибір, усі пари — завдання виконано', () => {
    const sec = $('#sec-match');
    const set = MATCH_SETS[0];
    const stars = app.session.stars;
    sec.querySelector(`[data-side="left"][data-pair="${set.pairs[0].id}"]`).click();
    sec.querySelector(`[data-side="right"][data-pair="${set.pairs[1].id}"]`).click();
    expect(sec.textContent).toContain('Спробуй іншу');
    expect(sec.querySelector(`[data-side="left"][data-pair="${set.pairs[0].id}"]`).getAttribute('aria-pressed')).toBe('true');
    // можна почати й з правої колонки
    set.pairs.forEach((p, i) => {
      if (i === 0) { sec.querySelector(`[data-side="right"][data-pair="${p.id}"]`).click(); return; }
      sec.querySelector(`[data-side="right"][data-pair="${p.id}"]`).click();
      sec.querySelector(`[data-side="left"][data-pair="${p.id}"]`).click();
    });
    expect(app.session.stars).toBeGreaterThanOrEqual(stars + set.pairs.length);
    expect(sec.querySelectorAll('[data-pair][disabled]').length).toBe(set.pairs.length * 2);
    expect(sec.querySelector('[data-nav="next"]').disabled).toBe(false);
    sec.querySelector('[data-nav="next"]').click();
    expect(visibleSection()).toBe('sec-emotions');
  });
});
