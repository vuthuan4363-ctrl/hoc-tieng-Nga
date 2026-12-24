"""Đối chiếu trọng âm mọi từ trong nội dung với hai nguồn mở.

Nguồn (chỉ dùng để đối chiếu, không chép vào ứng dụng; xem CREDITS.md):
  - OpenRussian (CC BY-SA 4.0): github.com/Badestrand/russian-dictionary — nouns/verbs/adjectives/others.csv
  - Wiktionary tiếng Anh, mục tiếng Nga, trích bằng wiktextract (kaikki.org, CC BY-SA 4.0 / GFDL)

Các bước (npm run verify:stress gọi đủ):
  1. index   — đọc hai nguồn, chỉ giữ các dạng có trong nội dung → .cache/verify/sources.json
  2. check   — phân loại từng dạng viết; ghi content/_generated/stress-verify.json và docs/VERIFY-REPORT.md
  3. --apply — sửa trong file nội dung những từ mà mọi nguồn có từ đó đều thống nhất một trọng âm khác

Quy tắc phân loại một dạng viết (ví dụ «кни́гу»), so theo khoá không dấu «книгу»:
  verified  — trọng âm của nội dung có trong CẢ HAI nguồn
  one       — chỉ một nguồn có khoá này, và nguồn đó có trọng âm của nội dung
  variant   — hai nguồn đều có khoá nhưng không cùng trọng âm; nội dung khớp một nguồn → biến thể, dạy cả hai
  fixed     — không nguồn nào có trọng âm của nội dung, mọi nguồn có khoá đều chỉ có MỘT trọng âm và trùng nhau
              → sửa theo nguồn (--apply)
  suspect   — không nguồn nào có trọng âm của nội dung, nguồn không thống nhất hoặc có nhiều trọng âm
              (từ đồng tự khác nghĩa) → không tự sửa, liệt kê trong báo cáo
  unknown   — không nguồn nào có khoá này (tên riêng, từ ghép hiếm…)
Từ một âm tiết và từ có ё (trọng âm luôn ở ё) không cần dấu nên không xét.
"""

import csv
import json
import os
import re
import sys
import unicodedata
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.path.join(ROOT, ".cache", "verify")
OR_DIR = os.path.join(CACHE, "russian-dictionary")
WK_FILE = os.path.join(CACHE, "kaikki-ru.jsonl")
SOURCES = os.path.join(CACHE, "sources.json")
RESULT = os.path.join(ROOT, "content", "_generated", "stress-verify.json")
REPORT = os.path.join(ROOT, "docs", "VERIFY-REPORT.md")
# Nhật ký mọi lần đã sửa theo nguồn (để báo cáo vẫn liệt kê sau khi nội dung đã đúng).
FIXLOG = os.path.join(ROOT, "content", "_generated", "stress-fixes.json")

ACUTE = "\u0301"
GRAVE = "\u0300"
VOWELS = set("аеёиоуыэюяАЕЁИОУЫЭЮЯ")
CASES = ["nominative", "genitive", "dative", "accusative", "instrumental", "prepositional"]
OR_CASES = ["nom", "gen", "dat", "acc", "inst", "prep"]


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s)


def key(s: str) -> str:
    """Khoá tra: chữ thường, bỏ dấu, ё → е (giống lookupKey ở src/lib/russian.ts)."""
    d = unicodedata.normalize("NFD", s.lower())
    d = d.replace("е\u0308", "е")  # ё = е + U+0308 ở dạng NFD
    d = "".join(ch for ch in d if ch not in (ACUTE, GRAVE))
    return nfc(d)


def canon(s: str) -> str | None:
    """Dạng chuẩn để so: chữ thường, giữ dấu nặng (U+0301) và ё, bỏ dấu phụ (U+0300).
    Từ một âm tiết: bỏ dấu. Trả None nếu không phải một từ Kirin."""
    s = nfc(s.strip().lower()).replace(GRAVE, "")
    if not s or not re.fullmatch(r"[а-яё\u0301-]+", s):
        return None
    s = nfc(s)
    # ё đã mang trọng âm: bỏ dấu nặng thừa đứng sau ё.
    s = s.replace("ё" + ACUTE, "ё")
    if sum(ch in VOWELS for ch in s) <= 1:
        s = s.replace(ACUTE, "")
    return s


def needs_check(c: str) -> bool:
    """Chỉ xét từ ≥ 2 âm tiết không có ё (ё tự mang trọng âm)."""
    return sum(ch in VOWELS for ch in c) >= 2 and "ё" not in c


def from_apostrophe(s: str) -> list[str]:
    """OpenRussian đánh trọng âm bằng ' sau nguyên âm; hai dấu ' = hai cách nhấn đều đúng."""
    s = s.strip()
    marks = [i for i, ch in enumerate(s) if ch == "'"]
    if len(marks) <= 1:
        return [s.replace("'", ACUTE)]
    out = []
    for keep in marks:
        out.append("".join(ACUTE if (ch == "'" and i == keep) else ("" if ch == "'" else ch) for i, ch in enumerate(s)))
    return out


# ---------------------------------------------------------------- 1. index


def build_index() -> None:
    data = json.load(open(os.path.join(CACHE, "stressed.json")))
    wanted = {v["key"] for v in data["words"].values()}
    lemma_keys = {key(c["ru"]) for c in data["cases"]}
    # forms[nguồn][khoá][dạng có trọng âm] = tập khoá từ gốc (lemma) có dạng này
    forms = {"or": defaultdict(lambda: defaultdict(set)), "wk": defaultdict(lambda: defaultdict(set))}
    paradigms = {"or": defaultdict(lambda: defaultdict(set)), "wk": defaultdict(lambda: defaultdict(set))}

    def add(src: str, raw: str, lemma: str) -> None:
        for part in re.split(r"[,;/]| или ", raw):
            for v in from_apostrophe(part) if src == "or" else [part]:
                c = canon(v.replace("*", "").replace("(", "").replace(")", ""))
                # Dạng không đánh trọng âm (tiêu đề mục từ) không cho biết gì về trọng âm: bỏ.
                if c and needs_check(c) and ACUTE not in c:
                    continue
                if c and key(c) in wanted:
                    forms[src][key(c)][c].add(lemma)

    # OpenRussian
    n_or = 0
    for name in ("nouns", "verbs", "adjectives", "others"):
        with open(os.path.join(OR_DIR, f"{name}.csv"), encoding="utf-8") as fh:
            for row in csv.DictReader(fh, delimiter="\t"):
                n_or += 1
                lemma = key(row.get("bare") or "")
                for col, val in row.items():
                    if not val or not col or isinstance(val, list) or col in ("bare",) or col.startswith("translations") or col in (
                        "gender", "partner", "animate", "indeclinable", "sg_only", "pl_only",
                        "aspect", "comparative_type",
                    ):
                        continue
                    if "'" in val or re.search(r"[а-яё]", val):
                        add("or", val, lemma)
                if name == "nouns" and row.get("accented"):
                    lk = key(row["accented"].replace("'", ""))
                    if lk in lemma_keys:
                        for num in ("sg", "pl"):
                            for ci, cs in enumerate(OR_CASES):
                                for v in re.split(r"[,;]", row.get(f"{num}_{cs}") or ""):
                                    for vv in from_apostrophe(v):
                                        c = canon(vv)
                                        if c:
                                            paradigms["or"][lk][f"{num}{ci}"].add(c)

    # Wiktionary (kaikki)
    sounds = {}
    n_wk = 0
    with open(WK_FILE, encoding="utf-8") as fh:
        for line in fh:
            e = json.loads(line)
            if e.get("lang_code") != "ru":
                continue
            n_wk += 1
            word = e.get("word", "")
            wk = key(word)
            # Mục «dạng của…» (form_of) thuộc về từ gốc mà nó trỏ tới.
            targets = {key(t["word"]) for sn in e.get("senses", []) for t in sn.get("form_of", []) if t.get("word")}
            lemma = next(iter(targets)) if len(targets) == 1 else wk
            add("wk", word, lemma)
            for f in e.get("forms", []):
                tags = set(f.get("tags", []))
                if tags & {"romanization", "table-tags", "inflection-template", "class", "transliteration"}:
                    continue
                add("wk", f.get("form", ""), wk)
                if e.get("pos") == "noun" and wk in lemma_keys:
                    num = "sg" if "singular" in tags else "pl" if "plural" in tags else None
                    for ci, cs in enumerate(CASES):
                        if num and cs in tags:
                            c = canon(f.get("form", ""))
                            if c:
                                paradigms["wk"][wk][f"{num}{ci}"].add(c)
            if wk in wanted:
                canonical = next(
                    (canon(f["form"]) for f in e.get("forms", []) if "canonical" in f.get("tags", [])),
                    canon(word),
                )
                for s in e.get("sounds", []):
                    if s.get("mp3_url") or s.get("ogg_url"):
                        sounds.setdefault(wk, []).append(
                            {
                                "word": word,
                                "canonical": canonical,
                                "pos": e.get("pos"),
                                "audio": s.get("audio"),
                                "mp3": s.get("mp3_url"),
                                "ogg": s.get("ogg_url"),
                                "tags": s.get("tags", []),
                            }
                        )

    out = {
        "counts": {"openrussian_rows": n_or, "wiktionary_entries": n_wk},
        "forms": {s: {k: {f: sorted(l) for f, l in v.items()} for k, v in forms[s].items()} for s in forms},
        "paradigms": {s: {k: {c: sorted(v) for c, v in p.items()} for k, p in paradigms[s].items()} for s in paradigms},
        "sounds": sounds,
    }
    json.dump(out, open(SOURCES, "w"), ensure_ascii=False)
    print(f"OpenRussian {n_or} dòng, Wiktionary {n_wk} mục; khớp khoá: OR {len(forms['or'])}, WK {len(forms['wk'])} / {len(wanted)}; audio cho {len(sounds)} khoá.")


# ---------------------------------------------------------------- 2. check


def classify(c: str, s_or: set, s_wk: set) -> tuple[str, str | None]:
    """Trả (loại, trọng âm đề xuất nếu cần sửa)."""
    in_or, in_wk = c in s_or, c in s_wk
    if in_or and in_wk:
        return "verified", None
    if s_or and s_wk:
        if in_or or in_wk:
            # Nguồn khớp biết mọi trọng âm mà nguồn kia biết → nguồn kia chỉ thiếu một từ đồng tự
            # (Ка́ти tên riêng / кати́ mệnh lệnh): coi là khớp. Còn lại là hai nguồn mâu thuẫn thật.
            have, other = (s_or, s_wk) if in_or else (s_wk, s_or)
            if other <= have:
                return "homograph", None
            return "variant", None
        if len(s_or) == 1 and s_or == s_wk:
            return "fixed", next(iter(s_or))
        return "suspect", None
    only = s_or or s_wk
    if not only:
        return "unknown", None
    if c in only:
        return "one", None
    if len(only) == 1:
        return "fixed", next(iter(only))
    return "suspect", None


def same_lemma_conflict(c: str, l_or: dict, l_wk: dict) -> bool:
    """Có từ gốc nào mà hai nguồn ghi trọng âm khác nhau không (biến thể thật, ví dụ тво́рог / творо́г)?"""
    by_lemma = defaultdict(lambda: {"or": set(), "wk": set()})
    for src, lf in (("or", l_or), ("wk", l_wk)):
        for f, lemmas in lf.items():
            for lm in lemmas:
                by_lemma[lm][src].add(f)
    return any(v["or"] and v["wk"] and v["or"] != v["wk"] and c in (v["or"] | v["wk"]) for v in by_lemma.values())


def check(apply: bool) -> None:
    data = json.load(open(os.path.join(CACHE, "stressed.json")))
    src = json.load(open(SOURCES))
    F = src["forms"]
    words = {}
    stats = defaultdict(int)
    fixes = {}
    for written, info in data["words"].items():
        c = canon(written)
        if not c or not needs_check(c) or "-" in c or (len(written) > 1 and written.isupper()):
            continue
        if ACUTE not in c:
            # Từ ≥ 2 âm tiết không dấu chỉ được phép sau не́ / на́ (не́ было) hoặc hư từ (надо мной);
            # validate:content đã kiểm chỗ này.
            stats["unmarked"] += 1
            continue
        k = key(c)
        l_or, l_wk = F["or"].get(k, {}), F["wk"].get(k, {})
        s_or, s_wk = set(l_or), set(l_wk)
        kind, fix = classify(c, s_or, s_wk)
        if kind == "variant" and not same_lemma_conflict(c, l_or, l_wk):
            # Hai nguồn chỉ khác nhau ở các từ gốc khác nhau (на́шей của наш / наше́й của наши́ть):
            # là từ đồng tự, không phải biến thể trọng âm.
            kind = "homograph"
        if kind in ("fixed", "suspect", "unknown") and info["normal"] == 0:
            # Chỉ xuất hiện ở lựa chọn sai, bẫy hoặc từ cần sửa của bài «sửa lỗi»: dạng sai có chủ đích.
            # Trừ khi bài không nói về trọng âm (sai vì cách, vì đuôi…): khi đó trọng âm vẫn phải đúng.
            if kind != "fixed" or info["stressTopic"]:
                kind, fix = "distractor", None
        elif kind == "fixed" and info["quoted"] == info["normal"] and info["wrong"] == 0:
            # Chỉ xuất hiện trong «…»: có thể là cách đọc sai được nêu để cảnh báo → xem tay.
            kind, fix = "quoted", None
        stats[kind] += 1
        rec = {"kind": kind, "or": sorted(s_or), "wk": sorted(s_wk), "where": (info["where"] or info["wrongWhere"])[:3]}
        if fix:
            rec["fix"] = fix
            fixes[written] = fix
        words[written] = rec

    # Bảng 6 cách: so từng ô với ô cùng cách, cùng số của nguồn.
    case_rows = []
    cstats = defaultdict(int)
    for t in data["cases"]:
        lk = key(t["ru"])
        p_or = src["paradigms"]["or"].get(lk, {})
        p_wk = src["paradigms"]["wk"].get(lk, {})
        for num in ("sg", "pl"):
            for ci, form in enumerate(t.get(num) or []):
                cell = f"{num}{ci}"
                s_or, s_wk = set(p_or.get(cell, [])), set(p_wk.get(cell, []))
                cands = [canon(x) for x in re.split(r"\s*[,/]\s*", form)]
                # Nguồn đôi khi viết е́ thay cho ё (OpenRussian: те́тей): cùng vị trí trọng âm, coi là khớp.
                yo = lambda x, ss: x in ss or ("ё" in x and x.replace("ё", "е\u0301") in ss)
                ok_or = any(yo(x, s_or) for x in cands)
                ok_wk = any(yo(x, s_wk) for x in cands)
                if ok_or and ok_wk:
                    kind = "verified"
                elif ok_wk or ok_or:
                    kind = "one" if not (s_or and s_wk) else "variant"
                elif not s_or and not s_wk:
                    # Không nguồn nào có bảng của từ này (де́ти nằm trong bảng của ребёнок):
                    # dùng kết quả đối chiếu dạng viết ở phần 1.
                    w = words.get(nfc(form))
                    kind = w["kind"] if w and w["kind"] in ("verified", "homograph", "one") else "unknown"
                    kind = "verified" if kind == "homograph" else kind
                else:
                    kind = "suspect"
                cstats[kind] += 1
                if kind != "verified":
                    case_rows.append(
                        {"id": t["id"], "file": t["file"], "cell": cell, "form": form, "kind": kind,
                         "or": sorted(s_or), "wk": sorted(s_wk)}
                    )

    if apply and fixes:
        apply_fixes(fixes)
        log = json.load(open(FIXLOG)) if os.path.exists(FIXLOG) else []
        for w, new in sorted(fixes.items()):
            r = words[w]
            log.append({"before": w, "after": new, "or": r["or"], "wk": r["wk"], "where": r["where"][:3]})
        json.dump(log, open(FIXLOG, "w"), ensure_ascii=False, indent=1)

    json.dump(
        {
            "description": "Kết quả đối chiếu trọng âm tự động (scripts/verify/verify_stress.py). "
            "Khoá = dạng viết trong nội dung. kind: verified | one | variant | fixed | suspect | unknown.",
            "sources": src["counts"],
            "stats": dict(stats),
            "caseStats": dict(cstats),
            "words": {w: {"kind": r["kind"], **({"alt": sorted(set(r["or"]) | set(r["wk"]))} if r["kind"] == "variant" else {})}
                      for w, r in sorted(words.items())},
            "caseIssues": case_rows,
        },
        open(RESULT, "w"),
        ensure_ascii=False,
        indent=1,
    )
    write_report(words, stats, cstats, case_rows, src["counts"], applied=apply)
    total = sum(stats.values())
    print(
        f"{total} dạng viết ≥ 2 âm tiết: "
        + ", ".join(f"{k} {v}" for k, v in sorted(stats.items()))
        + f"; bảng cách: " + ", ".join(f"{k} {v}" for k, v in sorted(cstats.items()))
    )


def apply_fixes(fixes: dict[str, str]) -> None:
    """Thay nguyên từ (giữ chữ hoa đầu từ) trong mọi file JSON nội dung."""
    def restore_case(orig: str, new: str) -> str:
        return new[0].upper() + new[1:] if orig[:1].isupper() else new

    pats = {w: re.compile(rf"(?<![\w\u0301]){re.escape(w)}(?![\w\u0301])") for w in fixes}
    changed = 0
    for dirpath, _dirs, files in os.walk(os.path.join(ROOT, "content")):
        if "_generated" in dirpath:
            continue
        for f in files:
            if not f.endswith(".json"):
                continue
            p = os.path.join(dirpath, f)
            s = nfc(open(p, encoding="utf-8").read())
            orig = s
            for w, new in fixes.items():
                s = pats[w].sub(lambda m: restore_case(m.group(), new), s)
            if s != orig:
                open(p, "w", encoding="utf-8").write(s)
                changed += 1
    print(f"Đã sửa {len(fixes)} dạng viết trong {changed} file.")


def write_report(words, stats, cstats, case_rows, counts, applied: bool) -> None:
    total = sum(stats.values())
    ctotal = sum(cstats.values())
    pct = lambda n, t: f"{100 * n / t:.1f} %" if t else "—"
    agree = stats["verified"] + stats["homograph"] + stats["one"] + stats["variant"]
    checked = total - stats["unmarked"] - stats["distractor"] - stats["quoted"]
    L = []
    L.append("# Báo cáo kiểm chứng tự động\n")
    L.append("Sinh bởi `npm run verify:stress` (`scripts/verify/verify_stress.py`). Đừng sửa tay; chạy lại script.\n")
    L.append("## 1. Trọng âm\n")
    L.append(
        "Nguồn đối chiếu: **OpenRussian** (CC BY-SA 4.0, "
        f"{counts['openrussian_rows']} dòng) và **Wiktionary** tiếng Anh, mục tiếng Nga, qua wiktextract / kaikki.org "
        f"(CC BY-SA 4.0, {counts['wiktionary_entries']} mục). Chỉ dùng để đối chiếu; không chép dữ liệu vào ứng dụng.\n"
    )
    L.append("Xét mọi dạng viết từ hai âm tiết trở lên, không có ё (từ một âm tiết và ё không cần dấu).\n")
    L.append("| Kết quả | Số dạng | Tỉ lệ |\n|---|---:|---:|")
    names = {
        "verified": "Khớp cả hai nguồn",
        "homograph": "Khớp; nguồn kia chỉ có từ đồng tự khác nghĩa",
        "one": "Khớp nguồn duy nhất có từ này",
        "variant": "Hai nguồn khác nhau, nội dung khớp một nguồn (biến thể)",
        "fixed": "Lệch, chờ sửa theo nguồn",
        "suspect": "Lệch, nguồn không thống nhất (nghi vấn, chưa sửa)",
        "unknown": "Không có trong nguồn nào",
        "distractor": "Dạng sai cố ý trong bài tập (lựa chọn sai, bẫy, câu sửa lỗi)",
        "quoted": "Trích trong «…», lệch nguồn: xem tay (thường là cách đọc sai nêu để cảnh báo)",
        "unmarked": "Không dấu có chủ đích (sau не́, hư từ)",
    }
    for k in ("verified", "homograph", "one", "variant", "fixed", "suspect", "unknown", "quoted", "distractor", "unmarked"):
        L.append(f"| {names[k]} | {stats.get(k, 0)} | {pct(stats.get(k, 0), total)} |")
    L.append(f"| **Tổng** | **{total}** | |\n")
    L.append(f"**Tỉ lệ khớp nguồn** trên {checked} dạng cần đối chiếu (bỏ dạng sai cố ý và dạng không dấu có chủ đích): "
             f"**{pct(agree, checked)}**; riêng khớp cả hai nguồn: **{pct(stats['verified'] + stats['homograph'], checked)}**.\n")

    def table(kind: str, title: str, cols: str, row) -> None:
        items = sorted((w, r) for w, r in words.items() if r["kind"] == kind)
        L.append(f"### {title} ({len(items)})\n")
        if not items:
            L.append("Không có.\n")
            return
        L.append(cols)
        for w, r in items:
            L.append(row(w, r))
        L.append("")

    j = lambda xs: ", ".join(xs) or "—"
    table("fixed", "Lệch, chờ sửa theo nguồn (chạy với --apply)",
          "| Trước | Sau | OpenRussian | Wiktionary | Ở đâu (ví dụ) |\n|---|---|---|---|---|",
          lambda w, r: f"| {w} | {r['fix']} | {j(r['or'])} | {j(r['wk'])} | {r['where'][0]} |")
    log = json.load(open(FIXLOG)) if os.path.exists(FIXLOG) else []
    L.append(f"### Đã sửa theo nguồn ({len(log)})\n")
    L.append("Mọi nguồn có từ này đều thống nhất một trọng âm khác nội dung. Đã thay trong mọi file nội dung và sinh lại audio.\n")
    if log:
        L.append("| Trước | Sau | OpenRussian | Wiktionary | Ở đâu (ví dụ) |\n|---|---|---|---|---|")
        for r in log:
            L.append(f"| {r['before']} | {r['after']} | {j(r['or'])} | {j(r['wk'])} | {r['where'][0]} |")
        L.append("")
    table("variant", "Biến thể (hai nguồn khác nhau; dạy cả hai)",
          "| Nội dung | OpenRussian | Wiktionary |\n|---|---|---|",
          lambda w, r: f"| {w} | {j(r['or'])} | {j(r['wk'])} |")
    table("suspect", "Nghi vấn (chưa sửa)",
          "| Nội dung | OpenRussian | Wiktionary | Ở đâu (ví dụ) |\n|---|---|---|---|",
          lambda w, r: f"| {w} | {j(r['or'])} | {j(r['wk'])} | {r['where'][0]} |")
    table("quoted", "Trích trong «…», lệch nguồn (không tự sửa)",
          "| Dạng viết | OpenRussian | Wiktionary | Ở đâu |\n|---|---|---|---|",
          lambda w, r: f"| {w} | {j(r['or'])} | {j(r['wk'])} | {r['where'][0]} |")
    table("distractor", "Dạng sai cố ý trong bài tập (không sửa)",
          "| Dạng viết | OpenRussian | Wiktionary | Ở đâu |\n|---|---|---|---|",
          lambda w, r: f"| {w} | {j(r['or'])} | {j(r['wk'])} | {r['where'][0]} |")
    table("unknown", "Không có trong nguồn nào",
          "| Dạng viết | Ở đâu (ví dụ) |\n|---|---|",
          lambda w, r: f"| {w} | {r['where'][0]} |")

    L.append("## 2. Bảng 6 cách\n")
    L.append("Mỗi ô so với ô cùng cách, cùng số của danh từ đó trong từng nguồn (không so với từ đồng tự khác).\n")
    L.append("| Kết quả | Số ô | Tỉ lệ |\n|---|---:|---:|")
    for k in ("verified", "one", "variant", "suspect", "unknown"):
        L.append(f"| {names[k] if k != 'variant' else 'Khớp một nguồn, nguồn kia ghi khác'} | {cstats.get(k, 0)} | {pct(cstats.get(k, 0), ctotal)} |")
    L.append(f"| **Tổng** | **{ctotal}** | |\n")
    case_names = ["cách 1", "cách 2", "cách 3", "cách 4", "cách 5", "cách 6"]
    if case_rows:
        L.append("| Mục từ | Ô | Nội dung | Kết quả | OpenRussian | Wiktionary |\n|---|---|---|---|---|---|")
        for r in case_rows:
            cell = f"{'số ít' if r['cell'].startswith('sg') else 'số nhiều'}, {case_names[int(r['cell'][2:])]}"
            L.append(f"| {r['id']} | {cell} | {r['form']} | {r['kind']} | {j(r['or'])} | {j(r['wk'])} |")
        L.append("")
    os.makedirs(os.path.dirname(REPORT), exist_ok=True)
    existing = open(REPORT, encoding="utf-8").read() if os.path.exists(REPORT) else ""
    # Các mục khác của báo cáo (audio, ngữ điệu) do script khác ghi, nằm sau dấu mốc này.
    tail = existing[existing.index("<!-- verify:audio -->"):] if "<!-- verify:audio -->" in existing else ""
    open(REPORT, "w", encoding="utf-8").write("\n".join(L) + "\n" + tail)


if __name__ == "__main__":
    if "index" in sys.argv:
        build_index()
    else:
        check(apply="--apply" in sys.argv)
