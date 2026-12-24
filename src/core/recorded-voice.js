/**
 * Записаний голос: речення, озвучені наперед. Працює там, де на пристрої немає українського голосу.
 *
 * src/assets/voice/<набір>.mp3 — багато коротких записів поспіль (по набору на завдання),
 * src/assets/voice/index.json  — де лежить кожне речення: { "<ключ>": [номер набору, початок, довжина] }.
 * Їх створює tools/voice (див. docs/ARCHITECTURE.md, «Записаний голос»).
 * Набір завантажується, коли дитина вперше натиснула «Прочитати» в цьому завданні.
 */
const enabled = typeof __VOICE__ === 'undefined' || __VOICE__;
const packs = enabled ? import.meta.glob('../assets/voice/*.mp3', { eager: true, query: '?url', import: 'default' }) : {};
const indexes = enabled ? import.meta.glob('../assets/voice/index.json', { import: 'default' }) : {};
const loadIndex = Object.values(indexes)[0];
const urlOf = name => packs[`../assets/voice/${name}.mp3`];

export const hasRecorded = !!loadIndex && Object.keys(packs).length > 0;

/** Крапка в кінці не змінює запису: «Кіт» і «Кіт.» — те саме речення. */
export const plainSentence = sentence => sentence.trim().replace(/[\s.,:;]+$/, '');

/** Ключ речення: FNV-1a від тексту без крапки в кінці. Той самий алгоритм — у tools/voice/make.py. */
export function clipKey(sentence) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(plainSentence(sentence))) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(36);
}

/** Розбити текст на речення: «Правильно! Це кіт.» → ['Правильно!', 'Це кіт.']. */
export const splitSentences = text => (text.match(/[^.!?…]+[.!?…]*|[.!?…]+/g) || []).map(s => s.trim()).filter(s => /[\p{L}\d]/u.test(s));

/**
 * Частини речення, якого немає в записах цілим: «Рядок 1, стовпчик 2: Кіт» → «Рядок 1», «стовпчик 2», «Кіт».
 * Так не треба записувати кожне поєднання чисел і картинок.
 */
export const splitPhrases = sentence => sentence.split(/\s*[,:;()]\s*|\s—\s|\s(?=з \d+\.?$)/)
  .map(s => s.trim()).filter(s => /[\p{L}\d]/u.test(s));

let index = null;
/** @type {Map<string, Promise<ArrayBuffer>>} */
const loaded = new Map();

const pack = name => {
  if (!loaded.has(name)) {
    const wait = fetch(urlOf(name)).then(r => { if (!r.ok) throw new Error(`voice ${r.status}`); return r.arrayBuffer(); });
    wait.catch(() => loaded.delete(name));
    loaded.set(name, wait);
  }
  return loaded.get(name);
};

/** @returns {Promise<Blob[] | null>} записи речення: одне ціле або його частини; null, якщо якоїсь частини немає */
export async function clips(sentence) {
  index ??= await loadIndex();
  const find = s => index.clips[clipKey(s)];
  const found = find(sentence) ? [find(sentence)] : splitPhrases(sentence).map(find);
  if (!found.length || found.includes(undefined)) return null;
  return Promise.all(found.map(async ([n, start, length]) =>
    new Blob([(await pack(index.packs[n])).slice(start, start + length)], { type: 'audio/mpeg' })));
}

/** Завантажити всі набори, щоб голос працював без інтернету (service worker їх збереже). */
export async function saveAllVoice(onProgress) {
  index ??= await loadIndex();
  let done = 0;
  for (const name of index.packs) {
    const response = await fetch(urlOf(name));
    if (!response.ok) throw new Error(`voice ${response.status}`);
    await response.arrayBuffer();
    done += 1;
    onProgress(done, index.packs.length);
  }
}
export async function voiceSizeMB() {
  index ??= await loadIndex();
  return Math.round(index.bytes / 1e6);
}
