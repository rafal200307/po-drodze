# Głos Gosia
Pobierany do telefonu tylko na dotknięcie w Ustawieniach.
- `gosia.bin`: model Piper pl_PL gosia (medium, int8), dane treningowe CC0, oraz polskie dane wymowy z eSpeak NG (GPL-3.0-or-later). Źródło: wydanie `tts-models` projektu k2-fsa/sherpa-onnx.
- Do modelu dopisano wyjście z czasem trwania głosek (skrypt `zrodla/glos_czasy.py`). Sam głos jest bez zmian.
- `kod.js`, `silnik.wasm`: sherpa-onnx 1.12.30 (Apache-2.0) z wbudowanym eSpeak NG (GPL-3.0-or-later). Zmieniona tylko lista plików z danymi. Kod źródłowy: github.com/k2-fsa/sherpa-onnx i github.com/espeak-ng/espeak-ng.
