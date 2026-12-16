#!/usr/bin/env python3
"""
Sinh audio tiếng Nga offline bằng Piper (piper-tts, GPL-3.0 — chỉ là công cụ build,
không nằm trong ứng dụng) rồi nén thành MP3 đơn kênh bằng ffmpeg.

Đầu vào: file JSON danh sách việc [{ "voice", "text", "say", "out" }].
Giọng: .cache/voices/ru_RU-<voice>-medium.onnx (tải bằng scripts/fetch-voices.sh).
"""
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from piper import PiperVoice  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
VOICES = ROOT / ".cache" / "voices"


def main(jobs_path: str) -> int:
    jobs = json.loads(Path(jobs_path).read_text(encoding="utf-8"))
    loaded = {}
    with tempfile.TemporaryDirectory() as tmp:
        for i, job in enumerate(jobs, 1):
            v = job["voice"]
            if v not in loaded:
                model = VOICES / f"ru_RU-{v}-medium.onnx"
                if not model.exists():
                    print(f"Thiếu giọng {model} — chạy scripts/fetch-voices.sh", file=sys.stderr)
                    return 2
                loaded[v] = PiperVoice.load(str(model))
            wav_path = Path(tmp) / "out.wav"
            with wave.open(str(wav_path), "wb") as wf:
                loaded[v].synthesize_wav(job["say"], wf)
            out = ROOT / job["out"]
            out.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(
                [
                    "ffmpeg", "-loglevel", "error", "-y", "-i", str(wav_path),
                    # 80 ms im lặng ở đầu để trình duyệt không cắt mất âm đầu.
                    "-af", "adelay=80,loudnorm=I=-18:TP=-2",
                    "-ac", "1", "-ar", "22050", "-c:a", "libmp3lame", "-b:a", "40k",
                    "-map_metadata", "-1", str(out),
                ],
                check=True,
            )
            print(f"[{i}/{len(jobs)}] {v}: {job['text']}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
