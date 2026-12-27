"""Ghi phần audio của docs/VERIFY-REPORT.md (sau dấu mốc <!-- verify:audio -->):
kiểm phát âm bằng Whisper, ngữ điệu ИК, bản thu người thật từ Commons.

  python3 scripts/verify/report_audio.py

Đọc content/audio/asr.json, content/_generated/intonation.json, content/audio/human.json và các file kết quả trong
.cache/verify/ (nếu có). Phần trọng âm phía trên dấu mốc do verify_stress.py ghi, không bị đụng tới.
"""

import json
import os
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REPORT = os.path.join(ROOT, "docs", "VERIFY-REPORT.md")
MARK = "<!-- verify:audio -->"
CROSS_MARK = "<!-- verify:cross -->"
CACHE = os.path.join(ROOT, ".cache", "verify")


def load(rel: str):
    p = os.path.join(ROOT, rel)
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else None


def pct(a: int, b: int) -> str:
    return f"{100 * a / b:.1f} %" if b else "—"


def main() -> None:
    asr = load("content/audio/asr.json")
    ik = load("content/_generated/intonation.json")
    human = load("content/audio/human.json") or {}
    manifest = load(".cache/verify/audio-manifest.json") or []
    checks = load(".cache/verify/commons-checks.json") or {}
    L = [MARK, "", "## 3. Phát âm audio giọng máy (Whisper, chạy offline)", ""]
    if not asr:
        L += ["Chưa chạy (`scripts/verify/asr_check.py`).", ""]
    else:
        files = asr["files"]
        bad = {k: v for k, v in files.items() if not v["ok"]}
        level = Counter()
        bad_level = Counter()
        lvl_of = {os.path.splitext(os.path.basename(m["file"]))[0]: m["file"].split("/")[2] for m in manifest}
        for k in files:
            level[lvl_of.get(k, "?")] += 1
        for k in bad:
            bad_level[lvl_of.get(k, "?")] += 1
        L += [
            "Mỗi file giọng máy được Whisper `small` chép lại; file lệch được nghe lại bằng `medium`, lấy kết quả tốt hơn. "
            f"Đạt khi văn bản chép lại giống văn bản gốc ≥ {round(asr['threshold'] * 100)} % (bỏ trọng âm, dấu câu, "
            "hoa/thường, е/ё; số Whisper viết bằng chữ số được đổi lại thành từ). Những khác biệt chỉ có trên chữ viết, "
            "không nghe ra được, cũng được bỏ qua: nguyên âm không nhấn bị giảm (мы́ло nghe như «мыла»), phụ âm hữu thanh "
            "cuối từ (код = кот). Phần phiên âm trong ngoặc vuông («вода́ [вада́]») được giọng máy đọc thành tiếng nên so "
            "như từ lặp lại; ghi chú tiếng Việt trong ngoặc tròn không được đọc nên bỏ khỏi văn bản gốc.",
            "",
            "| Nhóm | File | Đạt | Tỉ lệ |",
            "| --- | ---: | ---: | ---: |",
        ]
        for g in sorted(level):
            L.append(f"| {g} | {level[g]} | {level[g] - bad_level[g]} | {pct(level[g] - bad_level[g], level[g])} |")
        L.append(f"| **Tổng** | **{len(files)}** | **{len(files) - len(bad)}** | **{pct(len(files) - len(bad), len(files))}** |")
        L += [
            "",
            f"### File Whisper vẫn nghe lệch ({len(bad)})",
            "",
            "Được đánh dấu ở `#/admin/audio` (bộ lọc «Máy báo lệch»). Phần lớn là từ đơn ngắn — Whisper nghe từ rời "
            "kém hơn câu, nên lệch không có nghĩa chắc chắn là đọc sai; cần người nghe hoặc thay bằng bản thu người "
            "thật.",
            "",
        ]
        if bad:
            L += ["| Văn bản | Whisper nghe được | Độ giống | File |", "| --- | --- | ---: | --- |"]
            for k, v in sorted(bad.items(), key=lambda kv: kv[1]["score"]):
                heard = (v.get("heard") or "").replace("|", "/")
                L.append(f"| {v.get('text', '')} | {heard} | {v['score']:.2f} | `{k}.mp3` |")
            L.append("")
    L += ["## 4. Ngữ điệu ИК (Praat / parselmouth)", ""]
    if not ik:
        L += ["Chưa chạy (`npm run verify:intonation`).", ""]
    else:
        st = ik["stats"]
        L += [
            "Câu luyện ngữ điệu (trường `ik` trong phần Phát âm) được chỉnh đường cao độ theo mẫu ИК rồi đo lại. "
            f"**{st['passBefore']} / {st['sentences']}** câu đạt mẫu trước khi chỉnh, "
            f"**{st['passAfter']} / {st['sentences']}** sau khi chỉnh.",
            "",
            "| Unit | Câu | ИК | Trước | Sau | Ghi chú |",
            "| --- | --- | --- | :-: | :-: | --- |",
        ]
        for e in ik["items"].values():
            kinds = ", ".join(f"ИК-{k['type']} ({k['word']})" for k in e["ik"])
            before = "✓" if (e.get("before") or {}).get("ok") else "✗"
            after = "✓" if e["ok"] else "✗"
            note = "; ".join(e["fails"]) if not e["ok"] else (f"chỉnh {round(e['scale'] * 100)} %" if e.get("scale") else "đạt sẵn, giữ audio gốc")
            L.append(f"| {e['unit']} | {e['text']} | {kinds} | {before} | {after} | {note} |")
        L.append("")
    L += ["## 5. Bản thu người thật (Wikimedia Commons / Lingua Libre)", ""]
    commons = human.get("commons") or {}
    heads = sum(1 for m in manifest if len(m["text"].split()) == 1 and any("#vocab." in s for s in m["sources"]))
    rej = Counter()
    for c in checks.values():
        if c.get("reject"):
            r = c["reject"]
            rej["giấy phép không thuộc CC0 / CC BY / CC BY-SA" if "giấy phép" in r else "độ dài ngoài 0,3–4 s" if "độ dài" in r else "tải lỗi"] += 1
    fem = sum(1 for v in commons.values() if v.get("voice") == "female")
    lic = Counter(v["license"] for v in commons.values())
    plan_path = os.path.join(CACHE, "commons-plan.json")
    plan = json.load(open(plan_path)) if os.path.exists(plan_path) else {}
    meta_n = len(json.load(open(os.path.join(CACHE, "commons-meta.json")))) if os.path.exists(os.path.join(CACHE, "commons-meta.json")) else 0
    cand = (
        f"Có bản thu trên Wiktionary với đúng trọng âm của nội dung: {plan['words']} từ ({plan['files']} file ứng viên); "
        f"bỏ qua: {', '.join(f'{k} {v}' for k, v in plan['skipped'].items())} (no_sound = mục từ không có audio, stress = "
        "audio của dạng khác trọng âm, homograph = từ đồng tự khác trọng âm). "
        if plan
        else ""
    )
    L += [
        f"Từ đầu mục một từ có audio giọng máy: {heads}. {cand}Đã lấy tác giả và giấy phép của {meta_n} file; "
        f"file đã tải và kiểm: {len(checks)}. "
        f"**Đã thay giọng máy bằng bản thu người thật: {len(commons)} từ** ({fem} giọng nữ, {len(commons) - fem} giọng nam; "
        "ưu tiên giọng nữ khi có).",
        "",
        "Điều kiện nhận: giấy phép từng file là CC0 / CC BY / CC BY-SA; mục Wiktionary chứa file có đúng trọng âm của "
        "nội dung (không nhận file của từ đồng tự khác trọng âm); Whisper nghe đúng từ; dài 0,3–4 giây. Tác giả, giấy "
        "phép, nguồn của từng file: `content/audio/human.json` (mục `commons`) và trang «Giới thiệu & bản quyền».",
        "",
    ]
    if lic:
        L += ["| Giấy phép | Số file |", "| --- | ---: |"] + [f"| {k} | {v} |" for k, v in lic.most_common()] + [""]
    if rej:
        L += ["File bị loại: " + "; ".join(f"{k}: {v}" for k, v in rej.most_common()) + ".", ""]
    remaining = plan.get("files", 0) - len(checks)
    if remaining > 0:
        L += [
            f"Còn {remaining} file ứng viên chưa tải được: máy chủ upload.wikimedia.org trả lời 429 (quá giới hạn tốc độ) "
            "cho mọi lần tải trong phiên chạy, nên app vẫn dùng giọng máy cho các từ này (xem `docs/QUESTIONS.md` mục 15). "
            "Chạy tiếp bằng `npm run verify:commons`.",
            "",
        ]
    existing = open(REPORT, encoding="utf-8").read() if os.path.exists(REPORT) else ""
    head = existing[: existing.index(MARK)] if MARK in existing else existing.rstrip() + "\n\n"
    # Phần kiểm chéo câu (report_cross.py) nằm sau dấu mốc riêng: giữ nguyên.
    tail = "\n" + existing[existing.index(CROSS_MARK) :] if CROSS_MARK in existing else ""
    open(REPORT, "w", encoding="utf-8").write(head + "\n".join(L).rstrip() + "\n" + tail)


if __name__ == "__main__":
    main()
