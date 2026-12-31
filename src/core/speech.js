/**
 * Озвучення завдань: голосом пристрою (Web Speech API) або записаним (core/recorded-voice.js).
 *  • Читаємо ЛИШЕ українською. Голос пристрою зазвичай природніший, тому він перший;
 *    немає його — звучить запис. Що саме звучить, можна обрати в налаштуваннях.
 *  • Нічого не звучить само: читання завжди починає дитина.
 *  • Текст читаємо частинами й підсвічуємо ту, що звучить зараз.
 */
import { emit, on } from './events.js';
import { plural } from './words.js';
import { hasRecorded, clips, splitSentences } from './recorded-voice.js';

const synth = () => (typeof window !== 'undefined' && window.speechSynthesis) || null;

/** source: 'device' — голос пристрою, коли він є; 'recorded' — завжди запис. */
export const speech = { voice: null, rate: 0.9, source: 'device', recorded: hasRecorded };
const useDevice = () => !!speech.voice && !(speech.source === 'recorded' && speech.recorded);
const canSpeak = () => !!speech.voice || speech.recorded;

/** Один програвач на всі записи: iPad дозволяє звук лише тому, який запустили дотиком. */
let player = null;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
/** Записи зроблено трохи повільніше за звичайну мову, тому 0.9 — це їхня звичайна швидкість. */
const recordedRate = () => speech.rate / 0.9;

/** Найкращий український голос. Без інтернету мережеві голоси мовчать, тож беремо місцевий. */
export function pickVoice(voices, online = true) {
  const uk = voices.filter(v => /^uk([-_]|$)/i.test(v.lang || ''));
  const score = v => (online ? (/natural|enhanced|premium/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0) : v.localService ? 1 : 0);
  return uk.sort((a, b) => score(b) - score(a))[0] || null;
}

/** Готує текст до читання: без емодзі, зі словами замість знаків. */
export function spokenText(raw) {
  const text = String(raw)
    .replace(/(\d)\s*[−–-]\s*(?=\d+\s*=)/g, '$1 мінус ')
    .replace(/\s\+\s/g, ' плюс ').replace(/\s−\s/g, ' мінус ').replace(/\s×\s|(?<=\d)\s·\s(?=\d)/g, ' помножити на ').replace(/\s·\s/g, ', ')
    .replace(/=\s*\?/g, '= скільки?').replace(/\s=\s/g, ' дорівнює ')
    .replace(/(\d+)\s*грн/g, (_, n) => `${n} ${plural(Number(n), 'гривня', 'гривні', 'гривень')}`)
    .replace(/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\uFE0F\u20E3\u200D\u{1F3FB}-\u{1F3FF}]/gu, ' ')
    .replace(/[«»„“”"_·•▶◀➜↺↶]/g, ' ')
    .replace(/\s+([.,!?:;…])/g, '$1').replace(/\s+/g, ' ').trim();
  return /[\p{L}\d]/u.test(text) ? text : '';
}

const SKIP = '[aria-hidden="true"], .hidden, [hidden], [data-noread], [data-speak], .option-hidden, input, script, style, svg';
const PARTS = 'button, [role="button"], [role="img"][aria-label], p, li, h1, h2, h3, legend, article';

function textOf(node) {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1 || node.matches(SKIP)) return '';
  if (node.tagName === 'BR') return '. ';
  return [...node.childNodes].map(textOf).join(' ');
}

/**
 * Частини тексту, які видно на екрані, у порядку читання.
 * @param {Element} root
 * @returns {{ el: Element, text: string }[]}
 */
export function readableParts(root) {
  const out = [];
  const add = (el, raw) => { const text = spokenText(raw); if (text) out.push({ el, text }); };
  const walk = el => {
    if (el.matches(SKIP)) return;
    const label = el.getAttribute('aria-label');
    if (label && el.matches('button, [role="img"]')) { add(el, label); return; }
    if (label && el.matches('[role="button"]')) {          // коробка з картками всередині
      add(el, label);
      el.querySelectorAll('button').forEach(walk);
      return;
    }
    if (!el.querySelector(PARTS)) { add(el, textOf(el)); return; }
    for (const child of el.childNodes) {
      if (child.nodeType === 1) walk(child);
      else if (child.nodeType === 3) add(el, child.textContent);
    }
  };
  walk(root);
  return out;
}

let run = 0;
let activeButton = null;
let activeEl = null;

function mark(el) {
  activeEl?.classList.remove('is-reading');
  activeEl = el;
  activeEl?.classList.add('is-reading');
}

export function stopSpeaking() {
  run += 1;
  mark(null);
  activeButton?.setAttribute('aria-pressed', 'false');
  activeButton = null;
  synth()?.cancel();
  if (player) { player.onended = null; player.onerror = null; player.pause(); }
}

/** @param {{ el: Element | null, text: string }[]} parts @param {Element | null} [button] */
export function speakParts(parts, button = null) {
  stopSpeaking();
  if (!canSpeak() || !parts.length) return;
  const mine = run;
  activeButton = button;
  button?.setAttribute('aria-pressed', 'true');
  if (!useDevice()) { playRecorded(parts, () => mine === run); return; }
  const next = i => {
    if (mine !== run) return;
    if (i >= parts.length) { stopSpeaking(); return; }
    const u = new window.SpeechSynthesisUtterance(parts[i].text);
    u.voice = speech.voice;
    u.lang = speech.voice.lang.replace('_', '-');
    u.rate = speech.rate;
    u.onend = () => next(i + 1);
    u.onerror = () => { if (mine === run) stopSpeaking(); };
    mark(parts[i].el);
    synth().speak(u);
  };
  next(0);
}

/** Записи по одному; речення без запису читає голос пристрою, якщо він є, інакше пропускаємо. */
async function playRecorded(parts, active) {
  player ||= new Audio();
  player.src = SILENCE;
  player.play()?.catch?.(() => {});
  for (const part of parts) {
    if (!active()) return;
    mark(part.el);
    for (const sentence of splitSentences(part.text)) {
      const blobs = await clips(sentence).catch(() => null);
      if (!active()) return;
      if (!blobs) await sayWithDevice(sentence);
      for (const blob of blobs || []) {
        if (!active()) return;
        await playBlob(blob);
      }
      if (!active()) return;
    }
  }
  if (active()) stopSpeaking();
}

function playBlob(blob) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(blob);
    const done = () => { URL.revokeObjectURL(url); resolve(); };
    player.onended = done;
    player.onerror = done;
    player.src = url;
    player.preservesPitch = true;
    player.playbackRate = recordedRate();
    player.play()?.catch?.(done);
  });
}

function sayWithDevice(text) {
  if (!speech.voice) return Promise.resolve();
  return new Promise(resolve => {
    const u = new window.SpeechSynthesisUtterance(text);
    Object.assign(u, { voice: speech.voice, lang: speech.voice.lang.replace('_', '-'), rate: speech.rate, onend: resolve, onerror: resolve });
    synth().speak(u);
  });
}

function partsFor(button) {
  if (button.dataset.speak !== 'section') {
    const scope = button.closest('[data-speak-scope]');
    return scope ? readableParts(scope) : [];
  }
  const section = button.closest('.step-section');
  return [section.querySelector('h2'), ...section.querySelectorAll('[data-role="intro"], [data-role="body"]')]
    .filter(Boolean).flatMap(readableParts);
}

export function mountSpeech() {
  const engine = synth();
  const show = () => document.documentElement.classList.toggle('has-voice', canSpeak());
  show();
  const refresh = () => {
    const voice = pickVoice(engine?.getVoices() || [], navigator.onLine !== false);
    if (voice?.voiceURI === speech.voice?.voiceURI) return;
    speech.voice = voice;
    show();
    emit('voice:changed');
  };
  engine?.addEventListener?.('voiceschanged', refresh);
  window.addEventListener('online', refresh);
  window.addEventListener('offline', refresh);
  refresh();
  // Деякі браузери віддають список голосів із запізненням і без події
  [500, 2500].forEach(ms => setTimeout(refresh, ms));

  document.addEventListener('click', e => {
    const button = e.target.closest?.('button');
    if (!button) return;
    if (!button.dataset.speak) { if (activeButton) stopSpeaking(); return; }
    if (button === activeButton) { stopSpeaking(); return; }
    speakParts(partsFor(button), button);
  });
  on('page:changed', stopSpeaking);
  window.addEventListener('pagehide', stopSpeaking);
}
