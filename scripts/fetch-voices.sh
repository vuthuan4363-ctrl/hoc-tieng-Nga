#!/usr/bin/env bash
# Tải hai giọng Piper tiếng Nga đã kiểm tra giấy phép (xem CREDITS.md) vào .cache/voices.
# Chỉ cần khi sinh audio mới; audio đã sinh được commit trong public/audio.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .cache/voices
BASE="https://huggingface.co/rhasspy/piper-voices/resolve/main/ru/ru_RU"
for v in denis dmitri; do
  for f in "ru_RU-$v-medium.onnx" "ru_RU-$v-medium.onnx.json" "MODEL_CARD"; do
    out=".cache/voices/$f"
    [ "$f" = "MODEL_CARD" ] && out=".cache/voices/MODEL_CARD-$v"
    [ -s "$out" ] || curl -fsSL -o "$out" "$BASE/$v/medium/$f"
  done
done
echo "Đã có giọng: $(ls .cache/voices/*.onnx | xargs -n1 basename | tr '\n' ' ')"
