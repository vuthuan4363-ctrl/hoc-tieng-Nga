#!/usr/bin/env bash
# Tải công cụ cho các bước kiểm chéo câu (PLAN-B1 mục 8.2) vào .cache/ (không commit, không đóng gói vào app):
#   - Maven 3.9.9 (archive.apache.org, Apache 2.0) để lấy LanguageTool 6.8 + bộ luật tiếng Nga (Maven Central, LGPL 2.1);
#   - một phần Wikipedia tiếng Nga (wikimedia/wikipedia 20231101.ru trên Hugging Face, CC BY-SA 3.0 / GFDL);
#   - thư viện Python cho dịch ngược (transformers, sentencepiece, sacremoses, sacrebleu) và đọc parquet (pyarrow).
# Mô hình opus-mt-ru-vi / opus-mt-vi-ru (Apache 2.0) được tải lần đầu khi chạy scripts/verify/backtranslate.py.
# Cần Java 17+ và .venv (xem docs/VERIFY.md).
set -euo pipefail
cd "$(dirname "$0")/../.."
T=.cache/tools
mkdir -p "$T" .cache/corpus/wiki .cache/verify
if [ ! -x "$T/apache-maven-3.9.9/bin/mvn" ]; then
  curl -fsSL https://archive.apache.org/dist/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.tar.gz | tar -xz -C "$T"
fi
if [ ! -d "$T/languagetool/lib" ]; then
  "$T/apache-maven-3.9.9/bin/mvn" -q -f scripts/verify/languagetool/pom.xml dependency:copy-dependencies \
    -DoutputDirectory="$PWD/$T/languagetool/lib"
fi
W=.cache/corpus/wiki/ru-00002.parquet
if [ ! -s "$W" ]; then
  curl -fL -o "$W.part" \
    https://huggingface.co/datasets/wikimedia/wikipedia/resolve/main/20231101.ru/train-00002-of-00021.parquet
  mv "$W.part" "$W"
fi
.venv/bin/pip install -q transformers sentencepiece sacremoses sacrebleu pyarrow torch
echo "Xong. Chạy: npm run verify:colloc:index (một lần), rồi npm run verify:cross"
