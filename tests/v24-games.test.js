/** Версія 2.4: нові ігри проходяться на кожному рівні. */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { $, openPage, only } from './helpers.js';
import { LEVELS } from '../src/core/levels.js';
import { PADS, rhythmRounds } from '../src/data/rhythm-rounds.js';
import { treasureRounds } from '../src/data/treasure-map.js';
import { shopLevel, amountFor } from '../src/data/shop-rounds.js';

beforeEach(() => localStorage.clear());

  it.each(LEVELS.map(l => l.id))('нові ігри проходяться до кінця (%s)', async level => {
    const app = await openPage();
    $(`[data-pick-level="${level}"]`).click();
    only('rhythm', 'treasure', 'shop');

    vi.useFakeTimers();
    const rhythm = $('#sec-rhythm');
    for (const pattern of rhythmRounds(level)) {
      rhythm.querySelector('[data-action="play"]').click();
      await vi.runAllTimersAsync();
      rhythm.querySelector(`[data-pad="${(pattern[0] + 1) % PADS.length}"]`).click();
      expect(rhythm.textContent).toContain('інший інструмент');
      pattern.forEach(p => rhythm.querySelector(`[data-pad="${p}"]`).click());
      rhythm.querySelector('[data-action="next-rhythm"]')?.click();
    }
    vi.useRealTimers();
    expect(app.session.completed.has('rhythm')).toBe(true);

    const map = $('#sec-treasure');
    for (const r of treasureRounds(level)) {
      const attr = r.type === 'name' ? 'data-address' : 'data-map';
      [...map.querySelectorAll(`[${attr}]`)].find(b => b.getAttribute(attr) !== r.at).click();
      expect(map.querySelector('[data-role="feedback"]').textContent).toContain('💡');
      map.querySelector(`[${attr}="${r.at}"]`).click();
      map.querySelector('[data-action="next-map"]')?.click();
    }
    expect(app.session.completed.has('treasure')).toBe(true);

    const shop = $('#sec-shop');
    const { rounds, coins } = shopLevel(level);
    for (const r of rounds) {
      let rest = amountFor(r);
      [...coins].sort((a, b) => b - a).forEach(c => { while (rest >= c) { shop.querySelector(`[data-coin="${c}"]`).click(); rest -= c; } });
      shop.querySelector('[data-coin="1"]').click();
      shop.querySelector('[data-action="pay"]').click();
      expect(shop.textContent).toContain('більше, ніж треба');
      [...shop.querySelectorAll('[data-tray]')].at(-1).click();
      shop.querySelector('[data-action="pay"]').click();
      shop.querySelector('[data-action="next-buy"]')?.click();
    }
    expect(app.session.completed.has('shop')).toBe(true);
  });
