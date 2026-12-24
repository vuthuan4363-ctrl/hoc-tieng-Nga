#!/usr/bin/env bash
# Tải dữ liệu nguồn để đối chiếu (chỉ lúc kiểm chứng, không nằm trong ứng dụng; xem CREDITS.md).
#   OpenRussian (CC BY-SA 4.0): github.com/Badestrand/russian-dictionary
#   Wiktionary tiếng Nga qua wiktextract / kaikki.org (CC BY-SA 4.0, GFDL), ~950 MB
#   Mô hình Whisper small / medium (MIT) cho kiểm phát âm: huggingface.co/Systran/faster-whisper-*
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p .cache/verify .cache/models
if [ ! -d .cache/verify/russian-dictionary ]; then
  git clone -q --depth 1 https://github.com/Badestrand/russian-dictionary.git .cache/verify/russian-dictionary
fi
if [ ! -s .cache/verify/kaikki-ru.jsonl ]; then
  curl -sSL --retry 5 -C - -o .cache/verify/kaikki-ru.jsonl \
    https://kaikki.org/dictionary/Russian/kaikki.org-dictionary-Russian.jsonl
fi
for m in ${WHISPER_MODELS:-small medium}; do
  d=.cache/models/faster-whisper-$m
  mkdir -p "$d"
  for f in config.json tokenizer.json vocabulary.txt model.bin; do
    [ -s "$d/$f" ] || curl -sSL --retry 5 -o "$d/$f" "https://huggingface.co/Systran/faster-whisper-$m/resolve/main/$f"
  done
done
echo "Đã có đủ nguồn trong .cache/."
