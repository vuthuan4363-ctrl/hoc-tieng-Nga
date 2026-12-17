#!/usr/bin/env bash
# Tải mô hình Silero TTS tiếng Nga (v5_6_ru: giọng nữ kseniya, xenia, baya) vào .cache/silero.
# Giấy phép: CC BY-NC 4.0 (xem CREDITS.md). Chỉ cần khi sinh audio mới; audio đã sinh được commit trong public/audio.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .cache/silero
[ -s .cache/silero/v5_6_ru.pt ] || curl -fsSL -o .cache/silero/v5_6_ru.pt https://models.silero.ai/models/tts/ru/v5_6_ru.pt
[ -s .cache/silero/LICENSE ] || curl -fsSL -o .cache/silero/LICENSE https://raw.githubusercontent.com/snakers4/silero-models/master/LICENSE
echo "Đã có mô hình: $(ls -lh .cache/silero/v5_6_ru.pt | awk '{print $5}')"
