#!/usr/bin/env bash
# Tải mô hình nhận dạng giọng nói tiếng Nga Vosk small-ru (Zipformer2, k2-fsa/icefall; Alpha Cephei; Apache-2.0)
# từ Hugging Face, đúng bản đã kiểm (revision cố định), kiểm tra sha256 rồi đặt vào public/asr/vosk-small-ru.
# Các file đã được commit; chỉ cần chạy lại khi muốn kiểm tra hoặc đổi bản mô hình (DECISIONS mục 54, 56).
set -euo pipefail
cd "$(dirname "$0")/.."
REV=4d68c4017bcfa44e2a79581f7933339e916a35da
BASE="https://huggingface.co/alphacep/vosk-model-small-ru/resolve/$REV"
DIR=public/asr/vosk-small-ru
mkdir -p "$DIR"
while read -r sum src dst; do
  if ! echo "$sum  $DIR/$dst" | sha256sum -c --quiet >/dev/null 2>&1; then
    curl -fsSL -o "$DIR/$dst" "$BASE/$src"
    echo "$sum  $DIR/$dst" | sha256sum -c --quiet
  fi
done <<'LIST'
75653125bf3621d86a2b140ffd84a1c3b7610fc8cd49f2b6d70cf5786be0d085 am/encoder.int8.onnx encoder.int8.onnx
435752764fb93c3e3e8d2537b9d008700114c7e126461e7808de30ef4aed4696 am/decoder.int8.onnx decoder.int8.onnx
a93e0afc2c82e94d366157b4a8b5f4cba6973ddea8f36ac94010b430be7823f1 am/joiner.int8.onnx joiner.int8.onnx
93bbbc0bae6b78c0bbb743d4aa9fded3bb5ff3aac5f0200e3a769a5a05e0fdf6 lang/tokens.txt tokens.txt
LIST
echo "Đã có mô hình: $(du -sh "$DIR" | cut -f1)"
