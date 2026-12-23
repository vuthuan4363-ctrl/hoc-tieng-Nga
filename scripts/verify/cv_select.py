"""Chọn câu Common Voice tiếng Nga (CC0) làm mẫu ngữ điệu ИК-1…ИК-5 — chạy SAU KHI chủ dự án tải bộ dữ liệu.

  python3 scripts/verify/cv_select.py <thư mục cv-corpus-…/ru>            # in danh sách đề xuất
  python3 scripts/verify/cv_select.py <thư mục> --copy                    # chép file đã chọn vào .cache/cv/

Chỉ đọc `validated.tsv` (cột path, sentence, up_votes, down_votes, gender) và thư mục `clips/`. Không ghi mã người
nói (client_id) ra đâu cả: điều khoản Common Voice cấm tìm cách nhận diện người nói.

Tiêu chí chọn mỗi câu:
  - đã được xác nhận: up_votes ≥ 2, down_votes = 0; giọng nữ nếu cột gender có ghi (ưu tiên, không bắt buộc);
  - 2–7 từ, kiểu câu đúng với ИК cần mẫu (bảng KIND dưới đây);
  - mỗi ИК lấy tối đa 12 câu, không quá 3 câu của cùng một người nói, để có nhiều giọng.
Sau đó intonation.py đo F0 từng câu: câu đạt mẫu ИК mới được dùng (thay audio giọng máy của câu cùng kiểu, hoặc làm
mẫu nghe trong bài Phát âm). Văn bản Common Voice không có dấu trọng âm: người soạn thêm dấu trước khi đưa vào nội dung.
"""

import csv
import os
import re
import shutil
import sys
from collections import defaultdict

Q = r"(?:что|где|кто|когда|почему|зачем|куда|откуда|как|какой|какая|какое|какие|сколько|чей|чья|чьё|чьи)"
KIND = {
    1: ("câu kể ngắn", re.compile(r"^[А-ЯЁ][^?!]*\.$")),
    2: ("câu hỏi có từ để hỏi", re.compile(rf"^{Q}\b[^!]*\?$", re.I)),
    3: ("câu hỏi có / không (không có từ để hỏi)", re.compile(rf"^(?!{Q}\b)(?!а\s)[А-ЯЁ][^!]*\?$", re.I)),
    4: ("câu hỏi «А …?» không đầy đủ", re.compile(r"^А\s+[А-ЯЁа-яё-]+(\s+[А-ЯЁа-яё-]+)?\?$")),
    5: ("câu cảm thán với какой / как / сколько", re.compile(r"^(?:какой|какая|какое|какие|как|сколько)\b[^?]*!$", re.I)),
}
PER_KIND = 12
PER_SPEAKER = 3


def main(root: str, copy: bool) -> int:
    tsv = os.path.join(root, "validated.tsv")
    if not os.path.exists(tsv):
        print(f"Không thấy {tsv}", file=sys.stderr)
        return 1
    rows = list(csv.DictReader(open(tsv, encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE))
    picked = defaultdict(list)
    per_speaker = defaultdict(int)
    # Giọng nữ trước, rồi câu nhiều phiếu xác nhận.
    rows.sort(key=lambda r: (not (r.get("gender") or "").startswith("female"), -int(r.get("up_votes") or 0)))
    for r in rows:
        s = (r.get("sentence") or "").strip()
        if int(r.get("up_votes") or 0) < 2 or int(r.get("down_votes") or 0) != 0:
            continue
        n = len(s.split())
        if not 2 <= n <= 7 and not (n == 2 and s.startswith("А ")):
            continue
        for k, (_, rx) in KIND.items():
            if len(picked[k]) >= PER_KIND or not rx.match(s):
                continue
            sp = (r.get("client_id") or "")[:16]
            if per_speaker[(k, sp)] >= PER_SPEAKER:
                continue
            per_speaker[(k, sp)] += 1
            picked[k].append({"path": r["path"], "sentence": s, "gender": r.get("gender") or "?"})
            break
    out_dir = os.path.join(os.path.dirname(__file__), "..", "..", ".cache", "cv")
    for k, (label, _) in KIND.items():
        print(f"\nИК-{k} — {label}: {len(picked[k])} câu")
        for p in picked[k]:
            print(f"  {p['path']}\t{p['gender']}\t{p['sentence']}")
            if copy:
                os.makedirs(os.path.join(out_dir, f"ik{k}"), exist_ok=True)
                shutil.copy(os.path.join(root, "clips", p["path"]), os.path.join(out_dir, f"ik{k}", p["path"]))
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1], "--copy" in sys.argv))
