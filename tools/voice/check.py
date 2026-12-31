#!/usr/bin/env python3
"""
Перевіряє, чи розбірливі записи: Whisper слухає їх і порівнює почуте з текстом.
Друкує речення, які він почув інакше. Це не заміна людському вуху: наголосів і тону він не оцінює.

  python3 tools/voice/make.py --model <...>
  python3 tools/voice/check.py --whisper <тека sherpa-onnx-whisper-turbo> [--part 1/4]
"""
import argparse, difflib, re
import numpy as np
import sherpa_onnx
from make import CARRIER, RATE, SPEAKERS, cache_path, load_texts, pronounce
from words import expand


def letters(text):
    return re.sub(r"[^а-яіїєґa-z]", '', expand(text).lower())


def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument('--whisper', required=True)
    a.add_argument('--speaker', choices=SPEAKERS, default='lada')
    a.add_argument('--part', default='1/1', help='яку частину перевіряти: 2/4 — другу з чотирьох')
    a.add_argument('--short', action='store_true', help='лише окремі короткі слова')
    a.add_argument('--limit', type=int, default=0)
    a.add_argument('--threads', type=int, default=1)
    a = a.parse_args()
    w = f'{a.whisper}/turbo-'
    asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt',
                                                     language='uk', task='transcribe', num_threads=a.threads)
    items = [s for v in load_texts().values() for s in v]
    if a.short:
        items = [s for s in items if pronounce(s).startswith(CARRIER)]
    if a.limit:
        items = items[::max(1, len(items) // a.limit)]
    # Whisper завжди слухає 30 секунд, тож складаємо записи в пачки
    groups, size = [[]], 0
    for s in items:
        x = np.load(cache_path(pronounce(s), SPEAKERS[a.speaker]).with_suffix('.npy')).astype(np.float32) / 32767
        if size + len(x) > 27 * RATE:
            groups.append([])
            size = 0
        groups[-1].append((s, x))
        size += len(x) + RATE // 4
    part, of = map(int, a.part.split('/'))
    total = good = 0
    for group in groups[part - 1::of]:
        stream = asr.create_stream()
        stream.accept_waveform(RATE, np.concatenate([p for _, x in group for p in (x, np.zeros(RATE // 4, np.float32))]))
        asr.decode_stream(stream)
        heard = letters(stream.result.text)
        want = [letters(s) for s, _ in group]
        owner = [i for i, w in enumerate(want) for _ in w]
        hit = [0] * len(want)
        for block in difflib.SequenceMatcher(None, ''.join(want), heard, autojunk=False).get_matching_blocks():
            for k in range(block.a, block.a + block.size):
                hit[owner[k]] += 1
        for (s, _), w, h in zip(group, want, hit):
            total += len(w)
            good += h
            if w and h / len(w) < 0.8:
                print(f'{h / len(w):.2f}\t{s}\t← {stream.result.text}', flush=True)
    print(f'ЗБІГ {good / max(1, total):.3f}', flush=True)


if __name__ == '__main__':
    main()
