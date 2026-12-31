#!/usr/bin/env python3
"""
Озвучує тексти застосунку: tools/voice/out/texts-*.json → src/assets/voice/<завдання>.mp3 та index.json.

  python3 tools/voice/make.py --model <тека з uk_UA-ukrainian_tts-medium.onnx>

Потрібні ffmpeg і pip-пакети numpy, onnxruntime, ukrainian-word-stress. Подробиці — tools/voice/README.md.
"""
import argparse, glob, hashlib, json, os, re, subprocess, unicodedata
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

from words import CONTEXT, STRESS, expand

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src/assets/voice'
CLIPS = HERE / 'out/clips'
SPEAKERS = {'lada': 0, 'mykyta': 1, 'tetiana': 2}
RATE = 22050


def clip_key(sentence):
    """Той самий ключ, що й clipKey у src/core/recorded-voice.js."""
    h = 0x811C9DC5
    for b in re.sub(r'[\s.,:;]+$', '', sentence.strip()).encode():
        h = (h ^ b) * 0x01000193 & 0xFFFFFFFF
    digits = ''
    while h:
        h, d = divmod(h, 36)
        digits = '0123456789abcdefghijklmnopqrstuvwxyz'[d] + digits
    return digits or '0'


# Окреме коротке слово синтезатор ковтає («Кіт» звучить як «Тіт»), тому озвучуємо його після «Слово…» і вирізаємо
CARRIER = 'сло\u0301во… '
SHORT = 14

_stressify = _model = None


def pronounce(sentence):
    """Текст для синтезатора: числа словами, наголоси знаком U+0301."""
    global _stressify
    if _stressify is None:
        from ukrainian_word_stress import Stressifier
        _stressify = Stressifier(stress_symbol='\u0301', on_ambiguity='first', disambiguation='dictionary')
    # «Петрик О, дякую!» — імʼя того, хто говорить, відділяємо паузою
    text = expand(re.sub(r'^(Петрик|Марійка|Мама|Оля|Соня|Андрій|Тарас|Друг|Вчителька) (?=[А-ЯІЇЄҐ])', r'\1. ', sentence)).lower()

    def stress(m):
        word = m[0]
        if '\u0301' in word or len(re.findall('[аеєиіїоуюя]', word)) < 2:
            return word
        return STRESS.get(word) or _stressify(word)
    out = re.sub(r"[^\W\d_](?:[^\W\d_]|['\-\u0301])*", stress, text)
    plain = out.replace('\u0301', '')
    for pattern, usual, special in CONTEXT:
        if re.search(pattern, plain):
            out = out.replace(usual, special)
    out = re.sub(r'\s*[()]\s*', ', ', out)
    out = re.sub(r'[\s,]*,(?=\s)', ',', out).strip(' ,')
    out = out if out[-1:] in '.!?…' else out + '.'
    return CARRIER + out if len(out.replace('\u0301', '')) <= SHORT else out


def synth(text, model, speaker, length=1.1, noise=0.5, width=0.7):
    global _model
    if _model is None:
        import onnxruntime as ort
        options = ort.SessionOptions()
        options.intra_op_num_threads = 1
        path = glob.glob(f'{model}/*.onnx')[0]
        _model = ort.InferenceSession(path, options, providers=['CPUExecutionProvider']), json.load(open(path + '.json', encoding='utf8'))['phoneme_id_map']
    session, ids_of = _model
    ids = [1, 0]
    for ch in unicodedata.normalize('NFD', text.replace('…', '...')):
        if ch in ids_of:
            ids += ids_of[ch] + [0]
    ids.append(2)
    audio = session.run(None, {'input': np.array([ids], np.int64), 'input_lengths': np.array([len(ids)], np.int64),
                               'scales': np.array([noise, length, width], np.float32), 'sid': np.array([speaker], np.int64)})[0].squeeze()
    return tidy(after_carrier(audio) if text.startswith(CARRIER) else audio)


def after_carrier(audio):
    """Вирізати слово, що стоїть після «Слово…»: межа — найтихіше місце паузи."""
    window = RATE // 20
    power = np.convolve(audio ** 2, np.ones(window) / window, 'same')
    start, end = int(0.35 * RATE), min(RATE, len(audio) - int(0.35 * RATE))
    return audio[start + int(power[start:end].argmin()):]


def tidy(audio):
    """Обрізати тишу з країв, вирівняти гучність, лишити коротку паузу після речення."""
    frame = RATE // 100
    level = np.sqrt(np.convolve(audio ** 2, np.ones(frame) / frame, 'same'))
    loud = np.flatnonzero(level > level.max() * 0.02)
    audio = audio[max(0, loud[0] - 4 * frame):loud[-1] + 8 * frame]
    voiced = np.sqrt(np.mean(audio[np.abs(audio) > 0.02 * np.abs(audio).max()] ** 2))
    audio = audio * min(0.12 / voiced, 0.95 / np.abs(audio).max())
    fade = np.linspace(0, 1, frame)
    audio[:frame] *= fade
    audio[-frame:] *= fade[::-1]
    return np.concatenate([audio, np.zeros(RATE // 5, audio.dtype)]).astype(np.float32)


def mp3(audio):
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '24k',
                           '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=audio.tobytes(), stdout=subprocess.PIPE, check=True).stdout


def cache_path(text, speaker):
    """Готові записи лежать у tools/voice/out/clips: після зміни кількох текстів озвучуємо лише їх."""
    return CLIPS / hashlib.sha1(f'{speaker}|{text}'.encode()).hexdigest()


def render(job):
    sentence, model, speaker = job
    text = pronounce(sentence)
    path = cache_path(text, speaker)
    if not path.with_suffix('.mp3').exists():
        audio = synth(text, model, speaker)
        np.save(path.with_suffix('.npy'), (audio * 32767).astype(np.int16))
        path.with_suffix('.mp3').write_bytes(mp3(audio))
    return sentence, path.with_suffix('.mp3').read_bytes()


def load_texts():
    """{ завдання: [речення] }; те, що є у двох і більше завданнях, іде в common."""
    texts = {}
    for path in sorted(glob.glob(str(HERE / 'out/texts-*.json'))):
        for key, items in json.load(open(path, encoding='utf8')).items():
            texts.setdefault(key, {}).update(dict.fromkeys(items))
    seen, shared = set(texts.get('common', ())), dict(texts.get('common', {}))
    count = {}
    for items in texts.values():
        for s in items:
            count[clip_key(s)] = count.get(clip_key(s), 0) + 1
    packs = {'common': [s for s in {**shared, **{s: None for i in texts.values() for s in i if count[clip_key(s)] > 1}}]}
    packs.update({k: [s for s in v if count[clip_key(s)] == 1 and s not in seen] for k, v in texts.items() if k != 'common'})
    return packs


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--model', required=True)
    args.add_argument('--speaker', choices=SPEAKERS, default='lada')
    args = args.parse_args()
    CLIPS.mkdir(parents=True, exist_ok=True)
    packs = load_texts()
    jobs = [(s, args.model, SPEAKERS[args.speaker]) for items in packs.values() for s in items]
    with ProcessPoolExecutor(os.cpu_count()) as pool:
        clips = dict(pool.map(render, jobs, chunksize=8))
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.mp3'):
        old.unlink()
    index = {'packs': list(packs), 'bytes': 0, 'clips': {}}
    for n, (name, items) in enumerate(packs.items()):
        data = b''
        for s in items:
            index['clips'][clip_key(s)] = [n, len(data), len(clips[s])]
            data += clips[s]
        (OUT / f'{name}.mp3').write_bytes(data)
        index['bytes'] += len(data)
    (OUT / 'index.json').write_text(json.dumps(index, separators=(',', ':')) + '\n', encoding='utf8')
    print(f"{len(clips)} речень, {len(packs)} наборів, {index['bytes'] / 1e6:.1f} МБ")


if __name__ == '__main__':
    main()
