#!/usr/bin/env bash
# Prepara uma sessão nova para gerar Reels. Idempotente: pode rodar mais de uma vez.
# Uso: bash estudio/setup.sh   (a partir da raiz do repositório reels-automaticos)
set -euo pipefail
cd "$(dirname "$0")"

echo "== dependências Node (Remotion + HyperFrames)"
[ -d node_modules ] || npm ci --no-audit --no-fund >/dev/null

echo "== dependências Python (voz Kokoro)"
python3 -c "import kokoro_onnx, soundfile" 2>/dev/null || \
  pip install --break-system-packages -q kokoro-onnx soundfile

echo "== modelo de voz Kokoro (GitHub releases)"
mkdir -p tts
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s "tts/$f" ] || curl -sSL -o "tts/$f.part" \
    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f" && \
    { [ -s "tts/$f" ] || mv "tts/$f.part" "tts/$f"; }
done

echo "== ferramentas"
command -v ffmpeg >/dev/null || { echo "ERRO: ffmpeg ausente"; exit 1; }
CHROME="${CHROME:-$(command -v google-chrome || command -v chromium || true)}"
[ -n "$CHROME" ] || { echo "ERRO: Chrome/Chromium ausente (export CHROME=/caminho)"; exit 1; }
echo "Chrome: $CHROME"
echo "OK - estúdio pronto. Gere com: python3 pipeline/gerar.py roteiro.json saida.mp4"
