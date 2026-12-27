"""Ghi phần kiểm chéo câu của docs/VERIFY-REPORT.md (sau dấu mốc <!-- verify:cross -->, ở cuối file):
LanguageTool, kho câu Wikipedia, dịch ngược, độ khó văn bản, dạng từ trong bảng, mẫu duyệt.

  python3 scripts/verify/report_cross.py

Đọc các file kết quả trong content/_generated (lt, colloc, backtranslate, difficulty, forms) và
content/verify/review-blocks.json. Các phần phía trên dấu mốc (verify_stress.py, report_audio.py) không bị đụng tới.
"""

import json
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REPORT = os.path.join(ROOT, "docs", "VERIFY-REPORT.md")
GEN = os.path.join(ROOT, "content", "_generated")
MARK = "<!-- verify:cross -->"


def load(name: str):
    p = os.path.join(GEN, name)
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else None


def ignore_count(name: str) -> int:
    p = os.path.join(ROOT, "content", "verify", name)
    return len(json.load(open(p, encoding="utf-8"))["ignore"]) if os.path.exists(p) else 0


def main() -> None:
    L = [MARK, "", "## 6. Kiểm chéo câu (PLAN-B1 mục 8.2)", ""]
    L += [
        "Máy chỉ **đánh dấu**, không tự sửa câu. Mỗi cảnh báo được sửa trong nội dung, hoặc ghi lý do giữ nguyên vào",
        "file ngoại lệ có commit (`content/verify/*-ignore.json`). Cách chạy: `docs/VERIFY.md`.",
        "",
        "| Bước | Đã kiểm | Cảnh báo chưa xử lý | Đã ghi lý do |",
        "| ---- | ------- | ------------------- | ------------ |",
    ]
    lt, co, bt, di, fo = (load(n) for n in ("lt.json", "colloc.json", "backtranslate.json", "difficulty.json", "forms.json"))
    if lt:
        L.append(f"| 6. LanguageTool | {lt['checked']} câu | {len(lt['flags'])} | {lt['ignored']} lần khớp ({ignore_count('lt-ignore.json')} dòng) |")
    if co:
        L.append(f"| 7. Kho câu Wikipedia | {co['patternsChecked']} cụm động từ + (giới từ) + cách | {len(co['flags'])} | {co['ignored']} |")
    if bt:
        L.append(f"| 8. Dịch ngược | {bt['checked']} câu có bản dịch | {len(bt['flags'])} | {bt['ignored']} |")
    if di:
        L.append(f"| 9. Độ khó văn bản | {len(di['texts'])} văn bản | {di['flagged']} | {di['ignored']} |")
    if fo:
        L.append(f"| 2b. Dạng từ trong bảng | {fo['formsChecked']} dạng | {len(fo['flags'])} | {fo['ignored']} |")
    L.append("")
    pending = [(r["plain"], f"LanguageTool {r['rule']}") for r in (lt or {}).get("needsReview", [])]
    pending += [(r["plain"], "dịch ngược") for r in (bt or {}).get("needsReview", [])]
    if pending:
        L += [
            "### Chờ người đọc xác nhận",
            "",
            "Đã ghi lý do giữ nguyên nhưng còn `needsReview`; các câu này nằm trong mẫu duyệt.",
            "",
        ]
        L += [f"- «{plain}» ({why})" for plain, why in pending]
        L.append("")
    if bt:
        L += [
            "### Dịch ngược",
            "",
            f"chrF trung bình: Nga → Việt so với bản dịch của bài {bt['meanChrfVi']}, Việt → Nga so với câu gốc "
            f"{bt['meanChrfRu']}. Đánh dấu khi **cả hai** hướng dưới {bt['threshold']}.",
            "",
        ]
        for f in bt["flags"][:40]:
            L.append(f"- «{f['ru']}» — bài: «{f['vi']}»; dịch ngược: «{f['mtVi']}» ({f['chrfVi']} / {f['chrfRu']})")
        if len(bt["flags"]) > 40:
            L.append(f"- … và {len(bt['flags']) - 40} câu nữa (`content/_generated/backtranslate.json`)")
        L.append("")
    if di:
        hard = sorted(di["texts"], key=lambda t: t["knownPct"])[:5]
        L += ["### Độ khó văn bản", "", "Năm văn bản có tỉ lệ từ đã biết thấp nhất:", ""]
        L += ["| Văn bản | Số từ | Câu TB | Từ đã biết |", "| ------- | ----- | ------ | ---------- |"]
        for t in hard:
            L.append(f"| {t['id']} | {t['words']} | {t['avgSentence']} | {t['knownPct']}% |")
        L.append("")
    p = os.path.join(ROOT, "content", "verify", "review-blocks.json")
    if os.path.exists(p):
        out = subprocess.run(
            ["npx", "tsx", "scripts/verify/sample.ts"], cwd=ROOT, capture_output=True, text=True, check=True
        ).stdout.strip()
        L += ["### Mẫu duyệt (PLAN-B1 mục 8.3)", "", "Cỡ mẫu theo khối (`content/verify/review-blocks.json`):", ""]
        L += [f"- {line}" for line in out.splitlines()]
        L += ["", "Kết quả đọc mẫu: `docs/REVIEW-LOG.md`.", ""]
    existing = open(REPORT, encoding="utf-8").read() if os.path.exists(REPORT) else ""
    head = existing[: existing.index(MARK)] if MARK in existing else existing.rstrip() + "\n\n"
    open(REPORT, "w", encoding="utf-8").write(head + "\n".join(L).rstrip() + "\n")


if __name__ == "__main__":
    main()
