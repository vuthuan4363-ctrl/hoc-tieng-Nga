"""Bước 6 (PLAN-B1 mục 8.2): soát ngữ pháp, chính tả các câu tiếng Nga bằng LanguageTool chạy trên máy (offline).

Chuẩn bị (một lần, chỉ lúc build, không đóng gói vào app — xem docs/VERIFY.md):
  mvn -q -f scripts/verify/languagetool/pom.xml dependency:copy-dependencies \
      -DoutputDirectory=$PWD/.cache/tools/languagetool/lib
Chạy:
  npx tsx scripts/verify/sentences.ts > .cache/verify/sentences.json
  python3 scripts/verify/lt_check.py            # tự bật máy chủ LanguageTool ở localhost rồi tắt

Kết quả: content/_generated/lt.json. Máy chỉ **đánh dấu**, không sửa câu. Mỗi cảnh báo phải được xử lý: sửa nội dung,
hoặc ghi lý do bỏ qua vào content/verify/lt-ignore.json (khớp theo luật + câu, hoặc theo luật cho mọi câu).
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LIB = os.path.join(ROOT, ".cache", "tools", "languagetool", "lib")
SENTENCES = os.path.join(ROOT, ".cache", "verify", "sentences.json")
IGNORE = os.path.join(ROOT, "content", "verify", "lt-ignore.json")
OUT = os.path.join(ROOT, "content", "_generated", "lt.json")
PORT = 8081
URL = f"http://localhost:{PORT}/v2/check"
# Máy chủ ở localhost: không đi qua proxy của môi trường.
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def check(text: str) -> list[dict]:
    data = urllib.parse.urlencode({"language": "ru-RU", "text": text}).encode()
    with OPENER.open(URL, data, timeout=60) as r:
        return json.load(r)["matches"]


def server_up() -> bool:
    try:
        check("Привет.")
        return True
    except OSError:
        return False


def start_server() -> subprocess.Popen | None:
    if server_up():
        return None
    if not os.path.isdir(LIB):
        sys.exit(f"Chưa có LanguageTool ở {LIB} — xem hướng dẫn đầu file.")
    p = subprocess.Popen(
        ["java", "-Xmx2g", "-cp", os.path.join(LIB, "*"), "org.languagetool.server.HTTPServer", "--port", str(PORT)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for _ in range(120):
        time.sleep(1)
        if server_up():
            return p
    p.kill()
    sys.exit("Máy chủ LanguageTool không bật được.")


def load_ignore() -> list[dict]:
    if not os.path.exists(IGNORE):
        return []
    return json.load(open(IGNORE, encoding="utf-8"))["ignore"]


def ignored(rules: list[dict], rule: str, plain: str, flagged: str) -> dict | None:
    for r in rules:
        if r["rule"] != rule:
            continue
        if "sentence" in r and r["sentence"] != plain:
            continue
        if "word" in r and r["word"] != flagged:
            continue
        return r
    return None


def main() -> None:
    sentences = json.load(open(SENTENCES, encoding="utf-8"))
    rules = load_ignore()
    proc = start_server()
    flags, skipped, used, review = [], 0, set(), []
    try:
        for i, s in enumerate(sentences):
            for m in check(s["plain"]):
                rule = m["rule"]["id"]
                # Mẩu đáp án (ví dụ «на гита́ре») không phải câu: luật viết hoa đầu câu không áp dụng.
                if rule == "UPPERCASE_SENTENCE_START" and s.get("fragment"):
                    continue
                flagged = s["plain"][m["offset"] : m["offset"] + m["length"]]
                hit = ignored(rules, rule, s["plain"], flagged)
                if hit:
                    skipped += 1
                    used.add(json.dumps(hit, ensure_ascii=False, sort_keys=True))
                    # Bỏ qua nhưng còn chờ người đọc xác nhận: đưa vào mẫu duyệt (scripts/verify/sample.ts).
                    if hit.get("needsReview"):
                        review.append({"plain": s["plain"], "rule": rule, "reason": hit["reason"]})
                    continue
                flags.append(
                    {
                        "plain": s["plain"],
                        "ru": s["ru"],
                        "level": s["level"],
                        "rule": rule,
                        "category": m["rule"].get("category", {}).get("id", ""),
                        "message": m["message"],
                        "flagged": flagged,
                        "suggest": [r["value"] for r in m.get("replacements", [])[:3]],
                        "sources": s["sources"][:3],
                    }
                )
            if (i + 1) % 500 == 0:
                print(f"  {i + 1}/{len(sentences)}", file=sys.stderr)
    finally:
        if proc:
            proc.terminate()
    unused = [r for r in rules if json.dumps(r, ensure_ascii=False, sort_keys=True) not in used]
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(
        {
            "tool": "LanguageTool 6.8 (language-ru), chạy offline",
            "checked": len(sentences),
            "ignored": skipped,
            "unusedIgnore": unused,
            "needsReview": review,
            "flags": flags,
        },
        open(OUT, "w", encoding="utf-8"),
        ensure_ascii=False,
        indent=1,
    )
    print(f"{len(sentences)} câu; {len(flags)} cảnh báo chưa xử lý; {skipped} đã ghi lý do bỏ qua.")
    if unused:
        print(f"{len(unused)} dòng trong lt-ignore.json không còn khớp câu nào (nên xoá).")


if __name__ == "__main__":
    main()
