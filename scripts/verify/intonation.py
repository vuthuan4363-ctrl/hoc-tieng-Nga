"""Chỉnh đường cao độ (F0) của câu giọng máy theo mẫu ИК, rồi đo lại và so với mẫu.

  .venv/bin/python scripts/verify/intonation.py           # chỉnh các câu có `ik` trong phần Phát âm, đo, ghi báo cáo
  .venv/bin/python scripts/verify/intonation.py --check   # chỉ đo, không sửa file

Cách làm (lúc build, không chạy trong ứng dụng):
  1. Lấy mốc thời gian từng từ bằng Whisper (word_timestamps, chạy offline); âm tiết mang trọng âm của
     từ tâm ước lượng bằng cách chia đều thời gian của từ theo số nguyên âm.
  2. Dựng đường F0 mẫu theo nửa cung (semitone) so với cao độ trung vị của chính câu đó:
       ИК-1  câu kể:            phần trước tâm ngang, tâm hạ nhẹ, sau tâm thấp.
       ИК-2  hỏi có từ để hỏi,  tâm bắt đầu ở mức giữa rồi hạ mạnh, sau tâm thấp hơn ИК-1.
             mệnh lệnh:
       ИК-3  hỏi có/không:      tâm vọt lên cao (≥ 6 nửa cung), sau tâm hạ xuống dưới mức trước tâm.
       ИК-4  hỏi «А…?»:         tâm thấp, giọng đi lên dần tới cuối câu.
       ИК-5  cảm thán:          lên cao ở từ tâm thứ nhất, giữ cao, hạ xuống sau trọng âm từ tâm thứ hai.
  3. Thay đường F0 bằng Praat (parselmouth, PSOLA), giữ nguyên thời lượng và âm sắc; nén lại MP3 32 kbps.
  4. Đo F0 của file mới và kiểm từng điều kiện của mẫu; câu không đạt được ghi «không đạt» trong báo cáo.

Kết quả: content/_generated/intonation.json (số đo trước / sau từng câu) và phần ngữ điệu của
docs/VERIFY-REPORT.md. File đã chỉnh được nhận ra bằng mã băm, nên chạy lại không chỉnh chồng.
"""

import glob
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import unicodedata

import numpy as np
import parselmouth
from parselmouth.praat import call

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_JSON = os.path.join(ROOT, "content", "_generated", "intonation.json")
VOWELS = set("аеёиоуыэюяАЕЁИОУЫЭЮЯ")
ACUTE = "\u0301"


def md5(path: str) -> str:
    return hashlib.md5(open(path, "rb").read()).hexdigest()


def plain(w: str) -> str:
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(ch for ch in w if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^а-я-]", "", w.replace("ё", "е"))


def stressed_fraction(word: str) -> tuple[float, float]:
    """Vị trí (0..1) của âm tiết mang trọng âm trong từ, chia đều theo số nguyên âm."""
    w = unicodedata.normalize("NFC", word)
    flags = []  # mỗi nguyên âm: có mang trọng âm không
    for i, ch in enumerate(w):
        if ch in VOWELS:
            flags.append(ch in "ёЁ" or (i + 1 < len(w) and w[i + 1] == ACUTE))
    n = max(1, len(flags))
    k = flags.index(True) if True in flags else 0
    return k / n, (k + 1) / n


def words_of(text: str) -> list[tuple[str, bool]]:
    """Các từ của câu kèm cờ «sau từ này có dấu ngắt (, . ! ? —)»."""
    out = []
    for m in re.finditer(r"([А-Яа-яЁё\u0301-]+)([^А-Яа-яЁё\u0301]*)", text):
        out.append((m.group(1), bool(re.search(r"[,.!?;:—]", m.group(2)))))
    return out


def to_wav(src: str, dst: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "22050", dst], check=True)


def to_mp3(src: str, dst: str) -> None:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "22050", "-c:a", "libmp3lame",
         "-b:a", "32k", "-map_metadata", "-1", dst],
        check=True,
    )


def align(model, wav: str, text: str) -> list[dict] | None:
    """Mốc thời gian của từng từ trong câu (khớp từ Whisper nghe được với từ trong văn bản)."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from asr_check import decode  # ffmpeg thay cho PyAV (PyAV bản cài không hợp với faster-whisper)

    segs, _ = model.transcribe(decode(wav), language="ru", beam_size=5, word_timestamps=True,
                               condition_on_previous_text=False, initial_prompt=re.sub(ACUTE, "", text))
    heard = [w for s in segs for w in (s.words or [])]
    want = words_of(text)
    out: list[dict | None] = []
    j = 0
    for w, brk in want:
        p = plain(w)
        found = None
        for k in range(j, min(len(heard), j + 4)):
            h = plain(heard[k].word)
            if h == p or (len(p) > 3 and h[:4] == p[:4]) or (len(p) > 1 and h.endswith(p) and len(h) <= len(p) + 2):
                found = k
                break
        if found is None:
            out.append({"word": w, "start": None, "end": None, "break": brk})
            continue
        out.append({"word": w, "start": heard[found].start, "end": heard[found].end, "break": brk})
        j = found + 1
    # Từ một chữ (в, к, с…) Whisper thường gộp vào từ sau: nội suy mốc thời gian giữa hai từ kề.
    for i, o in enumerate(out):
        if o["start"] is None:
            prev_end = next((out[k]["end"] for k in range(i - 1, -1, -1) if out[k]["start"] is not None), 0.0)
            nxt = next((out[k]["start"] for k in range(i + 1, len(out)) if out[k]["start"] is not None), None)
            if nxt is None or len(plain(o["word"])) > 3:
                return None
            o["start"], o["end"], o["interpolated"] = prev_end, max(prev_end, nxt), True
    return out


def st(f: np.ndarray | float, ref: float):
    return 12 * np.log2(np.asarray(f) / ref)


def syllable(w: dict, t, f0) -> tuple[float, float]:
    """Khoảng thời gian của âm tiết mang trọng âm: chia phần CÓ THANH (F0 > 0) của từ theo số nguyên âm.
    Mốc từ của Whisper hay bắt đầu sớm hơn tiếng nói thật; dùng phần có thanh thì âm tiết rơi đúng chỗ."""
    lo, hi = w["start"], w["end"]
    if t is not None:
        m = (t >= lo) & (t <= hi) & (f0 > 0)
        if m.sum() >= 4:
            lo, hi = float(t[m][0]), float(t[m][-1])
    a, b = stressed_fraction(w["word"])
    return lo + a * (hi - lo), lo + b * (hi - lo)


class Plan:
    """Đường F0 mẫu: danh sách điểm (thời điểm, nửa cung so với trung vị)."""

    def __init__(self, words: list[dict], ik: list[dict], dur: float, t=None, f0=None):
        self.points: list[tuple[float, float]] = []
        self.regions: list[dict] = []  # để kiểm lại: mỗi tâm một vùng
        idx, used = [], 0
        for k in ik:
            p = plain(k["word"])
            i = next(i for i in range(used, len(words)) if plain(words[i]["word"]) == p)
            idx.append(i)
            used = i + 1
        start = words[0]["start"]
        groups = []  # (tâm, các tâm thuộc cùng một ИК-5)
        i = 0
        while i < len(ik):
            if ik[i]["type"] == 5 and i + 1 < len(ik) and ik[i + 1]["type"] == 5:
                groups.append((5, [idx[i], idx[i + 1]]))
                i += 2
            else:
                groups.append((ik[i]["type"], [idx[i]]))
                i += 1
        seg_start = start
        for g, (typ, cs) in enumerate(groups):
            last = cs[-1]
            # Vùng sau tâm kéo tới dấu ngắt đầu tiên sau tâm (hoặc hết câu nếu là cụm cuối).
            end_w = last
            if g + 1 < len(groups):
                while end_w < groups[g + 1][1][0] - 1 and not words[end_w]["break"]:
                    end_w += 1
                seg_end = words[end_w]["end"]
            else:
                end_w = len(words) - 1
                seg_end = words[-1]["end"]
            c = words[cs[0]]
            cs_t, ce_t = syllable(c, t, f0)
            region = {"type": typ, "pre": (seg_start, cs_t), "center": (cs_t, ce_t), "post": (ce_t, seg_end)}
            P = self.points
            final = g + 1 == len(groups)
            if typ == 1:
                P += [(seg_start, 1.0), (cs_t, 0.5), (ce_t, -2.5), (seg_end, -4.5 if final else -2.0)]
            elif typ == 2:
                P += [(seg_start, 0.5), (cs_t, 1.5), (ce_t - 0.3 * (ce_t - cs_t), 0.5), (ce_t, -3.0),
                      (seg_end, -6.0 if final else -3.0)]
            elif typ == 3:
                mid = cs_t + 0.6 * (ce_t - cs_t)
                P += [(seg_start, -0.5), (cs_t, -1.0), (mid, 6.5), (ce_t, 6.0)]
                if seg_end - ce_t > 0.06:
                    P += [(ce_t + min(0.12, (seg_end - ce_t) / 2), 0.0), (seg_end, -3.0 if final else 1.0)]
            elif typ == 4:
                # Âm nhấn hơi thấp, giọng đi lên ở các âm sau (không hạ quá sâu: PSOLA làm méo âm).
                P += [(seg_start, 0.0), (cs_t, -1.0), (ce_t, -1.5), (ce_t + 0.4 * (seg_end - ce_t), 1.5),
                      (seg_end, 4.5)]
            elif typ == 5:
                ds_t, de_t = syllable(words[cs[1]], t, f0)
                P += [(seg_start, 0.0), (cs_t, 0.5), (ce_t, 6.0), (ds_t, 5.0), (de_t, -1.0),
                      (seg_end, -5.0)]
                region["second"] = (ds_t, de_t)
                region["post"] = (de_t, seg_end)
                region["between"] = (ce_t, ds_t)
            self.regions.append(region)
            seg_start = seg_end
        self.dur = dur


def measure(wav: str):
    snd = parselmouth.Sound(wav)
    pitch = snd.to_pitch(time_step=0.005, pitch_floor=90, pitch_ceiling=500)
    t = pitch.xs()
    f = pitch.selected_array["frequency"]
    return t, f


def stat(t, f, lo, hi, ref, how="mean"):
    m = (t >= lo) & (t <= hi) & (f > 0)
    if m.sum() < 2:
        return None
    v = st(f[m], ref)
    return float({"mean": np.mean, "max": np.max, "min": np.min}[how](v)) if how != "last" else float(
        np.mean(v[-max(2, len(v) // 3):]))


def check(t, f, regions, ref) -> tuple[bool, list[str], dict]:
    """So đường F0 đo được với mẫu. Trả về (đạt?, lý do không đạt, số đo)."""
    fails, nums = [], {}
    for r in regions:
        typ = r["type"]
        pre = stat(t, f, *r["pre"], ref)
        cen_max = stat(t, f, *r["center"], ref, "max")
        cen = stat(t, f, *r["center"], ref)
        post = stat(t, f, *r["post"], ref)
        post_last = stat(t, f, *r["post"], ref, "last")
        key = f"ИК-{typ}"
        nums.setdefault(key, []).append(
            {k: (round(v, 1) if v is not None else None) for k, v in
             {"pre": pre, "center": cen, "centerMax": cen_max, "post": post, "end": post_last}.items()}
        )
        if typ in (1, 2):
            need = 2.0 if typ == 1 else 3.0
            if cen is None:
                fails.append(f"{key}: không đo được F0 ở âm nhấn")
            elif post is not None and cen - post < need:
                fails.append(f"{key}: sau tâm chỉ hạ {cen - post:.1f} nửa cung (cần ≥ {need})")
            if pre is not None and cen_max is not None and cen_max - pre > 3.0:
                fails.append(f"{key}: âm nhấn cao hơn phần trước {cen_max - pre:.1f} nửa cung (nghe như ИК-3)")
        elif typ == 3:
            base = pre if pre is not None else 0.0
            if cen_max is None or cen_max - base < 4.0:
                fails.append(f"{key}: âm nhấn chỉ lên {0 if cen_max is None else cen_max - base:.1f} nửa cung (cần ≥ 4)")
            if post is not None and cen_max is not None and cen_max - post < 3.0:
                fails.append(f"{key}: sau tâm không hạ đủ ({cen_max - post:.1f} nửa cung, cần ≥ 3)")
        elif typ == 4:
            low = stat(t, f, *r["center"], ref, "min")
            if low is None or post_last is None or post_last - low < 3.0:
                fails.append(f"{key}: cuối câu không đi lên đủ (cần ≥ 3 nửa cung so với âm nhấn)")
        elif typ == 5:
            base = pre if pre is not None else 0.0
            between = stat(t, f, *r["between"], ref) if r["between"][1] - r["between"][0] > 0.03 else cen_max
            sec = stat(t, f, *r["second"], ref, "max")
            if cen_max is None or cen_max - base < 3.0:
                fails.append(f"{key}: từ tâm thứ nhất chỉ lên {0 if cen_max is None else cen_max - base:.1f} nửa cung (cần ≥ 3)")
            if between is not None and between < 2.0:
                fails.append(f"{key}: giữa hai tâm không giữ được giọng cao ({between:.1f} nửa cung, cần ≥ 2)")
            if sec is not None and post is not None and sec - post < 3.0 and r["post"][1] - r["post"][0] > 0.08:
                fails.append(f"{key}: sau tâm thứ hai không hạ đủ ({sec - post:.1f} nửa cung, cần ≥ 3)")
            nums[key][-1]["between"] = round(between, 1) if between is not None else None
    return not fails, fails, nums


def resynth(wav_in: str, wav_out: str, plan: Plan, ref: float, scale: float = 1.0) -> None:
    snd = parselmouth.Sound(wav_in)
    manip = call(snd, "To Manipulation", 0.01, 75, 600)
    tier = call("Create PitchTier", "target", snd.xmin, snd.xmax)
    for tt, s in plan.points:
        call(tier, "Add point", float(tt), float(ref * 2 ** (scale * s / 12)))
    call([tier, manip], "Replace pitch tier")
    out = call(manip, "Get resynthesis (overlap-add)")
    out.save(wav_out, "WAV")


def main(only_check: bool) -> int:
    manifest = {(m["text"]): m for m in json.load(open(os.path.join(ROOT, ".cache", "verify", "audio-manifest.json")))}
    prev = json.load(open(OUT_JSON)) if os.path.exists(OUT_JSON) else {"items": {}}
    items = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content", "*", "*", "unit.json"))):
        u = json.load(open(f))
        for d in u["pronunciation"]["drill"]:
            if d.get("ik"):
                items.append((u["id"], d))
    from faster_whisper import WhisperModel

    model = WhisperModel(os.path.join(ROOT, ".cache", "models", "faster-whisper-small"), device="cpu",
                         compute_type="int8")
    result = {"items": {}}
    for uid, d in items:
        m = manifest.get(d["ru"])
        if not m:
            print(f"thiếu audio: {d['ru']}", file=sys.stderr)
            return 1
        mp3 = os.path.join(ROOT, m["file"])
        key = os.path.splitext(os.path.basename(mp3))[0]
        old = prev["items"].get(key, {})
        with tempfile.TemporaryDirectory() as tmp:
            src = os.path.join(tmp, "src.wav")
            to_wav(mp3, src)
            done = old.get("outMd5") == md5(mp3) and old.get("text") == d["ru"] and old.get("ik") == d["ik"]
            if done and not only_check:
                # Đã chỉnh (hoặc đã thử và giữ bản gốc) cho đúng file này: giữ kết quả cũ.
                result["items"][key] = old
                print(("✓" if old["ok"] else "✗") + f" {d['ru']}  (đã có) " + "; ".join(old["fails"]))
                continue
            words = align(model, src, d["ru"])
            entry = {"unit": uid, "text": d["ru"], "ik": d["ik"], "file": m["file"]}
            if words is None:
                entry.update(ok=False, fails=["Whisper không nghe ra đủ từ để định mốc thời gian"])
                result["items"][key] = entry
                print(f"✗ {d['ru']}: không định được mốc thời gian")
                continue
            t, f0 = measure(src)
            if done:
                ref = old["refHz"]
                entry["before"] = old.get("before")
            else:
                voiced = f0[f0 > 0]
                ref = float(np.median(voiced))
            dur = parselmouth.Sound(src).xmax
            plan = Plan(words, d["ik"], dur, t, f0)
            ok0, fails0, nums0 = check(t, f0, plan.regions, ref)
            if not done:
                entry["before"] = {"ok": ok0, "fails": fails0, "measure": nums0}
            if not done and not only_check and ok0:
                # Đã đạt mẫu ngay từ đầu: giữ nguyên audio gốc, không chỉnh.
                ok, fails, nums = ok0, fails0, nums0
                entry["outMd5"] = md5(mp3)
            elif not done and not only_check:
                from asr_check import decode, norm, similarity

                # Whisper viết theo âm nghe được (э́то → «эта»): gộp nguyên âm bị giảm ở cả hai bên trước khi so.
                fold = lambda x: norm(x).translate(str.maketrans("оея", "аии"))
                out = os.path.join(tmp, "out.wav")
                tries = []
                # Thử mức chỉnh mạnh trước; chỉnh quá xa giọng gốc thì PSOLA làm méo âm, nên thử nhẹ dần.
                for scale in (1.0, 0.8, 0.65):
                    resynth(src, out, plan, ref, scale)
                    t2, f2 = measure(out)
                    ok, fails, nums = check(t2, f2, plan.regions, ref)
                    segs, _ = model.transcribe(decode(out), language="ru", beam_size=5,
                                               condition_on_previous_text=False)
                    heard = " ".join(x.text.strip() for x in segs)
                    score = round(similarity(fold(d["ru"]), fold(heard)), 3)
                    if score < 0.9:
                        ok = False
                        fails = fails + [f"sau khi chỉnh, Whisper nghe thành «{heard}»"]
                    tries.append({"scale": scale, "ok": ok, "fails": fails, "measure": nums, "asr": score})
                    if ok:
                        break
                best = tries[-1]
                entry["tries"] = tries
                ok, fails, nums = best["ok"], best["fails"], best["measure"]
                if ok:
                    to_mp3(out, mp3)
                    entry["scale"] = best["scale"]
                    entry["asrAfter"] = best["asr"]
                else:
                    # Không đạt ở mọi mức: giữ nguyên audio gốc và báo.
                    ok, fails, nums = ok0, fails0 + ["chỉnh không đạt, giữ audio gốc"], nums0
                entry["outMd5"] = md5(mp3)
            else:
                ok, fails, nums = ok0, fails0, nums0
                if done:
                    entry["outMd5"] = old["outMd5"]
            entry.update(refHz=round(ref, 1), ok=ok, fails=fails, measure=nums,
                         words=[{"word": w["word"], "start": round(w["start"], 2), "end": round(w["end"], 2)}
                                for w in words])
            result["items"][key] = entry
            print(("✓" if ok else "✗") + f" {d['ru']}  " + "; ".join(fails))
    n = len(result["items"])
    good = sum(1 for e in result["items"].values() if e["ok"])
    before = sum(1 for e in result["items"].values() if (e.get("before") or {}).get("ok"))
    result["stats"] = {"sentences": n, "passBefore": before, "passAfter": good}
    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    json.dump(result, open(OUT_JSON, "w"), ensure_ascii=False, indent=1)
    open(OUT_JSON, "a").write("\n")
    print(f"{n} câu: đạt mẫu trước khi chỉnh {before}, sau khi chỉnh {good}.")
    return 0


if __name__ == "__main__":
    sys.exit(main("--check" in sys.argv))
