#!/usr/bin/env python3
"""
Sinh audio tiếng Nga offline bằng Silero TTS (mô hình v5_6_ru, giấy phép CC BY-NC 4.0 — xem CREDITS.md)
rồi nén thành MP3 đơn kênh 32 kbps bằng ffmpeg.

Đầu vào: file JSON danh sách việc [{ "voice", "text", "say", "out" }]; "say" đã ở dạng ghi trọng âm của
Silero (dấu + trước nguyên âm nhấn, xem scripts/lib/silero-text.ts). Trọng âm và ё được truyền tường minh:
put_accent / put_yo / put_stress_homo / put_yo_homo / stress_single_vowel đều tắt để mô hình không tự đoán.

Mô hình: .cache/silero/v5_6_ru.pt (tải bằng scripts/fetch-voices.sh).
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import torch

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / ".cache" / "silero" / "v5_6_ru.pt"
SAMPLE_RATE = 48000
SPEAKERS = {"kseniya", "xenia", "baya"}


def synth(model, text: str, speaker: str):
    kwargs = dict(text=text, speaker=speaker, sample_rate=SAMPLE_RATE)
    flags = dict(
        put_accent=False, put_yo=False, put_stress_homo=False, put_yo_homo=False, stress_single_vowel=False
    )
    try:
        return model.apply_tts(**kwargs, **flags)
    except TypeError:
        # Phiên bản mô hình không nhận một số cờ: chỉ giữ hai cờ cơ bản (vẫn tắt tự đoán).
        return model.apply_tts(**kwargs, put_accent=False, put_yo=False)


def main(jobs_path: str) -> int:
    jobs = json.loads(Path(jobs_path).read_text(encoding="utf-8"))
    if not MODEL.exists():
        print(f"Thiếu mô hình {MODEL} — chạy scripts/fetch-voices.sh", file=sys.stderr)
        return 2
    torch.set_num_threads(max(1, (torch.get_num_threads() or 1)))
    model = torch.package.PackageImporter(str(MODEL)).load_pickle("tts_models", "model")
    model.to(torch.device("cpu"))
    with tempfile.TemporaryDirectory() as tmp:
        for i, job in enumerate(jobs, 1):
            v = job["voice"]
            if v not in SPEAKERS:
                print(f"Giọng không hỗ trợ: {v}", file=sys.stderr)
                return 2
            audio = synth(model, job["say"], v)
            pcm = (audio.clamp(-1, 1) * 32767).to(torch.int16).numpy().tobytes()
            raw = Path(tmp) / "out.raw"
            raw.write_bytes(pcm)
            out = ROOT / job["out"]
            out.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(
                [
                    "ffmpeg", "-loglevel", "error", "-y",
                    "-f", "s16le", "-ar", str(SAMPLE_RATE), "-ac", "1", "-i", str(raw),
                    # 80 ms im lặng ở đầu để trình duyệt không cắt mất âm đầu.
                    # tempo > 1: «Nghe tốc độ tự nhiên», tăng tốc nhưng giữ cao độ (atempo).
                    "-af", ("atempo=%s," % job["tempo"] if job.get("tempo", 1) != 1 else "")
                    + "adelay=80,loudnorm=I=-18:TP=-2",
                    "-ac", "1", "-ar", "22050", "-c:a", "libmp3lame", "-b:a", "32k",
                    "-map_metadata", "-1", str(out),
                ],
                check=True,
            )
            print(f"[{i}/{len(jobs)}] {v}: {job['say']}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
