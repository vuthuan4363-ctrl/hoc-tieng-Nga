"""Kiểm phát âm audio giọng máy bằng Whisper chạy offline (faster-whisper, CPU).

Mỗi file trong .cache/verify/audio-manifest.json được chép lại thành chữ rồi so với văn bản gốc
(bỏ trọng âm, hoa/thường, dấu câu; е = ё; số viết bằng chữ). Kết quả từng file lưu tạm ở
.cache/verify/asr-<model>.jsonl (chạy lại thì bỏ qua file đã có), tổng hợp vào content/audio/asr.json.

  .venv/bin/python scripts/verify/asr_check.py --model small            # lượt đầu, mọi file
  .venv/bin/python scripts/verify/asr_check.py --model medium --flagged # chỉ chép lại file lượt đầu báo lệch

Mô hình Whisper (MIT) tải từ Hugging Face một lần, chỉ dùng lúc build; không có trong ứng dụng.
"""

import argparse
import json
import os
import re
import sys
import unicodedata
from difflib import SequenceMatcher

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.path.join(ROOT, ".cache", "verify")
OUT = os.path.join(ROOT, "content", "audio", "asr.json")

# Ngưỡng: độ giống theo ký tự (sau chuẩn hoá) dưới mức này thì báo lệch.
PASS = 0.9

NUM = {
    0: "ноль", 1: "один", 2: "два", 3: "три", 4: "четыре", 5: "пять", 6: "шесть", 7: "семь",
    8: "восемь", 9: "девять", 10: "десять", 11: "одиннадцать", 12: "двенадцать",
    13: "тринадцать", 14: "четырнадцать", 15: "пятнадцать", 16: "шестнадцать",
    17: "семнадцать", 18: "восемнадцать", 19: "девятнадцать", 20: "двадцать", 30: "тридцать",
    40: "сорок", 50: "пятьдесят", 60: "шестьдесят", 70: "семьдесят", 80: "восемьдесят",
    90: "девяносто", 100: "сто", 200: "двести", 300: "триста", 400: "четыреста",
    500: "пятьсот", 600: "шестьсот", 700: "семьсот", 800: "восемьсот", 900: "девятьсот",
    1000: "тысяча",
}


def say_number(n: int) -> str:
    """Số → chữ (dạng cách 1, đủ cho so sánh thô; 0–9999)."""
    if n in NUM:
        return NUM[n]
    parts = []
    if n >= 1000:
        t, n = divmod(n, 1000)
        parts.append("тысяча" if t == 1 else f"{say_number(t)} тысяч")
    for base in (100, 10):
        if n >= base and n not in NUM:
            head = n // base * base
            parts.append(NUM[head])
            n -= head
    if n:
        parts.append(NUM[n])
    return " ".join(parts)


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")  # bỏ dấu trọng âm, ё → е
    s = re.sub(r"\d+", lambda m: f" {say_number(int(m.group()))} ", s)
    s = re.sub(r"[^\w\s]|_", " ", s)
    return " ".join(s.split())


def ref_norm(text: str) -> str:
    """Văn bản gốc như giọng máy thật sự đọc: phần phiên âm «вода́ [вада́]» được đọc thành tiếng và nghe như chính
    từ đứng trước (Whisper viết «вода вода»), nên thay phần trong ngoặc bằng từ đó."""
    text = re.sub(r"([^\s\[\],]+)\s*\[[^\]]*\]", r"\1 \1", text)
    # Ghi chú trong ngoặc tròn bằng chữ Latin hoặc chữ số («(nam nói)», «(12)») là chú thích cho người học, không có
    # trong lời đọc.
    text = re.sub(r"\([^)]*[0-9A-Za-zÀ-ỹ][^)]*\)", " ", text)
    return norm(text)


# Nguyên âm không nhấn bị giảm (аканье, иканье): Whisper viết theo âm nghe được (мы́ло → «мыла», больни́це →
# «больницы»), nên khi so thì gộp các nguyên âm hay bị giảm ở cả hai bên. Whisper không cho biết vị trí trọng âm,
# nên phép gộp này không làm mất thông tin mà bước kiểm phát âm vốn đo được.
_FOLD = str.maketrans("оеяыэ", "аииии")


def _digits_as_words(ref: str, hyp: str) -> str:
    """Whisper hay viết số thứ tự bằng chữ số («1 сентября», «10-й»): khi một chữ số nằm đúng chỗ của một từ chỉ
    số trong văn bản gốc thì thay bằng chính từ đó."""
    from difflib import SequenceMatcher as SM

    r, h = ref.split(), hyp.split()
    out = []
    for op, i1, i2, j1, j2 in SM(None, r, h).get_opcodes():
        seg = h[j1:j2]
        # «Два́дцать пе́рвого» → «21»: một hoặc vài chữ số thay cho tối đa 4 từ số.
        if op == "replace" and i2 - i1 <= 4 and all(re.fullmatch(r"\d+(-?[а-яё]+)?", w) for w in seg):
            seg = r[i1:i2]
        out += seg
    return " ".join(out)


def _load_spoken() -> list[tuple[str, str]]:
    """Dạng nói tắt của «Nghe tốc độ tự nhiên» (content/verify/spoken-forms.json): Whisper hay viết lại dạng chuẩn
    (щас → «сейчас»), nên khi văn bản gốc có dạng nói tắt thì dạng chuẩn Whisper nghe ra cũng tính là đúng."""
    p = os.path.join(ROOT, "content", "verify", "spoken-forms.json")
    if not os.path.exists(p):
        return []
    return [(norm(f["standard"]), norm(f["spoken"])) for f in json.load(open(p))["forms"]]


SPOKEN = _load_spoken()


def _spoken_as_ref(ref: str, hyp: str) -> str:
    for std, sp in SPOKEN:
        if re.search(rf"(?<!\w){re.escape(sp)}(?!\w)", ref):
            hyp = re.sub(rf"(?<!\w){re.escape(std)}(?!\w)", sp, hyp)
    return hyp


def score_of(text: str, heard: str) -> float:
    ref = ref_norm(text)
    raw = re.sub(r"[^\w\s-]", " ", heard.lower())
    hyp = _spoken_as_ref(ref, norm(_digits_as_words(ref, " ".join(raw.split()))))
    return round(similarity(_phon(ref), _phon(hyp)), 3)


_DEVOICE = str.maketrans("дбгвзж", "тпкфсш")


def _phon(s: str) -> str:
    """Gộp các khác biệt chính tả không nghe ra được: nguyên âm bị giảm, phụ âm hữu thanh cuối từ bị vô thanh hoá
    (код và кот đều đọc [kot])."""
    s = s.translate(_FOLD)
    return re.sub(r"[дбгвзж](?=\s|$)", lambda m: m.group().translate(_DEVOICE), s)


def similarity(a: str, b: str) -> float:
    if not a and not b:
        return 1.0
    # autojunk tắt: với chuỗi > 200 ký tự, SequenceMatcher coi ký tự hay gặp (khoảng trắng, nguyên âm) là rác
    # và tỉ lệ khớp tụt về gần 0 dù hai câu gần như giống hệt.
    return SequenceMatcher(None, a, b, autojunk=False).ratio()


def word_diff(ref: str, hyp: str) -> list[str]:
    r, h = ref.split(), hyp.split()
    out = []
    for op, i1, i2, j1, j2 in SequenceMatcher(None, r, h).get_opcodes():
        if op != "equal":
            out.append(f"{' '.join(r[i1:i2]) or '∅'} → {' '.join(h[j1:j2]) or '∅'}")
    return out


def decode(path: str):
    """MP3 → mảng float32 mono 16 kHz qua ffmpeg (PyAV của faster-whisper lệch phiên bản)."""
    import subprocess

    import numpy as np

    raw = subprocess.run(
        ["ffmpeg", "-v", "quiet", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="small")
    ap.add_argument("--flagged", action="store_true", help="chỉ các file lượt small báo lệch")
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    import numpy as np
    from faster_whisper import WhisperModel

    manifest = json.load(open(os.path.join(CACHE, "audio-manifest.json")))
    done_path = os.path.join(CACHE, f"asr-{args.model}.jsonl")
    done = {}
    if os.path.exists(done_path):
        for line in open(done_path):
            r = json.loads(line)
            done[r["file"]] = r
    # Chép lại khi file đổi (sinh lại giọng máy, chỉnh ngữ điệu): so mã băm nội dung.
    todo = [m for m in manifest if done.get(m["file"], {}).get("md5") != file_md5(os.path.join(ROOT, m["file"]))]
    if args.flagged:
        small = {}
        for line in open(os.path.join(CACHE, "asr-small.jsonl")):
            r = json.loads(line)
            small[r["file"]] = r
        todo = [m for m in todo if m["file"] in small and score_of(m["text"], small[m["file"]]["heard"]) < PASS]
    if args.limit:
        todo = todo[: args.limit]
    print(f"{len(manifest)} file, đã chép {len(done)}, cần chép {len(todo)} (mô hình {args.model}).", flush=True)

    # Mô hình tải sẵn vào .cache/models/faster-whisper-<tên> (xem docs/VERIFY.md); không có thì để thư viện tự tải.
    local = os.path.join(ROOT, ".cache", "models", f"faster-whisper-{args.model}")
    model = WhisperModel(
        local if os.path.exists(os.path.join(local, "model.bin")) else args.model,
        device="cpu",
        compute_type="int8",
        cpu_threads=os.cpu_count() or 4,
    )
    pad = np.zeros(8000, dtype=np.float32)  # 0,5 s lặng hai đầu: Whisper nghe từ đơn tốt hơn
    with open(done_path, "a") as fh:
        for i, m in enumerate(todo, 1):
            audio = decode(os.path.join(ROOT, m["file"]))
            audio = np.concatenate([pad, audio, pad])
            segs, _ = model.transcribe(
                audio,
                language="ru",
                beam_size=5,
                condition_on_previous_text=False,
                without_timestamps=True,
                vad_filter=False,
            )
            heard = " ".join(s.text.strip() for s in segs).strip()
            score = score_of(m["text"], heard)
            rec = {"file": m["file"], "heard": heard, "score": score, "md5": file_md5(os.path.join(ROOT, m["file"]))}
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
            fh.flush()
            if i % 100 == 0:
                print(f"  {i}/{len(todo)}", flush=True)


def file_md5(path: str) -> str:
    import hashlib

    return hashlib.md5(open(path, "rb").read()).hexdigest()


def summarize() -> None:
    """Gộp kết quả: lượt medium (nếu có) quyết định cho file lượt small báo lệch."""
    manifest = {m["file"]: m for m in json.load(open(os.path.join(CACHE, "audio-manifest.json")))}
    res = {}
    md5s: dict[str, str] = {}
    for model in ("small", "medium"):
        p = os.path.join(CACHE, f"asr-{model}.jsonl")
        if not os.path.exists(p):
            continue
        for line in open(p):
            r = json.loads(line)
            if r["file"] not in manifest or r.get("md5") != md5s.setdefault(
                r["file"], file_md5(os.path.join(ROOT, r["file"]))
            ):
                continue  # file đã đổi sau lần chép này
            r = {**r, "score": score_of(manifest[r["file"]]["text"], r["heard"])}
            prev = res.get(r["file"])
            # Lượt sau chỉ thay kết quả nếu nghe khớp hơn (Whisper nhỏ hay nghe nhầm từ đơn).
            if prev is None or r["score"] > prev["score"]:
                res[r["file"]] = {**r, "model": model}
    files = {}
    for f, r in sorted(res.items()):
        m = manifest[f]
        ok = r["score"] >= PASS
        key = os.path.splitext(os.path.basename(f))[0]
        entry = {"score": r["score"], "ok": ok}
        if not ok:
            entry["heard"] = r["heard"]
            entry["diff"] = word_diff(ref_norm(m["text"]), norm(r["heard"]))
            entry["text"] = m["text"]
        files[key] = entry
    total = len(files)
    passed = sum(1 for e in files.values() if e["ok"])
    out = {
        "description": "Kết quả kiểm phát âm tự động bằng Whisper (scripts/verify/asr_check.py). "
        f"ok = độ giống văn bản gốc ≥ {PASS}. Khoá = tên file audio giọng máy.",
        "threshold": PASS,
        "checked": total,
        "passed": passed,
        "files": files,
    }
    with open(OUT, "w") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
        fh.write("\n")
    print(f"{passed}/{total} file đạt ({passed / max(total, 1):.1%}).")


if __name__ == "__main__":
    if "--summary" in sys.argv:
        summarize()
    else:
        main()
