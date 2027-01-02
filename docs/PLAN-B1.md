# Kế hoạch Giai đoạn 3b — cấp B1 (ТРКИ-1, Пе́рвый у́ровень) — ĐÃ DUYỆT (2026-12-26)

> Tài liệu kế hoạch, **chưa có code**. Giai đoạn 3 theo CLAUDE.md mục 12 gồm A2 và B1. A2 đã xong theo
> `docs/PLAN-A2.md` (3a); tài liệu này là phần **3b = B1**. Chủ dự án duyệt theo đề xuất; quyết định ghi ở mục 10.

## 1. Điểm xuất phát (đo trên `main` ngày 2026-12-26)

- **Nội dung đã có:**
  - A0: 6 Unit, 126 từ;
  - A1: 24 Unit, 560 từ;
  - A2: 24 Unit, 516 từ;
  - từ điển phụ (`content/lexicon/`): 292 mục (A0 5, A1 91, A2 196), phần lớn là từ trong test xếp lớp và thư viện đọc.
  - Tổng từ điển có khoảng **1 500 mục**. Mục tiêu B1 là ~2 300, nên còn thiếu khoảng **800 từ**.
- **Thư viện đọc:** 12 truyện (2 A1, 10 A2), trong đó 3 truyện Толсто́й lấy từ Wikisource.
- **Thi thử:** Элемента́рный (A1) và Ба́зовый (A2), có chế độ «thi như thật».
- **Xếp lớp:** ngân hàng B1 đã có 40 câu (vocab, grammar, reading, listening, mỗi loại 10 câu) nhưng chưa khớp với Unit
  thật vì chưa có Unit B1.
- **Kiểm chứng tự động** (docs/VERIFY.md):
  - trọng âm, bảng biến cách: OpenRussian và Wiktionary;
  - phát âm audio: Whisper offline;
  - ngữ điệu ИК: Praat.
  - Máy **không** kiểm được ngữ pháp câu, độ tự nhiên, bản dịch, lời giải thích. Ở B1 đây là rủi ro lớn nhất (mục 8).
- **Còn nợ từ 3a:**
  - PR 3a-9: trò chơi «Hội thoại nhập vai», rà ngân hàng xếp lớp A2, kiểm tra cuối giai đoạn.
  - Đề xuất làm 3a-9 **trước** B1 (mục 9).
- **Dung lượng:**
  - audio: A1 27 MB, A2 38 MB (gồm thư viện);
  - kho `.git` khoảng 145 MB.

## 2. Mục tiêu

- **Làm được** (CLAUDE.md mục 4.1): học tập và làm việc ở Nga; đọc báo đơn giản; bày tỏ và bảo vệ ý kiến.
- **Từ vựng cộng dồn ~2 300:**
  - cần thêm khoảng **800 từ**;
  - 30 Unit × 24–25 từ ≈ 740 từ (giữ giới hạn 10–25 từ mỗi Unit của CLAUDE.md mục 4.4);
  - khoảng 60–80 từ còn lại đến từ thư viện đọc B1, bài nghe và đề thi, đưa vào `content/lexicon/b1.json`.
- **Số giờ:**
  - `level-hours.json` ghi 300 giờ cho B1, tức khoảng 10 giờ mỗi Unit kể cả ôn tập, đọc thêm và luyện thi;
  - đặt `unitsPlanned` của B1 thành 30;
  - không đổi số giờ.
- **Chuẩn chất lượng:**
  - như A2: đủ 11 phần mỗi Unit, giọng nữ, mọi nội dung `reviewed: false`, `validate:content --strict` sạch;
  - thêm các bước soát mới ở mục 8.
- **Độ dài một Unit:** 45–60 phút (dài hơn A2, vẫn trong khung 30–60 phút của mục 4.4).
  - Hội thoại hoặc bài đọc mở đầu 180–300 từ.
  - 25–30 bài luyện.
  - Bài viết 80–150 từ.

## 3. Phạm vi ngữ pháp

Theo CURRICULUM.md (B1), cộng ba phần mà tài liệu ТРКИ-1 công khai thường nhắc tới (đánh dấu ⁺). Ba phần này cần anh
duyệt (mục 10, câu 2).

| Khối                        | Nội dung                                                                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chuyển động có tiền tố (đủ) | про-, под-, от-, об-, с-(-ся), раз-(-ся) với идти́ / е́хать; mọi tiền tố với нести́ / вести́ / везти́; giới từ đi kèm (к, от, до, ми́мо, че́рез, вокру́г); nghĩa bóng (вы́йти за́муж, идёт фильм) |
| Mệnh lệnh hai thể           | НСВ: mời, khuyên lặp lại, giục («Входи́те!», «Говори́те!»); СВ: yêu cầu một lần; phủ định: не + НСВ («Не звони́!»), не + СВ để cảnh báo («Не забу́дь!», «Не упади́!»)                        |
| Thể trong phủ định          | не на́до / не ну́жно + НСВ; нельзя́ + НСВ (cấm) và нельзя́ + СВ (không thể); не + quá khứ НСВ («Я не брала́»)                                                                                |
| Giả định                    | бы + quá khứ; е́сли бы (điều kiện không thật); хоте́ла бы (lịch sự)                                                                                                                       |
| что́бы                       | mục đích (что́бы + nguyên thể hay quá khứ); mong muốn, yêu cầu gián tiếp («Она́ попроси́ла, что́бы я пришла́»)                                                                               |
| кото́рый                     | đủ 6 cách, số ít và số nhiều, có giới từ (о кото́ром, с кото́рой)                                                                                                                         |
| Động từ -ся                 | phản thân (одева́ться), tương hỗ (встреча́ться, познако́миться), bị động (дом стро́ится), trạng thái (боя́ться, нра́виться)                                                                   |
| Trật tự từ                  | тема – рема: thông tin mới đứng cuối, ngữ điệu ИК-1 đặt ở рема; so sánh «Ле́кция начала́сь в 9» và «В 9 начала́сь ле́кция»                                                                  |
| Số từ                       | số đếm ở mọi cách (о пяти́ студе́нтах, от двух до трёх); số thứ tự; ngày tháng năm đầy đủ (с пе́рвого по деся́тое ма́я)                                                                      |
| Thời gian, nguyên nhân      | пока́, по́сле того́ как, до того́ как, как то́лько; из-за, благодаря́, так как; хотя́, несмотря́ на то что                                                                                      |
| Đại từ                      | phủ định (никто́, ничего́, не́где, не́когда); bất định (-то, -нибудь); весь, ка́ждый, любо́й; свой mọi cách                                                                                   |
| Động từ vị trí ⁺            | стоя́ть / ста́вить, лежа́ть / класть, висе́ть / ве́шать, сиде́ть / сажа́ть                                                                                                                     |
| Tính từ ngắn ⁺              | до́лжен, рад, гото́в, за́нят, бо́лен, ну́жен, похо́ж, согла́сен                                                                                                                                |
| Phân từ bị động ngắn ⁺      | **chỉ nhận biết**: откры́т, закры́т, напи́сан, постро́ен. Phân từ đầy đủ dạy ở B2 như CLAUDE.md mục 4.2.                                                                                    |

## 4. Danh sách Unit (30 Unit, 8 khối)

- **Chủ điểm:** theo danh sách chủ điểm giao tiếp của ТРКИ-1 mà các trường đại học Nga công bố lại (học tập, công
  việc, con người, thành phố, sức khoẻ, thời gian rảnh, văn hoá, truyền thông, thiên nhiên). Chưa đối chiếu với văn bản
  chính thức của Bộ Giáo dục Nga (QUESTIONS câu 3).
- **Nhân vật:** Лан sang Nga học dự bị rồi vào đại học, làm thêm, đi thực tập. Đi cùng là các nhân vật nữ quen thuộc
  (Ма́ша, И́ра, Ка́тя, Ни́на Петро́вна).
- **Giọng đọc:** hội thoại và bài đọc chỉ có giọng nữ.

| Unit  | Tên (dự kiến)               | Chủ điểm                       | Ngữ pháp trọng tâm                                                 | Phát âm, ngữ điệu                   |
| ----- | --------------------------- | ------------------------------ | ------------------------------------------------------------------ | ----------------------------------- |
| B1-01 | Подготови́тельный факульте́т  | học dự bị, giới thiệu bản thân | учи́ть / учи́ться / изуча́ть / занима́ться; ôn thể                     | ôn ИК-1…ИК-5 trong lời giới thiệu   |
| B1-02 | Расписа́ние и экза́мены       | lịch học, thi cử               | số thứ tự; ngày tháng; с… по…; số đếm ở cách 2, 6                  | số dài trong lời nói nhanh          |
| B1-03 | Пра́вила общежи́тия           | nội quy, quyền và nghĩa vụ     | tính từ ngắn до́лжен, ну́жен, гото́в, за́нят; нельзя́ + НСВ / СВ        | ИК-2 khi nhấn mạnh                  |
| B1-04 | Моя́ специа́льность           | ngành học, lý do chọn          | кото́рый ở cách 1, 4                                                | chia ngữ đoạn với кото́рый           |
| B1-05 | Каки́е они́?                  | tính cách, ngoại hình          | кото́рый ở mọi cách, có giới từ                                     | ИК-5 khi khen, chê                  |
| B1-06 | Мы познако́мились в Москве́   | quen nhau, bạn bè, cãi nhau    | -ся tương hỗ: встреча́ться, познако́миться, поссо́риться, мири́ться    | -ся / -сь (ôn), tổ hợp [ц:]         |
| B1-07 | Жизнь замеча́тельной же́нщины | tiểu sử (nhân vật nữ)          | пока́, по́сле того́ как, до того́ как, как то́лько                      | ngữ điệu câu phức dài               |
| B1-08 | Семья́ и поколе́ния           | gia đình nhiều thế hệ          | свой ở mọi cách; весь, ка́ждый, любо́й                               | ИК-3 so với ИК-4                    |
| B1-09 | Как пройти́?                 | đi lại, chỉ đường chi tiết     | про-, пере-, об- + идти́ / е́хать; ми́мо, че́рез, вокру́г               | trọng âm quá khứ: прошла́, перешла́   |
| B1-10 | Подъе́хать к до́му            | taxi, xe buýt, đón người       | под-, от-, до- + идти́ / е́хать; к, от, до                           | ъ sau tiền tố (подъе́хать, отъе́хать) |
| B1-11 | Что ты принесла́?            | mang, dẫn, chở                 | tiền tố + нести́ / вести́ / везти́                                    | е / ё trong принёс, привёз          |
| B1-12 | Встре́ча выпускнико́в         | tụ họp, chia tay               | с-(-ся), раз-(-ся): собра́ться, разойти́сь, съе́здить                 | [с] + phụ âm hữu thanh (сде́лать)    |
| B1-13 | Вре́мя лети́т                 | thành ngữ chuyển động          | nghĩa bóng: идёт дождь, вы́йти за́муж, прийти́ в го́лову               | ngữ điệu kể chuyện                  |
| B1-14 | Сове́ты врача́                | sức khoẻ, lời khuyên           | mệnh lệnh hai thể; không + НСВ                                     | ИК-2 trong mệnh lệnh lịch sự        |
| B1-15 | Не забу́дь!                  | nhắc việc, cảnh báo            | thể trong phủ định; не забу́дь, не урони́                            | ИК-2 / ИК-3 trong lời nhắc          |
| B1-16 | Е́сли бы я была́…             | ước mơ, giả định               | бы, е́сли бы; хоте́ла бы                                             | ИК-4 trong câu giả định             |
| B1-17 | Я хочу́, что́бы…              | mong muốn, nhờ vả              | что́бы + nguyên thể / quá khứ; yêu cầu gián tiếp                    | trọng âm: что́бы, что бы             |
| B1-18 | Ищу́ рабо́ту                  | CV, làm thêm, thực tập         | -ся bị động (здесь говоря́т, дом стро́ится); hậu tố -тель, -ница     | trọng âm hậu tố nghề nghiệp         |
| B1-19 | В о́фисе                     | đồ đạc, sắp xếp chỗ làm        | стоя́ть / ста́вить, лежа́ть / класть, висе́ть / ве́шать; откры́т, закры́т | phụ âm đôi, tổ hợp [ш:]             |
| B1-20 | Официа́льное письмо́          | thư trang trọng, đơn từ        | văn phong trang trọng; вы; yêu cầu gián tiếp                       | đọc to thư: ngắt nhịp               |
| B1-21 | По-мо́ему…                   | họp, bày tỏ ý kiến             | хотя́, несмотря́ на то что; согла́сна / не согла́сна                   | ИК-3 khi phản bác                   |
| B1-22 | Что пи́шут в газе́тах?        | tin tức, báo chí đơn giản      | тема – рема, trật tự từ; -ся bị động trong tin                     | ngữ điệu đọc tin                    |
| B1-23 | Жизнь в Интерне́те           | mạng xã hội, an toàn mạng      | -то / -нибудь; никто́, ничего́, не́где, не́когда                       | ИК-2 với từ phủ định                |
| B1-24 | Приро́да и эколо́гия          | môi trường, rác thải           | из-за, благодаря́, так как; поэ́тому, поэ́тому и                      | trọng âm danh từ trừu tượng         |
| B1-25 | Здоро́вый о́браз жи́зни        | thể thao, ăn uống              | so sánh đầy đủ (как мо́жно, всё бо́льше); -ейший (nhận biết)         | trọng âm so sánh (ôn)               |
| B1-26 | Теа́тр и кино́                | sở thích văn hoá, phim         | bày tỏ thích, chê; ли trong câu gián tiếp (ôn)                     | ИК-5 khi cảm thán                   |
| B1-27 | Ру́сские пра́здники           | phong tục, ngày lễ             | số đếm ở mọi cách (о пяти́, с двумя́)                                | trọng âm số đếm ở các cách          |
| B1-28 | Путеше́ствие по Росси́и       | thành phố Nga, địa lý          | số đếm lớn (о́коло двухсо́т, бо́лее ты́сячи); ôn chuyển động           | tên địa danh khó đọc                |
| B1-29 | Моё мне́ние                  | lập luận, viết bài nêu ý kiến  | từ nối во-пе́рвых, кро́ме того́, таки́м о́бразом; ôn câu phức           | ngữ điệu khi lập luận               |
| B1-30 | Ро́ссия, Вьетна́м и я         | tổng kết, chuẩn bị thi         | ôn toàn bộ B1; mẹo làm bài ТРКИ-1                                  | ôn ngữ điệu                         |

- **«So với tiếng Việt»** (CLAUDE.md mục 4.3) đặc biệt cần ở:
  - B1-04, B1-05: кото́рый, so với «mà» của tiếng Việt;
  - B1-14, B1-15: thể trong mệnh lệnh;
  - B1-16: «nếu… thì…» không phân biệt thật và giả định;
  - B1-22: trật tự từ, khi tiếng Việt dùng «thì», «là» để nhấn mạnh.
- **B1-07:** tiểu sử một phụ nữ nổi tiếng đã mất trên 70 năm (để chắc chắn không vướng quyền nhân thân), viết lại hoàn
  toàn bằng lời tự soạn. Ví dụ Со́фья Ковале́вская hoặc А́нна Па́влова.

## 5. Thư viện đọc B1 (12 truyện)

Dùng lại tính năng thư viện của A2, không cần code mới.

- **8 bài tự soạn**, 300–500 từ mỗi bài, mỗi khối Unit một bài:
  - 6 truyện về các nhân vật quen thuộc, ví dụ: Лан đi thực tập; một bức thư trang trọng gửi trường; Ма́ша về quê ở
    Ка́зань;
  - **2 bài kiểu tin báo** tự soạn: một tin địa phương, một bài phỏng vấn ngắn. Dùng để luyện đọc báo đơn giản theo
    mục tiêu B1.
- **4 tác phẩm hết bản quyền** (đề xuất; anh chọn ở mục 10, câu 4):

  | Tác phẩm                         | Tác giả, năm mất | Vì sao hợp B1                                                      |
  | -------------------------------- | ---------------- | ------------------------------------------------------------------ |
  | «Аку́ла»                          | Толсто́й, 1910    | truyện kể dài hơn A2, động từ chuyển động có tiền tố, có kịch tính |
  | «Прыжо́к»                         | Толсто́й, 1910    | như trên; câu ngắn, dễ theo                                        |
  | «Воро́на и Лиси́ца» (thơ ngụ ngôn) | Крыло́в, 1844     | ngắn, nổi tiếng; cần chú giải từ cổ, làm quen văn vần              |
  | «То́лстый и то́нкий»               | Че́хов, 1904      | truyện rất ngắn; xưng hô ты / вы, chức tước; khó nhất, xếp cuối    |
  - **Nguồn văn bản:** ru.wikisource.org như A2.
  - **Rút kinh nghiệm từ A2:** trước khi chọn trang, kiểm trường «Источник». Ưu tiên trang ghi ấn bản in trước 1917
    hoặc bản in khi tác giả còn sống; không lấy trang ghi nguồn là tuyển tập Xô Viết hay hậu Xô Viết. Nếu chỉ có
    trang không ghi ấn bản, ghi đúng như vậy, như đã làm ở A2.
  - **Ngoại lệ về văn bản:** «Воро́на и Лиси́ца» là văn vần nên giữ nguyên dòng thơ, không chia đoạn. Bản dịch tiếng
    Việt là dịch nghĩa, không dịch thơ.
  - **Người kể:** giọng nữ, đọc cả lời nhân vật nam trong truyện. Cách này đã dùng ở A2.

- **Kiểm như A2:** trọng âm, ё, từ ngoài cấp có chú giải, Whisper, ghi nguồn ở trang truyện, trang Giới thiệu và
  CREDITS.md.

## 6. Thi thử ТРКИ-1 (`content/exam/b1.json`)

- **5 phần** như đề A1, A2: từ vựng–ngữ pháp, đọc, nghe, viết, nói.
  - Đề tự soạn, chỉ mô phỏng **định dạng**, phủ B1-01…B1-30.
  - Dùng lại chế độ «thi như thật» và trang kết quả có sẵn.
- **Số câu và thời gian:** chưa đối chiếu được với văn bản chính thức (QUESTIONS câu 3, 12). Đề xuất **ước tính**,
  đánh dấu rõ như đề A2:

  | Phần               | Đề xuất (ước tính)                                                                          |
  | ------------------ | ------------------------------------------------------------------------------------------- |
  | Từ vựng – ngữ pháp | ~100 câu, 60 phút                                                                           |
  | Đọc                | 3 văn bản (thông báo, tin báo, đoạn truyện), ~20 câu, 50 phút                               |
  | Nghe               | 5–6 bài (thông báo, hội thoại, đoạn tin, phỏng vấn), ~25 câu, 35 phút                       |
  | Viết               | 2 bài: tóm tắt một văn bản đã đọc; viết thư hay ghi chú theo tình huống. 60 phút, tự chấm   |
  | Nói                | phản xạ hội thoại, nhập vai tình huống, độc thoại theo chủ đề, nêu ý kiến. 25 phút, tự chấm |
  - Ngưỡng đạt 66% mỗi phần như A1, A2 (QUESTIONS câu 12).
  - Phần viết và nói có đáp án mẫu và bảng tiêu chí tự chấm.

- **Âm thanh:** đề nghe dài hơn A2, vẫn chỉ giọng nữ.
  - Phỏng vấn hai người: dùng hai giọng nữ khác nhau (kseniya và baya).
- **Nhờ anh:** nếu anh có bản mô tả định dạng ТРКИ-1 chính thức (hoặc đề mẫu do trung tâm khảo thí phát), gửi tôi.
  Tôi chỉ dùng **cấu trúc** (số phần, số câu, thời gian), không chép câu hỏi.

## 7. Phần đi kèm

- **Trò chơi:**
  - «Động từ chuyển động»: thêm cảnh cho про-, под-, от-, об-, с-, раз- (hình SVG tự vẽ: đi qua, đi vòng, đi tới gần,
    rời đi…);
  - «Hội thoại nhập vai» (làm ở 3a-9): thêm 4 tình huống B1: phỏng vấn thực tập, gọi điện cho văn phòng trường,
    khám bệnh, họp nhóm;
  - các trò khác tự lấy từ đã học, không cần sửa.
- **Bảng tra nhanh B1** (`content/reference/b1.json`):
  - bảng tiền tố chuyển động (nghĩa và giới từ đi kèm);
  - кото́рый ở 6 cách;
  - 4 loại động từ -ся;
  - động từ vị trí;
  - số đếm ở mọi cách;
  - liên từ thời gian và nguyên nhân.
- **Ngân hàng xếp lớp B1:**
  - rà 40 câu có sẵn cho khớp Unit thật;
  - thêm 10 câu viết theo nhóm (mục 15.1 cần ≥ 40 câu một cấp; thêm để giảm lặp);
  - test thích ứng tự dùng.
- **Planner:** `unitsPlanned` B1 = 30. Lộ trình tự thêm Unit B1 và mốc thi thử ТРКИ-1.
- **Dạng bài tập:** 16 dạng hiện có đủ cho B1. Đề xuất **một dạng mới**: `cloze-text`, điền nhiều chỗ trống trong cùng
  một đoạn văn, giống phần từ vựng–ngữ pháp của đề thi. Có thể bỏ nếu anh không muốn (mục 10, câu 5).
- **Dạng bài mới «Nghe tốc độ tự nhiên»** (góp ý của người học đang sống ở Nga, thêm 2026-12-27; DECISIONS mục 76):
  - mục đích: nghe tiếng Nga như ngoài đời, nói nhanh và **nuốt âm** (здра́сте, щас, чё, тыщ, Сан Саны́ч, «Ну, в о́бщем…»),
    chứ không chỉ giọng đọc chậm, rõ của bài học;
  - từ B1 trở đi, mỗi Unit có 1 bài trong phần Nghe: một đoạn hội thoại ngắn (4–8 lượt) dùng **lại đúng từ của Unit**,
    đọc ở tốc độ tự nhiên; 2–3 câu hỏi hiểu và một câu chép chính tả cho cụm bị nuốt âm;
  - **chỉ mở sau khi học xong từ của Unit** (đã xong phần «Từ mới» và đã ôn hết thẻ từ mới của Unit ít nhất một lần);
    trước đó hiện khoá kèm lời giải thích;
  - audio: văn bản đưa vào TTS viết theo cách nói (bản «nói»), màn hình hiện bản chuẩn kèm ghi chú từng chỗ nuốt âm
    («щас» = сейча́с). Đọc ở tốc độ 1.15–1.25× của giọng máy; nút tốc độ vẫn dùng được (0.5× / 0.75× / 1×) để nghe chậm
    lại sau khi đã nghe ở tốc độ thật;
  - soát: Whisper so với bản «nói»; danh sách cách nói rút gọn được phép nằm trong `content/verify/` để validate không
    báo «thiếu trọng âm» hay «từ lạ» với các dạng này;
  - làm ở khối 3b-7 (kèm bảng tra B1) cho cả B1-01…B1-30, vì các Unit B1 đã soạn trước khi có dạng bài này.
- **Đề bài tiếng Nga** (DECISIONS mục 76): từ B1 đề chỉ bằng tiếng Nga như ТРКИ, có nút xem nghĩa tiếng Việt. Câu hỏi
  (`prompt`) của Unit B1 viết thêm `promptRu` khi câu hỏi không phải hỏi nghĩa tiếng Việt; làm dần trong các khối còn
  lại và bổ sung cho B1-01…B1-17 ở 3b-7.
- **Tài liệu:** CURRICULUM.md (bảng Unit B1), CREDITS.md, DECISIONS.md, PROGRESS.md, VERIFY.md (các bước soát mới).

## 8. Soát chất lượng cho nội dung khó hơn

### 8.1 Vì sao cần làm thêm

- Ở A0–A2, câu ngắn, mẫu câu lặp lại, và phần lớn lỗi là lỗi trọng âm, biến cách, phát âm. Máy đã kiểm được các lỗi đó.
- Ở B1, lỗi khó thấy hơn:
  - cách đi với động từ, giới từ (đúng hình thái nhưng sai kết hợp);
  - thể động từ hợp ngữ pháp nhưng không tự nhiên trong ngữ cảnh;
  - trật tự từ đặt sai trọng tâm;
  - văn phong trang trọng / thân mật lẫn lộn;
  - giải thích ngữ pháp sai hoặc quá đơn giản;
  - bản dịch tiếng Việt bỏ sót sắc thái.
- Không bước tự động nào bắt được hết các lỗi trên. Đề xuất gồm **hai lớp**: thêm bước máy kiểm chéo nhiều nguồn
  (8.2), và người bản ngữ duyệt một **mẫu** có thống kê (8.3). Cả hai đều chạy lúc build hoặc ngoài app; **app lúc chạy
  không gọi máy chủ nào**.

### 8.2 Kiểm chéo tự động (chạy lúc build, kết quả ghi vào `docs/VERIFY-REPORT.md`)

| Bước mới                                 | Công cụ, nguồn                                                                                                      | Giấy phép (đã kiểm ngày 2026-12-26)                                                          | Bắt được gì                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 6. Kiểm ngữ pháp, chính tả câu tiếng Nga | **LanguageTool**, bộ luật tiếng Nga (`org.languagetool:language-ru` 6.8 trên Maven Central), chạy offline bằng Java | LGPL 2.1 (file pom); chỉ chạy lúc build, không đóng gói vào app                              | hoà hợp giống, số, cách; dấu phẩy trước кото́рый, что́бы; lỗi chính tả; từ lặp     |
| 7. Kết hợp từ có thật trong văn bản thật | đếm cụm 2–3 từ trong kho câu mở: **Tatoeba** (CC BY 2.0 FR) và một phần Wikipedia tiếng Nga (CC BY-SA)              | dữ liệu mở; chỉ tải lúc build, không commit, không đóng gói; ghi công trong CREDITS nếu dùng | cụm động từ + giới từ + cách không xuất hiện ở đâu thì báo để người xem          |
| 8. Dịch ngược để soát bản dịch           | mô hình **opus-mt-ru-vi** và **opus-mt-vi-ru** (Helsinki-NLP), chạy offline                                         | Apache 2.0 (thẻ trên Hugging Face). Không dùng NLLB vì giấy phép CC BY-NC                    | bản dịch Việt lệch nghĩa nhiều so với câu Nga: chỉ để **đánh dấu**, không tự sửa |
| 9. Độ khó văn bản                        | script tự viết: độ dài câu, tỉ lệ từ ngoài cấp, tỉ lệ từ có chú giải                                                | —                                                                                            | bài đọc quá khó so với cấp: ≥ 95% từ phải đã học hoặc có chú giải                |
| 2b. Bảng chia động từ                    | như bước 2, mở rộng sang bảng chia động từ và mệnh lệnh (Wiktionary, OpenRussian, pymorphy3)                        | như hiện tại                                                                                 | dạng chia sai trong bảng ngữ pháp và bảng tra                                    |

- **Mạng cần mở thêm:** LanguageTool có sẵn trên Maven Central, và mô hình dịch có trên Hugging Face; cả hai đã nằm
  trong danh sách được phép. Tatoeba và Wikipedia có bản sao trên Hugging Face (Helsinki-NLP/tatoeba, CC BY 2.0;
  wikimedia/wikipedia, CC BY-SA 3.0 / GFDL). Có thể không cần mở host mới; tôi sẽ thử trước rồi báo.
- **Quy tắc dùng kết quả máy:**
  - Máy chỉ **đánh dấu**, không tự sửa câu (trừ trọng âm như hiện nay).
  - Mỗi cảnh báo phải được xử lý: sửa, hoặc ghi lý do bỏ qua vào một file ngoại lệ có commit.
  - Không đơn vị nào được tính là «đã kiểm chứng tự động» khi còn cảnh báo chưa xử lý.
- **Giới hạn cần nói rõ:**
  - LanguageTool tiếng Nga bắt được ít loại lỗi hơn bản tiếng Anh.
  - Dịch ngược bằng mô hình nhỏ sai nhiều, nên chỉ dùng như cờ báo.
  - Kho câu không có một cụm từ không có nghĩa là cụm đó sai.
  - Vì vậy lớp 8.3 vẫn cần thiết.

### 8.3 Người bản ngữ duyệt mẫu

- **Ai:**
  - một người nói tiếng Nga bản ngữ, tốt nhất là giáo viên tiếng Nga như ngoại ngữ (РКИ), duyệt phần tiếng Nga;
  - một người Việt giỏi tiếng Nga (ví dụ sinh viên, nghiên cứu sinh ở Nga) duyệt bản dịch và lời giải thích tiếng Việt;
  - tìm người, thù lao, hợp đồng do anh quyết (mục 10, câu 6). Tôi không liên hệ ai.
- **Duyệt gì — lấy mẫu có kế hoạch, không duyệt hết:**
  - **Duyệt toàn bộ:** Unit đầu mỗi khối (8 Unit) và toàn bộ đề thi thử ТРКИ-1. Đây là nơi lỗi nặng ảnh hưởng nhiều
    người nhất.
  - **Lấy mẫu ngẫu nhiên:** 15% câu của các Unit còn lại và của thư viện đọc. Mẫu do script chọn, có hạt giống cố định
    để chọn lại được.
  - **Duyệt toàn bộ phần bị máy đánh dấu** ở 8.2 mà tôi chưa chắc.
- **Ngưỡng:**
  - Một khối được coi là «đã duyệt mẫu» khi mẫu có **dưới 2 lỗi nặng trên 100 câu**. Lỗi nặng là sai ngữ pháp, sai
    nghĩa, hoặc sai trọng âm.
  - Vượt ngưỡng thì duyệt **toàn bộ** khối đó.
  - Ngưỡng 2/100 là đề xuất của tôi, anh chỉnh được.
- **Công cụ:**
  - dùng trang `#/admin/review` có sẵn, thêm chế độ «Duyệt mẫu»: chỉ hiện các câu trong mẫu, mỗi câu có 4 ô tick
    (ngữ pháp, tự nhiên, trọng âm, bản dịch) và ô ghi chú;
  - xuất file JSON, tôi đưa vào bằng `npm run apply:review`.
  - Trang chạy offline, không gửi dữ liệu đi đâu.
- **Ghi nhận người duyệt:**
  - trường `reviewer` ghi tên hoặc biệt danh mà người duyệt **đồng ý** công khai;
  - không ghi email hay thông tin liên lạc.
- **Theo dõi:**
  - thêm `docs/REVIEW-LOG.md`: ngày, khối, cỡ mẫu, số lỗi theo loại, quyết định;
  - lỗi lặp lại thành quy tắc mới trong `docs/CONTENT-GUIDE.md`, để tránh từ đầu ở các khối sau.

### 8.4 Kiểm chéo nguồn cho phần dựa trên tài liệu bên ngoài

- **Tác phẩm hết bản quyền:**
  - đối chiếu văn bản Wikisource với **một ấn bản khác** (một bản quét in trước 1917, hoặc một trang Wikisource khác
    của cùng tác phẩm);
  - ghi kết quả đối chiếu vào CREDITS.md;
  - truyện chưa đối chiếu được thì ghi rõ trên trang Nguồn, như đã làm ở A2.
- **Thông tin văn hoá, lịch sử** (ngày lễ, tiểu sử, địa lý):
  - mỗi dữ kiện kiểm ở **ít nhất hai nguồn độc lập**;
  - ghi nguồn tra cứu vào file mới `docs/sources/b1.md` (theo Unit). File này không hiện cho người học; schema Unit
    không phải đổi.
- **Khung ТРКИ-1** (chủ điểm, ngữ pháp, định dạng đề):
  - chỉ ghi «theo văn bản chính thức» khi đã đọc được văn bản đó;
  - nếu chưa, ghi «ước tính», như hiện nay ở QUESTIONS câu 3 và 12.

### 8.5 Việc của tôi khi soạn

- Mỗi Unit B1 đi qua: soạn, rồi `validate:content --strict`, rồi các bước kiểm 1–9, rồi xử lý từng cảnh báo, rồi
  Whisper, rồi đưa vào PR.
- Trong PR, báo số cảnh báo của từng bước và cách đã xử lý.
- Câu nào tôi không chắc về độ tự nhiên: viết lại bằng cấu trúc đơn giản hơn mà tôi chắc. Không giữ câu «nghe có vẻ
  đúng».

## 9. Ước lượng PR

Làm như A2: commit và push sau từng Unit; ảnh 375 / 1280 trước và sau; chạy toàn bộ e2e trước khi mở PR; báo dung
lượng audio. **Mỗi PR chờ anh gộp rồi mới làm PR sau.**

| PR    | Nội dung                                                                                                         | Ghi chú                                                                                     |
| ----- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 3a-9  | «Hội thoại nhập vai», rà ngân hàng xếp lớp A2, kiểm tra cuối giai đoạn 3a                                        | còn nợ của A2, đề xuất làm trước · **đã làm, PR mở**                                        |
| 3b-0  | Công cụ soát mới (mục 8.2, 8.3): LanguageTool, kho câu, dịch ngược, độ khó, chế độ «Duyệt mẫu»; chạy thử trên A2 | không thêm nội dung; báo lỗi tìm được ở A2 · **đã làm, PR mở** (DECISIONS 67)               |
| 3b-1  | B1-01…B1-04 (học tập)                                                                                            | **đã làm, chờ mở PR** (DECISIONS 68)                                                        |
| 3b-2  | B1-05…B1-08 (con người)                                                                                          | **đã làm, chờ mở PR** (DECISIONS 69)                                                        |
| 3b-3  | B1-09…B1-13 (chuyển động có tiền tố) + cảnh mới cho trò «Động từ chuyển động»                                    | tách đôi (DECISIONS 70): **3b-3a** B1-09…11, **3b-3b** B1-12, 13 đã làm, chờ mở PR gộp      |
| 3b-4  | B1-14…B1-17 (mệnh lệnh, phủ định, giả định, что́бы)                                                               | đã làm (nhánh `b1-menh-lenh`), đã gửi link PR gộp 3b-1…3b-4                                 |
| 3b-5  | B1-18…B1-21 (công việc)                                                                                          | đã làm, đã gộp (PR #45)                                                                     |
| 3b-6  | B1-22…B1-25 (truyền thông, môi trường, sức khoẻ)                                                                 | đã làm (nhánh `b1-truyen-thong`)                                                            |
| 3b-7  | B1-26…B1-30 (văn hoá, ôn tập) + bảng tra B1 (+ «Nghe tốc độ tự nhiên» cho cả B1, tách thành 3b-7b)               | 3b-7 đã làm (nhánh `b1-van-hoa`); 3b-7b đã làm (nhánh `b1-nghe-tu-nhien`, DECISIONS mục 77) |
| 3b-8  | Thư viện đọc B1 (8 tự soạn, 4 hết bản quyền)                                                                     | cần mở lại ru.wikisource.org nếu đã đóng                                                    |
| 3b-9  | Thi thử ТРКИ-1 + dạng bài `cloze-text` nếu anh duyệt                                                             |                                                                                             |
| 3b-10 | Ngân hàng xếp lớp B1, cảnh nhập vai B1, kiểm tra cuối giai đoạn                                                  | Định nghĩa hoàn thành (CLAUDE.md mục 13)                                                    |

- **Tổng:** 11 PR cho B1 (cộng 3a-9), có thể thành 12 nếu tách đôi 3b-3.
- **Lịch duyệt mẫu** (8.3):
  - chạy song song: sau mỗi PR nội dung, tôi xuất danh sách câu trong mẫu của khối đó;
  - người duyệt làm khi rảnh, không chặn PR sau;
  - nội dung vẫn ở `reviewed: false` cho tới khi có kết quả duyệt.
- **Audio:**
  - A2 hiện 38 MB, trong đó thư viện khoảng 4,5 MB;
  - B1 dài hơn, dự kiến **50–60 MB** cho 30 Unit, khoảng 8 MB cho thư viện, khoảng 5 MB cho đề thi.
- **Repo:**
  - kho `.git` hiện khoảng 145 MB; dự kiến khoảng **220–230 MB** sau B1, vẫn dưới mức 500 MB;
  - mô hình và dữ liệu cho công cụ soát chỉ nằm trong `.cache/` (đã `.gitignore`), không commit.

## 10. Quyết định của chủ dự án (2026-12-26): duyệt theo đề xuất

1. 30 Unit, mỗi Unit tối đa 25 từ; `unitsPlanned` của B1 = 30.
2. Đưa vào B1 cả ba phần ⁺: động từ vị trí, tính từ ngắn, nhận biết phân từ bị động ngắn (phân từ đầy đủ vẫn ở B2).
   Sẽ sửa CURRICULUM.md trong PR nội dung đầu tiên của B1.
3. Thứ tự: 3a-9 («Hội thoại nhập vai»), rồi 3b-0 (công cụ soát), rồi nội dung B1. Mỗi PR chờ gộp rồi mới làm PR sau.
4. Thư viện B1 dùng 4 tác phẩm ở mục 5: «Аку́ла», «Прыжо́к», «Воро́на и Лиси́ца», «То́лстый и то́нкий».
5. Có làm dạng bài `cloze-text` (PR 3b-9).
6. Chưa có người duyệt bản ngữ. Tạm thời:
   - dựa vào kiểm chéo tự động (8.2) và **đánh dấu rõ** những chỗ máy nghi ngờ;
   - một người Việt sống ở Nga (người thân của chủ dự án) đọc mẫu khi có thể, bằng chế độ «Duyệt mẫu»;
   - giữ ngưỡng dưới 2 lỗi nặng trên 100 câu;
   - ghi nhật ký mỗi lần duyệt vào `docs/REVIEW-LOG.md`.
7. Dùng LanguageTool (LGPL 2.1) và opus-mt (Apache 2.0), chỉ chạy lúc build, không đóng gói vào app. Nếu host nào bị
   chặn, tôi báo đúng host cần mở.

### Câu hỏi ban đầu

1. **Số Unit:** 30 Unit × ~25 từ (đề xuất, giữ giới hạn 25 từ mỗi Unit), hay ít Unit hơn với nhiều từ hơn mỗi Unit?
2. **Ba phần ngữ pháp thêm** (đánh dấu ⁺ ở mục 3): động từ vị trí, tính từ ngắn, nhận biết phân từ bị động ngắn. Đưa
   vào B1 (đề xuất), hay để B2 như CLAUDE.md mục 4.2 ghi cho phân từ?
3. **Thứ tự:** làm 3a-9 («Hội thoại nhập vai») rồi 3b-0 (công cụ soát) trước nội dung B1 (đề xuất), hay vào nội dung
   B1-01 ngay?
4. **Tác phẩm hết bản quyền:** đồng ý 4 tác phẩm ở mục 5, hay muốn đổi? Ví dụ thay «То́лстый и то́нкий» bằng một
   truyện Толсто́й khác nếu thấy Че́хов quá khó cho B1.
5. **Dạng bài `cloze-text`:** làm (đề xuất), hay dùng dạng điền chỗ trống từng câu như hiện nay?
6. **Người duyệt bản ngữ (8.3):** anh có tìm được người duyệt không? Nếu chưa, tôi vẫn làm đủ 8.2 và chuẩn bị sẵn
   danh sách mẫu để duyệt sau. Ngưỡng 2 lỗi nặng trên 100 câu có hợp không?
7. **Công cụ soát (8.2):** đồng ý dùng LanguageTool (LGPL, chỉ lúc build) và mô hình dịch opus-mt (Apache 2.0, chỉ
   lúc build) không? Nếu tải từ Hugging Face hay Maven Central bị chặn, tôi sẽ báo đúng host cần mở.
