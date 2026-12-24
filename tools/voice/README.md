# Записаний голос

Потрібно перезаписати голос, коли змінилися тексти: тест «інструкції й запитання на екрані мають записи» про це нагадає.

1. **Зібрати тексти.** `sh tools/voice/texts.sh` проходить кожне завдання на трьох рівнях і записує все, що може прочитати кнопка «Прочитати», у `tools/voice/out/` (приблизно пів хвилини).
2. **Озвучити.** Завантаж голос [vits-piper-uk_UA-ukrainian_tts-medium](https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models), розпакуй і запусти:

   ```bash
   pip install numpy onnxruntime ukrainian-word-stress   # і ще ffmpeg
   python3 tools/voice/make.py --model <тека з голосом>
   ```

   Озвучуються лише нові речення, решту скрипт бере з `out/clips/`. Голоси: `--speaker lada` (зараз), `mykyta`, `tetiana`.
3. **Перевірити.** `python3 tools/voice/check.py --whisper <тека sherpa-onnx-whisper-turbo>` слухає записи програмою Whisper (`pip install sherpa-onnx`) і показує речення, які вона почула інакше. Наголоси й тон вона не оцінює: їх треба послухати самому.

**Неправильний наголос або слово?** Виправ у `words.py`: `STRESSED` — наголоси слів, `CONTEXT` — те саме слово з іншим наголосом у певному реченні, `PHRASES` — як читати скорочення й англійські назви. Потім повтори крок 2.
