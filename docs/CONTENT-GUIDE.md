# Hướng dẫn soạn nội dung

Nội dung học tách khỏi mã nguồn, nằm trong `content/`. Schema (Zod) ở `content/schema/index.ts`; JSON Schema sinh ra
ở `content/schema/json/` (VS Code tự gợi ý khi file có dòng `"$schema"`).

## Cấu trúc

```
content/
  config/levels.json          cấp độ A0–C2: tên, kỳ thi, "làm được gì", số từ mục tiêu
  a1/01-znakomstvo/unit.json  một Unit = một thư mục <cấp>/<số thứ tự>-<tên>
  lexicon/a1.json             từ dùng trong ví dụ/bài tập nhưng chưa dạy ở phần Từ mới (đại từ, giới từ, tên riêng…)
  reference/a1.json           Bảng tra nhanh (cách, chia động từ, giới từ, số đếm…)
  demo/exercises.json         bài mẫu cho trang #/demo (dạng chưa có trong Unit)
  audio/overrides.json        sửa cách đọc của TTS cho từ khó (văn bản hiển thị không đổi)
  _generated/morph.json       sinh bởi `npm run build:lemmas` (pymorphy3) — commit cùng nội dung
```

## Một Unit gồm 11 phần (CLAUDE.md mục 4.4)

`goals` (3–5) · `vocab` (10–25 mục) · `dialogue` · `grammar` (có `compareVi` bắt buộc) · `pronunciation`
(`drill` ≥ 3, `exercises` là id bài luyện phát âm trong `practice`) · `practice` (15–40, dễ → khó) · `listening`
(≥ 2 bài) · `speaking` (câu shadowing + nhiệm vụ tự nói) · `writing` (có bài mẫu + tiêu chí tự chấm) · `culture` ·
`summary` (bảng tóm tắt + bài kiểm tra ≥ 8 câu, `passPercent` mặc định 80).

## Quy tắc tiếng Nga

- **Mọi từ ≥ 2 nguyên âm phải có dấu trọng âm** U+0301 đặt **sau** nguyên âm được nhấn: `студе́нт`. Cách gõ: gõ
  nguyên âm rồi dấu (bàn phím ảo trong app có phím ◌́).
- Miễn trọng âm: từ một âm tiết; chữ viết tắt viết hoa toàn bộ (ТРКИ); phiên âm trong `[...]`; mảnh từ có gạch nối
  (`-ка`); giới từ không mang trọng âm `обо, ото, изо, подо, надо, передо, предо`.
- Dùng **ё** khi phát âm là ё (`всё`, `ещё`). Validator gợi ý nếu pymorphy3 biết từ đó có ё.
- Mọi từ trong câu phải có trong từ điển (Từ mới của Unit hoặc `content/lexicon/<cấp>.json`). Từ của cấp cao hơn
  xuất hiện ở cấp thấp → cảnh báo.
- Dạng từ ghi trong `forms` (cách 2, số nhiều, chia động từ…) được kiểm tra chéo với pymorphy3.

## Quy tắc tiếng Việt

- Dịch **tự nhiên**, không word-by-word. Khi cấu trúc khác xa, thêm `literal` (nghĩa đen).
- Giải thích ngắn, có ví dụ, có mục «So với tiếng Việt» và lỗi người Việt hay mắc (`viNote`).
- **Không để lọt chữ tiếng Anh** ra giao diện: nhãn chủ điểm (`topics`) và mọi chuỗi hiển thị viết bằng tiếng Việt
  («bảng chữ cái», không phải «alphabet»). `validate:content` báo lỗi khi một từ có trong danh sách từ tiếng Anh thông
  dụng mà không phải âm tiết tiếng Việt (`src/lib/lang-check.ts`). Từ mượn quen dùng (pizza, internet), tên riêng, tên
  chữ cái Hy Lạp thì thêm vào `LATIN_ALLOW`; từ tiếng Anh trích làm ví dụ phát âm viết sau «tiếng Anh» («như "l" trong
  tiếng Anh «ball»») hoặc để trong ngoặc vuông IPA.
- Mỗi Unit chọn một minh hoạ bằng trường `art` (danh sách `ART_NAMES` trong schema); trong một cấp không trùng hình.

## Bài tập (16 dạng, mục 5)

`mcq`, `gap`, `inflect`, `match`, `order-words`, `order-paragraph`, `dictation`, `listen-choose`, `stress`,
`minimal-pair`, `translate`, `fix-error`, `aspect`, `transform`, `reading-tf`, `writing`.

- Mỗi lựa chọn trắc nghiệm có `explain` — **kể cả lựa chọn sai** (vì sao sai).
- Chỗ trống đánh dấu `[[0]]`, `[[1]]`… trong `text`; mỗi chỗ có `answers` (nhiều đáp án đúng) và `traps`
  (câu trả lời sai hay gặp + giải thích riêng).
- `id` bài tập: `<id Unit>.<mã>` (ví dụ `a1-01.p05`), không trùng trong toàn bộ nội dung.
- `grammarPoint`: id điểm ngữ pháp để câu sai được đưa vào lịch ôn FSRS.
- **Lựa chọn sai và `traps` chỉ dùng dạng có thật** (thể kia, thì khác, ngôi khác, cách khác), không bịa dạng
  «trông như lỗi» (чита́и, положь). Người học nhớ cả dạng sai nhìn thấy; validator cũng báo lỗi từ không có trong từ điển.
- `fix-error` thay đúng **một** từ (`errorIndex`): soạn câu sao cho sửa một từ là đủ.
- `aspect`: mỗi chỗ trống cho cặp НСВ / СВ, đáp án đúng và giải thích cho **cả hai** lựa chọn; ngữ cảnh phải có dấu
  hiệu quyết định (ка́ждый день, уже́, за час, нельзя́ = cấm…), không để câu mà cả hai thể đều đúng.
- Động từ có cặp thể: gắn `aspectPair` ở **cả hai** mục (validator kiểm hai chiều).

## Ngân hàng câu hỏi xếp lớp (`content/placement/<cấp>.json`)

- Mỗi cấp ≥ 40 câu, mỗi kỹ năng (vocab, grammar, reading, listening) ≥ 8 câu; phải có từ A0 tới cấp ngay trên cấp
  cao nhất đã có Unit (hiện tại A0–A2).
- id dạng `pl.<cấp>.<chữ đầu kỹ năng><số>`, ví dụ `pl.a1.g03`. Đúng 1 đáp án đúng, 3–4 lựa chọn, không trùng nhau.
- Câu đọc hiểu có `text` (tiếng Nga); câu nghe có `audio.ru` (văn bản không hiện cho người học). Chỉ câu nghe có audio.
- Mọi chữ Nga theo quy tắc chung (trọng âm, ё, có trong từ điển, không vượt cấp). Từ cấp A1–A2 chưa có Unit được thêm vào
  `content/lexicon/<cấp>.json`; khi soạn Unit tương ứng thì chuyển mục từ đó vào `unit.json`.
- Audio câu nghe nằm ở `public/audio/common/` (test xếp lớp chạy trước khi biết cấp).

## Bài thi thử cuối cấp (`content/exam/<cấp>.json`)

- Đúng 5 phần theo thứ tự ТРКИ: `lexgram`, `reading`, `listening`, `writing`, `speaking`. Mỗi phần có `title`,
  `minutes` (chỉ là gợi ý, app không đếm ngược) và `intro`.
- Ba phần đầu dùng các dạng bài tập chung (≥ 10 bài mỗi phần; phần nghe chỉ gồm `listen-choose`, `dictation`).
  Phần viết gồm bài `writing` (tự chấm theo tiêu chí). Phần nói dùng `speaking`: ≥ 3 nhiệm vụ, mỗi nhiệm vụ có yêu cầu,
  câu hỏi có audio (tuỳ chọn), câu trả lời mẫu có audio và tiêu chí tự chấm.
- `passPercent`: ngưỡng đạt cho mỗi phần. id bài tập dạng `<id bài thi>.<mã>`, ví dụ `a1-exam.lg05`.
- Đề phải tự soạn; không chép hay phỏng theo đề thi thật hoặc sách luyện thi có bản quyền.
- Kết quả lưu trong meta `exam:<cấp>` của tiến độ (có trong file sao lưu).

## Thư viện đọc (`content/library/<cấp>/<id>.json`)

- Tên file trùng id, id dạng `lib-<tên>` (chữ Latin thường, số, gạch nối); thư mục trùng `level`. `order` liên tục
  trong mỗi cấp.
- `after`: Unit mà sau đó người học đã biết mọi từ trong truyện. Từ học ở Unit sau `after` bị cảnh báo; nếu thật sự
  cần, ghi vào `glossary` (từ đó không cần có trong từ điển, hiện thành bảng chú giải cuối truyện).
- 3–40 đoạn, mỗi đoạn có `ru`, `vi` (bản dịch tự nhiên, không dịch từng chữ) và `note` tuỳ chọn (nghĩa đen, giải
  thích ngữ pháp). Giọng đọc đặt cho cả truyện (`voice`) hoặc từng đoạn; người kể và nhân vật nói là nữ.
- 3–10 câu hỏi đọc hiểu, chỉ dùng các dạng `mcq`, `reading-tf`, `order-paragraph`, `translate`; id dạng
  `<id truyện>.qNN`. Giải thích cho cả đáp án sai, trích câu trong truyện khi được.
- `source`: `{"kind": "self"}` cho truyện tự soạn. Tác phẩm hết bản quyền dùng `{"kind": "public-domain", "author",
"work", "edition", "year", "note"}`: văn bản lấy từ ấn bản cũng đã hết bản quyền, `note` ghi đã chuyển chính tả cũ
  sang mới, thêm trọng âm và lược bớt (nếu có); tên tác phẩm phải có trong `CREDITS.md`.
- Audio nằm cùng thư mục audio của cấp, tải theo từng truyện.

## Âm thanh

Mọi văn bản cần đọc (từ, câu ví dụ, hội thoại, bài nghe, shadowing, bài tập nghe) được thu thập tự động. Sau khi sửa
nội dung:

```bash
bash scripts/fetch-voices.sh        # lần đầu: tải mô hình Silero v5_6_ru (cần mạng tới models.silero.ai)
python3 -m venv .venv && .venv/bin/pip install -r scripts/requirements-audio.txt -r scripts/requirements-lemmas.txt
npm run build:lemmas                # cập nhật bảng dạng từ
npm run build:audio -- --prune      # sinh audio còn thiếu, xoá file không còn dùng
npm run build:audio -- --redo "коне́чно"  # sinh lại các đoạn chứa chuỗi này (sau khi thêm ngoại lệ trong content/audio/overrides.json)
npm run validate:content
```

Giọng (Silero, đều là nữ): thuộc tính `voice` (`kseniya` | `xenia` | `baya`) ở mục từ, người nói hoặc câu; mặc định
`kseniya`. Hội thoại hai người: người thứ nhất `kseniya`, người thứ hai `xenia`; người thứ ba (nếu có) `baya`.
Trọng âm được truyền cho Silero từ dấu U+0301 (đổi thành `+`), nên văn bản bắt buộc có đủ trọng âm và ё.

**Người nói là nữ (quy tắc của chủ dự án, áp dụng cho mọi Unit):**

- Mọi giọng đọc đều là nữ, nên mọi nhân vật NÓI trong hội thoại, bài nghe độc thoại và nhập vai phải là nữ: Ма́ма,
  Дочь, Светла́на Ива́новна, Ма́ша, И́ра…
- Lời của người nói dùng đúng giống cái: động từ quá khứ (была́, пришла́), tính từ ngắn (ра́да, гото́ва), danh từ
  nghề nghiệp (студе́нтка; преподава́тель, врач dùng chung cho cả hai giống). Bản dịch tiếng Việt phải khớp: «cô»,
  «mẹ», «con gái»…
- Nhân vật nam vẫn được NHẮC TỚI trong câu như bình thường: «Э́то мой брат.», «А па́па? Па́па до́ма?».
- Phần ngữ pháp, bảng và câu ví dụ vẫn dạy đủ dạng nam và nữ (Я студе́нт / Я студе́нтка, был / была́), để người học
  nam nói đúng giống của mình.

## Duyệt nội dung

Nội dung mới luôn có `"reviewed": false, "reviewer": null`. Người duyệt dùng trang ẩn `#/admin/review`, xuất file và
`npm run apply:review -- <file>` sẽ ghi `reviewed`, `reviewer`, `reviewNote` vào đúng chỗ.

Giao diện học **không** gắn nhãn «chờ duyệt» ở từng bài, từng Unit hay thẻ tra từ; trạng thái chung chỉ ghi ở trang
Giới thiệu và trang `#/admin/review`.

## Kiểm tra trước khi commit

```bash
npm run validate:content   # schema, liên kết, trọng âm, từ điển, đáp án, pymorphy3, audio, trạng thái duyệt
npm run build
```
