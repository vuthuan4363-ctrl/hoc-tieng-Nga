"""Bước 2b (PLAN-B1 mục 8.2): mọi dạng từ trong bảng ngữ pháp, bảng tổng kết và trang Bảng tra phải là dạng có thật.

Bảng chia động từ, bảng đuôi cách… là chỗ một chữ sai (хо́чит thay cho хо́чет) dễ lọt qua vì không nằm trong câu.
Mỗi dạng được coi là có thật khi pymorphy3 (OpenCorpora) biết, hoặc có trong OpenRussian / Wiktionary
(.cache/verify/sources.json do `npm run verify:stress` sinh ra). Bỏ qua đuôi từ (-ешь, -ют), mẩu dưới 3 chữ,
chữ viết tắt (НСВ) và phiên âm trong [ngoặc vuông].

  python3 scripts/verify/forms_check.py   → content/_generated/forms.json
Dạng đã xem và giữ nguyên (tên riêng, dạng cố ý sai để minh hoạ…): content/verify/forms-ignore.json kèm lý do.
"""

from __future__ import annotations

import glob
import json
import os
import re

import pymorphy3

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOURCES = os.path.join(ROOT, ".cache", "verify", "sources.json")
IGNORE = os.path.join(ROOT, "content", "verify", "forms-ignore.json")
OUT = os.path.join(ROOT, "content", "_generated", "forms.json")
TABLE = re.compile(r"(grammar\[\]\.blocks\[\]\.rows|summary\.table\.rows|sections\[\]\.blocks\[\]\.rows)\[\]\[\]$")
WORD = re.compile(r"(?<![-А-Яа-яЁё\u0301])[А-Яа-яЁё\u0301]+(?:-[А-Яа-яЁё\u0301]+)?(?![-А-Яа-яЁё\u0301])")


def plain(w: str) -> str:
    return w.replace("\u0301", "").lower()


def main() -> None:
    morph = pymorphy3.MorphAnalyzer()
    src = json.load(open(SOURCES, encoding="utf-8"))["forms"] if os.path.exists(SOURCES) else {}
    known_src = set()
    for d in src.values():
        known_src.update(k.replace("ё", "е") for k in d)
    ignore = json.load(open(IGNORE, encoding="utf-8"))["ignore"] if os.path.exists(IGNORE) else []
    ign = {r["word"]: r for r in ignore}
    used, flags, checked = set(), {}, 0
    files = [f for f in glob.glob(os.path.join(ROOT, "content", "**", "*.json"), recursive=True) if "_generated" not in f]
    for f in sorted(files):
        rel = os.path.relpath(f, ROOT)
        data = json.load(open(f, encoding="utf-8"))

        def walk(v, path: str, shape: str) -> None:
            nonlocal checked
            if isinstance(v, list):
                for i, x in enumerate(v):
                    walk(x, f"{path}[{i}]", f"{shape}[]")
            elif isinstance(v, dict):
                for k, x in v.items():
                    walk(x, f"{path}.{k}" if path else k, f"{shape}.{k}" if shape else k)
            elif isinstance(v, str) and TABLE.search(shape):
                # Phiên âm trong [ngoặc vuông] (хлеп, тилифо́н) cố ý không phải chính tả: bỏ qua.
                cell = re.sub(r"\[[^\]]*\]", " ", v)
                for m in WORD.finditer(cell):
                    w = plain(m.group(0))
                    if len(w) < 3 or m.group(0).isupper():  # mẩu ngắn, chữ viết tắt (НСВ, СВ)
                        continue
                    checked += 1
                    key = w.replace("ё", "е")
                    if morph.word_is_known(w) or key in known_src:
                        continue
                    if w in ign:
                        used.add(w)
                        continue
                    fl = flags.setdefault(w, {"word": m.group(0), "cell": v, "sources": []})
                    if len(fl["sources"]) < 3:
                        fl["sources"].append(f"{rel}#{path}")

        walk(data, "", "")
    json.dump(
        {
            "tools": "pymorphy3 (OpenCorpora), OpenRussian, Wiktionary",
            "formsChecked": checked,
            "ignored": len(used),
            "unusedIgnore": [r for r in ignore if r["word"] not in used],
            "flags": list(flags.values()),
        },
        open(OUT, "w", encoding="utf-8"),
        ensure_ascii=False,
        indent=1,
    )
    print(f"{checked} dạng từ trong bảng; {len(flags)} dạng không có trong nguồn nào; {len(used)} đã ghi lý do.")


if __name__ == "__main__":
    main()
