# Chương trình học

Khung: **CEFR** (A1–C2) và hệ thống thi **ТРКИ / TORFL** của Nga. Chỉ dùng **danh sách chủ điểm và khung ngữ pháp**
làm định hướng; mọi bài học, câu ví dụ, bài tập đều tự soạn — không chép giáo trình hay đề thi.

## Cấp độ

| Cấp         | Kỳ thi                  | Mục tiêu "làm được gì"                                          | Từ vựng tích luỹ (xấp xỉ) |
| ----------- | ----------------------- | --------------------------------------------------------------- | ------------------------- |
| A0 Nhập môn | —                       | Đọc, viết chữ Kirin; phát âm; trọng âm; ngữ điệu ИК-1…ИК-4      | ~150                      |
| A1          | ТРКИ Элементарный (ТЭУ) | Chào hỏi, giới thiệu, mua sắm, hỏi đường, kể về bản thân        | ~780                      |
| A2          | ТРКИ Базовый (ТБУ)      | Đời sống hằng ngày, quá khứ, kế hoạch tương lai                 | ~1 300                    |
| B1          | ТРКИ-1                  | Học tập, làm việc ở Nga; đọc báo đơn giản; bày tỏ ý kiến        | ~2 300                    |
| B2          | ТРКИ-2                  | Thảo luận, tranh luận, phim ảnh, văn bản chuyên ngành phổ thông | ~10 000                   |
| C1          | ТРКИ-3                  | Văn bản học thuật, báo chí, văn học; nói trôi chảy              | ~12 000                   |
| C2          | ТРКИ-4                  | Gần bản ngữ: sắc thái, thành ngữ, phong cách, văn học kinh điển | ~20 000                   |

Dữ liệu máy đọc: `content/config/levels.json`.

### Nguồn và mức độ chắc chắn

- Số từ ở cột cuối lấy **nguyên văn từ bảng trong yêu cầu dự án (CLAUDE.md mục 4.1)**, vốn ghi «theo tối thiểu từ vựng
  ТРКИ thường được công bố, xấp xỉ». Các bộ «Лексический минимум по русскому языку как иностранному» cho từng cấp là
  tài liệu tham chiếu dự kiến.
- **Chưa đối chiếu** được với văn bản chính thức hiện hành của Минобрнауки России / Государственный институт русского
  языка им. А. С. Пушкина (môi trường phát triển không truy cập được). Đây là việc mở — `docs/QUESTIONS.md` mục 3.
  Khi có nguồn, ghi tên văn bản, năm, nơi ban hành vào đây và sửa `levels.json` nếu cần.
- Số giờ học cho mỗi cấp (mục 15.3): xem mục «Số giờ học ước tính» ngay dưới.

### Số giờ học ước tính (`content/config/level-hours.json`)

Đây là **ước tính** để planner kiểm tra tính khả thi, không phải số liệu chính thức. Giao diện luôn ghi «ước tính».

| Cấp | Giờ từ cấp trước | Cộng dồn |
| --- | ---------------- | -------- |
| A0  | 30               | 30       |
| A1  | 150              | 180      |
| A2  | 120              | 300      |
| B1  | 300              | 600      |
| B2  | 300              | 900      |
| C1  | 300              | 1 200    |
| C2  | 600              | 1 800    |

Cách tính: lấy số giờ có hướng dẫn cộng dồn từ con số 0 (mốc trên) rồi nhân hệ số 1,5.

- **Cambridge English — Guided learning hours** (trang hỗ trợ của Cambridge English, bài «Guided learning hours»):
  A2 180–200, B1 350–400, B2 500–600, C1 700–800, C2 1 000–1 200 giờ. Số liệu cho người học **tiếng Anh**.
- **ТРКИ, cấp Элементарный (A1)**: khoảng 100–120 giờ học trên lớp, theo các bản mô tả chuẩn ТРКИ do trường đại học
  công bố lại. Chưa đọc được văn bản gốc (QUESTIONS.md mục 4).
- **Foreign Service Institute (Hoa Kỳ)**: tiếng Nga nhóm III, khoảng 44 tuần / 1 100 giờ để người nói tiếng Anh đạt
  mức làm việc chuyên nghiệp (ILR 3, quanh B2–C1). Lấy qua nguồn thứ cấp, chưa đọc trực tiếp trên state.gov.
- **Hệ số 1,5 do dự án chọn**: tỉ lệ 1 100 giờ (FSI, tiếng Nga) so với 600–800 giờ (Cambridge, tiếng Anh, B2–C1) vào
  khoảng 1,4–1,8; người Việt học tiếng Nga còn phải làm quen chữ Kirin, biến cách và trọng âm động. A0 tách 30 giờ
  khỏi phần A1 (A0 + A1 = 120 × 1,5 = 180).
- Số giờ đã gồm tự học, ôn tập, luyện kỹ năng và trò chơi — không chỉ thời gian đọc bài. Planner chia giờ của một cấp
  đều cho số Unit dự kiến (`unitsPlanned` trong `levels.json`).

## Phạm vi ngữ pháp theo cấp

**A0** — bảng chữ cái in và viết tay; nguyên âm cứng/mềm (а/я, о/ё, у/ю, ы/и, э/е); ъ, ь; giảm nguyên âm không
nhấn (аканье: о → [а]; иканье: е, я → [и]); vô thanh hoá phụ âm cuối từ (хлеб [хлеп]); đồng hoá phụ âm (вход [фхот]);
ngữ điệu ИК-1 (câu kể), ИК-2 (câu hỏi có từ để hỏi), ИК-3 (câu hỏi có/không), ИК-4 (câu hỏi đối chiếu «А вы?»).

**A1** — giống và số của danh từ; đại từ nhân xưng, sở hữu (мой, твой, наш, ваш, его, её, их); động từ hiện tại
nhóm 1 (-ешь), nhóm 2 (-ишь), bất quy tắc thường gặp (хотеть, есть, жить, идти); thì quá khứ; cách 1, cách 4
(đối tượng), cách 6 với в/на/о; cách 2 cơ bản (у меня есть / нет, из, от, số lượng); số đếm 1–1000, giờ; câu hỏi
(кто, что, где, куда, когда, почему, сколько), phủ định не / нет; câu không có động từ «là».

**A2** — đủ **6 cách** của danh từ, tính từ, đại từ số ít và số nhiều; **thể động từ** (НСВ/СВ) ở quá khứ, tương
lai, mệnh lệnh; thì tương lai (буду + НСВ; СВ chia ngôi); động từ chuyển động không tiền tố (идти/ходить,
ехать/ездить, нести/носить…); động từ chuyển động có tiền tố thường dùng nhất (по-, при-, у-, в-, вы- với идти/ехать; за-, до-,
пере- ở mức từ vựng — chủ dự án duyệt 2026-12-22, xem `docs/PLAN-A2.md`); so sánh hơn (больше, интереснее, чем…); câu phức với что, где, когда, потому что,
поэтому, если; мочь, хотеть, нужно, можно, нельзя, надо + nguyên thể; cách 3 (мне нравится, мне 20 лет).

**B1** — **hệ thống đầy đủ** động từ chuyển động có tiền tố (при-, у-, в-, вы-, по-, про-, пере-, под-, от-, до-, за-, об-,
с-, раз-; cả với нести/вести/везти; A2 đã dạy các tiền tố thường dùng nhất);
mệnh lệnh thức hai thể; giả định (бы, если бы, чтобы); mệnh đề который ở mọi cách; động từ -ся (phản thân, tương
hỗ, bị động); thể trong mệnh lệnh và phủ định (не забудь / не надо звонить); trật tự từ và trọng tâm thông tin
(тема–рема); số đếm đủ cách; số thứ tự, ngày tháng.
Thêm ba phần mà tài liệu ТРКИ-1 công khai thường nhắc tới (đánh dấu ⁺, chủ dự án duyệt ở PR #42, `docs/PLAN-B1.md` mục 3):
**động từ vị trí ⁺** (стоя́ть / ста́вить, лежа́ть / класть, висе́ть / ве́шать, сиде́ть / сажа́ть); **tính từ ngắn ⁺**
(до́лжен, рад, гото́в, за́нят, бо́лен, ну́жен, похо́ж, согла́сен, обя́зан); **phân từ bị động ngắn ⁺**, chỉ ở mức nhận biết
(откры́т, закры́т, напи́сан, постро́ен; phân từ đầy đủ vẫn dạy ở B2).

**B2** — phân từ chủ động/bị động, hiện tại/quá khứ, đầy đủ/ngắn; trạng động từ (делая / сделав); câu bị động
(построен, строится); liên từ phức hợp (несмотря на то что, в то время как, для того чтобы, по мере того как);
lối nói gián tiếp; danh từ hoá (решать → решение); văn phong khẩu ngữ và viết.

**C1** — phong cách học thuật, báo chí, hành chính; câu phức nhiều tầng; tiểu từ và sắc thái (же, ведь, -то, ли,
разве, неужели, вот, ну); cấu tạo từ (tiền tố, hậu tố); cụm từ cố định, kết hợp từ (принимать решение,
оказывать влияние).

**C2** — thành ngữ, tục ngữ, chơi chữ; văn phong cổ và văn học (tác phẩm đã hết bản quyền, có chú giải); phương ngữ
và tiếng lóng phổ thông (không thô tục); chuẩn chính âm (орфоэпия), trọng âm từ khó (звони́т, догово́р); tu từ học.

## Điểm người Việt hay sai (mục 4.3) — mỗi điểm có bài hoặc ghi chú riêng

| Điểm                                                                           | Nơi dạy                                                      |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Trọng âm động thay cho thanh điệu; không đọc «có dấu»                          | A0 (nhập môn ngữ âm); A1-01 phần Phát âm (trọng âm + аканье) |
| Tổ hợp phụ âm (здравствуйте, взгляд): không chèn nguyên âm, không nuốt âm cuối | A0; A1-01 phần Nói (здр-)                                    |
| ы/и, л/ль, р rung, ш/щ, ж/з, б/п, cặp cứng/mềm                                 | A0, mỗi cặp một bài nghe phân biệt (`minimal-pair`)          |
| Cách, giống, thể, hoà hợp (tiếng Việt không biến hình)                         | Từ A1; Bảng tra nhanh; trò «Chuỗi cách» (Giai đoạn 2)        |
| Trật tự từ mang nghĩa                                                          | B1 (тема–рема), ghi chú từ A1                                |
| ты/вы, tên và phụ danh (имя-отчество), văn hoá giao tiếp                       | A1-01 (ngữ pháp, hội thoại, văn hoá)                         |

## Kế hoạch Unit

**Đã có (Giai đoạn 1 và 2):** 6 Unit A0, 24 Unit A1 và bài thi thử Элементарный. Mọi Unit đủ 11 phần
(mục 4.4), mọi nội dung đang ở trạng thái `reviewed: false`.

| Unit  | Chủ điểm                                 | Ngữ pháp, phát âm trọng tâm                                                  | Từ  | Bài luyện |
| ----- | ---------------------------------------- | ---------------------------------------------------------------------------- | --- | --------- |
| A0-01 | Алфави́т — chữ quen và chữ lạ             | bảng chữ cái, chữ in                                                         | 24  | 17        |
| A0-02 | Сыр, мир, мёд                            | nguyên âm cứng/mềm, ы/и                                                      | 20  | 18        |
| A0-03 | Хлеб и друг                              | hữu thanh/vô thanh, vô thanh hoá cuối từ, đồng hoá                           | 20  | 18        |
| A0-04 | Щи и борщ                                | ш ж щ ч ц, р rung, л cứng/mềm, ъ và ь                                        | 24  | 17        |
| A0-05 | Молоко́ и вода́                            | trọng âm, а́канье, и́канье                                                     | 20  | 18        |
| A0-06 | Кто э́то? Что э́то?                        | ngữ điệu ИК-1…ИК-4, chữ viết tay                                             | 18  | 18        |
| A1-01 | Знако́мство — làm quen                    | ты/вы, имя-отчество, из + cách 2                                             | 21  | 27        |
| A1-02 | Кто э́то? Что э́то? — của ai               | giống, số nhiều, мой/твой/чей                                                | 24  | 22        |
| A1-03 | Моя́ семья́ — gia đình                     | tính từ, hoà hợp giống                                                       | 25  | 21        |
| A1-04 | Где вы живёте? — nơi ở, nơi làm          | cách 6 với в/на                                                              | 22  | 28        |
| A1-05 | Что ты де́лаешь? — một ngày của tôi       | động từ nhóm 1                                                               | 25  | 26        |
| A1-06 | Вы говори́те по-ру́сски? — ngôn ngữ        | động từ nhóm 2, по-ру́сски                                                    | 24  | 25        |
| A1-07 | В магази́не — mua sắm                     | cách 4, хоте́ть, giá cả                                                       | 24  | 26        |
| A1-08 | Кото́рый час? — thời gian, lịch           | giờ, ngày trong tuần, số đếm                                                 | 24  | 26        |
| A1-09 | В кафе́ — quán cà phê                     | есть, пить, bữa ăn                                                           | 25  | 25        |
| A1-10 | Где вы бы́ли? — cuối tuần vừa qua         | thì quá khứ, быть                                                            | 22  | 26        |
| A1-11 | У меня́ есть… — ký túc xá                 | у меня́ есть, нет + cách 2                                                    | 22  | 25        |
| A1-12 | В го́роде — đi lại, hỏi đường             | где/куда́, идти́/ходи́ть, е́хать/е́здить, на + xe                                 | 25  | 26        |
| A1-13 | О чём э́та кни́га? — sách, Пу́шкин          | о/об + cách 6, đại từ cách 6                                                 | 20  | 25        |
| A1-14 | Что ты лю́бишь де́лать? — sở thích         | люби́ть, игра́ть в/на, -ова-/-ева-                                             | 19  | 25        |
| A1-15 | Что у вас боли́т? — sức khoẻ              | у меня́ боли́т; мне ну́жно / мо́жно / нельзя́ (cách 3 đại từ)                     | 23  | 24        |
| A1-16 | Кака́я сего́дня пого́да? — thời tiết        | câu không chủ ngữ, мне хо́лодно, шёл / бу́дет, гра́дус                          | 24  | 25        |
| A1-17 | На вокза́ле — du lịch, nhà ga             | где / куда́ / отку́да, из / с + cách 2, лете́ть                                 | 22  | 25        |
| A1-18 | Мне нра́вится Москва́ — ấn tượng           | мне нра́вится / понра́вился, по-мо́ему; -тся = [ца]                             | 25  | 24        |
| A1-19 | Когда́ у тебя́ день рожде́ния? — ngày tháng | số thứ tự, пя́тое / пя́того ма́рта, в ма́рте; ию́нь — ию́ль                        | 24  | 24        |
| A1-20 | Како́й цвет вам идёт? — quần áo           | cách 4 của tính từ, носи́ть, мне идёт; cụm phụ âm đầu từ                      | 25  | 24        |
| A1-21 | Где что стои́т? — nhà ở                   | стои́т / лежи́т / виси́т, в шкафу́, на полу́, у / напро́тив + cách 2               | 25  | 25        |
| A1-22 | В университе́те — học đại học             | учи́ть / изуча́ть / учи́ться / занима́ться; на пе́рвом ку́рсе; ь, ъ phân cách      | 24  | 23        |
| A1-23 | Кто вы по профе́ссии? — nghề nghiệp       | nghề cho nam và nữ; дава́ть, плати́ть, помога́ть + cách 3; е cứng trong từ mượn | 22  | 23        |
| A1-24 | Как она́ вы́глядит? — tả người, ôn A1      | у неё + tính từ + danh từ; челове́к — лю́ди; похо́ж на; и = [ы] sau ж, ш        | 24  | 24        |

**Thi thử Элементарный** (`content/exam/a1.json`, `#/exam/a1`): 5 phần theo định dạng ТРКИ (từ vựng–ngữ pháp 44
câu, đọc 5 văn bản/13 câu, nghe 17 câu, viết 2 bài, nói 6 nhiệm vụ), phủ nội dung A1-01…A1-24. Chỉ mô phỏng **định
dạng**, không chép đề thi thật. Ngưỡng đạt 66% mỗi phần là ước tính (xem `docs/QUESTIONS.md`).

**Thi thử Ба́зовый** (`content/exam/a2.json`, `#/exam/a2`): 5 phần (từ vựng–ngữ pháp 69 câu, mỗi câu gắn một điểm
ngữ pháp của A2-01…A2-24; đọc 4 văn bản/10 bài; nghe 20 câu gồm 2 chính tả; viết 2 bài; nói 5 nhiệm vụ). Thời gian gợi
ý 50/45/35/50/25 phút và ngưỡng 66% là ước tính, không phải số liệu chính thức (xem `docs/QUESTIONS.md` mục 12). Cả hai
đề có chế độ «thi như thật» (DECISIONS mục 58).

**Thư viện đọc A1** (`content/library/a1/`, `#/library`): «Письмо́ ма́ме» (sau A1-18) và «Пиро́г на день рожде́ния»
(sau A1-24), tự soạn, chỉ dùng từ đã học tới Unit ghi ở `after`, mỗi truyện 5 câu hỏi đọc hiểu. Thư viện A2 (7 truyện
tự soạn, 3 truyện Толсто́й) theo `docs/PLAN-A2.md` mục 5.

**A2 đã soạn** (PR 3a-2, 3a-3, theo `docs/PLAN-A2.md`; đủ 11 phần, `reviewed: false`):

| Unit  | Chủ điểm                                    | Ngữ pháp                                                                                                             | Từ  | Bài luyện |
| ----- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --- | --------- |
| A2-01 | Сно́ва вме́сте — gặp lại sau kỳ nghỉ          | cách 2 số ít (danh từ, tính từ, đại từ sở hữu); без, для, по́сле, до, о́коло, кро́ме, от; из / с / от                   | 22  | 25        |
| A2-02 | Пода́рки — quà tặng, ngày lễ                 | cách 3 số ít; дари́ть, звони́ть, помога́ть, сове́товать, обеща́ть, жела́ть; к, по + cách 3                                 | 23  | 25        |
| A2-03 | С кем ты дру́жишь? — bạn bè, sở thích        | cách 5 số ít; с + cách 5; быть / стать / рабо́тать кем; занима́ться, увлека́ться, горди́ться чем                         | 23  | 25        |
| A2-04 | Где э́то нахо́дится? — hỏi đường, vị trí      | над, под, пе́ред, за, ме́жду + cách 5; cách 6 đầy đủ (-ии, -и, -у́, tính từ, đại từ, о / об / обо)                      | 23  | 25        |
| A2-05 | Ты меня́ по́мнишь? — điện thoại, tin nhắn     | đại từ nhân xưng ở 6 cách, н- sau giới từ, мы с + cách 5; свой, сам, себя́                                            | 23  | 25        |
| A2-06 | На ры́нке — chợ, cân đo, giá                 | cách 2 số nhiều (-ов, -ев, -ей, bỏ đuôi, chèn о / е); số đếm + danh từ; đơn vị đo                                    | 23  | 25        |
| A2-07 | Сосе́ди по общежи́тию — ký túc xá             | số nhiều cách 3, 5, 6 (-ам, -ами, -ах), tính từ và đại từ; по + cách 3 số nhiều (по вечера́м)                         | 23  | 25        |
| A2-08 | Семе́йный пра́здник — Năm mới, Tết            | cách 4 số nhiều (động vật = cách 2, vật = cách 1); bảng tổng hợp 6 cách số nhiều; ИК-5                               | 23  | 25        |
| A2-09 | Что ты сде́лала вчера́? — việc nhà, cuối tuần | thể ở quá khứ: quá trình / kết quả, một lần / nhiều lần, nối tiếp / cùng lúc; So với tiếng Việt: đã, đang, xong, rồi | 23  | 25        |
| A2-10 | Пла́ны на ле́то — kế hoạch, kỳ thi            | tương lai бу́ду + НСВ / СВ; cách tạo cặp thể, cặp khác gốc; сдава́ть / сдать                                           | 23  | 25        |
| A2-11 | Как пригото́вить борщ? — nấu ăn, mời khách   | mệnh lệnh thức -й / -и / -ь, ngoại lệ, дава́й + мы; thể trong mệnh lệnh và mệnh lệnh phủ định; ИК-2                   | 23  | 25        |
| A2-12 | Я научу́сь! — kỹ năng, thể thao              | уме́ть / мочь / знать; на́до, мо́жно, нельзя́ + НСВ / СВ; нача́ть, продолжа́ть + НСВ; ngắt nhịp câu dài                    | 23  | 25        |

Mỗi Unit có bài kiểm tra cuối 10 câu. **Bảng tra nhanh A2** (`content/reference/a2.json`): đuôi tính từ, мой / наш /
э́тот, đại từ nhân xưng, nhóm danh từ đặc biệt, giới từ và động từ theo cách (3a-2); danh từ số nhiều gốc mềm, cách 2
số nhiều, số nhiều bất quy tắc, tính từ và đại từ số nhiều (3a-3). Thể động từ (chọn thể theo kiểu câu), cặp thể A1–A2
theo cách tạo, thì tương lai, mệnh lệnh thức, мочь / уме́ть / на́до / нельзя́ (3a-4). Động từ chuyển động thêm cùng PR 3a-5. **Bảng 6 cách** (trường `cases`) có ở 91 danh từ A0–A2, dùng cho thẻ tra từ và trò chơi «Chuỗi cách».

**Khung ngữ pháp A1** (mục 4.2) đã phủ đủ, kể cả мне нра́вится, số thứ tự và ngày tháng. **Từ vựng:** từ điển có 651 mục
cấp A1 (cộng 131 mục A0 là 782), xấp xỉ mức ~780 của tối thiểu từ vựng ТРКИ Элементарный. Danh sách bổ sung (2026-12-22)
dựa trên các chủ điểm của tối thiểu Элементарный: 71 từ thêm vào 20 Unit có sẵn, 70 từ trong 3 Unit mới A1-22…A1-24.
Chưa đối chiếu từng từ với bản tối thiểu chính thức (xem `docs/QUESTIONS.md` mục 3). Cố ý để lại cho A2: động từ chuyển
động có tiền tố, phần lớn cặp thể hoàn thành.

**B1 đã soạn** (PR 3b-1, 3b-2, 3b-3a, theo `docs/PLAN-B1.md`; đủ 11 phần, `reviewed: false`; 30 Unit dự kiến, `unitsPlanned: 30`):

| Unit  | Chủ điểm                                                  | Ngữ pháp                                                                                                                                      | Từ  | Bài luyện |
| ----- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --- | --------- |
| B1-01 | Подготови́тельный факульте́т — học dự bị                    | учи́ть / учи́ться / изуча́ть / занима́ться; ôn thể, успе́ть + СВ, привы́кнуть к + cách 3                                                            | 25  | 27        |
| B1-02 | Расписа́ние и экза́мены — lịch học, thi cử                  | số thứ tự, ngày tháng (cách 2), с… по…, с… до…; số đếm ở cách 2 và cách 6                                                                     | 25  | 25        |
| B1-03 | Пра́вила общежи́тия — nội quy, quyền, nghĩa vụ              | tính từ ngắn ⁺ (до́лжен, ну́жен, гото́в, за́нят, бо́лен, похо́ж, согла́сен, обя́зан); нельзя́ + НСВ / СВ                                               | 25  | 25        |
| B1-04 | Моя́ специа́льность — ngành học, lý do chọn                 | кото́рый ở cách 1 và cách 4 (người / đồ vật)                                                                                                   | 25  | 25        |
| B1-05 | Каки́е они́? — ngoại hình, tính cách                        | кото́рый ở đủ 6 cách; giới từ đứng trước кото́рый                                                                                               | 25  | 25        |
| B1-06 | Мы познако́мились в Москве́ — làm quen, cãi nhau, làm lành  | động từ -ся tương hỗ; друг дру́га ở các cách                                                                                                   | 25  | 25        |
| B1-07 | Жизнь замеча́тельной же́нщины — tiểu sử (Со́фья Ковале́вская) | пока́, пока́ не, как то́лько; по́сле того́ как, до того́ как, пе́ред тем как                                                                         | 25  | 25        |
| B1-08 | Семья́ и поколе́ния — gia đình, các thế hệ                  | свой ở đủ 6 cách; весь, ка́ждый, любо́й                                                                                                         | 25  | 25        |
| B1-09 | Как пройти́? — chỉ đường chi tiết                          | про-, пере-, об- + идти́ / е́хать; ми́мо, вокру́г + cách 2, че́рез + cách 4, по + cách 3                                                           | 25  | 25        |
| B1-10 | Подъе́хать к до́му — taxi, đón người                        | под-, от-, до- + идти́ / е́хать; к / от / до, к / от với người                                                                                  | 25  | 25        |
| B1-11 | Что ты принесла́? — mang, dẫn, chở                         | нести́ / вести́ / везти́ + при-, у-, от-, вы́-, до-, под-; cặp thể -носи́ть, -води́ть, -вози́ть                                                      | 25  | 25        |
| B1-12 | Встре́ча выпускнико́в — họp lớp, tụ họp, chia tay           | с-…-ся (собра́ться, съе́хаться), раз-…-ся (разойти́сь, разъе́хаться); съе́здить, сходи́ть, сбе́гать; сойти́, спусти́ться / подня́ться                   | 25  | 25        |
| B1-13 | Вре́мя лети́т — thời gian, đời người                        | nghĩa bóng: идёт дождь, вре́мя лети́т, (кому́) идёт; cụm cố định: вы́йти за́муж, прийти́ в го́лову, уйти́ на пе́нсию                                   | 25  | 25        |
| B1-14 | Сове́ты врача́ — khám bệnh, lời khuyên của bác sĩ           | thể của mệnh lệnh: СВ cho một việc cụ thể, НСВ cho thói quen, lời mời, giục; не + НСВ khi cấm, khuyên đừng                                    | 25  | 25        |
| B1-15 | Не забу́дь! — cảnh báo, dặn dò trước chuyến đi             | не + СВ khi cảnh báo điều không cố ý (не упади́!), смотри́ не…; thể trong phủ định: не на́до + НСВ, нельзя́ + СВ/НСВ                              | 25  | 25        |
| B1-16 | Е́сли бы я была́… — ước mơ, giả định                        | е́сли бы + quá khứ (điều không có thật) so với е́сли + tương lai; бы trong lời ước, lời khuyên, đề nghị lịch sự                                 | 25  | 25        |
| B1-17 | Я хочу́, что́бы… — nhờ vả, hàng xóm                         | хоте́ть / проси́ть / сказа́ть, что́бы + quá khứ (khác chủ ngữ) so với nguyên thể; что́бы chỉ mục đích; что́бы / что / что бы                        | 25  | 25        |
| B1-18 | Ищу́ рабо́ту — tìm việc làm thêm, thực tập                  | -ся mang nghĩa bị động (здесь говоря́т по-ру́сски → говори́тся, дом стро́ится); hậu tố chỉ người -тель, -ница, -чик / -щик, -ист                  | 25  | 25        |
| B1-19 | В о́фисе — đồ đạc, sắp xếp chỗ làm                         | стоя́ть – ста́вить, лежа́ть – класть, висе́ть – ве́шать (где? + cách 6 / куда́? + cách 4); dạng ngắn откры́т, закры́т, свобо́ден, за́нят                | 25  | 25        |
| B1-20 | Официа́льное письмо́ — thư trang trọng, đơn từ              | bố cục thư (Уважа́емый…!, С уваже́нием); Вы viết hoa; cặp thường ngày → trang trọng (сообщи́ть, предоста́вить, в связи́ с + cách 5)                | 25  | 25        |
| B1-21 | По-мо́ему… — họp lớp, bày tỏ ý kiến                        | хотя́ (không đi với но), несмотря́ на + cách 4, одна́ко; по-мо́ему, я счита́ю, я (не) согла́сна, я сомнева́юсь, ита́к, вы́вод                          | 25  | 25        |
| B1-22 | Что пи́шут в газе́тах? — tin tức, báo chí đơn giản          | trật tự từ: thông tin mới cuối câu; НСВ + -ся bị động (прово́дится, ожида́ется), ngôi 3 số nhiều không chủ ngữ; по слова́м, по да́нным + cách 2   | 25  | 25        |
| B1-23 | Жизнь в Интерне́те — mạng xã hội, an toàn mạng             | -то / -нибудь; никто́, ничего́, нигде́ + не; не́где, не́когда, не́кого, не́чего + nguyên thể (người ở cách 3)                                        | 25  | 25        |
| B1-24 | Приро́да и эколо́гия — môi trường, rác thải                 | из-за + cách 2, благодаря́ + cách 3, потому́ что, так как; поэ́тому, поэ́тому и, вот почему́ (không «так как… поэ́тому…»)                           | 25  | 25        |
| B1-25 | Здоро́вый о́браз жи́зни — ăn uống, giấc ngủ, vận động        | so sánh hơn + cách 2 / чем, как мо́жно, всё + so sánh hơn, чем…, тем…, на + số lượng; -е́йший (nhận biết); всех / всего́                         | 25  | 25        |
| B1-26 | Теа́тр и кино́ — nhà hát, điện ảnh, đánh giá                | понра́виться, восхища́ться + cách 5, аплоди́ровать + cách 3, сто́ит + nguyên thể; câu hỏi gián tiếp với ли (so với е́сли); ИК-5 trong câu cảm thán | 25  | 24        |
| B1-27 | Ру́сские пра́здники — ngày lễ, chúc mừng                    | số đếm ở các cách (двух, трёх, пяти́, двумя́…); о́ба / о́бе, полтора́, дво́е / тро́е; ngày tháng восьмо́е / восьмо́го ма́рта, с… по…                    | 25  | 24        |
| B1-28 | Путеше́ствие по Росси́и — du lịch đường dài, địa danh       | số lớn ở các cách: о́коло двухсо́т, бо́лее ты́сячи, ста; ôn động từ chuyển động khi đi xa (долете́ть, перелете́ть, поплы́ть)                         | 25  | 24        |
| B1-29 | Моё мне́ние — bài luận nêu ý kiến                          | từ nối lập luận (во-пе́рвых, кро́ме того́, сле́довательно, таки́м о́бразом); câu phức khi lập luận (ôn); ИК-3 ở từ nối                              | 25  | 22        |
| B1-30 | Росси́я, Вьетна́м и я — ôn tập, chuẩn bị thi                | ôn toàn bộ B1 theo ý định nói; cấu trúc đề ТРКИ-1 (5 phần) và mẹo làm bài; ôn ИК-1…ИК-5                                                       | 24  | 23        |

Phát âm: ИК-1…ИК-5 trong lời giới thiệu, số dài, ИК-2 khi nhắc nhở, chia ngữ đoạn trước кото́рый (B1-01…04); ИК-5 khi
khen chê, đuôi -тся / -ться, ngữ điệu câu phức dài, ИК-3 và ИК-4 trong câu hỏi (B1-05…08); trọng âm quá khứ прошла́, ъ sau tiền tố, ё trong принёс / привёз (B1-09…11). B1-09…11 có thêm vòng cho trò «Động từ chuyển động» (8–9 vòng mỗi Unit). Mỗi Unit có bài kiểm
tra cuối 10 câu. Từ dùng trong bài mà không thuộc từ mới của Unit nằm ở `content/lexicon/b1.json`; từ cấp B2 mà ngân hàng
xếp lớp B2 cần nằm ở `content/lexicon/b2.json`.
