"""
Український синтезатор ukrainian-tts (https://github.com/robinhad/ukrainian-tts), навчений на записах українських дикторів.
Беремо з espnet лише дві потрібні моделі: Tacotron 2 (текст → спектр) і HiFi-GAN (спектр → звук).
"""
import importlib.util
import re
import sys
import types
from pathlib import Path

import torch
import yaml
from kaldiio import load_ark

VOWELS = 'аеєиіїоуюя'


def _espnet():
    """espnet 202301 тягне багато зайвого: перевірку типів і решту синтезаторів підмінюємо порожніми модулями."""
    guard = types.ModuleType('typeguard')
    guard.check_argument_types = guard.check_return_type = lambda *a: True
    sys.modules['typeguard'] = guard
    root = Path(importlib.util.find_spec('espnet2').origin).parent
    for name in ('gan_tts', 'gan_tts.hifigan'):
        module = types.ModuleType(f'espnet2.{name}')
        module.__path__ = [str(root / name.replace('.', '/'))]
        sys.modules[f'espnet2.{name}'] = module
    from espnet2.gan_tts.hifigan.hifigan import HiFiGANGenerator
    from espnet2.tts.tacotron2.tacotron2 import Tacotron2
    return Tacotron2, HiFiGANGenerator


def plus(text):
    """Наголос U+0301 → «+» перед голосною; слова з одним складом теж позначаємо, так навчено модель."""
    text = text.lower().replace('→', ',')
    for old, new in (('ʼ’`', "'"), ('–—', '-'), ('«»“”', '"')):
        text = re.sub(f'[{old}]', new, text)
    text = re.sub(f'([{VOWELS}])\u0301', r'+\1', text.replace('…', '...'))

    def single(m):
        word = m[0]
        found = [i for i, c in enumerate(word) if c in VOWELS]
        return word if '+' in word or len(found) != 1 else f'{word[:found[0]]}+{word[found[0]:]}'
    return re.sub(r"[а-яіїєґ'+]+", single, text)


class Voice:
    def __init__(self, folder):
        torch.set_num_threads(1)
        folder = Path(folder)
        tacotron, hifigan = _espnet()
        config = yaml.safe_load((folder / 'config.yaml').read_text(encoding='utf8'))
        weights = torch.load(folder / 'model.pth', map_location='cpu', weights_only=True)
        self.tokens = {t: i for i, t in enumerate(config['token_list'])}
        self.speakers = {k: torch.tensor(v[0]) for k, v in load_ark(str(folder / 'spk_xvector.ark'))}

        def load(module, params, prefix):
            module = module(**config['tts_conf'][params])
            module.load_state_dict({k[len(prefix):]: v for k, v in weights.items() if k.startswith(prefix)})
            return module.eval()
        self.spectrum = load(tacotron, 'text2mel_params', 'tts.generator.text2mel.')
        self.sound = load(hifigan, 'vocoder_params', 'tts.generator.vocoder.')

    def say(self, text, speaker, tries=6):
        """Модель інколи пропускає або повторює слова. Дивимось, чи прочитано всі літери по черзі, і якщо ні, пробуємо ще."""
        ids = torch.tensor([self.tokens.get('<space>' if c == ' ' else c, self.tokens['<unk>']) for c in plus(text)])
        best = None
        for seed in range(tries):
            torch.manual_seed(seed)
            with torch.no_grad():
                out = self.spectrum.inference(ids, spembs=self.speakers[speaker])
            flaw = self.flaw(out['att_w'], len(ids))
            if best is None or flaw < best[0]:
                best = flaw, out['feat_gen']
            if flaw < 0.05:
                break
        with torch.no_grad():
            return self.sound.inference(best[1]).view(-1).numpy(), best[0]

    @staticmethod
    def flaw(attention, length):
        """0 — увага пройшла всі літери зліва направо; більше — були пропуски, повтори чи зависання."""
        path = attention.argmax(1)
        steps = path[1:] - path[:-1]
        skipped = (steps - 4).clamp(min=0).sum() + (length - 3 - path.max()).clamp(min=0)
        back = (-steps - 2).clamp(min=0).sum()
        longest = torch.unique_consecutive(path, return_counts=True)[1].max()
        return float((skipped + back) / length + max(0, int(longest) - 45) / 45)
