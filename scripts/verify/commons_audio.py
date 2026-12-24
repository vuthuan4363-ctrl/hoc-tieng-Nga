"""Lấy bản thu người thật cho từ vựng từ Wikimedia Commons / Lingua Libre (qua liên kết audio
trong dữ liệu Wiktionary của kaikki.org), kiểm từng file rồi chuyển về MP3 32 kbps mono.

  .venv/bin/python scripts/verify/commons_audio.py           # tải, kiểm, chuyển; ghi content/audio/human.json
  .venv/bin/python scripts/verify/commons_audio.py --dry-run # chỉ in thống kê
  .venv/bin/python scripts/verify/commons_audio.py --finalize # không gọi mạng: chỉ dùng file đã tải về
  .venv/bin/python scripts/verify/commons_audio.py --max-files=200 # chia nhiều đợt: mỗi đợt tối đa 200 file
Chạy lại được nhiều lần: giấy phép, file gốc và kết quả kiểm được lưu trong .cache/verify/.

Điều kiện nhận một file (mọi điều kiện đều tự động):
  1. Giấy phép (đọc từ Commons cho TỪNG file): CC0, CC BY hoặc CC BY-SA. Không nhận phạm vi công cộng
     không ghi giấy phép, GFDL đơn thuần hay giấy phép khác.
  2. Trọng âm: mục Wiktionary chứa file này có dạng chuẩn (canonical) đúng bằng trọng âm trong nội dung,
     và file không gắn với một từ đồng tự có trọng âm khác (замо́к / за́мок).
  3. Whisper (small, offline) nghe ra đúng từ đó (độ giống ≥ 0,9 sau chuẩn hoá).
  4. Dài 0,3–4 giây.
Ưu tiên giọng nữ: ước lượng bằng cao độ trung vị (F0, parselmouth/Praat) > 165 Hz. Có file giọng nữ đạt
thì dùng; không có thì dùng giọng nam đạt.

Ghi lại cho từng file: tên file Commons, tác giả, giấy phép, liên kết giấy phép, liên kết nguồn, và việc
đã biến đổi (cắt khoảng lặng, chuẩn hoá âm lượng, chuyển MP3) — yêu cầu của CC BY / CC BY-SA.
"""

import html
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from asr_check import decode, norm, similarity  # noqa: E402
from verify_stress import canon, key  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.path.join(ROOT, ".cache", "verify")
RAW = os.path.join(CACHE, "commons")
OUT_DIR = os.path.join(ROOT, "public", "audio", "human")
HUMAN_JSON = os.path.join(ROOT, "content", "audio", "human.json")
API = "https://commons.wikimedia.org/w/api.php"
# User-Agent theo chính sách của Wikimedia (meta.wikimedia.org/wiki/User-Agent_policy): tên chương trình, thông tin liên
# hệ, thư viện. Thông tin liên hệ lấy từ biến môi trường WIKIMEDIA_CONTACT do chủ dự án tự đặt (URL kho mã); không
# có thì chỉ ghi tên chương trình chung — Wikimedia giới hạn loại này rất gắt.
_CONTACT = os.environ.get("WIKIMEDIA_CONTACT", "").strip()
UA = (
    f"hoc-tieng-nga-content-check/1.0 ({_CONTACT or 'offline build tool'}) "
    f"Python-urllib/{sys.version_info.major}.{sys.version_info.minor}"
)

LICENSE_OK = re.compile(r"^(cc0( 1\.0)?|cc[ -]by([ -]sa)?[ -]\d\.\d( [a-z-]+)?)$", re.I)
FEMALE_F0 = 165.0

# Tải chậm và lịch sự: mọi yêu cầu (API lẫn tải file) cách nhau ít nhất MIN_INTERVAL giây, tức tối đa 1 yêu cầu/giây.
MIN_INTERVAL = 1.0
# Gặp 429 liên tiếp quá số lần này thì dừng đợt chạy (lưu kết quả), chạy lại sau sẽ tiếp tục từ chỗ dừng.
MAX_429_IN_ROW = 5
_last_request = 0.0


class RateLimited(Exception):
    """Máy chủ liên tục trả 429: dừng đợt này, chạy lại sau."""


def _throttle() -> None:
    global _last_request
    wait = _last_request + MIN_INTERVAL - time.monotonic()
    if wait > 0:
        time.sleep(wait)
    _last_request = time.monotonic()


def fetch(url: str) -> bytes:
    """GET tối đa 1 yêu cầu/giây; gặp 429/503 thì chờ ít nhất đúng Retry-After (không có header thì lùi dần) rồi thử
    lại; 429 liên tiếp MAX_429_IN_ROW lần thì dừng đợt (RateLimited)."""
    import urllib.error

    in_row = 0
    for attempt in range(20):
        _throttle()
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503):
                raise
            in_row = in_row + 1 if e.code == 429 else 0
            if in_row >= MAX_429_IN_ROW:
                raise RateLimited(f"{in_row} lần 429 liên tiếp") from e
            ra = e.headers.get("Retry-After")
            try:
                wait = max(float(ra), 1.0) if ra else min(30 * 2**attempt, 900)
            except ValueError:  # Retry-After dạng ngày giờ: chờ mức an toàn
                wait = 120
            print(f"  máy chủ trả {e.code}, chờ {wait:.0f} s theo Retry-After" if ra else
                  f"  máy chủ trả {e.code}, chờ {wait:.0f} s", flush=True)
            time.sleep(wait)
        except OSError:
            if attempt == 19:
                raise
            time.sleep(10)
    raise RuntimeError("không tải được")


def http_json(url: str) -> dict:
    return json.loads(fetch(url))


def download(url: str, path: str) -> None:
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return
    data = fetch(url)
    with open(path + ".part", "wb") as fh:
        fh.write(data)
    os.replace(path + ".part", path)


def strip_html(s: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def commons_meta(titles: list[str], save=None) -> dict[str, dict]:
    """Giấy phép, tác giả, URL tải của từng file (50 file mỗi lần gọi API)."""
    out = {}
    for i in range(0, len(titles), 50):
        batch = titles[i : i + 50]
        q = urllib.parse.urlencode(
            {
                "action": "query",
                "format": "json",
                "prop": "imageinfo",
                "iiprop": "url|extmetadata|size|mime",
                "titles": "|".join(f"File:{t}" for t in batch),
            }
        )
        data = http_json(f"{API}?{q}")
        norm_map = {n["to"]: n["from"] for n in data.get("query", {}).get("normalized", [])}
        for page in data.get("query", {}).get("pages", {}).values():
            title = page.get("title", "")
            orig = norm_map.get(title, title)[len("File:") :]
            info = (page.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata", {})
            val = lambda k: (meta.get(k) or {}).get("value", "")
            out[orig] = {
                "title": title,
                "url": info.get("url"),
                "page": info.get("descriptionurl"),
                "license": strip_html(val("LicenseShortName")),
                "licenseUrl": strip_html(val("LicenseUrl")),
                "author": strip_html(val("Artist")) or strip_html(val("Credit")),
                "mime": info.get("mime"),
            }
        if save:
            save(out)
    return out


def f0_median(path: str) -> float | None:
    import parselmouth

    snd = parselmouth.Sound(path)
    pitch = snd.to_pitch(pitch_floor=75, pitch_ceiling=500)
    import numpy as np

    f = pitch.selected_array["frequency"]
    f = f[f > 0]
    return float(np.median(f)) if len(f) else None


def duration(path: str) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True,
        text=True,
    ).stdout.strip()
    try:
        return float(out)
    except ValueError:
        return 0.0


def to_mp3(src: str, dst: str) -> None:
    """Cắt khoảng lặng hai đầu, chuẩn hoá âm lượng, MP3 32 kbps mono 24 kHz (như audio giọng máy)."""
    trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08"
    af = f"{trim},areverse,{trim},areverse,loudnorm=I=-18:TP=-2:LRA=11,adelay=80|80,apad=pad_dur=0.12"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ac", "1", "-ar", "24000",
         "-codec:a", "libmp3lame", "-b:a", "32k", dst],
        check=True,
    )


def main(dry: bool, finalize: bool = False, max_files: int | None = None) -> None:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    manifest = json.load(open(os.path.join(CACHE, "audio-manifest.json")))
    sounds = json.load(open(os.path.join(CACHE, "sources.json")))["sounds"]

    # Đoạn audio của từ đầu mục (vocab[i].ru), một từ.
    targets = []
    for m in manifest:
        if len(m["text"].split()) != 1:
            continue
        if not any(re.search(r"#vocab\.[^.]+$", s) for s in m["sources"]):
            continue
        targets.append(m)

    picks = {}  # audio key → danh sách file ứng viên
    skipped = {"no_sound": 0, "stress": 0, "homograph": 0}
    for m in targets:
        k = key(m["text"])
        want = canon(m["text"].strip("!?.,"))
        cands = sounds.get(k, [])
        if not cands:
            skipped["no_sound"] += 1
            continue
        by_file: dict[str, set] = {}
        for s in cands:
            by_file.setdefault(s["audio"], set()).add(s["canonical"])
        good = [f for f, cs in by_file.items() if cs == {want}]
        if not good:
            skipped["homograph" if any(want in cs for cs in by_file.values()) else "stress"] += 1
            continue
        akey = os.path.splitext(os.path.basename(m["file"]))[0]
        picks[akey] = {"text": m["text"], "files": good}
    # Thứ tự xử lý: vòng 1 lấy một file cho mỗi từ theo thứ tự bài học (A0 → A2), vòng 2 file thứ hai…
    # Wikimedia giới hạn tốc độ, nên nếu phải dừng giữa chừng thì phần đã xong vẫn dùng được ngay.
    # Trong mỗi từ, file Lingua Libre (LL-…) trước: thu mới hơn, nhiều người thu.
    for p in picks.values():
        p["files"].sort(key=lambda t: (not t.startswith("LL-"), t))
    titles, seen = [], set()
    for rnd in range(max((len(p["files"]) for p in picks.values()), default=0)):
        for p in picks.values():
            if rnd < len(p["files"]) and p["files"][rnd] not in seen:
                seen.add(p["files"][rnd])
                titles.append(p["files"][rnd])
    print(f"{len(targets)} từ đầu mục; có file đúng trọng âm: {len(picks)} ({len(titles)} file); bỏ: {skipped}", flush=True)
    os.makedirs(CACHE, exist_ok=True)
    plan = {"heads": len(targets), "words": len(picks), "files": len(titles), "skipped": skipped}
    json.dump(plan, open(os.path.join(CACHE, "commons-plan.json"), "w"), ensure_ascii=False, indent=1)
    if dry:
        return

    meta_path = os.path.join(CACHE, "commons-meta.json")
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}

    from faster_whisper import WhisperModel

    model_dir = os.path.join(ROOT, ".cache", "models", "faster-whisper-small")
    model = WhisperModel(model_dir, device="cpu", compute_type="int8")
    import numpy as np

    os.makedirs(RAW, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)
    checks_path = os.path.join(CACHE, "commons-checks.json")
    checks = json.load(open(checks_path)) if os.path.exists(checks_path) else {}
    done_now = 0
    try:
        for i, t in enumerate(titles):
            if t in checks:
                continue
            if max_files is not None and done_now >= max_files:
                print(f"  đủ {max_files} file cho đợt này; chạy lại để tải tiếp", flush=True)
                break
            done_now += 1
            _check_one(i, t, titles, picks, meta, meta_path, checks, checks_path, finalize, model, np)
    except RateLimited as e:
        print(f"  dừng đợt: {e}. Đã lưu; chạy lại sau để tiếp tục.", flush=True)
    json.dump(checks, open(checks_path, "w"), ensure_ascii=False, indent=1)
    write_human(picks, checks, meta)
    left = sum(1 for t in titles if t not in checks)
    print(f"Đã kiểm {len(checks)}/{len(titles)} file; còn {left}.", flush=True)


def _check_one(i, t, titles, picks, meta, meta_path, checks, checks_path, finalize, model, np) -> None:
    """Lấy giấy phép (theo lô 50), tải, đo và nghe lại một file; ghi kết quả vào checks[t]."""
    if not finalize and t not in meta:
        # Lấy giấy phép cho 50 file kế tiếp chưa có (một lần gọi API).
        nxt = [x for x in titles[i:] if x not in meta][:50]
        meta.update(commons_meta(nxt))
        json.dump(meta, open(meta_path, "w"), ensure_ascii=False, indent=1)
        # Ghi kết quả tới đây để dừng giữa chừng vẫn dùng được.
        json.dump(checks, open(checks_path, "w"), ensure_ascii=False, indent=1)
        write_human(picks, checks, meta)
        print(f"  đã kiểm {len(checks)}/{len(titles)} file", flush=True)
    raw = os.path.join(RAW, re.sub(r"[^\w.-]", "_", t))
    if finalize and (t not in meta or not os.path.exists(raw)):
        return  # chưa tải: để lần chạy sau
    md = meta.get(t) or {}
    rec = {"license": md.get("license"), "author": md.get("author")}
    if not md.get("url") or not LICENSE_OK.match((md.get("license") or "").strip()):
        rec["reject"] = f"giấy phép «{md.get('license')}»"
        checks[t] = rec
        return
    try:
        download(md["url"], raw)
    except RateLimited:
        raise  # dừng cả đợt, không ghi file này là lỗi
    except Exception as e:
        rec["reject"] = f"tải lỗi: {e}"
        checks[t] = rec
        return
    d = duration(raw)
    rec["duration"] = round(d, 2)
    if not 0.3 <= d <= 4.0:
        rec["reject"] = f"độ dài {d:.1f} s"
        checks[t] = rec
        return
    wav = raw + ".wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-ac", "1", "-ar", "16000", wav], check=True)
    rec["f0"] = f0_median(wav)
    audio = np.concatenate([np.zeros(8000, np.float32), decode(wav), np.zeros(8000, np.float32)])
    segs, _ = model.transcribe(
        audio, language="ru", beam_size=5, without_timestamps=True, condition_on_previous_text=False
    )
    rec["heard"] = " ".join(seg.text.strip() for seg in segs).strip()
    checks[t] = rec
    if len(checks) % 50 == 0:
        json.dump(checks, open(checks_path, "w"), ensure_ascii=False, indent=1)
        print(f"  đã kiểm {len(checks)}/{len(titles)}", flush=True)


def write_human(picks: dict, checks: dict, meta: dict) -> None:
    """Chọn file tốt nhất cho mỗi từ trong số đã kiểm, chuyển MP3, ghi content/audio/human.json."""
    reasons = {"license": 0, "asr": 0, "duration": 0, "download": 0}
    human = json.load(open(HUMAN_JSON))
    commons = {}
    for akey, p in sorted(picks.items()):
        ok = []
        for t in p["files"]:
            if t not in checks:
                continue  # chưa tải / chưa kiểm
            ck = checks[t]
            if ck.get("reject"):
                reasons["license" if "giấy phép" in ck["reject"] else "duration" if "độ dài" in ck["reject"] else "download"] += 1
                continue
            score = similarity(norm(p["text"]), norm(ck.get("heard", "")))
            if score < 0.9:
                reasons["asr"] += 1
                continue
            ok.append((t, ck, score))
        if not ok:
            continue
        # Giọng nữ trước, rồi Whisper nghe khớp nhất, rồi Lingua Libre (thu mới hơn).
        ok.sort(key=lambda x: ((x[1].get("f0") or 0) <= FEMALE_F0, -x[2], not x[0].startswith("LL-")))
        t, ck, score = ok[0]
        md = meta[t]
        to_mp3(os.path.join(RAW, re.sub(r"[^\w.-]", "_", t)), os.path.join(OUT_DIR, f"{akey}.mp3"))
        commons[akey] = {
            "text": p["text"],
            "file": md["title"],
            "source": md["page"],
            "author": md["author"],
            "license": md["license"],
            "licenseUrl": md["licenseUrl"],
            "voice": "female" if (ck.get("f0") or 0) > FEMALE_F0 else "male",
            "f0": round(ck["f0"]) if ck.get("f0") else None,
            "asrScore": round(score, 3),
            "changes": "cắt khoảng lặng hai đầu, chuẩn hoá âm lượng, chuyển MP3 32 kbps mono",
        }
    # Xoá file Commons cũ không còn được chọn.
    for f in os.listdir(OUT_DIR):
        k = f[:-4]
        if f.endswith(".mp3") and k in human.get("commons", {}) and k not in commons:
            os.remove(os.path.join(OUT_DIR, f))
    human["commons"] = commons
    json.dump(human, open(HUMAN_JSON, "w"), ensure_ascii=False, indent=2)
    open(HUMAN_JSON, "a").write("\n")
    fem = sum(1 for v in commons.values() if v["voice"] == "female")
    print(f"Đã nhận {len(commons)} từ ({fem} giọng nữ, {len(commons) - fem} giọng nam). Loại file: {reasons}")


if __name__ == "__main__":
    mf = next((int(a.split("=", 1)[1]) for a in sys.argv if a.startswith("--max-files=")), None)
    main(dry="--dry-run" in sys.argv, finalize="--finalize" in sys.argv, max_files=mf)
