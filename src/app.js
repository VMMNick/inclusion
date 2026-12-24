/**
 * Збирає застосунок: вітання → розділи завдань із реєстру → нагорода.
 * Тут немає логіки окремих завдань — лише «склеювання» модулів.
 */
import { $ } from './core/dom.js';
import { on, emit } from './core/events.js';
import { session, isAvailable, completeTask, setStudentName, resetProgress, toggleSelected } from './core/session.js';
import { mountSoundToggle } from './core/audio.js';
import { createRouter } from './core/router.js';
import { createTaskSection, sectionId } from './ui/task-section.js';
import { createWelcome } from './features/welcome/welcome.js';
import { createFinalAward } from './features/certificates/final-award.js';
import { mountCertificateBanner } from './features/certificates/certificate-banner.js';
import { mountCertificateModal } from './features/certificates/certificate-modal.js';
import { mountEffects } from './ui/effects.js';
import { mountGarden } from './features/garden/garden.js';
import { mountSeasons } from './ui/seasons.js';
import { mountSpeech } from './core/speech.js';
import { parseLesson, ownFromHash } from './core/lesson.js';
import { loadOwn } from './core/own-tasks.js';
import { watchReport } from './core/report.js';
import { mountPlan } from './features/plan/plan.js';
import { restoreProgress, applyChoice, watchProgress } from './core/progress.js';
import { mountSettings } from './features/settings/settings.js';
import { mountCalm } from './features/calm/calm.js';
import { mountTeacher } from './features/teacher/teacher.js';
import { mountMascot } from './features/mascot/mascot.js';

/** @param {import('./types.js').TaskModule[]} tasks */
export function createApp(tasks) {
  const main = $('#app');
  const taskByKey = key => tasks.find(t => t.key === key);

  const keys = tasks.map(t => t.key);
  const available = () => tasks.filter(isAvailable).map(t => t.key);
  loadOwn(ownFromHash(window.location.hash));

  // Урок за посиланням учителя і збережений прогрес — до того, як завдання намалюються
  restoreProgress(keys, parseLesson(window.location.hash, available()), available());

  const restart = () => {
    resetProgress();
    tasks.forEach(t => t.reset());
    setStudentName('');
    router.goTo(0);
  };
  const leaveLesson = () => {
    session.lesson = null;
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    loadOwn();
    applyChoice(available());
    tasks.forEach(t => t.reset());
    router.goTo(0);
  };

  // 1. Вітання
  const welcome = createWelcome(tasks, { onStart: () => router.start(), onRestart: restart, onLeaveLesson: leaveLesson });
  main.append(welcome.section);

  // 2. Розділи завдань
  for (const task of tasks) {
    const { section, body, certSlot, nextButton } = createTaskSection(task);
    main.append(section);
    mountCertificateBanner(certSlot, task);
    task.mount({ section, body, nextButton, complete: () => completeTask(task.key) });
  }

  // 3. Нагорода
  const award = createFinalAward(tasks, { onRestart: restart });
  main.append(award.section);

  // Порядок екранів
  const pages = [
    { id: welcome.section.id, label: 'Привіт', icon: '👋' },
    ...tasks.map(t => ({ id: sectionId(t.key), key: t.key, label: t.label, icon: t.icon, onEnter: t.onEnter })),
    { id: award.section.id, label: 'Нагорода', icon: '🏅', onEnter: award.render }
  ];
  const router = createRouter(pages);

  mountSettings();                       // тут живуть кнопки ефектів і тла, тому — першим
  mountCalm();
  mountTeacher(tasks);
  mountSoundToggle();
  mountEffects();
  mountSeasons();
  mountGarden();
  mountMascot();
  mountPlan(tasks);
  mountCertificateModal(taskByKey);

  mountSpeech();
  watchProgress(available);
  watchReport(keys);

  // Інша складність — завдання починаються спочатку (виконані лишаються виконаними)
  on('level:changed', () => tasks.forEach(t => t.reset()));
  // Учитель змінив свої запитання: завдання зʼявляється у виборі або зникає з нього
  on('own:changed', () => {
    taskByKey('own')?.reset();
    const has = available().includes('own');
    if (session.selected.has('own') !== has) toggleSelected('own');
    else emit('selection:changed');
  });
  // Відкрили інший урок у тій самій вкладці
  window.addEventListener('hashchange', () => {
    if (parseLesson(window.location.hash, keys)?.id !== session.lesson?.id) window.location.reload();
  });

  // Панель кроків оновлюється, коли щось змінюється
  on('task:completed', router.renderStepper);
  on('selection:changed', router.renderStepper);
  on('session:reset', router.renderStepper);

  $('#app-version').textContent = __APP_VERSION__;
  router.goTo(0);

  return { router, session, tasks };
}
