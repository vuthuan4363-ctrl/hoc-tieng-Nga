"""Bước 8 (PLAN-B1 mục 8.2): dịch ngược để soát bản dịch tiếng Việt.

Mô hình: Helsinki-NLP/opus-mt-ru-vi và opus-mt-vi-ru (Apache 2.0), tải từ Hugging Face vào .cache/models lúc build,
chạy trên máy, không đóng gói vào app.

  .venv/bin/python scripts/verify/backtranslate.py

Với mỗi câu có bản dịch:
  - máy dịch câu Nga sang Việt, so với bản dịch của bài (chrF);
  - máy dịch bản dịch của bài sang Nga, so với câu Nga (chrF).
Chỉ đánh dấu khi **cả hai** điểm đều thấp: một hướng thấp thường là do mô hình nhỏ dịch kém, không phải bản dịch sai.
Kết quả: content/_generated/backtranslate.json (danh sách câu cần người xem). Không tự sửa gì.
Câu đã xem và thấy bản dịch đúng: ghi vào content/verify/backtranslate-ignore.json kèm lý do.
Kết quả máy dịch lưu đệm ở .cache/verify/mt-*.json (chạy lại chỉ dịch câu mới).
"""

from __future__ import annotations

import json
import os
import sys

# Tải mô hình qua đường thường của Hugging Face (máy chủ Xet không nằm trong danh sách host được phép).
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SENTENCES = os.path.join(ROOT, ".cache", "verify", "sentences.json")
CACHE = os.path.join(ROOT, ".cache", "verify")
MODELS = os.path.join(ROOT, ".cache", "models")
IGNORE = os.path.join(ROOT, "content", "verify", "backtranslate-ignore.json")
OUT = os.path.join(ROOT, "content", "_generated", "backtranslate.json")
# Ngưỡng chrF (0–100). Đặt thấp để chỉ bắt chỗ lệch nhiều; xem docs/VERIFY.md.
THRESHOLD = 25.0


def translate(name: str, texts: list[str]) -> dict[str, str]:
    cache_file = os.path.join(CACHE, f"mt-{name}.json")
    done: dict[str, str] = json.load(open(cache_file, encoding="utf-8")) if os.path.exists(cache_file) else {}
    todo = [t for t in dict.fromkeys(texts) if t not in done]
    if todo:
        import torch
        from transformers import MarianMTModel, MarianTokenizer

        repo = f"Helsinki-NLP/opus-mt-{name}"
        tok = MarianTokenizer.from_pretrained(repo, cache_dir=MODELS)
        model = MarianMTModel.from_pretrained(repo, cache_dir=MODELS).eval()
        torch.set_num_threads(max(1, os.cpu_count() or 1))
        for i in range(0, len(todo), 16):
            batch = todo[i : i + 16]
            enc = tok(batch, return_tensors="pt", padding=True, truncation=True, max_length=256)
            with torch.no_grad():
                gen = model.generate(**enc, num_beams=4, max_new_tokens=256)
            for src, out in zip(batch, tok.batch_decode(gen, skip_special_tokens=True)):
                done[src] = out
            if (i // 16) % 20 == 0:
                print(f"  {name}: {i + len(batch)}/{len(todo)}", file=sys.stderr)
                json.dump(done, open(cache_file, "w", encoding="utf-8"), ensure_ascii=False)
        json.dump(done, open(cache_file, "w", encoding="utf-8"), ensure_ascii=False)
    return done


def main() -> None:
    from sacrebleu.metrics import CHRF

    chrf = CHRF()
    sentences = [s for s in json.load(open(SENTENCES, encoding="utf-8")) if s.get("vi")]
    ignore = json.load(open(IGNORE, encoding="utf-8"))["ignore"] if os.path.exists(IGNORE) else []
    ign = {r["sentence"]: r for r in ignore}
    ru2vi = translate("ru-vi", [s["plain"] for s in sentences])
    vi2ru = translate("vi-ru", [s["vi"] for s in sentences])
    flags, used, scores, review = [], set(), [], []
    for s in sentences:
        a = chrf.sentence_score(ru2vi[s["plain"]], [s["vi"]]).score
        b = chrf.sentence_score(vi2ru[s["vi"]], [s["plain"]]).score
        scores.append((a, b))
        if a >= THRESHOLD or b >= THRESHOLD:
            continue
        if s["plain"] in ign:
            used.add(s["plain"])
            if ign[s["plain"]].get("needsReview"):
                review.append({"plain": s["plain"], "reason": ign[s["plain"]]["reason"]})
            continue
        flags.append(
            {
                "ru": s["ru"],
                "vi": s["vi"],
                "mtVi": ru2vi[s["plain"]],
                "mtRu": vi2ru[s["vi"]],
                "chrfVi": round(a, 1),
                "chrfRu": round(b, 1),
                "level": s["level"],
                "source": s["sources"][0],
            }
        )
    flags.sort(key=lambda f: f["chrfVi"] + f["chrfRu"])
    n = len(scores)
    json.dump(
        {
            "models": "Helsinki-NLP/opus-mt-ru-vi, opus-mt-vi-ru (Apache 2.0), chạy offline",
            "threshold": THRESHOLD,
            "checked": n,
            "meanChrfVi": round(sum(a for a, _ in scores) / max(n, 1), 1),
            "meanChrfRu": round(sum(b for _, b in scores) / max(n, 1), 1),
            "ignored": len(used),
            "unusedIgnore": [r for r in ignore if r["sentence"] not in used],
            "needsReview": review,
            "flags": flags,
        },
        open(OUT, "w", encoding="utf-8"),
        ensure_ascii=False,
        indent=1,
    )
    print(f"{n} câu có bản dịch; {len(flags)} câu cả hai hướng dưới ngưỡng {THRESHOLD}; {len(used)} đã ghi lý do.")


if __name__ == "__main__":
    main()
