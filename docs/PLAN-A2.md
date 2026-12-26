# Kế hoạch Giai đoạn 3a — cấp A2 (ТРКИ Базовый) — ĐÃ DUYỆT (2026-12-22)

> Tài liệu kế hoạch, chưa có code. Theo CLAUDE.md mục 12, Giai đoạn 3 gồm A2 **và** B1. Đề xuất chia làm hai:
> **3a = A2** (tài liệu này) và **3b = B1**, lập kế hoạch riêng sau khi A2 xong.

## 1. Điểm xuất phát

- **Đã có:**
  - A0 (6 Unit) và A1 (24 Unit, thi thử Элементарный);
  - từ điển A0 + A1 có 782 mục;
  - ngân hàng câu hỏi xếp lớp A2 (40 câu);
  - 14 mục từ A2 trong `content/lexicon/a2.json`, phần lớn là từ dùng trong test xếp lớp.
- **Dạng bài tập:** 16 dạng đã có, gồm `aspect` (chọn thể) và `transform` (biến đổi câu). A2 không cần dạng mới.
- **Chưa có:**
  - thư viện đọc;
  - trò chơi «Động từ chuyển động» và «Hội thoại nhập vai» (CLAUDE.md giao cho Giai đoạn 3);
  - bảng tra nhanh A2;
  - chế độ «thi như thật» (IDEAS mục 7).

## 2. Mục tiêu

- **Làm được** (CLAUDE.md mục 4.1): xoay xở trong đời sống hằng ngày, kể chuyện đã qua, nói về kế hoạch.
- **Từ vựng cộng dồn ~1 300:**
  - cần thêm khoảng **520 từ**, tức 24 Unit × ~22 từ;
  - 14 từ lexicon A2 hiện có được chuyển vào Unit.
- **Số giờ:** `level-hours.json` ghi 120 giờ cho A2, tức khoảng 5 giờ mỗi Unit kể cả ôn tập. Không đổi.
- **Chuẩn chất lượng như A1:**
  - mỗi Unit đủ 11 phần, 20–25 từ, 23–25 bài luyện, bài kiểm tra cuối Unit 10 câu;
  - audio Silero giọng nữ; hội thoại chỉ có nhân vật nữ nói;
  - mọi nội dung `reviewed: false`;
  - `validate:content --strict` sạch.

## 3. Phạm vi ngữ pháp

Đủ những gì CURRICULUM.md giao cho A2, cộng phần động từ chuyển động có tiền tố anh yêu cầu (xem mục 9, câu 1).

| Khối                       | Nội dung                                                                                                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cách, số ít                | Đủ 6 cách của danh từ, tính từ, đại từ chỉ định (э́тот, тот), sở hữu (мой, свой); giới từ đi kèm từng cách                                                                               |
| Đại từ                     | Đại từ nhân xưng ở 6 cách (меня́, мне, мной, обо мне); свой, сам, себя́ (cơ bản)                                                                                                          |
| Cách, số nhiều             | Đủ 6 cách số nhiều; cách 2 số nhiều (-ов / -ей / đuôi rỗng); số đếm + danh từ (2 кни́ги, 5 книг); мно́го / ма́ло / не́сколько + cách 2                                                      |
| Thể động từ                | НСВ / СВ ở quá khứ (quá trình hay kết quả, lặp lại hay một lần) và tương lai (бу́ду + НСВ, СВ chia ngôi); cặp thể tạo bằng tiền tố, hậu tố, khác gốc (брать / взять, говори́ть / сказа́ть) |
| Mệnh lệnh                  | -й / -и / -ь, -те; thể trong mệnh lệnh mức cơ bản (phần sâu ở B1)                                                                                                                       |
| Động từ khuyết thiếu       | мочь / уме́ть, на́до / ну́жно / мо́жно / нельзя́ + НСВ / СВ; начина́ть / конча́ть + НСВ                                                                                                        |
| Chuyển động, không tiền tố | идти́ / ходи́ть, е́хать / е́здить, лете́ть / лета́ть, плыть / пла́вать, бежа́ть / бе́гать, нести́ / носи́ть, вести́ / води́ть, везти́ / вози́ть                                                        |
| Chuyển động, có tiền tố    | по-, при-, у-, в-, вы- với идти́ / е́хать; за-, до-, пере- ở mức từ vựng (зайти́ в магази́н); đi với giới từ в / на / к / из / с / от                                                       |
| So sánh                    | Hơn (бо́льше, интере́снее, лу́чше, чем / cách 2); nhất (са́мый)                                                                                                                             |
| Câu phức                   | что, где, куда́, когда́, потому́ что / поэ́тому, е́сли (điều kiện thực); ли (не зна́ю, придёт ли); lời nói gián tiếp đơn giản (сказа́ла, что…; спроси́ла, где…)                                 |
| Thời gian                  | че́рез, наза́д, в / на / за + cách 4, с… до…, năm (в 2001 году́), bao lâu (два часа́)                                                                                                       |
| Động từ -ся thường gặp     | начина́ться, конча́ться, находи́ться, встреча́ться, интересова́ться + cách 5 (hệ thống đầy đủ ở B1)                                                                                          |

**Để lại B1, đúng như CURRICULUM.md:**

- giả định (бы, чтобы);
- кото́рый;
- các tiền tố chuyển động còn lại (под-, от-, про-, об-, с-, раз-) và tiền tố với нести́ / вести́ / везти́;
- thể trong phủ định và mệnh lệnh ở mức sâu;
- số đếm ở mọi cách.

## 4. Danh sách Unit (24 Unit, 7 khối)

Chủ điểm bám danh sách chủ điểm công khai của ТРКИ Базовый (đời sống, học tập, du lịch, sức khoẻ, thành phố, văn hoá).
Chưa đối chiếu với văn bản chính thức (QUESTIONS mục 3). Nhân vật chính tiếp tục là Минь, Лан, Ма́ша, И́ра.

| Unit  | Tên (dự kiến)             | Chủ điểm                        | Ngữ pháp trọng tâm                                        | Phát âm trọng tâm                               |
| ----- | ------------------------- | ------------------------------- | --------------------------------------------------------- | ----------------------------------------------- |
| A2-01 | Сно́ва вме́сте              | gặp lại sau kỳ nghỉ, ôn A1      | cách 2 số ít đủ: без, для, по́сле, до, о́коло, кро́ме, от    | đuôi -ого / -его đọc [ово]                      |
| A2-02 | Пода́рки                   | quà tặng, ngày lễ               | cách 3 số ít danh từ, tính từ; к, по + cách 3             | trọng âm đổi chỗ: рука́ — ру́ку                   |
| A2-03 | С кем ты дру́жишь?         | bạn bè, sở thích                | cách 5 số ít; с + cách 5; быть / стать / рабо́тать кем     | phụ âm đôi, đồng hoá с + phụ âm (с бра́том [зб]) |
| A2-04 | Где э́то нахо́дится?        | bản đồ, vị trí                  | над, под, пе́ред, за, ме́жду + cách 5; cách 6 đủ            | ИК-3 trong câu hỏi dài                          |
| A2-05 | Ты меня́ по́мнишь?          | điện thoại, tin nhắn, mạng      | đại từ 6 cách; свой; сам, себя́                            | nguyên âm sau ж, ш, ц                           |
| A2-06 | На ры́нке                  | chợ, cân đo, giá                | cách 2 số nhiều; số đếm + danh từ; ско́лько, мно́го         | trọng âm số nhiều: го́род — города́               |
| A2-07 | Сосе́ди по общежи́тию       | ký túc xá, hàng xóm             | số nhiều cách 3, 5, 6 (-ам, -ами, -ах)                    | ь giữa từ (семья́, пла́тье)                       |
| A2-08 | Семе́йный пра́здник         | Tết, Năm mới, gia đình          | số nhiều cách 4 động vật; bảng tổng hợp 6 cách            | ИК-5 (cảm thán: Кака́я ёлка!)                    |
| A2-09 | Что ты сде́лала вчера́?     | việc nhà, cuối tuần             | thể ở quá khứ: quá trình / kết quả, lặp lại / một lần     | trọng âm quá khứ: была́, начала́                  |
| A2-10 | Пла́ны на ле́то             | kế hoạch, kỳ nghỉ               | tương lai НСВ / СВ; cặp thể hậu tố và khác gốc            | trọng âm động từ: купи́ть — ку́пишь               |
| A2-11 | Как пригото́вить борщ?     | nấu ăn, công thức               | mệnh lệnh thức; thể trong mệnh lệnh (cơ bản)              | ИК-2 trong câu mệnh lệnh                        |
| A2-12 | Я научу́сь!                | kỹ năng, học lái xe, bơi        | мочь / уме́ть; на́до, нельзя́ + НСВ / СВ; начина́ть + НСВ     | chia ngữ đoạn trong câu dài                     |
| A2-13 | Куда́ ты идёшь?            | đi lại trong thành phố          | идти́ / ходи́ть, е́хать / е́здить: một chiều và nhiều chiều   | -тся / -ться (ôn)                               |
| A2-14 | Путеше́ствие               | máy bay, tàu thuỷ, du lịch      | лете́ть / лета́ть, плыть / пла́вать, бежа́ть / бе́гать         | ё có trọng âm: лётчик, полёт                    |
| A2-15 | Перее́зд                   | chuyển nhà, đưa đón con         | нести́ / носи́ть, вести́ / води́ть, везти́ / вози́ть            | cặp е / ё: несёт, везёт                         |
| A2-16 | Ко мне пришли́ го́сти       | khách đến, tiễn khách           | по-, при-, у- + идти́ / е́хать; к, от + cách 3 / 2          | [j] ở chỗ nối tiền tố (прие́хать, уе́хать)¹       |
| A2-17 | В метро́ и на вокза́ле      | lối vào, lối ra, chuyển tàu     | в-, вы-, за-, до-, пере- (mức từ vựng); из / с + cách 2   | ъ sau tiền tố (подъе́зд, отъе́зд)¹                |
| A2-18 | Что лу́чше?                | chọn mua, so sánh thành phố     | so sánh hơn, nhất; чем / cách 2                           | trọng âm so sánh: быстре́е, лу́чше                |
| A2-19 | Е́сли бу́дет хоро́шая пого́да | thời tiết, mùa, dự định         | е́сли, когда́ + tương lai СВ; потому́ что / поэ́тому          | ИК-3 ở mệnh đề phụ đứng trước                   |
| A2-20 | Что она́ сказа́ла?          | tin nhắn, kể lại lời người khác | lời nói gián tiếp; что, где, ли                           | ИК-3 với ли                                     |
| A2-21 | Запи́сь к врачу́            | hẹn giờ, bác sĩ, đặt vé         | biểu đạt thời gian: че́рез, наза́д, на / за + cách 4, с… до | số và ngày tháng trong lời nói nhanh            |
| A2-22 | Её биогра́фия              | tiểu sử, đời người              | năm, tháng; роди́лась, ста́ла + cách 5; thể khi kể chuyện   | trọng âm năm: в две ты́сячи пе́рвом году́          |
| A2-23 | Собесе́дование             | xin việc, phỏng vấn             | động từ -ся thường gặp; интересова́ться + cách 5           | -ся / -сь sau nguyên âm và phụ âm               |
| A2-24 | Ро́ссия и Вьетна́м          | so sánh hai nước, ôn tập A2     | ôn 6 cách số ít và số nhiều, thể, chuyển động             | ôn ngữ điệu ИК-1…ИК-5                           |

¹ Đổi khi soạn (DECISIONS mục 46): подъе́хать, въе́хать cần tiền tố под-, в- với е́хать chưa dạy ở A2, nên dùng
ví dụ bằng từ đã học.

- **A2-22:** tiểu sử một phụ nữ nổi tiếng, ví dụ Валенти́на Терешко́ва, viết lại hoàn toàn bằng lời tự soạn. Lý do: người
  kể và nhân vật đều là nữ, khớp quy tắc giọng nữ.
- **A2-08, «Семе́йный пра́здник»:** so sánh Tết và Новый год, theo kiểu ghi chú văn hoá «So với tiếng Việt».

## 5. Thư viện đọc song ngữ (tính năng mới, dùng lại cho B1 trở lên)

- **Trang:**
  - `#/library`: danh sách theo cấp; truyện được gợi ý mở khi đã học tới Unit có đủ từ (vẫn đọc trước được, xem
    DECISIONS mục 38);
  - `#/library/<id>`: đọc từng đoạn Nga — Việt, ẩn hoặc hiện bản dịch; bấm từ để tra (dùng thẻ tra từ có sẵn);
    nghe từng đoạn hoặc cả bài; 3–5 câu hỏi hiểu; thêm từ vào ôn tập.
- **Dữ liệu:**
  - mỗi truyện một file `content/library/<cấp>/<id>.json` có schema Zod;
  - trường `source`:
    - `self` (tự soạn);
    - hoặc `public-domain`, ghi tác giả, ấn bản gốc, năm, ghi chú chuyển chính tả cũ sang mới, và ghi vào CREDITS.md;
  - được `validate:content` kiểm như Unit: trọng âm, ё, từ chưa có trong từ điển, cảnh báo từ trên cấp.
- **Audio:**
  - sinh lúc build, tải theo truyện như audio của Unit;
  - service worker không tải trước.
- **Nội dung A2, 10 truyện:**
  - **7 truyện tự soạn**, mỗi khối Unit một truyện, kể về nhân vật nữ quen thuộc, mỗi truyện 150–300 từ.
    Ví dụ: Лан lạc đường trong метро́, bức thư gửi mẹ, cái bánh của bà, đêm giao thừa ở ký túc xá.
  - **3 truyện ngắn hết bản quyền** của Лев Толсто́й trong «Но́вая а́збука» (1875), dự kiến «Ко́сточка», «Котёнок»,
    «Лев и соба́чка».
    - Толсто́й mất năm 1910.
    - Văn bản lấy từ ấn bản 1875 (chính tả cũ), tự chuyển sang chính tả hiện đại.
    - Chú giải từ khó, không sửa nội dung.
    - Còn cần nguồn văn bản (mục 9, câu 3).

## 6. Thi thử ТРКИ Базовый và chế độ «thi như thật»

- **Đề:**
  - `content/exam/a2.json`, 5 phần như đề A1: từ vựng–ngữ pháp, đọc, nghe, viết, nói;
  - đề tự soạn, chỉ mô phỏng **định dạng**, phủ A2-01…A2-24;
  - **dự kiến** khoảng 60 câu từ vựng–ngữ pháp, đọc 3–4 văn bản / ~20 câu, nghe ~20 câu, viết 2 bài, nói 4–6 nhiệm vụ;
  - số câu và thời lượng sẽ đối chiếu với mô tả công khai của định dạng ТБУ. Phần nào không đối chiếu được thì ghi
    «ước tính» trong QUESTIONS (như ngưỡng 66% của A1).
- **Chế độ «thi như thật»** (IDEAS mục 7, anh đã duyệt): làm một lần, dùng cho cả đề A1 lẫn A2.
  - Tuỳ chọn, **mặc định tắt**, bật ở màn hình bắt đầu thi.
  - Mỗi phần có đồng hồ thời gian đã làm và còn lại, **ẩn được**.
  - Hết giờ chỉ nhắc nhẹ và cho nộp, **không khoá bài**.
  - Không hiện đáp án từng câu cho tới khi nộp phần đó (như thi thật). Không gắn với XP hay chuỗi ngày.
  - Trang kết quả gom 5 phần, so với ngưỡng đạt.
  - Câu sai nhóm theo điểm ngữ pháp, có nút «Đưa vào ôn tập» (FSRS).
  - Lịch sử các lần thi lưu trong IndexedDB và nằm trong file sao lưu, là trường tuỳ chọn nên không cần tăng
    `BACKUP_VERSION`.

## 7. Phần đi kèm

- **Trò chơi** (CLAUDE.md mục 7, giao cho Giai đoạn 3):
  - **«Động từ chuyển động»**: hình SVG tự vẽ cảnh đường đi (một chiều, đi rồi về, thường xuyên, bằng xe hay đi bộ…),
    chọn đúng động từ; lấy từ các Unit đã học (A2-13…A2-17).
  - **«Hội thoại nhập vai»** rẽ nhánh: quán cà phê, ga tàu, bệnh viện, ký túc xá; câu tự soạn, nhân vật nữ; mỗi lựa
    chọn có phản hồi giải thích.
  - **Tuỳ chọn:** «Chuỗi cách» (chia nhanh một danh từ đủ 6 cách) hợp với khối 1–2. Đề xuất làm nếu anh đồng ý.
- **Bảng tra nhanh A2** (`content/reference/a2.json`): bảng đuôi 6 cách số ít / số nhiều, cặp thể thường gặp, động từ
  chuyển động và tiền tố, giới từ với cách.
- **Ngân hàng câu hỏi xếp lớp A2** (40 câu, đã có): rà lại cho khớp nội dung thật của các Unit.
- **Planner:** `unitsPlanned` của A2 đặt thành 24; lộ trình tự có thêm Unit A2.
- **Tài liệu:** CURRICULUM.md (bảng Unit A2, từ vựng), CREDITS.md (truyện Толсто́й), DECISIONS.md, PROGRESS.md.

## 8. Ước lượng PR

Mỗi PR làm như A1: commit và push sau từng Unit, ảnh chụp 375 / 1280 sau từng bước, chạy lại toàn bộ e2e trước khi mở PR,
báo dung lượng audio từng cấp.

| PR   | Nội dung                                                                                              | Ghi chú                        |
| ---- | ----------------------------------------------------------------------------------------------------- | ------------------------------ |
| 3a-1 | Thư viện đọc: schema, validate, audio theo truyện, trang `#/library`; 2 truyện tự soạn A1 để chạy thử | tính năng mới, ít nội dung     |
| 3a-2 | A2-01…A2-04 (cách số ít) + bảng tra A2 (phần cách)                                                    |                                |
| 3a-3 | A2-05…A2-08 (đại từ, số nhiều) + trò chơi «Chuỗi cách» nếu anh duyệt                                  |                                |
| 3a-4 | A2-09…A2-12 (thể động từ, mệnh lệnh, khuyết thiếu)                                                    |                                |
| 3a-5 | A2-13…A2-17 (chuyển động) + trò chơi «Động từ chuyển động»                                            | khối khó nhất, có thể tách đôi |
| 3a-6 | A2-18…A2-24 (so sánh, câu phức, thời gian, -ся, ôn tập)                                               | 7 Unit, có thể tách đôi        |
| 3a-7 | 10 truyện A2 (7 tự soạn, 3 Толсто́й)                                                                   | PR mở (2026-12-26)             |
| 3a-8 | Thi thử Базовый + chế độ «thi như thật» (cho cả A1)                                                   | PR mở (2026-12-26)             |
| 3a-9 | Trò chơi «Hội thoại nhập vai», rà ngân hàng xếp lớp A2, kiểm tra cuối giai đoạn                       | Định nghĩa hoàn thành (mục 13) |

- **Tổng:** khoảng **9 PR**, có thể thành 10–11 nếu tách đôi 3a-5 hoặc 3a-6.
- **3a-5 đã tách đôi (2026-12-24):** 3a-5a = A2-13…A2-15 (không tiền tố) + trò «Động từ chuyển động»;
  3a-5b = A2-16, A2-17 (có tiền tố).
- **3a-6 đã tách đôi (2026-12-25):** 3a-6a = A2-18…A2-20 (so sánh, câu phức, lời nói gián tiếp);
  3a-6b = A2-21…A2-24 (thời gian, tiểu sử, -ся, ôn tập). A2 nay đủ 24 Unit theo bảng mục 3.
- **Audio:** A1 hiện 19,1 MB cho 24 Unit. Dự kiến A2 khoảng 22–28 MB (câu dài hơn), thư viện đọc A2 khoảng 3–5 MB.
- **Repo:** hiện khoảng 77 MB (gồm `.git`), dự kiến khoảng 130 MB sau A2, vẫn dưới mức 500 MB.

## 9. Quyết định của chủ dự án (2026-12-22): duyệt theo đề xuất

1. Tiền tố chuyển động: chia như mục 3 (A2 phần thường dùng nhất, B1 hệ thống đầy đủ). Đã sửa CURRICULUM.md.
2. 24 Unit.
3. Nguồn văn bản Толсто́й: ru.wikisource.org (chủ dự án mở host, 2026-12-26). Hai trang nguồn không ghi ấn bản gốc;
   xem DECISIONS mục 64, QUESTIONS câu 18.
4. Có làm trò chơi «Chuỗi cách» (PR 3a-3).
5. Bắt đầu bằng PR 3a-1 (thư viện đọc).

### Câu hỏi ban đầu

1. **Động từ chuyển động có tiền tố.** CLAUDE.md mục 4.2 và CURRICULUM.md xếp phần này vào **B1**; anh yêu cầu đưa vào
   A2. Đề xuất chia như mục 3: A2 dạy tiền tố thường dùng nhất (по-, при-, у-, в-, вы-; за-, до-, пере- ở mức từ vựng)
   với идти́ / е́хать; B1 dạy hệ thống đầy đủ. Anh duyệt thì tôi ghi vào DECISIONS và sửa CURRICULUM.
2. **Số Unit:** 24 Unit khoảng 22 từ (như A1), hay ít Unit hơn nhưng mỗi Unit dài hơn? Đề xuất 24, để mỗi buổi học
   30–60 phút đúng mục 4.4.
3. **Nguồn văn bản Толсто́й.** Mạng của phiên này không mở được ru.wikisource.org hay archive.org. Cần anh chọn một
   trong hai: thêm một host vào danh sách được phép (tôi sẽ đề nghị đúng host đó), hoặc bỏ 3 truyện hết bản quyền và
   thay bằng truyện tự soạn.
4. **Trò chơi «Chuỗi cách»:** làm trong A2 (đề xuất) hay để sau?
5. **Thứ tự:** bắt đầu bằng PR 3a-1 (thư viện đọc), hay vào nội dung A2-01 trước và làm thư viện sau?
