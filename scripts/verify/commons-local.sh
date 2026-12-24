#!/usr/bin/env bash
# Tải bản thu người thật từ Wikimedia Commons / Lingua Libre trên máy của chủ dự án (docs/QUESTIONS.md mục 15).
# Tự chuẩn bị mọi thứ còn thiếu rồi chạy; chạy lại thì tiếp tục từ chỗ dừng (file đã tải nằm trong .cache/).
#   npm run verify:commons:local            # chạy thật
#   npm run verify:commons:local -- --dry-run   # chỉ chuẩn bị và in số file ứng viên, không tải
set -euo pipefail
cd "$(dirname "$0")/../.."
command -v ffmpeg >/dev/null || {
  echo "Cần ffmpeg: macOS «brew install ffmpeg», Ubuntu/Debian «sudo apt install ffmpeg»." >&2
  exit 1
}
PY=${PYTHON:-python3}
[ -x .venv/bin/python ] || "$PY" -m venv .venv
.venv/bin/python -m pip install -q -r scripts/requirements-verify.txt
WHISPER_MODELS=small bash scripts/verify/fetch-sources.sh
if [ ! -s .cache/verify/sources.json ]; then
  npx tsx scripts/verify/collect-stressed.ts
  .venv/bin/python scripts/verify/verify_stress.py index
fi
npx tsx scripts/verify/audio-manifest.ts > .cache/verify/audio-manifest.json
.venv/bin/python scripts/verify/commons_audio.py "$@"
case " $* " in *" --dry-run "*) exit 0 ;; esac
npx prettier --write content/audio/human.json --log-level warn
npx tsx scripts/build-content.ts
.venv/bin/python scripts/verify/report_audio.py
npx prettier --write docs/VERIFY-REPORT.md --log-level warn
npx tsx scripts/validate-content.ts --strict
echo
echo "Xong. Kiểm tra rồi đẩy lên nhánh của PR:"
echo "  git add public/audio/human content/audio/human.json docs/VERIFY-REPORT.md"
echo "  git commit -m 'Bản thu người thật từ Wikimedia Commons' && git push"
