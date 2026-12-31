/** Версія 2.4 у застосунку: збереження, урок учителя, налаштування, пауза, друк. */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { $, openPage, only, solveQuiz } from './helpers.js';

describe('застосунок', () => {
  beforeEach(() => localStorage.clear());

  it('прогрес, вибір і рівень повертаються; ім’я не зберігається', async () => {
    let app = await openPage();
    $('[data-pick-level="easy"]').click();
    only('math', 'space');
    expect($('#sec-math').textContent).toContain('з 4');
    solveQuiz($('#sec-math [data-role="quiz"]'));
    const { stars } = app.session;
    expect(stars).toBeGreaterThan(3);
    const name = $('#student-name');
    name.value = 'Оленка';
    name.dispatchEvent(new Event('input'));
    expect(JSON.stringify(localStorage)).not.toContain('Оленка');

    app = await openPage();
    expect([...app.session.completed]).toEqual(['math']);
    expect(app.session.stars).toBe(stars);
    expect($('#star-count').textContent).toBe(String(stars));
    expect(app.session.level).toBe('easy');
    expect([...app.session.selected].sort()).toEqual(['math', 'space']);
    expect($('#sec-math [data-nav="next"]').disabled).toBe(false);
    expect($('[data-role="resume"]').textContent).toContain('З поверненням');
    expect($('#garden-strip').classList.contains('hidden')).toBe(false);

    // Інша дитина: спершу перепитуємо
    $('[data-action="wipe"]').click();
    expect(app.session.stars).toBe(stars);
    $('[data-action="wipe-yes"]').click();
    expect(app.session.stars).toBe(0);
    app = await openPage();
    expect(app.session.garden.size).toBe(0);
    expect($('[data-role="resume"]').classList.contains('hidden')).toBe(true);
  });

  it('зіпсована памʼять не ламає сторінку', async () => {
    localStorage.setItem('logic-lab:v1', '{"progress":{"completed":["zzz",5],"stars":"багато"},"choice":{"level":"x","selected":7},"settings":{"text":"9"}}');
    const app = await openPage();
    expect(app.session.completed.size).toBe(0);
    expect(app.session.stars).toBe(0);
    expect(app.session.level).toBe('normal');
    expect(app.session.selected.size).toBe(app.tasks.length - 1);
    expect(document.documentElement.dataset.text).toBe('m');
  });

  it('урок учителя: лише його завдання, пройдене раніше — знову, сад і вибір дитини лишаються', async () => {
    let app = await openPage();
    only('math', 'space');
    solveQuiz($('#sec-math [data-role="quiz"]'));

    app = await openPage('#lesson=math,shop&level=easy');
    expect([...app.session.selected]).toEqual(app.tasks.map(t => t.key).filter(k => ['math', 'shop'].includes(k)));
    expect(app.session.completed.has('math')).toBe(false);
    expect(app.session.garden.has('math')).toBe(true);
    expect($('[data-role="lead"]').textContent).toContain('Учитель');
    expect(document.querySelectorAll('[data-task-key]').length).toBe(0);
    solveQuiz($('#sec-math [data-role="quiz"]'));

    app = await openPage('#lesson=math,shop&level=easy');
    expect(app.session.completed.has('math')).toBe(true);
    $('[data-action="leave-lesson"]').click();
    expect(window.location.hash).toBe('');
    expect([...app.session.selected].sort()).toEqual(['math', 'space']);
    expect(app.session.level).toBe('normal');
  });

  it('налаштування вигляду застосовуються й зберігаються', async () => {
    await openPage();
    $('#settings-open').click();
    expect($('#settings').classList.contains('hidden')).toBe(false);
    $('#settings [data-setting="text"] [data-value="xl"]').click();
    $('#settings [data-setting="font"] [data-value="easy"]').click();
    $('#effects-toggle').click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect($('#settings').classList.contains('hidden')).toBe(true);
    document.documentElement.removeAttribute('data-text');
    const app = await openPage();
    expect(document.documentElement.dataset.text).toBe('xl');
    expect(document.documentElement.dataset.font).toBe('easy');
    expect(app.session.effectsEnabled).toBe(false);
  });

  it('тиха пауза відкривається й закривається', async () => {
    await openPage();
    $('#calm-open').click();
    expect($('#calm').classList.contains('hidden')).toBe(false);
    expect($('[data-role="calm-word"]').textContent).toBe('Вдих');
    $('#calm .bg-mint-deep').click();
    expect($('#calm').classList.contains('hidden')).toBe(true);
  });

  it('учитель складає посилання й друкує картки', async () => {
    await openPage();
    $('#teacher-open').click();
    expect($('#teacher [data-role="ready"]').classList.contains('hidden')).toBe(true);
    ['robot', 'math'].forEach(k => $(`#teacher input[value="${k}"]`).click());
    $('#teacher [data-pick-level="hard"]').click();
    expect($('#lesson-link').value).toContain('#lesson=robot,math&level=hard');
    $('#teacher [data-action="print-sheets"]').click();
    await vi.waitFor(() => expect(window.print).toHaveBeenCalled());
    expect($('#print-root').textContent).toContain('Робот-помічник');
    expect(document.body.classList.contains('print-sheets')).toBe(true);
    window.dispatchEvent(new Event('afterprint'));
    expect(document.body.classList.contains('print-sheets')).toBe(false);
  });
});
