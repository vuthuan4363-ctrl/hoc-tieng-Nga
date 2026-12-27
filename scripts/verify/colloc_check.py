"""Bước 7 (PLAN-B1 mục 8.2): kết hợp «động từ + giới từ + cách» và «động từ + danh từ không giới từ» trong nội dung
có xuất hiện trong văn bản thật không.

Kho câu: một phần Wikipedia tiếng Nga (wikimedia/wikipedia trên Hugging Face, CC BY-SA 3.0 / GFDL), tải lúc build vào
.cache/corpus/wiki/, không commit, không đóng gói. Tatoeba chưa dùng được (xem docs/QUESTIONS.md câu 20).

  .venv/bin/python scripts/verify/colloc_check.py index   # đếm cụm trong kho (vài phút), ghi .cache/verify/colloc-index.json
  .venv/bin/python scripts/verify/colloc_check.py check   # soát .cache/verify/sentences.json → content/_generated/colloc.json

Chỉ **đánh dấu** để người xem. Kho không có một cụm không có nghĩa là cụm đó sai (Wikipedia ít lời nói hằng ngày).
Cụm đã xem và giữ nguyên: ghi vào content/verify/colloc-ignore.json kèm lý do.
"""

from __future__ import annotations

import glob
import json
import os
import re
import sys
from collections import Counter
from functools import lru_cache

import pymorphy3

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WIKI = os.path.join(ROOT, ".cache", "corpus", "wiki")
INDEX = os.path.join(ROOT, ".cache", "verify", "colloc-index.json")
SENTENCES = os.path.join(ROOT, ".cache", "verify", "sentences.json")
IGNORE = os.path.join(ROOT, "content", "verify", "colloc-ignore.json")
OUT = os.path.join(ROOT, "content", "_generated", "colloc.json")
TOKEN_BUDGET = int(os.environ.get("COLLOC_TOKENS", "40000000"))
# Động từ phải gặp ít nhất chừng này lần trong kho thì việc «không thấy cụm» mới đáng để ý.
MIN_VERB = 200

# Giới từ → các cách có thể đi kèm (chỉ những giới từ thường gặp ở A0–B1).
PREP_CASES = {
    "в": {"accs", "loct"},
    "во": {"accs", "loct"},
    "на": {"accs", "loct"},
    "о": {"accs", "loct"},
    "об": {"accs", "loct"},
    "обо": {"accs", "loct"},
    "с": {"gent", "ablt"},
    "со": {"gent", "ablt"},
    "к": {"datv"},
    "ко": {"datv"},
    "по": {"datv", "accs", "loct"},
    "из": {"gent"},
    "от": {"gent"},
    "до": {"gent"},
    "у": {"gent"},
    "для": {"gent"},
    "без": {"gent"},
    "за": {"accs", "ablt"},
    "под": {"accs", "ablt"},
    "над": {"ablt"},
    "перед": {"ablt"},
    "между": {"ablt"},
    "через": {"accs"},
    "про": {"accs"},
    "при": {"loct"},
}
BARE_CASES = {"gent", "datv", "accs", "ablt"}
CASE_VI = {"gent": "cách 2", "datv": "cách 3", "accs": "cách 4", "ablt": "cách 5", "loct": "cách 6"}

WORD = re.compile(r"[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)?")
morph = pymorphy3.MorphAnalyzer()


@lru_cache(maxsize=500_000)
def parse(w: str):
    ps = morph.parse(w)
    verb = next((p.normal_form for p in ps if p.tag.POS in ("VERB", "INFN")), None)
    # Chỉ coi là động từ khi cách phân tích phổ biến nhất là động từ (tránh «стали», «мой»...).
    if ps and ps[0].tag.POS not in ("VERB", "INFN"):
        verb = None
    noun_cases = frozenset(p.tag.case for p in ps if p.tag.POS in ("NOUN", "NPRO") and p.tag.case)
    is_prep = bool(ps) and ps[0].tag.POS == "PREP"
    is_adj = bool(ps) and ps[0].tag.POS in ("ADJF", "PRTF", "NUMR")
    return verb, noun_cases, is_prep, is_adj


def patterns(sentence: str):
    """Sinh (động từ, giới từ hoặc '', tập cách có thể) cho mỗi động từ có bổ ngữ ngay sau (không vượt dấu câu)."""
    for clause in re.split(r"[.!?;:,—–«»()…\n]+", sentence):
        yield from _patterns(clause)


def _patterns(clause: str):
    toks = [t.lower().replace("ё", "е") for t in WORD.findall(clause)]
    for i, t in enumerate(toks):
        verb, _, _, _ = parse(t)
        if not verb:
            continue
        j = i + 1
        if j >= len(toks):
            continue
        prep = ""
        _, cases, is_prep, _ = parse(toks[j])
        if is_prep and toks[j] in PREP_CASES:
            prep = toks[j]
            j += 1
        elif is_prep:
            continue
        # Bỏ qua tối đa 2 tính từ / số từ đứng trước danh từ.
        for _ in range(3):
            if j >= len(toks):
                break
            _, cases, is_prep2, is_adj = parse(toks[j])
            if cases or not is_adj:
                break
            j += 1
        if j >= len(toks) or not cases:
            continue
        allowed = PREP_CASES[prep] if prep else BARE_CASES
        cand = cases & allowed
        if cand:
            yield verb.replace("ё", "е"), prep, cand


def build_index() -> None:
    import pyarrow.parquet as pq

    counts: Counter[str] = Counter()
    verbs: Counter[str] = Counter()
    tokens = 0
    files = sorted(glob.glob(os.path.join(WIKI, "*.parquet")))
    if not files:
        sys.exit(f"Chưa có kho ở {WIKI} — xem docs/VERIFY.md.")
    for f in files:
        pf = pq.ParquetFile(f)
        for batch in pf.iter_batches(columns=["text"], batch_size=200):
            for text in batch.column(0).to_pylist():
                for sent in re.split(r"(?<=[.!?])\s+|\n+", text):
                    toks = WORD.findall(sent)
                    tokens += len(toks)
                    for t in toks:
                        v = parse(t.lower().replace("ё", "е"))[0]
                        if v:
                            verbs[v.replace("ё", "е")] += 1
                    for verb, prep, cand in patterns(sent):
                        for c in cand:
                            counts[f"{verb}|{prep}|{c}"] += 1
                if tokens >= TOKEN_BUDGET:
                    break
            print(f"  {tokens:,} từ", file=sys.stderr)
            if tokens >= TOKEN_BUDGET:
                break
        if tokens >= TOKEN_BUDGET:
            break
    os.makedirs(os.path.dirname(INDEX), exist_ok=True)
    json.dump(
        {"tokens": tokens, "files": [os.path.basename(f) for f in files], "verbs": verbs, "patterns": counts},
        open(INDEX, "w", encoding="utf-8"),
        ensure_ascii=False,
    )
    print(f"{tokens:,} từ; {len(verbs):,} động từ; {len(counts):,} cụm.")


def check() -> None:
    idx = json.load(open(INDEX, encoding="utf-8"))
    pats, verbs = idx["patterns"], idx["verbs"]
    ignore = json.load(open(IGNORE, encoding="utf-8"))["ignore"] if os.path.exists(IGNORE) else []
    ign = {(r["verb"], r["prep"], r["case"]) for r in ignore}
    used: set = set()
    sentences = json.load(open(SENTENCES, encoding="utf-8"))
    flags: dict[tuple, dict] = {}
    checked = 0
    for s in sentences:
        for verb, prep, cand in patterns(s["plain"]):
            if verbs.get(verb, 0) < MIN_VERB:
                continue
            checked += 1
            if any(pats.get(f"{verb}|{prep}|{c}", 0) > 0 for c in cand):
                continue
            case = "/".join(sorted(cand))
            key = (verb, prep, case)
            if key in ign:
                used.add(key)
                continue
            f = flags.setdefault(
                key,
                {
                    "verb": verb,
                    "prep": prep,
                    "case": case,
                    "caseVi": " hoặc ".join(CASE_VI[c] for c in sorted(cand)),
                    "verbCount": verbs[verb],
                    "examples": [],
                },
            )
            if len(f["examples"]) < 3:
                f["examples"].append({"ru": s["ru"], "level": s["level"], "source": s["sources"][0]})
    unused = [r for r in ignore if (r["verb"], r["prep"], r["case"]) not in used]
    json.dump(
        {
            "corpus": f"Wikipedia tiếng Nga (20231101.ru, {', '.join(idx['files'])}), {idx['tokens']:,} từ",
            "patternsChecked": checked,
            "ignored": len(used),
            "unusedIgnore": unused,
            "flags": sorted(flags.values(), key=lambda f: -f["verbCount"]),
        },
        open(OUT, "w", encoding="utf-8"),
        ensure_ascii=False,
        indent=1,
    )
    print(f"{checked} cụm có động từ đủ phổ biến; {len(flags)} cụm không gặp trong kho; {len(used)} đã ghi lý do.")


if __name__ == "__main__":
    {"index": build_index, "check": check}[sys.argv[1] if len(sys.argv) > 1 else "check"]()
