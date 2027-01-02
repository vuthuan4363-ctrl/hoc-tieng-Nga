# Tiến độ dự án

## Trạng thái: PR #2 đến #45 đã gộp (A2 đủ 24 Unit, thư viện đọc A2, thi thử Ба́зовый, mã mời ký số, hội thoại nhập vai, công cụ soát câu); B1 đang soạn theo kế hoạch đã duyệt

## PR đang làm

Chủ dự án yêu cầu (2026-12-27) soạn liên tục hết B1, mỗi khối một nhánh tách từ nhánh trước; gửi link compare của nhánh
mới nhất sau mỗi 2–3 khối để mở một PR gộp (DECISIONS mục 71).

### PR 3b-7b «B1 · Nghe tốc độ tự nhiên» (nhánh `b1-nghe-tu-nhien`, tách từ `b1-van-hoa`, đã gộp `toc-do-audio-de-bai`)

- [x] Gộp nhánh `toc-do-audio-de-bai` (tốc độ audio, đề bài tiếng Nga theo cấp) vào B1: mục quyết định của nhánh đó đổi
      số thành 76 (trùng số 73 với khối 3b-5); thêm 13 lời đề tiếng Nga cho các dạng đề mới của B1-18…B1-30.
- [x] Dạng bài «Nghe tốc độ tự nhiên» (DECISIONS mục 77): schema `listening.natural`, dựng câu chép chính tả thành bài
      tập thường, giọng nữ đọc nhanh ×1.2 (ffmpeg `atempo`, giữ cao độ), khoá đến khi học xong từ và ôn hết thẻ từ mới
      của Unit, bảng «Nghe thấy — viết chuẩn», danh sách dạng nói tắt `content/verify/spoken-forms.json` dùng chung cho
      validate và Whisper.
- [x] 30 bài cho B1-01…B1-30: 5–6 lượt mỗi bài, 27 dạng nói tắt, 2 câu hỏi hiểu và 1 câu chép chính tả mỗi bài; 210
      file audio mới; 11 mục từ B1 mới.
- [x] `promptRu` cho 90 câu hỏi nghe hiểu B1 và 60 câu hỏi của bài nghe nhanh; 6 mẫu câu hỏi lặp lại dịch bằng code.
      Câu hỏi trắc nghiệm hỏi nghĩa tiếng Việt giữ tiếng Việt (QUESTIONS mục 21).
- [x] Kiểm thử: unit test khoá và bài chép chính tả, e2e `natural.spec.ts` (khoá / mở, 375 và 1280).
- [x] Soát: Whisper 199/199 file bài nghe nhanh đạt (so với bản «nói», coi dạng chuẩn và dạng nói tắt là một); kiểm chéo
      0 cảnh báo chưa xử lý (24 câu dịch ngược và 1 cảnh báo dấu phẩy của LanguageTool đã đọc, ghi lý do); `verify:stress` 0
      chờ sửa; ảnh `docs/screenshots/b1-nghe-tu-nhien/`.

### PR 3b-7 «B1 · Văn hoá và ôn tập» (nhánh `b1-van-hoa`, tách từ `b1-truyen-thong`)

- [x] 5 Unit B1 đủ 11 phần (DECISIONS mục 75): B1-26 «Теа́тр и кино́» (khen, chê, khuyên; ли gián tiếp; ИК-5), B1-27
      «Ру́сские пра́здники» (số đếm ở các cách, о́ба, полтора́, дво́е; ngày tháng), B1-28 «Путеше́ствие по Росси́и» (số lớn ở
      cách 2; ôn chuyển động khi đi xa; địa danh dài), B1-29 «Моё мне́ние» (từ nối lập luận; ИК-3 ở từ nối), B1-30 «Росси́я,
      Вьетна́м и я» (ôn toàn bộ B1; cấu trúc đề ТРКИ-1 và mẹo làm bài; ôn ИК-1…ИК-5). 24–25 từ mới, 22–24 bài luyện, kiểm
      tra cuối 10 câu mỗi Unit; chỉ giọng nữ; `reviewed: false`. B1 nay đủ 30/30 Unit.
- [x] Bảng tra B1 (`content/reference/b1.json`, 8 mục): tiền tố chuyển động, кото́рый, -ся, động từ vị trí, số đếm ở mọi
      cách, liên từ, -то / -нибудь, бы / что́бы.
- [x] `build_lemmas.py` nhận biến thể chuẩn mà pymorphy3 gộp dưới từ gốc khác (дости́чь, гуля́нье, потряса́ющий). 4 từ bỏ
      khỏi lexicon B2, 3 từ chuyển từ B2 sang B1.
- [x] Soát: validate --strict 0 lỗi, 0 cảnh báo; verify:stress bắt 9 trọng âm sai trong bản nháp (до́поздна, на́звали,
      паде́жи, пло́хое, пригла́шаю, пя́ти, распреде́лят, слова́ри, сходи́т), đã sửa trước khi sinh audio; verify:cross 5 bước 0
      cảnh báo chưa xử lý (bỏ dấu phẩy sau «Тем не ме́нее» ở đầu câu theo LanguageTool; «зал был по́лный» → «по́лон»; ghi lý
      do cho 13 câu dịch ngược do mô hình dịch hụt lời thoại ngắn); Whisper 10193/10425 file đạt (97,8 %); 555/561 file mới
      đạt, 6 từ đơn chưa đạt (пяти́, что, пье́са, гуля́нье, пятью́, отча́сти), câu chứa các từ này đều đạt; cần nghe lại ở
      `#/admin/audio`.
- [x] tsc, lint, prettier, vitest (607), build đều qua; e2e 385 qua, 1 bỏ qua (375 và 1280 px).
- [x] Khối duyệt mẫu `b1-van-hoa` gồm B1-26…B1-30. Ảnh `docs/screenshots/b1-van-hoa/`.
- [ ] Văn hoá B1-26…30: 8 dòng mới «chưa kiểm» trong `docs/sources/b1.md` (gồm ngưỡng đạt ТРКИ-1 khoảng 66 %).
- [ ] Chưa làm: «Nghe tốc độ tự nhiên» cho B1-01…B1-30 và `promptRu` cho câu hỏi B1 (cần mã của nhánh
      `toc-do-audio-de-bai`, chưa gộp vào `main`).
- Tiếp theo: khối 3b-7b «Nghe tốc độ tự nhiên» + đề tiếng Nga B1, nhánh `b1-nghe-tu-nhien` tách từ `b1-van-hoa` có gộp
  `toc-do-audio-de-bai`; sau đó 3b-8 (thư viện B1), 3b-9 (thi thử ТРКИ-1), 3b-10.

### PR 3b-6 «B1 · Truyền thông, môi trường, sức khoẻ» (nhánh `b1-truyen-thong`, tách từ `b1-cong-viec`)

- [x] 4 Unit B1 đủ 11 phần (DECISIONS mục 74): B1-22 «Что пи́шут в газе́тах?» (trật tự từ, thông tin mới cuối câu;
      НСВ + -ся bị động, ngôi 3 số nhiều «người ta»; по слова́м, по да́нным), B1-23 «Жизнь в Интерне́те» (-то / -нибудь;
      никто́ не… và не́где, не́когда + nguyên thể), B1-24 «Приро́да и эколо́гия» (из-за, благодаря́, потому́ что, так как;
      поэ́тому, вот почему́), B1-25 «Здоро́вый о́браз жи́зни» (so sánh đầy đủ: cách 2 / чем, как мо́жно, всё + so sánh hơn,
      чем… тем…; -е́йший; всех / всего́). Mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu; chỉ giọng nữ;
      `reviewed: false`.
- [x] «из-за» viết không dấu ở mọi nơi (lexicon, B1-06, B1-09); bộ kiểm văn bản TTS cho phép «из-за», «из-под» không dấu.
      Ba từ chuyển từ lexicon B2 về B1-22 (состоя́ться, иссле́дование, обсужда́ться).
- [x] Soát: validate --strict 0 lỗi, 0 cảnh báo; verify:stress bắt 12 trọng âm sai trong bản nháp (аккау́нт, ка́нала,
      сорти́рую và các dạng, по́няла, вре́дна, стано́виться, Ха́ное), đã sửa trước khi sinh audio; verify:cross 5 bước 0 cảnh
      báo chưa xử lý (ghi lý do cho 9 câu dịch ngược do mô hình dịch hụt lời thoại ngắn); Whisper 9592/9819 file đạt
      (97,7 %); mọi câu mới đều đạt, 7 từ đơn chưa đạt (ходьба́, джаз, по́лдень, ме́нее, пруд, откро́ют, пита́ться), cần nghe
      lại ở `#/admin/audio`.
- [x] tsc, lint, prettier, vitest (607), build đều qua; e2e 383 qua, 1 bỏ qua, 2 lỗi ở test ẩn danh (chữ «KHÔNG AI cả» trong B1-23 bị bắt là «AI»); đã viết lại câu, test ẩn danh chạy lại 8/8 qua (375 và 1280 px). Bộ e2e đầy đủ sẽ chạy lại trước khi bàn giao cùng khối 3b-7.
- [x] Khối duyệt mẫu `b1-truyen-thong` gồm B1-22…B1-25. Ảnh `docs/screenshots/b1-truyen-thong/`.
- [ ] Văn hoá B1-22…25: 8 dòng mới «chưa kiểm» trong `docs/sources/b1.md`.
- Tiếp theo: khối 3b-7 (đã làm, xem trên).

### PR 3b-5 «B1 · Công việc» (PR #45, đã gộp)

- [x] 4 Unit B1 đủ 11 phần (DECISIONS mục 73): B1-18 «Ищу́ рабо́ту» (-ся bị động; hậu tố -тель, -ница, -чик / -щик,
      -ист), B1-19 «В о́фисе» (стоя́ть – ста́вить, лежа́ть – класть, висе́ть – ве́шать; dạng ngắn trạng thái), B1-20
      «Официа́льное письмо́» (thư trang trọng, từ ngữ hành chính), B1-21 «По-мо́ему…» (хотя́, несмотря́ на, одна́ко; bày
      tỏ, phản bác ý kiến). Mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu; chỉ giọng nữ; `reviewed: false`.
- [x] 7 từ chuyển từ lexicon B2 về B1 (уважа́емый, несмотря́, одна́ко, вы́вод, сомнева́ться, большинство́, связь).
- [x] Soát: validate --strict 0 lỗi, 0 cảnh báo; verify:stress bắt 5 trọng âm sai trong bản nháp, đã sửa trước khi sinh
      audio; verify:cross 5 bước 0 cảnh báo chưa xử lý (sửa «звоню́ о вака́нсии» thành «звоню́ по объявле́нию о вака́нсии», thêm dấu phẩy «Но, с мое́й то́чки зре́ния»; ghi lý do cho họ Нгуе́н, một cảnh báo dấu phẩy sai của LanguageTool và 15 câu dịch ngược do mô hình dịch hụt); Whisper 9122/9342 file đạt (97,6 %); 9 trong 484 file mới chưa đạt: 7 từ đơn
      (стол, чаепи́тие, стро́иться, што́ра, уве́ренный, ру́сском, посла́ть) và 2 bài viết mẫu dài mà Whisper bỏ mất đoạn giữa;
      cần nghe lại ở `#/admin/audio`.
- [x] tsc, lint, prettier, vitest (607), build đều qua; e2e 385 qua, 1 bỏ qua (375 và 1280 px).
- [x] Khối duyệt mẫu `b1-cong-viec` gồm B1-18…B1-21. Ảnh `docs/screenshots/b1-cong-viec/`.
- [ ] Văn hoá B1-18…21: 8 dòng mới «chưa kiểm» trong `docs/sources/b1.md`.
- [ ] Sau khi nhánh `toc-do-audio-de-bai` gộp: gộp `main` vào nhánh B1, thêm `promptRu` cho câu hỏi B1.
- Tiếp theo: khối 3b-6 (đã làm, xem trên).

### PR 3b-4 «B1 · Mệnh lệnh, phủ định, giả định, что́бы» (nhánh `b1-menh-lenh`, tách từ `b1-chuyen-dong-2`)

- [x] 4 Unit B1 đủ 11 phần (DECISIONS mục 72): B1-14 «Сове́ты врача́» (thể của mệnh lệnh; не + НСВ), B1-15 «Не забу́дь!»
      (не + СВ cảnh báo; не на́до + НСВ), B1-16 «Е́сли бы я была́…» (е́сли бы, бы trong lời ước, khuyên, nhờ), B1-17 «Я хочу́,
      что́бы…» (что́бы + quá khứ / nguyên thể; mục đích; что́бы / что / что бы). Mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra
      cuối 10 câu; chỉ giọng nữ; `reviewed: false`.
- [x] Soát: validate --strict 0 lỗi, 0 cảnh báo; verify:stress bắt 6 trọng âm sai và 2 dạng không chuẩn trong bản nháp,
      đã sửa trước khi sinh audio; verify:cross 5 bước 0 cảnh báo chưa xử lý (sửa 1 câu lệch bản dịch ở B1-14, ghi lý do
      cho 16 câu dịch ngược do mô hình dịch hụt lời thoại ngắn); Whisper 8667/8879 file đạt; 11 trong 505 file mới chưa đạt, phần lớn là từ đơn (кото́м, поруче́ние, посте́ль, попа́сть, вся́кий, откро́й, неви́димой, лотере́я), «Вы́нь ключ из су́мки» bị nghe liền thành «Выключи сумки» (cách đọc nối tự nhiên); cần nghe lại ở `#/admin/audio`.
- [x] tsc, lint, prettier, vitest (607), build đều qua; e2e 385 qua, 1 bỏ qua (375 và 1280 px).
- [x] Khối duyệt mẫu `b1-menh-lenh` gồm B1-14…B1-17. Ảnh `docs/screenshots/b1-menh-lenh/`.
- [ ] Văn hoá B1-14…17: 9 dòng mới «chưa kiểm» trong `docs/sources/b1.md`.
- Tiếp theo: khối 3b-5 (đã làm, xem trên).

### PR 3b-3b «B1 · Chuyển động có tiền tố, phần 2» (nhánh `b1-chuyen-dong-2`, tách từ `b1-chuyen-dong-1`)

- [x] 2 Unit B1 đủ 11 phần (DECISIONS mục 71): B1-12 «Встре́ча выпускнико́в» (с-…-ся, раз-…-ся; съе́здить / сходи́ть /
      сбе́гать; сойти́, спусти́ться / подня́ться; с + phụ âm hữu thanh đọc [z]), B1-13 «Вре́мя лети́т» (nghĩa bóng của động
      từ chuyển động, cụm cố định; ngữ điệu kể chuyện). Mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu; B1-12 có 8
      vòng cho trò «Động từ chuyển động»; chỉ giọng nữ; `reviewed: false`.
- [x] Trò «Động từ chuyển động»: 2 kiểu đường đi mới `gather` (tụ về một chỗ) và `scatter` (toả ra nhiều hướng); đủ sáu
      cảnh про-, об-, под-, от-, с-, раз- theo PLAN-B1 mục 7.
- [x] Soát: validate --strict 0 lỗi, 0 cảnh báo; verify:stress bắt 2 trọng âm sai của bài mới (Ха́ное, сво́их), đã sửa
      trước khi sinh audio; verify:cross 5 bước 0 cảnh báo chưa xử lý (ghi lý do cho 7 câu dịch ngược do mô hình dịch hụt
      lời thoại và cụm «расходи́ться до утра́» là trạng ngữ thời gian); Whisper toàn bộ 8173/8374 file đạt.
- [x] Khối duyệt mẫu `b1-chuyen-dong` gồm B1-09…13. Ảnh `docs/screenshots/b1-chuyen-dong-2/`.
- [ ] Văn hoá B1-12, 13: 5 dòng mới «chưa kiểm» trong `docs/sources/b1.md`.
- [ ] Whisper không đạt 6 file một từ: ра́зных (nghe thành «в ра́зных»), отста́ть, отстаю́т, отстава́ть, спеши́ть, чат; cần
      người nghe ở `#/admin/audio`.
- Tiếp theo: khối 3b-4 (đã làm, xem trên).

### PR 3b-3a «B1 · Chuyển động có tiền tố, phần 1» (nhánh `b1-chuyen-dong-1`, tách từ `b1-con-nguoi`)

- [x] Tách 3b-3 làm hai PR (DECISIONS mục 70). Phần này: 3 Unit B1 đủ 11 phần — B1-09 «Как пройти́?» (про-, пере-, об-;
      ми́мо, че́рез, вокру́г), B1-10 «Подъе́хать к до́му» (под-, от-, до-; к / от với người; ъ sau tiền tố), B1-11 «Что ты
      принесла́?» (нести́ / вести́ / везти́ có tiền tố). Mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu, 8–9 vòng cho
      trò «Động từ chuyển động»; chỉ giọng nữ; `reviewed: false`.
- [x] Trò «Động từ chuyển động»: 4 kiểu đường đi mới (про- đi ngang qua, об- đi vòng, под- tới gần, от- rời ra xa), hình
      SVG và chú thích riêng, test đơn vị.
- [x] Soát: validate --strict 0 lỗi, 0 cảnh báo; verify:stress bắt 4 trọng âm sai của bài mới, đã sửa trước khi sinh
      audio, không còn dạng lệch chờ sửa; verify:cross 5 bước 0 cảnh báo chưa xử lý (ghi lý do cho 14 câu dịch ngược do mô
      hình dịch hụt lời thoại và cụm «вызыва́ть че́рез приложе́ние»); Whisper toàn bộ 7960/8156 file đạt; ba Unit không có câu
      luyện ИК mới.
- [x] Khối duyệt mẫu `b1-chuyen-dong`. Ảnh `docs/screenshots/b1-chuyen-dong-1/`.
- [ ] Văn hoá B1-09…11: 6 dòng mới «chưa kiểm» trong `docs/sources/b1.md`.
- [ ] Whisper không đạt 7 file một từ: поверни́те, щено́к, подсказа́ть, парко́вка (từ đơn, cần người nghe ở
      `#/admin/audio`); увезти́, отвезти́, привезти́ bị nghe thành увести́, отвести́, привести́ — hai dạng này đọc giống nhau
      (з trước т thành [s]), nên đây không phải lỗi audio.
- Tiếp theo: 3b-3b (đã làm, xem trên).

### PR 3b-2 «B1 · Con người» (nhánh `b1-con-nguoi`, tách từ `b1-hoc-tap`)

- [x] 4 Unit B1 đủ 11 phần (DECISIONS mục 69): B1-05 «Каки́е они́?» (кото́рый ở đủ 6 cách), B1-06 «Мы познако́мились в
      Москве́» (-ся tương hỗ, друг дру́га), B1-07 «Жизнь замеча́тельной же́нщины» (liên từ thời gian; tiểu sử Со́фья
      Ковале́вская, bài nghe А́нна Па́влова), B1-08 «Семья́ и поколе́ния» (свой, весь, ка́ждый, любо́й). Mỗi Unit 25 từ mới,
      25 bài luyện, kiểm tra cuối 10 câu; chỉ giọng nữ; `reviewed: false`. Lexicon B1 thêm từ phụ (tên riêng, tên nước…).
- [x] Sửa lỗi tồn từ 3b-1 do verify:stress bắt: середи́на, Хано́е, родно́й, измени́вшие; lựa chọn gõ nhầm «за́нята» ở B1-03
      (đổi thành за́нято). Đính chính câu «không có dạng lệch» ở DECISIONS 68 và mục 3b-1 dưới đây.
- [x] Soát: validate --strict 0 lỗi, 0 cảnh báo; verify:stress không còn dạng lệch chờ sửa (18 dạng đã sửa theo nguồn, 1
      biến thể подде́рживать / поддержива́ть có ghi chú); verify:cross 5 bước 0 cảnh báo chưa xử lý (ghi lý do cho 4 cảnh báo
      LanguageTool sai: dấu phẩy trong «не так…, как», чле́ном-корреспонде́нтом, hai mệnh đề кото́рый cố ý; và 4 câu dịch
      ngược do mô hình chọn từ khác); Whisper toàn bộ 7594/7783 file đạt; ИК: 12 câu mới có `ik`, 9 đạt.
- [x] Khối duyệt mẫu `b1-con-nguoi`. Ảnh `docs/screenshots/b1-con-nguoi/`.
- [ ] **Văn hoá và tiểu sử B1-07 chưa đối chiếu nguồn** (`docs/sources/b1.md`, 14 dòng mới «chưa kiểm»): ru.wikisource.org
      trả lỗi 429 suốt phiên, trang khác bị mạng chặn. Năm tháng về Ковале́вская, Па́влова cần người kiểm trước khi duyệt.
- [ ] Whisper không đạt 10 file một từ (пе́нсия, в пе́нсии, ссо́ра, черта́, обы́чай, свое́й, Да́шей, прости́ть, шко́лой,
      тем): từ đơn ngắn, cần người nghe ở `#/admin/audio`.
- [ ] ИК không đạt 3 câu mới, giữ audio gốc: «А вы?», «А твой брат?» (ИК-4 lên chưa đủ), «По́сле того́ как я сдала́
      экза́мены, я пое́хала домо́й.» (không định được mốc từ).
- Tiếp theo: 3b-3a (đã làm, xem trên).

### PR 3b-1 «B1 · Học tập» (nhánh `b1-hoc-tap`, tách từ `cong-cu-soat`)

- [x] 4 Unit B1 đủ 11 phần (DECISIONS mục 68): B1-01 «Подготови́тельный факульте́т», B1-02 «Расписа́ние и экза́мены»,
      B1-03 «Пра́вила общежи́тия» (tính từ ngắn ⁺, нельзя́ + НСВ / СВ), B1-04 «Моя́ специа́льность» (кото́рый ở cách 1, 4).
      Mỗi Unit 25 từ mới, 25–27 bài luyện, kiểm tra cuối 10 câu; hội thoại chỉ giọng nữ; `reviewed: false`.
- [x] Nhân vật mới Линь (học viên dự bị), Lan vẫn là sinh viên năm ba như ở A2 (lệch so với PLAN-B1, lý do ở DECISIONS 68).
- [x] Ngân hàng xếp lớp B2 (40 câu, có 10 câu nghe), `content/lexicon/b2.json`; lexicon B1 thêm từ dùng trong bài.
- [x] `levels.json`: B1 `unitsPlanned: 30`. CURRICULUM: bảng Unit B1 và ba phần ngữ pháp ⁺.
- [x] Soát: validate --strict sạch; verify:stress còn 8 dạng lệch chưa sửa (phát hiện và sửa ở 3b-2); verify:cross (5 bước) 0 cảnh báo chưa xử lý
      (sửa 1 lỗi giống «коменда́нт разреши́ла»; ghi lý do cho 15 câu dịch ngược, 1 cảnh báo văn phong, 1 cụm từ); Whisper 561/567 file mới đạt; ИК: 38 câu có `ik`, 35 đạt sau khi chỉnh.
- [x] Khối duyệt mẫu `b1-hoc-tap` trong `content/verify/review-blocks.json`.
- [x] e2e xếp lớp: làm đúng hết nay gợi ý B1 (nội dung tới B1, ngân hàng tới B2). Toàn bộ e2e: 385 đạt, 1 bỏ qua; ảnh `docs/screenshots/b1-hoc-tap/`.
- [ ] **Văn hoá chưa đối chiếu hai nguồn** (`docs/sources/b1.md`, 11 dữ kiện «chưa kiểm»): mạng lúc soạn không mở được
      trang tham khảo.
- [ ] Whisper không đạt 6 file một từ: вслух (nghe «слух», в trước с đọc [ф] nên gần như nuốt), пересда́ть (nghe
      «перездать», đúng là с trước д đọc [з]), но́вой, пяти́, за, зна́ют (từ đơn ngắn, đuôi không nhấn). Cần người nghe lại ở
      `#/admin/audio`.
- [ ] ИК không đạt 2 câu, giữ audio gốc: «Я из Вьетна́ма. А вы?» (ИК-4 lên chưa đủ 3 nửa cung), «Сего́дня двена́дцатое
      декабря́.» (không định được mốc từ).
- [ ] Chờ người đọc mẫu khối B1 (B1-01 duyệt toàn bộ theo PLAN-B1 mục 8.3).
- Tiếp theo: 3b-2 (đã làm, xem trên).

### PR «Tốc độ audio và đề bài tiếng Nga» (nhánh `toc-do-audio-de-bai`, tách từ `main`; góp ý người học ở Nga)

- [x] Bộ chọn tốc độ audio 0.5× / 0.75× / 1× cho mọi chỗ phát audio, giữ cao độ giọng; lưu trên máy theo hai nhóm
      (A0–A1 mặc định 0.75×, từ A2 mặc định 1×); «thi như thật» khoá 1× (DECISIONS mục 76).
- [x] Đề bài theo cấp: A0–A1 tiếng Việt + dòng Nga nhỏ, A2 song ngữ có nút «Đề bằng tiếng Nga», B1+ chỉ tiếng Nga có
      nút xem nghĩa; cả test xếp lớp. Bảng đề chuẩn Việt → Nga phủ hết đề hiện có (kể cả B1-01…B1-17 ở nhánh B1).
- [x] «Nghe tốc độ tự nhiên» (nuốt âm) ghi vào PLAN-B1 mục 7, làm ở 3b-7b; PLAN-B2 sẽ có từ đầu.
- [x] Kiểm thử: tsc, lint, prettier sạch; validate --strict 0 lỗi; vitest 570 test qua (có `audio-speed`,
      `task-lang`); e2e 393 qua, 1 bỏ qua (6 test mới hỏng ở lần chạy đầu vì Unit còn khoá; đã sửa test và chạy lại cả 3 file liên quan), khổ 375 và
      1280 px. Ảnh `docs/screenshots/toc-do-audio/`.
- Sau khi gộp: các nhánh B1 cần gộp `main` (xung đột nhỏ có thể ở DECISIONS/PROGRESS); câu hỏi `prompt` của Unit B1
  bổ sung `promptRu` dần.

### PR 3b-0 «Công cụ soát câu» (PR #44, đã gộp)

- [x] Bước 6 LanguageTool 6.8 tiếng Nga (cục bộ), bước 7 kho câu Wikipedia, bước 8 dịch ngược opus-mt, bước 9 độ khó
      văn bản, bước 2b dạng từ trong bảng; lệnh `npm run verify:cross` (DECISIONS mục 67, `docs/VERIFY.md`).
- [x] Chạy trên A0–A2: 0 cảnh báo chưa xử lý ở cả 5 bước; mọi chỗ giữ nguyên đều ghi lý do trong
      `content/verify/*-ignore.json`; 6 câu gắn `needsReview` để người đọc xác nhận.
- [x] Sửa lỗi tìm được: «наш / ваш тре́нер» (A2-12), từ chưa học trong bài nghe A1-07 và A2-09, bản dịch «Пло́хо»
      (A1-15); sinh lại 4 audio, Whisper đạt.
- [x] Chế độ «Duyệt mẫu» ở `#/admin/review` (4 ô lỗi, ghi chú, thống kê khối theo ngưỡng 2 lỗi nặng / 100 câu), xuất
      cùng file duyệt; `apply:review` ghi `docs/REVIEW-LOG.md`. Mẫu A2: 526 câu, 8 khối.
- [x] Unit test `tests/unit/review-sample.test.ts`, e2e `tests/e2e/review-sample.spec.ts`.
- [ ] Chờ người đọc mẫu A2 (chưa có người duyệt bản ngữ; QUESTIONS câu 20 hỏi về Tatoeba).
- Tiếp theo (sau khi 3a-9 và PR này gộp): 3b-1, nội dung B1 khối đầu.

### PR 3a-9 «Hội thoại nhập vai» (PR #43, đã gộp)

- [x] Schema `roleplay` trong Unit, validate cấu trúc rẽ nhánh, audio hai giọng nữ, minh hoạ `game-roleplay`
      (DECISIONS mục 66).
- [x] Trò chơi thứ sáu ở trang Trò chơi: ba mức khó, chọn sai thì chọn lại, có giải thích cho mọi lựa chọn.
- [x] 4 kịch bản: ký túc xá (A2-07), nhà ga (A2-17), quán cà phê (A2-18), phòng khám (A2-21); 4 mục từ mới.
- [x] Rà ngân hàng xếp lớp A2 với nội dung Unit; verify:stress và Whisper không báo lỗi mới.
- [x] Unit test `tests/unit/roleplay.test.ts`, e2e trò chơi (375/1280, axe), ảnh `docs/screenshots/hoi-thoai-nhap-vai/`.
- [x] Mang theo 2 commit ghi quyết định duyệt kế hoạch B1 (PLAN-B1 mục 10, DECISIONS mục 65) chưa vào #42.
- Tiếp theo (sau khi PR này gộp): 3b-0 (công cụ soát: LanguageTool, kho câu, dịch ngược opus-mt, `REVIEW-LOG.md`).

### PR «Kế hoạch B1» (PR #42, đã gộp)

- [x] `docs/PLAN-B1.md`: 30 Unit theo chủ điểm ТРКИ-1, phạm vi ngữ pháp, ~800 từ mới (tổng ~2 300), thư viện đọc B1
      (8 tự soạn, 4 hết bản quyền), thi thử ТРКИ-1 (số câu, thời gian là ước tính), 11 PR dự kiến.
- [x] Mục 8: hai lớp soát chất lượng (kiểm chéo tự động lúc build; người bản ngữ duyệt mẫu có ngưỡng).
- [x] Chủ dự án duyệt theo đề xuất (2026-12-26): PLAN-B1 mục 10, DECISIONS mục 65.

### PR 3a-7 «Thư viện đọc A2» (PR #41, đã gộp)

- [x] 7 truyện tự soạn `content/library/a2/` (mở sau A2-04, 08, 12, 15, 17, 20, 24), giọng nữ, có trọng âm, bản
      dịch, ghi chú, chú giải, 5 câu hỏi đọc hiểu mỗi truyện.
- [x] 3 truyện Толсто́й («Ко́сточка», «Котёнок», «Лев и соба́чка») từ ru.wikisource.org, giữ nguyên câu chữ, thêm
      trọng âm và ё; ghi nguồn ở trang truyện, trang Giới thiệu và CREDITS.md (DECISIONS mục 64).
- [x] Schema: `source.url` tuỳ chọn; câu nguồn trên trang truyện ghi đúng hiện trạng.
- [x] 112 mục từ mới trong `content/lexicon/a2.json`; verify:stress sửa 5 trọng âm (дари́ть, зонта́, лю́бит,
      прогло́тит, то́тчас).
- [x] Audio MP3 32 kbps, kiểm Whisper (`content/audio/asr.json`).
- [x] e2e thư viện A2 (375/1280), ảnh trước/sau `docs/screenshots/thu-vien-a2/`.
- [ ] Người duyệt: đối chiếu 3 truyện Толсто́й với bản in trước 1917 (QUESTIONS câu 18).

- Đã duyệt (2026-12-26): đổi 200 XP lấy 1 ngày đóng băng, tối đa 2 (DECISIONS mục 53). Mã đã làm đúng mức này.

### PR «Kích hoạt qua máy chủ» (PR #38, đã gộp; #36, #37 cũng đã gộp)

- [x] Máy chủ kích hoạt `server/activation/` (Cloudflare Workers + D1):
  - `/activate` gắn mã với một mã thiết bị ngẫu nhiên, nguyên tử;
  - `/check` báo thu hồi, hết hạn, đã chuyển máy;
  - `/admin` nhận lệnh đã ký (trạng thái, gỡ khoá thiết bị, thu hồi ngay), lệch tối đa 5 phút;
  - chỉ lưu 4 trường, tắt nhật ký.
- [x] Web:
  - nhập mã lần đầu cần mạng; máy thứ hai bị từ chối;
  - kiểm tra lại tối đa 6 giờ một lần khi có mạng; offline vẫn học;
  - nhắc mở bằng trình duyệt khi ở trong Zalo, nhắc cài app trước trên iPhone.
- [x] Trang `#/admin/invites`: trạng thái từng mã, «Gỡ khoá thiết bị», «Thu hồi ngay», «Kiểm tra máy chủ», ô «Không
      cần kích hoạt qua máy chủ».
- [x] Workflow `.github/workflows/deploy-activation.yml` (chỉ chạy khi có secrets).
- [x] docs/ADMIN.md mục 6, trang Quyền riêng tư, DECISIONS mục 63.
- [x] Unit test lõi máy chủ (`tests/unit/node/activation.test.ts`), e2e `tests/e2e/activation.spec.ts` (375/1280).
- [ ] Chủ dự án: tạo tài khoản Cloudflare, thêm 2 secrets, chạy workflow (docs/ADMIN.md 6.1–6.3).
- [ ] Nhờ người ở Nga thử (6.4), rồi mới điền `activation.url` (6.6).

### PR «Mã mời ký số và trang quản lý» (nhánh `ma-moi-ky-so`, xếp chồng trên `an-danh-du-an`)

- [x] DECISIONS mục 63: so sánh dịch vụ máy chủ kích hoạt (đề xuất Cloudflare Workers + D1, có dự phòng), thiết kế.
- [x] Mã mời ký số Ed25519 (`src/lib/access/token.ts`, `@noble/ed25519`).
  - Có hạn dùng và ghi chú.
  - Chữ ký giả hay mã bị sửa đều bị từ chối.
- [x] Trang `#/admin/invites`:
  - khoá quản lý chỉ lưu trên trình duyệt người quản lý, có xuất / nhập file;
  - tạo mã với hạn 1–5 tháng, tự chọn ngày, vĩnh viễn; ghi chú;
  - nút sao chép, chia sẻ; danh sách mã.
- [x] Cổng mã mời:
  - nhận link, mã dài, link bị ngắt dòng và mã cũ `NGA-XXXX-XXXX`;
  - hết hạn thì «Mã đã hết hạn, liên hệ người quản lý», tiến độ giữ nguyên.
- [x] «Bản dành cho: <ghi chú>» ở chân trang và trang Cài đặt. Cập nhật trang Quyền riêng tư và docs/ADMIN.md mục 1.
- [x] Chủ dự án tạo khoá quản lý; đã điền khoá công khai vào `invitePublicKey` (`public/config/site.json`).
- [x] PR sau: máy chủ kích hoạt, nhánh `kich-hoat-may-chu` (mục trên).

### PR «Ẩn danh dự án» (nhánh `an-danh-du-an`, xếp chồng trên PR #35)

- [x] Giao diện không còn nhắc công cụ soạn hay AI.
  - Tác giả và người quản lý ghi «27.06».
  - Trang Giới thiệu: giữ ghi công bắt buộc (mục «Nguồn và giấy phép»), ghi chú trung tính «Nội dung đang được hoàn
    thiện, có thể còn sai sót — mời góp ý.»
  - `#/admin/review` dùng «đạt kiểm tra lúc build».
- [x] e2e `anonymity.spec.ts` quét mọi trang và dữ liệu đóng gói.
  - Sửa lỗi có từ trước mà test này phát hiện: mở thẳng `#/games?g=…` khi chưa đủ từ thì trang lỗi.
- [x] Quy trình git mới (DECISIONS mục 62, CLAUDE.md):
  - tác giả và người commit là 27.06;
  - không thêm dòng ghi công công cụ;
  - tên nhánh không có `claude/`.

### PR «Quản lý truy cập và thống kê» (nhánh `claude/access-stats-1798267222`)

Chủ dự án yêu cầu ngày 2026-12-26, ưu tiên trước mọi việc khác. Ba phần, mỗi phần một commit. Hướng dẫn cho người
không biết code: `docs/ADMIN.md`.

- [x] **Phần 1, mã mời** (DECISIONS mục 59): rào nhẹ trước mọi trang, kể cả `#/admin/*`.
  - Repo chỉ lưu bản băm PBKDF2-SHA-256 có muối, kèm ngày hết hạn và ngày thu hồi.
  - Lệnh `invite:new` / `invite:list` / `invite:revoke`; ghi chú chỉ lưu ở `.invites.local.json` (đã .gitignore).
  - Có link mời tự điền; giới hạn số lần thử sai; mã thu hồi hoặc hết hạn → phải nhập mã mới, tiến độ giữ nguyên.
  - Thêm `noindex` và `robots.txt` chặn công cụ tìm kiếm.
  - Một mã của chủ dự án đã tạo (chỉ gửi trong chat).
  - Mã mới và mã thu hồi chỉ có hiệu lực sau khi gộp và triển khai lại.
- [x] **Phần 2, bộ đếm ẩn danh** (DECISIONS mục 60): Umami Cloud vùng EU, gửi thẳng API, không tải script ngoài.
  - Hỏi đồng ý sau mã mời; đổi được trong Cài đặt.
  - Tắt hẳn khi múi giờ hoặc ngôn ngữ thuộc Nga, khi bật DNT/GPC, và ở bản Yandex.
  - Gộp sự kiện, tối đa 6 lần gửi mỗi phiên; offline thì bỏ.
  - Trang `#/privacy` liệt kê đủ dữ liệu được đếm; `#/admin/stats` hướng dẫn đọc số liệu.
  - Chưa bật: chờ chủ dự án tạo tài khoản và điền `websiteId`, `host` vào `public/config/site.json`.
- [x] **Phần 3, góp ý** (DECISIONS mục 61): form ở trang Thêm và cuối mỗi Unit. Tạo link `mailto:` (khi có email) hoặc
      trang tạo Issue GitHub điền sẵn, kèm mã Unit và phiên bản app.
- Kiểm thử:
  - `invite.spec.ts`, `invite-offline.spec.ts`, `analytics.spec.ts`, `feedback.spec.ts`;
  - fixture chặn request ngoài chỉ cho đúng một máy chủ đếm giả, và chỉ trong test bộ đếm.
- Lighthouse đo thêm màn hình mã mời, bỏ mục SEO `is-crawlable` (chặn lập chỉ mục là có chủ ý).
- Bước tiếp theo (sau khi gộp):
  - chủ dự án tạo tài khoản Umami và điền email góp ý (nếu muốn);
  - rồi 3a-7 (thư viện đọc A2, cần cho phép ru.wikisource.org).

### PR 3a-8: thi thử Ба́зовый và chế độ «thi như thật» (PR #34, đã gộp)

- [x] Đề `content/exam/a2.json` (`#/exam/a2`), tự soạn, `reviewed: false`, chỉ dùng từ có trong từ điển tới A2:
  - từ vựng–ngữ pháp 69 câu (61 trắc nghiệm + 8 chia dạng), mỗi câu gắn một điểm ngữ pháp của A2-01…A2-24;
  - đọc 4 văn bản / 10 bài; nghe 18 câu chọn + 2 chính tả; viết 2 bài; nói 5 nhiệm vụ;
  - audio giọng nữ (kseniya, xenia, baya); Whisper đạt hết 57 file mới của đề.
- [x] Sửa 24 trọng âm trong A2 theo `verify:stress` (за́пись, у́жас, среда́, ждала́, Хано́й, се́мьдесят,
      во́семьдесят, зонта́, поезжа́й…). Đổi lựa chọn sai хороше́е ở A2-18 (sau khi sửa trọng âm thì trùng đáp án) thành
      лу́чшее. Thêm ghi chú «Cũng nói по́лчаса».
- [x] Chế độ «thi như thật» cho cả A1 và A2 (`#/exam/<cấp>/real`; DECISIONS mục 58):
  - tuỳ chọn, mặc định tắt; làm lần lượt năm phần;
  - đồng hồ đã làm / còn lại, ẩn được; hết giờ chỉ nhắc nhẹ;
  - không báo đúng/sai cho tới khi nộp phần; nộp sớm có hỏi lại; tạm dừng giữ câu đang làm;
  - trang kết quả gom năm phần; câu sai nhóm theo điểm ngữ pháp, có liên kết về Unit và nút «Đưa vào ôn tập»
    (Sổ lỗi sai + FSRS, không cộng XP);
  - lịch sử 20 lần thi gần nhất trong IndexedDB, nằm trong file sao lưu.
- [x] `validate:content` báo lỗi nếu điểm ngữ pháp của đề không có trong Unit nào, hoặc thuộc cấp cao hơn.
- [x] Unit test (`exam-real.test.ts`) và e2e (`exam-real.spec.ts`, 375 và 1280).
- Số câu, thời gian từng phần và ngưỡng 66% là ước tính: chưa mở được bản mô tả chính thức của ТРКИ (QUESTIONS mục 12).

### Đợt UX 2.0 (kế hoạch: `docs/PLAN-UX2.md`)

Chủ dự án yêu cầu ngày 2026-12-25: làm UX 2.0 trước thi thử Ба́зовый. Mỗi mục là một PR nhỏ, theo thứ tự:

1. [x] **UX2-1 Sửa lỗi nhỏ** (PR #24, đã gộp): hình minh hoạ không còn bị cắt (vùng chính theo từng hình, trang
       ẩn `#/admin/art`, e2e cả 60 hình ở 4 khung); tiêu đề tab không giữ tên bài cũ; nhãn bài nối cặp theo loại cặp
       (trường `kind`); xem trước Unit đang khoá. Vẽ lại hình A2-24 không có cờ (DECISIONS mục 49).
2. [x] **UX2-2 Bài tập sống động hơn** (PR #25, đã gộp): âm và rung phản hồi (tắt được), chạm chữ Nga để nghe
       (file có sẵn, không có thì giọng cài trên máy), phím tắt 1–9 / Enter / Space cho mọi dạng bài, cài đặt «Chuyển
       động và hiệu ứng», câu mới trượt nhẹ vào (DECISIONS mục 50). Câu hỏi: có sinh audio cho lựa chọn bài tập không
       (QUESTIONS mục 16: **có**, làm PR «audio cho lựa chọn» ngay sau UX2-3, bỏ giọng có sẵn của máy).
3. [x] **UX2-3 Bàn phím Kirin** (PR #26, đã gộp): bàn phím ЙЦУКЕН trên màn hình cho mọi ô gõ tiếng Nga (cả ô tìm
       từ điển), cài đặt tự động / luôn hiện / chỉ khi bấm nút, tự ẩn khi máy đã có bàn phím Nga, bảng quy tắc gõ
       phiên âm Latin (DECISIONS mục 51).
   - [x] **PR «audio cho lựa chọn bài tập»** (PR #27, đã gộp; QUESTIONS mục 16): 1 425 file giọng nữ kseniya
         (6,2 MB), Whisper đạt 94,6 % (73 khoá bị báo, hiện ở `#/admin/audio`); bỏ giọng có sẵn của máy
         (DECISIONS mục 52).
4. [x] **UX2-4 Động lực hằng ngày** (PR #28, đã gộp): 3 nhiệm vụ mỗi ngày (thẻ ở trang chủ), 12 huy hiệu SVG
       có ngày đạt, đổi 200 XP lấy ngày đóng băng dự trữ (tối đa 2), màn hình ăn mừng khi xong Unit / cấp, trang
       Thành tích `#/achievements` (DECISIONS mục 53).
   - [x] **PR sửa lỗi nhỏ** (PR #30, đã gộp; DECISIONS mục 55):
     - chỉ mở bài, bấm «Bắt đầu học» rồi thoát không còn được tính là đã học và không cộng chuỗi ngày. Ngày học cần
       ≥ 1 câu trả lời, thẻ ôn, lượt chơi hoặc phần bài học xong, hoặc ≥ 1 phút học;
     - «Lộ trình của bạn» ở trang chủ hiện đủ A0–C2.
5. [x] **UX2-5 Chấm phát âm offline**: 5a xong (PR #29, đã gộp; DECISIONS mục 54). 5b xong (PR #31, đã gộp; DECISIONS
       mục 56).
   - Vosk small-ru chạy bằng ONNX Runtime Web, một luồng, tự host. Chỉ tải (≈ 42 MB) khi bấm bật trong Cài đặt, lưu
     ở Cache API riêng, có nút xoá.
   - Sau khi ghi âm ở phần Nói, hiện «Gợi ý của máy · Thử nghiệm»: máy nghe được gì, từ nào chưa rõ. Không chấm điểm,
     không tính vào điểm qua Unit.
   - Chưa đo trên giọng người Việt, chưa thử trên iPhone thật; QUESTIONS mục 17 (ThirdPartyNotices của ONNX Runtime).
   - [x] **PR sửa Lighthouse** (PR #33, đã gộp): CI trên main đỏ từ 3 lần gộp gần nhất vì điểm hiệu năng 89 (dưới 90).
         Nguyên nhân chính: 5 file trong `src/` import giá trị từ `content/schema` nên Zod (≈ 98 KB) vào bundle; nay
         hằng số nằm ở `content/schema/constants.ts`, có test chặn. JS lần tải đầu 89,5 → 62,6 KB. Trang Từ điển tải
         bảng dạng từ sau khi hiện (89 → 93–97); tải nền audio Unit đợi trang tải xong.
6. [x] **UX2-6 Hướng dẫn cài như app** (PR #32, đã gộp; DECISIONS mục 57): trang `#/install` tách iPhone/iPad, Android, máy
       khác, có nút «Cài đặt app» khi trình duyệt hỗ trợ; mời một lần trong màn «Hoàn thành Unit!» đầu tiên; mở lại
       từ Cài đặt, Giới thiệu, trang Thêm. Chưa kiểm trên máy thật.

**Bước tiếp theo:** thư viện đọc A2 (3a-7; nguồn Толсто́й: ru.wikisource.org theo trả lời ở QUESTIONS mục 13, cần mở host này khi làm), rồi 3a-9.

## PR đã gộp

### PR 3a-6b: thời gian, tiểu sử, động từ -ся, ôn tập A2 (nhánh `claude/a2-final-1798185554`, PR #23, đã gộp)

- [x] **A2-21 «Запи́сь к врачу́»**: че́рез + cách 4 / cách 4 + наза́д, на + cách 4 (dự định) và за + cách 4 (mất bao
      lâu để xong), с + cách 2 … до + cách 2; 20 từ, hội thoại đặt lịch khám ở phòng khám (hai giọng nữ), phát âm số
      đếm trong lời nói nhanh, nghe tin nhắn tự động của phòng khám, văn hoá phòng khám đa khoa và по́лис (số khẩn cấp
      112, 103 ở Nga; 115 ở Việt Nam); minh hoạ `appointment`; 84 đoạn audio.
- [x] **A2-22 «Её биогра́фия»**: năm (в … году́, số thứ tự ở cách 6; ngày đủ ở cách 2), kể tiểu sử với роди́лась,
      око́нчила, поступи́ла, ста́ла + cách 5; hội thoại tự soạn về Валенти́на Терешко́ва (chỉ dùng các sự kiện công khai:
      sinh năm 1937 gần Яросла́вль, làm ở nhà máy, nhảy dù, bay ngày 16/6/1963, tên gọi «Ча́йка»); phát âm số năm; nghe
      tiểu sử người bà; văn hoá Гага́рин (12/4/1961) và Phạm Tuân (23/7/1980); minh hoạ `space`; 87 đoạn audio.
- [x] **A2-23 «Собесе́дование»**: động từ -ся (-ся sau phụ âm, -сь sau nguyên âm; bốn nghĩa: chính mình, nhau, tự
      diễn ra, chỉ có dạng -ся), cách đi kèm (интересова́ться + cách 5, сове́товаться / обща́ться с + cách 5, боя́ться +
      cách 2); 24 từ, hội thoại phỏng vấn việc làm thêm, phát âm -тся / -ться = [цə], nghe cuộc gọi báo kết quả, văn
      hoá phỏng vấn ở Nga; minh hoạ `interview`; 100 đoạn audio.
- [x] **A2-24 «Росси́я и Вьетна́м»**: Unit ôn tập cuối A2 (6 cách số ít và số nhiều, thể, động từ chuyển động, so
      sánh, câu phức) qua chủ đề so sánh hai nước; ôn ngữ điệu ИК-1…ИК-5; văn hoá quan hệ hai nước (từ 30/1/1950);
      minh hoạ `countries`; 83 đoạn audio.
- [x] **Bảng tra A2**: hai mục mới «Thời gian: че́рез, наза́д, на, за, с… до…, năm» và «Động từ -ся».
- [x] Lexicon: че́рез, наза́д (A2) và поступи́ть (B1) chuyển vào Unit; thêm tên riêng và số thứ tự dùng trong A2-22
      vào lexicon A2. DECISIONS mục 48.
- [x] Whisper kiểm 354 đoạn audio của bốn Unit mới: 347 đạt (98,0 %); 7 bị báo đều là từ đơn đọc riêng (отде́л nghe
      thành «поддел», сторона́ / сто́рону / сто́роны, у́зкий thành «уски», часть thành «честь», побере́жье thành
      «кабережье»), hiện ở `#/admin/audio`. Toàn bộ kho: 4 936 / 5 028 đạt (98,2 %).
- [x] e2e đầy đủ (375 px và 1280 px): 260 qua, gồm smoke mới cho a2-21…a2-24.
- **Audio:** PR thêm 359 file (4,01 MB). Tổng theo cấp: A0 387 file 2,3 MB · A1 2 324 file 20,5 MB · A2 2 289 file
  23,7 MB · B1 28 file 0,1 MB · chung 41 file 0,35 MB. `.git` khoảng 92 MB.

### PR 3a-6a: so sánh, câu phức, lời nói gián tiếp (nhánh `claude/a2-complex-1798178231`, PR #22, đã gộp)

- [x] **A2-18 «Что лу́чше?»**: so sánh hơn (-ее, dạng riêng лу́чше, ху́же, бо́льше…; чем + cùng cách hoặc cách 2;
      гора́здо, намно́го; на + cách 4 = hơn bao nhiêu) và so sánh nhất (са́мый, лу́чший, бо́льше всего́, лу́чше всех);
      20 từ, hội thoại chọn mua laptop (ba giọng nữ), phát âm trọng âm dạng so sánh hơn, 25 bài luyện, nghe Hà Nội và
      Moskva, văn hoá giá cả ở Nga (ký hiệu ₽, giá cố định và mặc cả ở chợ); minh hoạ `compare`; 91 đoạn audio.
- [x] **Trường `forms.comp`** cho tính từ, có trên thẻ tra từ («So sánh hơn»); thêm cho 24 tính từ đã học ở A1/A2;
      `build_lemmas` kiểm bằng pymorphy3. DECISIONS mục 47.
- [x] **A2-19 «Е́сли бу́дет хоро́шая пого́да»**: е́сли, когда́ + tương lai (СВ = xong rồi mới…, НСВ = cùng lúc),
      не бу́дет + cách 2, потому́ что / поэ́тому (không dùng cả hai trong một câu); ИК-3 ở vế phụ đứng trước;
      20 từ, hội thoại cuối tuần ở nhà nghỉ ngoại ô, nghe bản tin dự báo thời tiết, văn hoá đi hái nấm (kèm lời dặn an
      toàn); minh hoạ `forecast`; 82 đoạn audio.
- [x] **A2-20 «Что она́ сказа́ла?»**: lời nói gián tiếp với что (đổi ngôi, giữ thì), câu hỏi gián tiếp với từ để hỏi
      và với ли, попроси́ть + nguyên mẫu; ИК-3 ở từ được hỏi, ли không nhấn; 18 từ, hội thoại chuyển lời cô giáo, nghe
      tin nhắn thoại, văn hoá tin nhắn thoại và gọi thầy cô bằng tên — phụ danh; minh hoạ `message`; 84 đoạn audio.
- [x] **Bảng tra A2**: hai mục mới «So sánh hơn và so sánh nhất» và «Câu phức: е́сли, когда́, потому́ что, lời nói
      gián tiếp».
- [x] `build_lemmas`: dạng ngắn до́лжен / должна́ / должны́ có từ gốc до́лжен (OpenCorpora gộp vào до́лжный).
- [x] Whisper kiểm 257 đoạn audio mới: 254 đạt (98,8 %); 3 bị báo đều là từ đơn đọc riêng (я́года nghe thành «ягда»,
      ли thành «лит», про́ще thành «короче»), hiện ở `#/admin/audio`.
- [x] e2e đầy đủ (375 px và 1280 px): 252 qua, gồm smoke mới cho a2-18, a2-19, a2-20.
- **Audio:** PR thêm 257 file (2,88 MB). Tổng theo cấp: A0 387 file 2,3 MB · A1 2 324 file 20,5 MB · A2 1 930 file
  19,7 MB · B1 28 file 0,1 MB · chung 41 file 0,35 MB. `.git` khoảng 87 MB.

### PR 3a-5b: động từ chuyển động có tiền tố (nhánh `claude/a2-prefix-1798161879`, PR #21, đã gộp)

- [x] **A2-16 «Ко мне пришли́ го́сти»**: по-, при-, у- + идти́ / е́хать (cặp thể прийти́ — приходи́ть, уйти́ — уходи́ть,
      прие́хать — приезжа́ть, уе́хать — уезжа́ть); к / от + người, у / к / от; пошла́ ↔ ходи́ла ↔ ушла́ ↔ пришла́;
      20 từ, hội thoại ba giọng nữ, phát âm [j] ở chỗ nối tiền tố (прие́хать, пое́хать), 25 bài luyện, nghe, 10 câu
      kiểm tra, văn hoá đón khách; 11 tình huống cho trò chơi; 104 đoạn audio.
- [x] **A2-17 «В метро́ и на вокза́ле»**: в-, вы- (войти́ — входи́ть, вы́йти — выходи́ть) với в, на ↔ из, с; за-, до-,
      пере- ở mức từ vựng (зайти́, дойти́, дое́хать до…, перейти́, пересе́сть); 19 từ; phát âm ъ sau tiền tố (подъе́зд,
      отъе́зд, объявле́ние) và trọng âm вы́йти — выходи́ть; văn hoá tàu điện ngầm Moskva; 12 tình huống; 86 đoạn audio.
- [x] **Trò «Động từ chuyển động»**: thêm 8 kiểu đường đi có hình SVG và chú thích riêng (lên đường, tới nơi, rời đi,
      vào, ra, ghé qua, đến tận, đi qua); nay có 54 tình huống. DECISIONS mục 46.
- [x] Minh hoạ `guests`, `metro` (không dùng logo tàu điện ngầm thật).
- [x] **Bảng tra A2**: mục mới «Động từ chuyển động có tiền tố» (8 tiền tố, cặp thể, giới từ; bảng где / куда́ /
      отку́да); sửa ghi chú cũ «вёл không có -л» thành đúng: нёс, вёз không có -л, còn вёл có.
- [x] **Kiểm tra mới: văn bản đưa vào TTS không được có chữ Latin hay tiếng Việt.** Kiểm tra này tìm ra 4 đoạn audio cũ
      mà giọng máy đọc lẫn chữ Việt: bài viết mẫu A0-02 («Mềm: …», «Cứng: …»), hai câu ví dụ A1-10 («(nam nói)»,
      «(nữ nói)»), câu kiểm tra A1-19 «(hỏi một bạn nữ)». Đã chuyển chú thích sang bản dịch và sinh lại audio.
- [x] Lexicon: войти́, вы́йти, перейти́, объявле́ние (B1) và пойти́, прийти́, прие́хать, приходи́ть, уезжа́ть chuyển vào Unit.
- [x] Test: hình của cả 12 kiểu đường đi × 8 cách đi (unit, happy-dom); e2e chỉ học A2-16, A2-17 thì trò chơi hiện
      các đường đi mới, không có lỗi axe nghiêm trọng.
- [x] Whisper kiểm 193 đoạn audio mới hoặc vừa sinh lại: 191 đạt (99,0 %); 2 bị báo đều là từ đơn đọc riêng
      (та́почки nghe thành «капочки», прихо́жая thành «прихожее»), hiện ở `#/admin/audio`.
- [x] e2e đầy đủ (375 px và 1280 px): 242 qua; thêm A2-16, A2-17 vào test smoke (4 test, qua).
- **Audio:** PR thêm 193 file mới hoặc sinh lại (2,06 MB). Tổng theo cấp: A0 387 file 2,3 MB · A1 2 324 file 20,5 MB · A2 1 673 file
  16,8 MB · B1 28 file 0,1 MB · chung 41 file 0,35 MB. `.git` khoảng 82 MB.

### PR 3a-5a: động từ chuyển động không tiền tố (nhánh `claude/a2-motion-1798136195`, PR #20, đã gộp)

- [x] **A2-13 «Куда́ ты идёшь?»**: идти́/ходи́ть, е́хать/е́здить ở quá khứ (шла ↔ ходи́ла = была́), thói quen;
      21 từ, hội thoại, 2 điểm ngữ pháp, phát âm -тся/-ться, 25 bài luyện, nghe, 10 câu kiểm tra; 96 đoạn audio.
- [x] **A2-14 «Путеше́ствие»**: лете́ть/лета́ть, плыть/пла́вать, бежа́ть/бе́гать; 21 từ; phát âm ё; 98 đoạn audio.
- [x] **A2-15 «Перее́зд»**: нести́/носи́ть, вести́/води́ть, везти́/вози́ть; 18 từ; phát âm е/ё; 87 đoạn audio.
- [x] **Trò «Động từ chuyển động»**: 31 tình huống (A2-13: 10, A2-14: 11, A2-15: 10), hình đường đi SVG tự vẽ kèm
      chú thích bằng lời; dễ / vừa / khó = 6 / 8 / 10 câu; làm sai thì thêm động từ đúng vào ôn tập; câu có audio
      (17 đoạn mới). DECISIONS mục 45.
- [x] **Bảng tra A2**: 8 cặp động từ chuyển động với dạng chính, bảng chọn theo đường đi.
- [x] Minh hoạ `commute`, `voyage`, `moving`, `game-motion`; đã chỉnh để không bị cắt trên điện thoại.
- [x] Whisper kiểm 298 đoạn audio mới: 293 đạt (98,3 %); 5 bị báo (4 từ đơn hoặc cụm ngắn: е́зжу, путь, вниз,
      по доро́ге; 1 câu có tên Лан), hiện ở `#/admin/audio`.

### Commons: tải chậm theo `WIKIMEDIA_CONTACT` (nhánh `claude/charming-archimedes-xbrk6d`, PR #19, đã gộp)

- [x] (đã gộp ở #18) `npm run verify:commons:local` — lệnh một bước cho máy của chủ dự án; `--dry-run`: 930 từ,
      1 097 file ứng viên.
- [x] Theo lựa chọn (b) của chủ dự án: `WIKIMEDIA_CONTACT` (URL repo) trong User-Agent, tối đa 1 yêu cầu/giây, tôn
      trọng `Retry-After`, dừng đợt sau 5 lần 429 liên tiếp, lưu trạng thái, `--max-files=N` (QUESTIONS mục 15).
- [ ] **Đợt 1 (24/12/2026, `--max-files=3`): 0 file** — upload.wikimedia.org trả 429 (`Retry-After: 600`) cả 5 lần,
      script tự dừng.
- [ ] **Đợt 2 (24/12/2026 23:10 UTC, `--max-files=20`): 0 file** — 429 cả 5 lần ngay từ yêu cầu đầu. Nếu vẫn 429 thì cách (a)
      (`npm run verify:commons:local` trên máy của chủ dự án) là đường chắc chắn nhất.
- [ ] **Đợt 3 (25/12/2026 11:53 UTC, `--max-files=20`): 0 file** — vẫn 429 cả 5 lần, tự dừng khoảng 12:45 UTC. Agent
      không hẹn thêm đợt; việc tải bản thu Commons chuyển sang cách (a) trên máy của chủ dự án (QUESTIONS mục 15).

### PR «Kiểm chứng nội dung tự động» (nhánh `claude/charming-archimedes-xbrk6d`, PR #17, đã gộp)

Thay việc chờ người bản ngữ duyệt bằng đối chiếu tự động với nguồn mở (hướng dẫn: `docs/VERIFY.md`, kết quả:
`docs/VERIFY-REPORT.md`, quyết định: DECISIONS mục 44).

- [x] **Trọng âm** (`npm run verify:stress`): mọi dạng từ có dấu trong nội dung, kể cả bảng 6 cách, so với OpenRussian
      (CC BY-SA 4.0) và Wiktionary qua kaikki.org (CC BY-SA 4.0). 4 869 cách viết: **4 743 khớp cả hai nguồn**, 101
      từ một âm tiết, 12 từ đồng tự (khớp một trong các trọng âm), 6 phương án nhiễu cố ý sai, 4 không đánh dấu, 1 dạng
      sai được trích để cảnh báo, **2 không có trong nguồn** (Никола́евна, и́канье). **12 dạng sai đã tự sửa** theo
      nguồn (danh sách trong báo cáo, audio đọc lại). Bảng cách: 1 242 ô khớp. Không có cặp nguồn mâu thuẫn trong nội
      dung hiện tại; `validate` cảnh báo biến thể chưa được dạy.
- [x] **Ngữ điệu ИК** (`npm run verify:intonation`, Praat/parselmouth lúc build): 21 câu luyện ngữ điệu có trường
      `ik`. 7 / 21 đạt mẫu sẵn (giữ audio gốc), 13 câu chỉnh đường cao độ rồi đo lại đạt, **1 câu không đạt** («А
      ру́чка?», ИК-4: chỉnh xong Whisper nghe sai từ nên giữ audio gốc và báo).
- [x] **Phát âm audio giọng máy** (`npm run verify:asr`, Whisper offline): small chép lại 3 940 file, medium nghe lại
      288 file bị báo. **3 865 / 3 940 đạt (98,1 %)**; 75 file lệch (phần lớn từ đơn ngắn) đánh dấu ở `#/admin/audio`
      (bộ lọc «Máy báo lệch») và liệt kê trong báo cáo.
- [x] **Hiển thị:** đơn vị đạt đủ ba bước được gắn «đã kiểm chứng tự động» và bỏ khỏi «Chờ duyệt» ở `#/admin/review`
      (trang vẫn giữ cho người duyệt sau này). **3 269 / 3 486 đơn vị (93,8 %)**; 217 còn lại kèm lý do máy chưa kiểm
      được (audio 249 ghi chú, trọng âm 17, ngữ điệu 5). Trang Giới thiệu ghi số này và cách kiểm.
- [ ] **Bản thu người thật từ Commons / Lingua Libre:** mã đã xong (chọn file đúng trọng âm, chỉ nhận CC0 / CC BY /
      CC BY-SA, ghi tác giả và giấy phép từng file, ưu tiên giọng nữ, kiểm bằng Whisper, MP3 32 kbps mono), nhưng
      **0 / 1 097 file tải được**: upload.wikimedia.org trả 429 cho mọi lần tải trong 1,5 giờ. App vẫn dùng giọng máy.
      Tiếp tục ở PR #18 (QUESTIONS mục 15). Câu Common Voice cần cho ИК-1…ИК-5: QUESTIONS mục 14
      (`scripts/verify/cv_select.py`).
- [x] Sửa: nhãn kiểm tự động dài làm `#/admin/audio` tràn ngang 777 px ở khổ điện thoại; xoá 15 file audio cũ không còn
      dùng sau khi sửa trọng âm; bỏ file `.pyc` khỏi git.
- [x] Kiểm tra: `npm run check` (lint, prettier, tsc, `validate:content --strict` 0 lỗi 0 cảnh báo, **326 unit test**);
      e2e **228/228** (375 px và 1280 px); Lighthouse điện thoại 15 trang: hiệu năng 92–97, ba mục còn lại 100; JS lần
      tải đầu **84,4 KB** gzip.
- [x] Audio: **A0 2,19 MB, A1 19,56 MB, A2 11,14 MB, B1 0,10 MB** (gần như không đổi: 12 file đọc lại sau khi sửa trọng
      âm, 13 file chỉnh ngữ điệu, xoá 15 file cũ). Bản thu người thật: 0 MB. `.git` 72 MB, thư mục làm việc (không tính
      `node_modules`, `.cache`, `.venv`) 148 MB.
- [x] Ảnh 375 px và 1280 px: `reports/screens/verify/` (không commit, gửi kèm PR).

**Chưa làm / rủi ro:** máy không đánh giá được độ tự nhiên của bản dịch và lời giải thích — vẫn cần người duyệt; Whisper
nghe từ rời kém nên một số file «lệch» có thể vẫn đúng, ngược lại «đạt» không chứng minh trọng âm đúng (Whisper không
cho biết vị trí trọng âm); dữ liệu nguồn (~950 MB) và mô hình Whisper chỉ dùng lúc build, không đóng gói.

**Bước tiếp theo:** chủ dự án chạy `npm run verify:commons:local` và đẩy bản thu lên nhánh PR #17, agent kiểm lại; PR 3a-5 — A2-13…A2-17 (động từ chuyển động).

### PR 3a-4 — Thể động từ, mệnh lệnh thức, động từ khuyết thiếu (nhánh `claude/a2-aspect-1798044562`, PR #16, đã gộp)

- [x] Sửa ba lỗi chập chờn (DECISIONS mục 42): «Chuỗi cách» và «Nghe và gõ» xoá ô nhập sau lần vẽ đầu (main đỏ sau
      #15); chế độ tối mất sau khi tải lại (ghi IndexedDB bị huỷ); smoke test chờ nhầm tiêu đề của phần trước.
- [x] **A2-09 «Что ты сде́лала вчера́?»** — việc nhà, cuối tuần; thể ở quá khứ: quá trình / kết quả, một lần / nhiều
      lần, nối tiếp / cùng lúc; «So với tiếng Việt» (đã, đang, xong, rồi, hay / thường); 10 cặp thể mới (gắn
      `aspectPair` cho động từ НСВ ở A1-05, A1-06, A1-14, A1-22, A2-02, A2-07); trọng âm quá khứ была́, начала́,
      поняла́. 23 từ, 25 bài luyện (10 bài chọn thể), 10 câu kiểm tra; giọng xenia + kseniya.
- [x] **A2-10 «Пла́ны на ле́то»** — kế hoạch mùa hè, kỳ thi; tương lai бу́ду + НСВ hay СВ (lỗi «бу́ду + СВ», СВ không
      có hiện tại); bốn cách tạo cặp thể, cặp khác gốc; сдава́ть / сдать (đi thi / thi đỗ); trọng âm куплю́ — ку́пишь.
      23 từ, 25 bài luyện (10 bài chọn thể, 2 bài biến đổi câu), 10 câu kiểm tra; giọng baya + kseniya.
- [x] **A2-11 «Как пригото́вить борщ?»** — nấu borscht, mời khách; mệnh lệnh thức -й / -и / -ь và ngoại lệ; thể trong
      mệnh lệnh (nhờ = СВ; mời, bao lâu, lặp lại = НСВ; не + НСВ; не забу́дь); ИК-2 trong câu nhờ. 23 từ, 25 bài
      luyện (8 bài chọn thể), 10 câu kiểm tra; giọng baya + kseniya, bài nghe xenia. `build_lemmas.py` chọn phân tích
      pymorphy3 cùng thể với mục từ (нареза́ть / наре́зать).
- [x] **A2-12 «Я научу́сь!»** — học trượt băng, kỹ năng; уме́ть / мочь / знать; на́до, мо́жно, нельзя́ + НСВ hay СВ
      (cấm hay không thể); нача́ть, продолжа́ть + НСВ; ngắt nhịp câu dài. 23 từ, 25 bài luyện (9 bài chọn thể),
      10 câu kiểm tra; giọng baya + kseniya, bài nghe xenia.
- [x] **Bảng tra nhanh A2**, 5 mục mới: chọn thể theo kiểu câu (gom quy tắc A2-09…A2-12, «So với tiếng Việt»), cặp
      thể A1–A2 theo cách tạo (tiền tố, hậu tố, khác gốc), thì tương lai, mệnh lệnh thức, мочь / уме́ть / на́до / нельзя́.
- [x] `validate`: cặp thể phải hai chiều và khác thể (DECISIONS mục 43); 50 cặp A1–A2 gắn đủ.
- [x] Bảng tra: bấm mục lục, tiêu đề không còn bị thanh trên che ở khổ điện thoại (test e2e mới).
- [x] Kiểm tra: `validate:content --strict` 0 lỗi 0 cảnh báo; 319 unit test; e2e **224/224** (375 px và 1280 px);
      A0-05 khổ điện thoại 30/30 lần chạy liên tiếp; JS lần tải đầu **84,4 KB** gzip; Lighthouse điện thoại 15 trang:
      hiệu năng 92–97, ba mục còn lại 100.
- [x] Audio: **A0 2,2 MB, A1 19,6 MB (không đổi); A2 7,3 → 11,1 MB** (1 187 file; thêm 399 file: A2-09 1,08 MB,
      A2-10 0,96 MB, A2-11 0,84 MB, A2-12 0,95 MB); B1 0,1 MB. `.git` 70 MB.
- [x] Ảnh 375 px và 1280 px: `reports/screens/a2-aspect/` (không commit, gửi kèm PR).

**Chưa làm / rủi ro:** ví dụ và giải thích về thể do máy soạn, cần giáo viên duyệt kỹ nhất phần «So với tiếng Việt» và
các câu chọn thể (một số ngữ cảnh người bản ngữ có thể chấp nhận cả hai thể); ngữ điệu ИК-2, ИК-3 do giọng máy đọc.

**Bước tiếp theo:** PR 3a-5 — A2-13…A2-17 (động từ chuyển động), trò chơi «Động từ chuyển động».

### PR 3a-3 — Đại từ và số nhiều A2, trò chơi «Chuỗi cách» (nhánh `claude/a2-plural-1798038214`, PR #15, đã gộp)

Theo kế hoạch A2 đã duyệt (`docs/PLAN-A2.md`, bảng PR, câu hỏi 4: có làm «Chuỗi cách»). Nhánh tạo từ nhánh của PR #14;
#14 đã gộp (2026-12-23), nên diff chỉ còn phần 3a-3.

- [x] **4 Unit đủ 11 phần**, giọng nữ (kseniya, xenia, baya), `reviewed: false`, mỗi Unit 23 từ, 25 bài luyện, bài
      kiểm tra cuối 10 câu:
  - A2-05 «Ты меня́ по́мнишь?» — đại từ nhân xưng ở 6 cách, н- sau giới từ, свой / сам / себя́; nguyên âm sau ж, ш, ц;
  - A2-06 «На ры́нке» — cách 2 số nhiều, số đếm + danh từ, đơn vị đo; trọng âm cách 2 số nhiều;
  - A2-07 «Сосе́ди по общежи́тию» — số nhiều cách 3, 5, 6, по + cách 3 số nhiều; ь phân cách trong -ья;
  - A2-08 «Семе́йный пра́здник» — cách 4 số nhiều, bảng tổng hợp 6 cách số nhiều; ИК-5; văn hoá: Năm mới ở Nga và Tết.
  - 5 minh hoạ SVG mới (điện thoại, sạp chợ, ký túc xá, Năm mới, trò chơi «Chuỗi cách»).
- [x] **Trò chơi «Chuỗi cách»** (`#/games?g=cases`): dễ = số ít, chọn; vừa = số ít, gõ; khó = số nhiều, gõ đủ 6 cách.
      Dùng danh từ của các Unit đã học có bảng cách; phản hồi nêu dạng đúng và quy tắc cách 4.
- [x] **Bảng 6 cách** (trường `cases`) cho 91 danh từ A0–A2, kiểm từng dạng bằng pymorphy3; thẻ tra từ và từ điển có
      mục «Bảng 6 cách» thu gọn được.
- [x] **Bảng tra nhanh A2**, phần số nhiều: danh từ gốc mềm, cách 2 số nhiều (chọn đuôi, chèn о / е), số nhiều bất quy
      tắc, tính từ và đại từ số nhiều.
- [x] `build_lemmas.py`: danh từ chỉ có số nhiều (роди́тели, выходны́е) tra được ở mọi cách; so khớp từ gốc không phân
      biệt е / ё; bảng cách xét mọi từ đồng âm (стул). `validate`: từ đã chú giải trong truyện không bị cảnh báo cấp độ;
      kiểm bảng cách khớp mục từ (DECISIONS mục 41).
- [x] Lexicon A2 thêm 33 mục (tên riêng, từ phụ của hội thoại và ví dụ); đổi mô tả file.
- [x] Test: unit test cho logic «Chuỗi cách»; e2e cho hai mức của trò chơi, bảng cách trong từ điển, 4 thẻ trò chơi;
      smoke test nay chạy cả 8 Unit A2.
- [x] Kiểm tra: `validate:content --strict` 0 lỗi 0 cảnh báo; 316 unit test; e2e **206/206** (375 px và 1280 px);
      JS lần tải đầu **84,2 KB** gzip; Lighthouse điện thoại trên `#/games`, `#/unit/a2-08/grammar`,
      `#/unit/a2-07/practice`, `#/reference`: hiệu năng 93–96, ba mục còn lại 100.
- [x] Audio: **A0 2,2 MB, A1 19,6 MB (không đổi); A2 3,3 → 7,3 MB** (788 file; thêm 405 file: A2-05 0,92 MB,
      A2-06 0,95 MB, A2-07 1,0 MB, A2-08 0,98 MB, cộng từ bổ sung); B1 0,1 MB. `.git` 63 MB.
- [x] Ảnh 375 px và 1280 px: `reports/screens/a2-plural/` (không commit, gửi kèm PR).

**Chưa làm / rủi ro:** trọng âm của bảng cách không kiểm được bằng pymorphy3 (OpenCorpora không có trọng âm), cần người
duyệt xem lại; câu ИК-5 do giọng máy đọc, ngữ điệu cảm thán có thể chưa rõ (nên thu giọng người thật, `#/admin/audio`).

**Bước tiếp theo:** PR 3a-4 — A2-09…A2-12 (thể động từ, mệnh lệnh, khuyết thiếu).

### PR 3a-2 — Cách số ít A2 (nhánh `claude/a2-cases-1797945620`, PR #14, đã gộp)

Theo kế hoạch A2 đã duyệt (`docs/PLAN-A2.md`, bảng PR): Unit A2-01…A2-04 và bảng tra A2 phần cách. Nhánh tạo từ
`main` sau khi gộp #11…#13.

- [x] **4 Unit đủ 11 phần**, giọng nữ (kseniya, xenia, baya), `reviewed: false`:
  - A2-01 «Сно́ва вме́сте» — cách 2 số ít, giới từ + cách 2; phát âm -ого / -его; 22 từ, 25 bài luyện;
  - A2-02 «Пода́рки» — cách 3 số ít, động từ + cách 3, к / по; trọng âm đổi chỗ рука́ — ру́ку; 23 từ, 25 bài luyện;
  - A2-03 «С кем ты дру́жишь?» — cách 5 số ít, быть / стать / рабо́тать кем, занима́ться чем; с đọc liền, [з] trước
    phụ âm hữu thanh; 23 từ, 25 bài luyện;
  - A2-04 «Где э́то нахо́дится?» — над / под / пе́ред / за / ме́жду + cách 5, cách 6 đầy đủ; ИК-3 trong câu hỏi dài;
    23 từ, 25 bài luyện.
  - Mỗi Unit: hội thoại 11–13 câu, 2 điểm ngữ pháp có «So với tiếng Việt», 3 bài nghe, 2 bài viết, bài kiểm tra
    cuối 10 câu. 4 minh hoạ SVG mới (vali, hộp quà, hai cốc, bản đồ).
- [x] **Bảng tra nhanh A2** (phần cách): đuôi tính từ, мой / наш / э́тот, đại từ nhân xưng, nhóm danh từ đặc biệt,
      giới từ và động từ theo cách. Trang Bảng tra có nút chọn cấp A1 / A2.
- [x] **Ngân hàng xếp lớp B1** (40 câu): validate đòi khi đã có nội dung A2 (DECISIONS mục 40). Thêm
      `content/lexicon/b1.json` (29 mục) và 11 mục vào `lexicon/a2.json`.
- [x] `build_lemmas.py`: sửa hai chỗ OpenCorpora khác cách tra của app (сча́стье, so sánh cao nhất như лу́чший).
- [x] `levels.json`: A2 `unitsPlanned` = 24; trang Lộ trình ghi «Đã có 4/24 Unit; các Unit còn lại đang được bổ sung».
- [x] e2e **184/184** (375 px và 1280 px): test xếp lớp cập nhật (nội dung tới A2, đọc thêm ngân hàng B1); test mới
      cho bảng tra A2.
- [x] Kiểm tra: `validate:content --strict` 0 lỗi 0 cảnh báo; 310 unit test; JS lần tải đầu **83,9 KB** gzip;
      Lighthouse điện thoại trên `#/unit/a2-04/goals`, `#/unit/a2-01/grammar`, `#/reference`: hiệu năng 92–97, ba mục
      còn lại 100.
- [x] Audio: **A0 2,2 MB, A1 19,6 MB (không đổi); A2 0 → 3,3 MB** (383 file: 4 Unit 3,3 MB, mỗi Unit 0,8–0,9 MB,
      cộng từ bổ sung và ngân hàng xếp lớp A2); B1 0,1 MB (ngân hàng xếp lớp). `.git` 57 MB.
- [x] Ảnh 375 px và 1280 px: `reports/screens/a2/` (không commit, gửi kèm PR).

**Bước tiếp theo:** PR 3a-3 — A2-05…A2-08 (đại từ, số nhiều) và trò chơi «Chuỗi cách» (đã làm, xem trên).

### PR «Hoàn thiện trải nghiệm» (nhánh `claude/ux-polish-1797941759`)

Chủ dự án dùng thử và yêu cầu (2026-12-22) sửa 5 lỗi và 5 điểm giao diện trước khi bắt đầu A2. Nhánh tạo từ nhánh của
PR #12 (chưa gộp), nên PR này chứa cả commit của #11 và #12.

- [x] **1, 10. Test xếp lớp:** cần ít nhất 8 câu mới đưa ra cấp (dừng sớm hơn: «Bạn mới làm N câu», nút «Làm tiếp» hoặc
      «Tự chọn cấp»); câu đã chọn đáp án mà bấm «Dừng» vẫn được tính; không bao giờ gợi ý cấp chưa có Unit — đo được
      cao hơn thì gợi ý cấp cao nhất đang có và nói rõ. Bỏ màn giới thiệu trùng: bước 3 onboarding vào thẳng câu 1.
- [x] **2. Chữ tiếng Anh:** dịch toàn bộ nhãn chủ điểm A0; kiểm tra tự động ở `validate:content`, unit test (chuỗi
      i18n) và e2e (`no-english.spec.ts`: 20 trang, 35 phần Unit, cả aria-label).
- [x] **3. Giải thích khi sai:** `src/lib/explain.ts` cho nối cặp, sắp xếp câu/đoạn, trọng âm, chính tả, chỗ trống.
      Sửa lỗi `stripStress` làm mất dấu tiếng Việt.
- [x] **4. «Sẵn sàng offline»:** thanh mỏng trong thanh trên, chỉ một lần, tự ẩn sau 10 giây, không che nội dung.
- [x] **5. Thanh 11 phần:** ẩn thanh cuộn, mép mờ, tự cuộn tới phần đang học; máy tính xuống dòng.
- [x] **6. Bỏ nhãn «chờ duyệt»** khỏi bài tập, đầu Unit, thẻ tra, thi thử, thư viện, bảng tra; ghi chú chung ở trang
      Giới thiệu và trang admin.
- [x] **7. Trò chơi:** luôn 3 thẻ có minh hoạ, trạng thái khoá kèm «Cách mở» và nút tới đúng Unit. **Từ điển** khi
      chưa gõ: duyệt theo cấp và chủ điểm.
- [x] **8. Máy tính:** từ mới và kết quả từ điển dạng lưới 2–3 cột (thẻ đang mở chiếm cả hàng).
- [x] **9.** 30 minh hoạ SVG riêng cho từng Unit A0–A1 (trường `art`, < 8 KB mỗi hình, chunk riêng 6,6 KB nén); màu
      nhấn theo cấp (sáng và tối, test tương phản AA); biểu tượng «Đúng rồi» bật nhẹ, màn kết quả đạt có cúp bật và
      chùm chấm (tắt khi giảm chuyển động).
- [x] Kiểm tra: `npm run check` sạch (validate 0 lỗi, unit test đều qua), e2e **182/182** (thêm placement, no-english,
      feedback, unit-chrome, dictionary; sửa pwa, games, plan), JS lần tải đầu **83,9 KB** gzip, Lighthouse điện thoại
      hiệu năng 92–97 trên 15 trang, ba mục còn lại 100. `LH_PAGES=` để chạy lại vài trang.
- [x] Ảnh trước/sau 375 px và 1280 px: `reports/screens/ux/` (không commit, gửi kèm PR).
- [x] Audio không đổi: A0 2,2 MB, A1 19,6 MB.

**Bước tiếp theo:** sau khi gộp #11, #12 và PR này: PR 3a-2 — Unit A2-01…A2-04 (cách số ít).

### PR 3a-1 — Thư viện đọc (nhánh `claude/library-3a1-1797938812`)

Theo kế hoạch A2 đã duyệt (mục 5 và bảng PR): schema, validate, audio theo truyện, trang `#/library`, 2 truyện tự soạn
A1 để chạy thử. Nhánh tạo từ nhánh của PR #11 (chưa gộp).

- [x] **Dữ liệu và kiểm tra:** schema `storyFileSchema` (JSON Schema `content/schema/json/story.schema.json`);
      `validate:content` kiểm id, `after`, thứ tự, dạng câu hỏi, nguồn hết bản quyền có trong CREDITS.md, trọng âm,
      ё, từ có trong từ điển, và **cảnh báo từ chưa học tới `after`** (trừ từ trong chú giải).
- [x] **Build:** `data/<cấp>/<id>.json`, danh mục có `stories` (số từ, số phút, nguồn), audio theo truyện (nhóm riêng
      như một Unit, tải khi mở truyện), mục duyệt nội dung «Truyện đọc» trong `#/admin/review`.
- [x] **Trang `#/library`:** truyện theo cấp, trạng thái «Đọc được» / «Đã đọc», gợi ý «Nên đọc sau khi học xong Unit
      …» (vẫn đọc trước được). Có trong menu và trang Thêm.
- [x] **Trang `#/library/<id>`:** đọc từng đoạn, bấm từ để tra (thêm vào ôn tập từ thẻ tra), nghe từng đoạn (thường
      và chậm) hoặc cả truyện, ẩn/hiện bản dịch và ghi chú, chú giải, câu hỏi đọc hiểu (câu sai vào Sổ lỗi sai), ghi
      «Đã đọc» và điểm cao nhất vào tiến độ (có trong file sao lưu), nguồn tác phẩm.
- [x] **2 truyện tự soạn A1**, người kể nữ:
  - «Письмо́ ма́ме» (Thư gửi mẹ) — sau A1-18, 7 đoạn, 120 từ, 5 câu hỏi;
  - «Пиро́г на день рожде́ния» (Chiếc bánh sinh nhật) — sau A1-24, 7 đoạn, 137 từ, 5 câu hỏi, 1 mục chú giải (сама́).
- [x] `findExercise` tìm được câu hỏi của truyện và của bài thi thử, nên «Luyện lại» trong Sổ lỗi sai chạy cho cả hai.
- [x] Preload font Kirin cỡ thường để chữ Nga không nhảy khi font về (DECISIONS mục 38).
- [x] Kiểm tra: `npm run check` sạch (225 unit test, thêm `library.test.ts`), e2e 168/168 (thêm `library.spec.ts`),
      JS lần tải đầu 85,8 KB gzip, Lighthouse điện thoại hiệu năng 92–98 (trang truyện 93), ba mục còn lại 100.
- [x] Audio: **A0 2,2 MB (387 file, không đổi); A1 19,1 → 19,6 MB (2 304 → 2 325 file)**; 2 truyện 0,47 MB.

**Bước tiếp theo:** PR 3a-2 — Unit A2-01…A2-04 (cách số ít).

### Kế hoạch Giai đoạn 3a — A2 (`docs/PLAN-A2.md`, chỉ tài liệu, chưa code)

Chủ dự án yêu cầu (2026-12-22): lập kế hoạch A2 để duyệt, gồm danh sách Unit theo chủ điểm, phạm vi ngữ pháp, mục tiêu
từ vựng ~1 300, truyện đọc song ngữ, thi thử Базовый có chế độ «thi như thật» tuỳ chọn, ước lượng số PR.

- [x] Kế hoạch: 24 Unit trong 7 khối (cách số ít, đại từ và số nhiều, thể, chuyển động, so sánh và câu phức, thời
      gian, -ся và ôn tập), ~520 từ mới; thư viện đọc 10 truyện (7 tự soạn, 3 truyện Толсто́й hết bản quyền); thi
      thử Базовый và chế độ «thi như thật» dùng chung cho A1 và A2; trò chơi «Động từ chuyển động», «Hội thoại nhập
      vai»; khoảng 9 PR.
- [x] Chủ dự án duyệt theo đề xuất (2026-12-22): DECISIONS mục 37; CURRICULUM.md cập nhật phạm vi tiền tố A2 / B1.
      Còn mở: nguồn văn bản truyện Толсто́й (QUESTIONS mục 13), cần trước PR 3a-7.

**Bước tiếp theo:** PR 3a-1 — thư viện đọc (đang làm, xem trên).

### PR từ vựng A1 — đủ ~780 từ, 3 Unit mới, sửa 2 test e2e chập chờn (nhánh `claude/a1-vocab-1797933174`, PR #10, đã gộp)

Chủ dự án yêu cầu (2026-12-22): bổ sung từ vựng A1 cho đủ ~780, ưu tiên từ thông dụng trong chủ điểm ТРКИ Элементарный,
phân vào Unit có sẵn hoặc thêm Unit; kèm sửa 2 test e2e chập chờn. Nhánh tạo từ main trước khi #9 gộp, sau đó đã gộp main
mới vào.

- [x] **Sửa 2 test chập chờn** (commit riêng):
  - `#/admin/review` vẽ hơn 2 000 mục một lúc, trên khổ điện thoại có lúc quá 5 giây nên test smoke hết giờ (lặp 25
    lần: 5 lần hỏng). Nay hiện 50 mục đầu, nút «Hiện thêm»; lặp 25 lần: qua cả 25.
  - Từ điển: hiệu ứng đồng bộ `?q=` chạy lại lúc trang vừa hiện và xoá chữ người dùng vừa gõ. Nay chỉ chạy khi `?q=`
    thật sự đổi. Thêm test hồi quy gõ ngay khi ô tìm kiếm vừa xuất hiện (trước khi sửa: hỏng 5/5).
- [x] **71 từ thêm vào 20 Unit có sẵn** (A1-02…A1-21), mỗi từ có trọng âm, IPA, các dạng, ví dụ, audio; thêm 34 bài
      luyện dùng từ mới. Danh từ chỉ có số nhiều (де́ньги, о́вощи, выходны́е, кани́кулы) nay tra được cả theo dạng khai
      báo (де́нег → де́ньги): `DictIndex.byForm` khi kiểm tra và bảng hình thái khi build. Sửa phát âm ску́чно → [ску́шна]
      bằng `content/audio/overrides.json`.
- [x] **A1-22 «В университе́те»** — 24 từ, 23 bài luyện: учи́ть / изуча́ть / учи́ться / занима́ться, на пе́рвом ку́рсе;
      ь và ъ phân cách; văn hoá: thang điểm 5 và mùa thi.
- [x] **A1-23 «Кто вы по профе́ссии?»** — 22 từ, 23 bài luyện: nghề dùng chung cho nam và nữ hoặc có cặp nam — nữ
      (хоро́ший врач cho cả nữ); дава́ть, плати́ть, помога́ть + cách 3; за́нят / занята́; е cứng trong từ mượn
      (ме́неджер); văn hoá: tuần 40 giờ, tên và phụ danh ở chỗ làm, không hỏi lương.
- [x] **A1-24 «Как она́ вы́глядит?»** — 24 từ, 24 bài luyện: у неё ка́рие глаза́ (không есть), челове́к — лю́ди,
      ребёнок — де́ти, похо́ж / похо́жа на + cách 4, ка́рие / ры́жие; и đọc [ы] sau ж, ш; 4 bài ôn tập các cách của A1;
      văn hoá: khen và nhận xét ngoại hình.
- [x] Hội thoại của 3 Unit đều do nhân vật nữ nói (Ма́ша, Минь, И́ра, Лан), nam giới chỉ được nhắc tới.
- [x] Thi thử Элементарный: thêm 4 câu từ vựng–ngữ pháp (44 câu) về A1-22…A1-24.
- [x] Kết quả: từ điển 640 → 796 mục; **cấp A1 651 mục, cộng A0 là 782**. Danh sách dựa trên chủ điểm của tối thiểu
      Элементарный, chưa đối chiếu từng từ với bản chính thức (`docs/QUESTIONS.md` mục 3). Cố ý để lại cho A2: động
      từ chuyển động có tiền tố, phần lớn cặp thể hoàn thành.
- [x] Trang chủ nhẹ hơn: «Từ của ngày» trước đây tải cả từ điển lẫn bảng dạng từ của mọi cấp (khoảng 0,95 MB JSON),
      làm Lighthouse trang chủ trên CI tụt từ 90 xuống 89 khi A1 có thêm từ. Nay chỉ tải từ điển của cấp đang học
      (`loadDictEntries`), không tải bảng dạng từ; người học mới chỉ tải 52 KB. Test e2e `home-loading.spec.ts`
      (hỏng trên code cũ, qua sau khi sửa).
- [x] Kiểm tra: `npm run check` sạch (221 unit test), e2e 162/162 (375 và 1280), JS lần tải đầu 85,1 KB gzip,
      Lighthouse điện thoại hiệu năng 92–98 (trang chủ 92), ba mục còn lại 100.
- [x] Audio (MP3 32 kbps mono, Silero, giọng nữ): **A0 2,2 MB (387 file, không đổi); A1 15,6 → 19,1 MB (1 885 → 2 304
      file)**. Audio vẫn tải theo Unit (quyết định 34).

### PR tiện ích nhỏ — IDEAS mục 4, 8, 2, 3 (nhánh `claude/ideas-small-1797931277`, PR #9, đã gộp)

Chủ dự án duyệt (2026-12-22): làm các mục 4, 8, 2, 3 trong `docs/IDEAS.md` thành một PR nhỏ, theo thứ tự đó; mỗi mục
một commit kèm ảnh chụp. Không đổi nội dung học, không thêm audio.

- [x] **Mục 4 — Nhắc học bằng file lịch `.ics`** (Cài đặt → «Nhắc học hằng ngày»): - `src/lib/ics.ts` thuần, theo RFC 5545: CRLF, gập dòng 75 byte, thoát ký tự, `RRULE` theo thứ, `VALARM`, giờ
      «trôi» theo máy. - Chọn giờ, ngày học (lấy sẵn từ quỹ thời gian của lộ trình) và thời gian nhắc trước. - Unit test `tests/unit/ics.test.ts`; e2e `tests/e2e/reminder.spec.ts` tải file và kiểm nội dung.
- [x] **Mục 8 — Báo cáo học tập hằng tuần** (`#/report`, `#/report/<thứ Hai>`): - `src/lib/report.ts` thuần: phút so với mục tiêu, ngày học, từ mới, lượt ôn, độ chính xác theo kỹ năng, Unit
      hoàn thành, điểm ngữ pháp hay sai, so với tuần trước, gợi ý tuần tới (kèm Unit lộ trình xếp cho tuần sau). - `DayActivity.skills` (tuỳ chọn) ghi điểm theo kỹ năng mỗi ngày; `UnitProgress.passedAt` (tuỳ chọn). Cả hai là
      trường tuỳ chọn nên dữ liệu và file sao lưu cũ vẫn đọc được, không cần tăng `BACKUP_VERSION`. - Thẻ «Báo cáo tuần trước» ở trang chủ (chỉ là thẻ trong app), nút «In hoặc lưu PDF», nút mở từ trang Tiến độ. - Unit test `tests/unit/report.test.ts`; e2e `tests/e2e/report.spec.ts`. - Không làm «xuất ảnh»: bản PDF qua chức năng in của trình duyệt đã đủ để gửi giáo viên, không cần thêm thư viện.
- [x] **Mục 2 — Nghe liên tục kiểu podcast** (`#/listen`, trong menu): - `src/lib/podcast.ts` thuần: danh sách phát từ các Unit đã học (hội thoại / từ mới kèm ví dụ / cả hai), khoảng
      lặng để nhại theo, chuyển bài. - Một phần tử `<audio>` phát nối tiếp; nghe chậm 0,75×; lặp; Media Session (màn hình khoá, tai nghe); chỉ phát
      file đóng gói sẵn, câu thiếu file thì bỏ qua và báo số câu bỏ qua; nút tải các bài đã chọn để nghe offline. - Unit test `tests/unit/podcast.test.ts`; e2e `tests/e2e/listen.spec.ts` (phát nối tiếp thật trong Chromium). - Chưa thử trên iPhone thật: Safari iOS có thể dừng phát nền sau một lúc; đã ghi chú trên màn hình.
- [x] **Mục 3 — Chuỗi nhiều mã QR và quét trong app** (Cài đặt → Sao lưu và chuyển máy): - Mã chuyển máy mới `HTN2.`: thẻ ôn nén theo cột (`src/lib/storage/transfer-pack.ts`), ngắn hơn khoảng 3 lần;
      mã cũ `HTN1.` vẫn nhập được. - Đường dẫn ≤ 1 200 byte: một QR như cũ (app camera thường quét được). Dài hơn: chuỗi QR tự chuyển mỗi 1,5 giây
      (`src/lib/storage/qrchunks.ts`, 800 ký tự mỗi mã, có mã nhóm để kiểm tra khi ghép). - Quét trong app: `BarcodeDetector` nếu trình duyệt có, không thì jsQR (Apache-2.0, tải riêng 47 KB gzip khi bấm
      «Quét»). Ảnh camera chỉ xử lý tại chỗ. - Unit test `qrchunks.test.ts`, `transfer-pack.test.ts`; e2e `tests/e2e/qr-transfer.spec.ts` giả lập camera và bộ
      dò QR, quét lộn thứ tự có trùng, khôi phục đủ 400 thẻ (8 mã QR).

### PR 2d — A1-18…A1-21 và cập nhật thi thử (nhánh `claude/a1-units-2d-1797928532`, PR #8, đã gộp)

Chủ dự án yêu cầu (2026-12-22): không thêm Unit vào #7; sau khi #7 gộp, làm A1-18 мне нра́вится, A1-19 ngày tháng và số thứ
tự, A1-20 quần áo và màu sắc, A1-21 nhà ở và đồ đạc trên nhánh mới, PR riêng; bổ sung câu hỏi về A1-15 trở đi vào thi thử.

- [x] **A1-18 «Мне нра́вится Москва́»** — мне нра́вится / нра́вятся (người thích ở cách 3), quá khứ понра́вился / -лась /
      -лось / -лись hợp với cái được thích; нра́виться và люби́ть; nêu ý kiến по-мо́ему, не о́чень, совсе́м не, «Как тебе́…?»;
      phát âm -тся / -ться = [ца]. Hội thoại: И́ра (xenia) và Минь (kseniya, «я была́ там»). Văn hoá: tàu điện ngầm Moskva.
      23 từ (нра́виться, дорого́й từ lexicon A2), 23 bài luyện.
- [x] **A1-19 «Когда́ у тебя́ день рожде́ния?»** — 12 tháng; số thứ tự 1–10, 20, 30 (biến đổi như tính từ; тре́тий đặc
      biệt; trong số ghép chỉ từ cuối là số thứ tự); Сего́дня пя́тое ма́рта / пя́того ма́рта / в ма́рте; роди́лся / родила́сь;
      С днём рожде́ния!; phát âm ию́нь — ию́ль (н mềm, л mềm cuối từ). Hội thoại: Ма́ша (xenia) và Минь (kseniya, «я
      родила́сь»). Văn hoá: các ngày lễ ở Nga. 21 từ; 9 số thứ tự (четвёртый…тридца́тый) thêm vào `content/lexicon/a1.json`.
- [x] **A1-20 «Како́й цвет вам идёт?»** — quần áo, màu sắc; cách 4 của tính từ và э́тот (giống cái -ую / -юю, э́ту; giống
      khác giữ nguyên với đồ vật); носи́ть (ношу́, но́сишь) và наде́ть; «hợp với ai»: cách 3 + идёт / иду́т; phát âm cụm phụ âm
      đầu từ (сви́тер, пла́тье, брю́ки), không chèn nguyên âm. Hội thoại trong cửa hàng: Продавщи́ца (xenia) và Минь
      (kseniya). Văn hoá: ăn mặc ở Nga, phòng gửi áo, cỡ quần áo. 23 từ.
- [x] `validate:content` thêm luật: báo lỗi từ trộn chữ Kirin với chữ Latin hoặc tiếng Việt (gõ nhầm bàn phím). Luật tìm
      ra và đã sửa «Хợp» (A1-20) và «гạch» (A1-06); A0-01 «[мамơ]» viết lại thành «ma-mơ». Ký hiệu phiên âm (ə, ʲ) vẫn được
      phép, như «мəлако́» ở A0-05.
- [x] **A1-21 «Где что стои́т?»** — phòng, đồ đạc; стои́т / лежи́т / виси́т theo tư thế đồ vật; vị trí в / на + cách 6
      (на ку́хне, на стене́), đuôi đặc biệt в шкафу́, на полу́; у, напро́тив + cách 2; на … этаже́; phát âm т mềm và т cứng cuối
      từ (стоя́ть — стоя́т). Hội thoại: Хозя́йка (xenia) dẫn Минь (kseniya) xem phòng thuê. Văn hoá: nhà ở của người Nga.
      21 từ.
- [x] **Thi thử Элементарный bổ sung A1-15…A1-21** — từ vựng–ngữ pháp thêm 10 câu (lg31–lg40: у меня́ боли́т, мне ну́жно,
      гра́дусов, из, нра́вятся, пе́рвого ма́я, бе́лую руба́шку, идёт, виси́т, на полу́); đọc thêm thư của Ма́ша (r11–r13:
      thời tiết, sức khoẻ, phòng mới, đi tàu); nghe thêm 4 câu (l14–l17: giờ tàu, giá váy, đồ trong phòng, thời tiết ngày
      mai); nói thêm 2 nhiệm vụ (s05 ở phòng khám, s06 tả phòng). Tổng: 40 + 13 + 17 + 2 + 6; thời gian các phần tăng
      tương ứng. `docs/CURRICULUM.md` cập nhật bảng Unit, mô tả thi thử, từ điển A1 509 mục (cộng A0 là 640).
- [x] **Rà soát audio trước khi gộp** (chủ dự án yêu cầu): - Bitrate: cả 2 303 file đều MP3 32 kbps, mono, 22 050 Hz (kiểm bằng ffprobe). - Dung lượng A1 tăng tuyến tính theo số Unit: 1 Unit (PR #5) 1,0 MB → 14 Unit (#6) 10,9 MB → 17 Unit (#7) 13,1 MB →
      21 Unit 16,4 MB. Mỗi Unit 71–98 đoạn, 0,65–0,85 MB; bài thi thử 0,9 MB. - File trùng: 31 file (106 KB) trùng nội dung giữa các thư mục cấp, do cùng một câu dùng ở hai cấp; giữ để gói
      offline mỗi cấp tự đủ. - Sửa: trước đây mở Unit không tải gì, audio chỉ được cache từng đoạn khi phát, nên offline chỉ nghe được câu đã
      nghe. Nay mở Unit thì tải nền audio của riêng Unit đó (`data/<cấp>/audio.json`, `OfflineUnit`), có nút tải thủ
      công khi bật tiết kiệm dữ liệu. Service worker vẫn không precache audio. e2e mới: `audio-loading.spec.ts`.
- [x] `docs/IDEAS.md`: 8 tính năng chủ dự án đề xuất (luyện nói và nhận dạng giọng nói offline, nghe kiểu podcast, QR,
      nhắc học `.ics`, truyện song ngữ, tô chữ viết tay, thi thử bấm giờ, báo cáo tuần), mỗi mục có phần đã có, phần cần
      làm, độ khó, rủi ro và giai đoạn đề xuất. Chưa làm. Bước tiếp theo sau khi gộp PR #8: PR nhỏ gồm mục 2, 3, 4, 8.
- [x] Kiểm thử cuối: `npm run check` sạch (198 unit test, `validate:content --strict` 0/0), build, JS lần tải đầu 82,2 KB
      gzip, e2e toàn bộ 138/138 (lần chạy đầu có 2 test chỉ qua khi chạy lại: /admin/review ở 375px và từ điển ở 1280px;
      lần chạy thứ hai qua sạch), Lighthouse hiệu năng 95–97, ba mục còn lại 100. Audio A1 16,4 MB (1 885 file); tổng audio
      19,0 MB; `.git` khoảng 43 MB.

**Bước tiếp theo (chủ dự án duyệt, 2026-12-22):**

1. ~~PR nhỏ: mục 4, 8, 2, 3 trong `docs/IDEAS.md`~~ (đã làm, xem PR tiện ích nhỏ ở trên). Mục 7: đồng ý chế độ «thi
   như thật» tuỳ chọn, mặc định tắt (làm cùng thi thử A2).
2. Bổ sung từ vựng A1 cho đủ ~780 (ưu tiên từ thông dụng của danh sách ТРКИ Элементарный, phân vào Unit có sẵn hoặc
   thêm Unit ôn tập); sửa 2 test e2e chập chờn (`/admin/review` ở 375px, luồng từ điển ở 1280px).
3. Lập kế hoạch Giai đoạn 3 (A2) để chủ dự án duyệt.

### PR 2c — bổ sung A1 cho đủ khung (nhánh `claude/a1-supplement-1797926440`, PR #7, đã gộp)

Kế hoạch: A1-15 sức khoẻ (у меня́ боли́т, мне ну́жно / мо́жно / нельзя́), A1-16 thời tiết, A1-17 du lịch, ga tàu;
cập nhật thi thử nếu cần; tăng từ vựng A1.

- [x] **A1-15 «Что у вас боли́т?»** — у + cách 2 + боли́т / боля́т, quá khứ боле́ла / боле́л; đại từ cách 3 (мне, тебе́, ему́,
      ей, нам, вам, им) với ну́жно, на́до, мо́жно, нельзя́; phát âm ж, ш luôn cứng (живо́т [ʐɨ]), жар — шар. Hội thoại ở phòng
      khám: bác sĩ nữ (xenia) và Минь (kseniya). Văn hoá: phòng khám, số cấp cứu, «Будь здоро́в!». 22 từ (ну́жно chuyển từ
      lexicon A2), 23 bài luyện, 3 bài nghe, 10 câu kiểm tra; 92 đoạn audio mới.
- [x] **A1-16 «Кака́я сего́дня пого́да?»** — câu thời tiết không chủ ngữ (хо́лодно, тепло́, жа́рко), мне хо́лодно (cách 3),
      бы́ло / бу́дет, идёт / шёл дождь (quá khứ bất quy tắc шёл, шла, шли), nhiệt độ ми́нус / плюс + гра́дус sau số; phát âm phụ
      âm không đọc (со́лнце, здра́вствуйте, чу́вствовать). Hội thoại: Ма́ша (xenia) gọi cho Минь (kseniya) mùa đông đầu tiên.
      19 từ (сего́дня, за́втра từ lexicon A1; хо́лодно, холо́дный từ lexicon A2), 23 bài luyện, 72 đoạn audio mới.
- [x] **A1-17 «На вокза́ле»** — Где? Куда́? Отку́да? (в / на + cách 6, в / на + cách 4, из / с + cách 2; cặp в ↔ из, на ↔ с),
      до + cách 2 (биле́т до Петербу́рга); е́хать на по́езде, лете́ть (лечу́, лети́шь; т → ч), по́езд идёт; phát âm ё luôn
      có trọng âm. Hội thoại ở quầy vé: nhân viên bán vé nữ (xenia) và Минь (kseniya, «я ещё не была́ там»); bài nghe là thông
      báo ở ga (xenia). 19 từ (самолёт từ lexicon A2), 23 bài luyện, 77 đoạn audio mới.
- [x] Giao diện: từ tiếng Nga một, hai chữ (в, на, из, не…) được gói cùng từ phía sau trong khối không ngắt dòng
      (`bindShort` trong `src/lib/glue.ts`, có unit test), nên giới từ không đứng một mình ở cuối dòng. A1-17: bảng Где / Куда́ /
      Отку́да đổi sang 2 cột cho vừa khổ 375px. E2E toàn bộ: 130/130 qua.
- [x] Kiểm thử cuối: `npm run check` sạch (198 unit test, `validate:content --strict` 0/0), build, JS lần tải đầu 82,2 KB
      gzip, e2e toàn bộ 130/130. Audio A1 tăng lên 13,1 MB (1 526 file); tổng audio 15,7 MB; `.git` khoảng 38 MB. Từ điển: 412
      mục A1. `docs/CURRICULUM.md` cập nhật bảng Unit và phần còn thiếu (мне нра́вится, số thứ tự, ngày tháng; từ vựng còn
      dưới ~780).

### PR 2b — từng Unit (nhánh `claude/a1-units-2b-1797477660`, commit + push sau mỗi Unit)

- [x] **A1-02 «Кто э́то? Что э́то?»** — giống của danh từ (он/она́/оно́), số nhiều cách 1 (-ы/-и, -а/-я, quy tắc
      7 chữ), đại từ sở hữu мой/твой/наш/ваш/его́/её/их và чей; trọng âm di động ở số nhiều (пи́сьма, словари́,
      учителя́). 22 từ (мой, оно́, они́, письмо́ chuyển từ `content/lexicon/a1.json`), 21 bài luyện tập, 3 bài nghe,
      10 câu kiểm tra; 91 đoạn audio mới (sinh lại bằng Silero sau khi gộp #5).
- [x] **Sửa lỗi hiển thị dấu trọng âm (ảnh hưởng mọi trang, cả A0)**: Manrope không có dấu tổ hợp U+0301 và không
      có điểm neo dấu trên nguyên âm Kirin (kiểm tra bằng fontTools, kể cả bản đầy đủ trên google/fonts), nên «моя́»
      bị vẽ dấu lệch. Cách sửa tạm bằng Noto Sans trên nhánh này đã được thay bằng PR font #4: chữ Kirin trong
      nội dung dùng Montserrat 400–600 (DECISIONS mục 30).
- [x] Bảng 4–5 cột vừa khổ 375px (thu đệm ngang của ô bảng ở màn hình ≤ 480px).
- [x] `build_lemmas.py`: chấp nhận biến thể chuẩn khác có trong bảng dạng của pymorphy3 (учителя́ / учители).
- [x] **A1-03 «Моя́ семья́»** — gia đình; tính từ hoà hợp ở cách 1 (-ый/-о́й/-ий, quy tắc 7 chữ), како́й,
      э́тот/э́та/э́то/э́ти, «Э́то но́вая кни́га» ↔ «Э́та кни́га но́вая»; phát âm: đuôi tính từ không nhấn bị giảm.
      24 từ (9 từ chuyển từ lexicon), 20 bài luyện tập, 3 bài nghe, 10 câu kiểm tra; 85 đoạn audio mới.
- [x] Bảng 5 cột trên điện thoại: chữ nhỏ một bậc, đệm hẹp; bóng mờ ở mép khi bảng vẫn phải cuộn ngang.
- [x] **Chất lượng phát âm** (yêu cầu bổ sung, áp dụng cho mọi giai đoạn sau):
  - văn bản TTS thiếu trọng âm hoặc ё là lỗi trong `validate:content` và bị `build:audio` từ chối;
  - trang ẩn `#/admin/audio`: nghe theo Unit (thường và chậm), đánh dấu lỗi (sai trọng âm / sai âm / ngữ điệu
    lạ / khác) kèm ghi chú, xuất JSON để commit vào `content/audio/issues/`;
  - bản thu người thật `public/audio/human/<tên file>.mp3` được ưu tiên hơn giọng máy, có trong gói offline của
    cấp; bắt buộc ghi người thu và giấy đồng ý trong `content/audio/human.json`; `npm run audio:list -- a1-02`
    xuất danh sách cần thu; `docs/RECORDING-GUIDE.md`;
  - nút «Nghe chậm» 0,75× cho mỗi câu hội thoại (giữ cao độ); trò Nghe và gõ dùng chung tốc độ này;
  - QUESTIONS mục 11: cần người bản ngữ nghe duyệt audio A0–A1.
- [x] **A1-04 «Где вы живёте?»** — cách 6 số ít sau в/на (-е, -и, -ии; danh từ không biến đổi; nguyên âm rơi
      ры́нок → на ры́нке; во Вьетна́ме; в саду́), chọn в hay на (на рабо́те/по́чте/заво́де/ры́нке), жить/рабо́тать/
      учи́ться ở thì hiện tại; phát âm: giới từ đọc liền, в → [f] trước phụ âm vô thanh. Hội thoại hai người nói nữ
      (Ма́ша — xenia, Минь — kseniya), bài nghe do А́нна kể. 19 từ (7 từ chuyển từ lexicon), 26 bài luyện tập,
      3 bài nghe, 10 câu kiểm tra; 76 đoạn audio mới.
- [x] **A1-05 «Что ты де́лаешь?»** — chia động từ nhóm 1 ở thì hiện tại (-ю/-ешь/-ет/-ем/-ете/-ют; đuôi nhấn -ёшь;
      писа́ть: пишу́, пи́шешь), у́тром/днём/ве́чером, всегда́/ча́сто/иногда́; phát âm: đuôi động từ không nhấn,
      phân biệt чита́ет/чита́ют. Hội thoại Ма́ша (xenia) và Минь (kseniya); bài nghe do И́ра kể. 21 từ (8 từ chuyển từ
      lexicon), 24 bài luyện tập, 3 bài nghe, 10 câu kiểm tra; 92 đoạn audio mới.
- [x] Ngoại lệ phát âm коне́чно → [ʂn] trong `content/audio/overrides.json`; `build:audio -- --redo <chuỗi>` sinh lại
      các đoạn chứa chuỗi đó.
- [x] **A1-06 «Вы говори́те по-ру́сски?»** — chia động từ nhóm 2 (-ю/-ишь/-ит/-им/-ите/-ят; ви́жу; учу́, у́чат;
      trọng âm chuyển смотрю́ — смо́тришь), «говорю́ по-ру́сски» ↔ «зна́ю ру́сский язы́к», учи́ть ↔ учи́ться; phát âm:
      о không nhấn khi trọng âm chuyển. Hội thoại Светла́на Ива́новна (xenia) và Минь (kseniya); bài nghe do И́ра kể.
      18 từ (6 từ chuyển từ lexicon), 23 bài luyện tập, 3 bài nghe, 10 câu kiểm tra; 62 đoạn audio mới.
- [x] Tiêu đề Unit có từ gạch nối (по-ру́сски) không còn bị ngắt dòng sau «по-» (`src/lib/nobr.tsx`, lớp `.nobr`; từ bấm
      tra được trong RuText cũng vậy).
- [x] **A1-07 «В магази́не»** — cách 4 số ít (-у/-ю; giống đực chỉ vật và giống trung giữ nguyên; giống đực chỉ người
      -а/-я: бра́та; па́пу), хоте́ть (+ cách 4 / + nguyên mẫu), hỏi giá сто́ит/сто́ят, рубль/рубля́/рубле́й; phát âm: hai
      mức giảm nguyên âm (молоко́ [məlɐˈko]). Hội thoại người bán hàng nữ (xenia) và Минь (kseniya). 19 từ (2 từ
      chuyển từ lexicon), 24 bài luyện tập, 3 bài nghe, 10 câu kiểm tra; 72 đoạn audio mới.
- [x] **A1-08 «Кото́рый час?»** — hỏi và nói giờ (час/часа́/часо́в, мину́та/мину́ты/мину́т; в + giờ), ngày trong tuần
      (в + cách 4: в сре́ду, во вто́рник), số đếm 11–1000; phát âm: -дцать [t͡sː], phân biệt двена́дцать/два́дцать.
      Hội thoại Ма́ша (xenia) và Минь (kseniya); bài nghe do И́ра kể. 22 từ (3 từ chuyển từ lexicon), 16 số đếm phụ
      thêm vào `content/lexicon/a1.json` cho bảng tra, 24 bài luyện tập, 3 bài nghe, 10 câu kiểm tra; 91 đoạn audio mới.
- [x] **A1-09 «В кафе́»** — есть/пить (bất quy tắc), các bữa ăn (за́втракать/обе́дать/у́жинать, на за́втрак), gọi món
      «Мне, пожа́луйста, …» + cách 4, «Счёт, пожа́луйста!»; phát âm: ь phân cách (пью, пьёт), ест ↔ есть. Hội thoại ba
      người nói nữ: cô phục vụ (baya), Ма́ша (xenia), Минь (kseniya). 21 từ, 23 bài luyện tập, 3 bài nghe, 10 câu
      kiểm tra; 73 đoạn audio mới.
- [x] **A1-10 «Где вы бы́ли?»** — thì quá khứ -л/-ла/-ло/-ли theo giống chủ ngữ (я был — nam, я была́ — nữ; вы бы́ли),
      был/была́/бы́ли + nơi chốn, «Бы́ло интере́сно», trọng âm не́ был / не была́; вчера́, ле́том, зимо́й…; phát âm: л cứng,
      был ↔ бил. Hội thoại Ма́ша (xenia) và Минь (kseniya) dùng dạng nữ; ngữ pháp dạy đủ dạng nam và nữ. 19 từ (6 từ
      chuyển từ lexicon), 24 bài luyện tập, 3 bài nghe, 10 câu kiểm tra; 74 đoạn audio mới.
- [x] `validate:content` và kiểm tra văn bản TTS chấp nhận từ không dấu ngay sau не́ (не́ было, не́ были) — trọng âm
      dời sang не́ theo chuẩn chính âm; có unit test.
- [x] **A1-11 «У меня́ есть…»** — у + đại từ cách 2 (у меня́, у него́, у неё…), есть / нет + cách 2 số ít, quy tắc 7 chữ,
      не́ было ở quá khứ; phát âm г [v] trong его́/него́/сего́дня. Hội thoại: nhận phòng ký túc xá, А́нна Никола́евна (xenia)
      và Минь (kseniya), Минь nói «Я о́чень ра́да». 17 từ, 23 bài luyện, 77 đoạn audio mới.
- [x] **A1-12 «В го́роде»** — Где? (в/на + cách 6) và Куда́? (в/на + cách 4, домо́й); идти́/ходи́ть, е́хать/е́здить;
      phương tiện на + cách 6, пешко́м; chỉ đường пря́мо/сле́ва/спра́ва; phát âm в → [f]. Hội thoại: Ма́ша (xenia) và Минь (kseniya)
      ở bến xe. 20 từ, 24 bài luyện, 74 đoạn audio mới.
- [x] **A1-13 «О чём э́та кни́га?»** — о/об/обо + cách 6 (о бра́те, об исто́рии, о Росси́и, о жи́зни, о любви́);
      đại từ обо мне́, о нём, о ней…; О ком? О чём?; động từ đi với о. Hội thoại ở thư viện: И́ра (xenia) và Минь (kseniya,
      «я ещё не чита́ла»). Văn hoá: Pushkin và Ngày tiếng Nga. 15 từ, 23 bài luyện, 59 đoạn audio mới.
- [x] Giao diện: dấu câu dính liền (. , ) » « () được gói cùng từ tiếng Nga trong khối không ngắt dòng (`src/lib/glue.ts`,
      có unit test), để dấu chấm hay ngoặc không rơi một mình xuống dòng dưới trên điện thoại.
- [x] **A1-14 «Что ты лю́бишь де́лать?»** — люби́ть + nguyên thể / + cách 4, chèn л (люблю́, гото́влю), -ова-/-ева- → -у-
      (рису́ю, танцу́ю), петь bất quy tắc; игра́ть в + cách 4 (thể thao) và на + cách 6 (nhạc cụ); phát âm л cứng / л mềm
      (у́гол — у́голь). Hội thoại: Ма́ша (xenia) và Минь (kseniya, «я ча́сто игра́ла»). 14 từ, 23 bài luyện, 64 đoạn audio mới.
- [x] **Thi thử Элементарный** (`#/exam/a1`, nối từ cuối danh sách A1 ở trang Lộ trình). Hạ tầng mới: schema
      `examFileSchema` (5 phần cố định theo ТРКИ), nạp/validate/audio/review cho `content/exam/<cấp>.json`, `public/data/<cấp>/exam.json`
      được cache theo cấp. Đề tự soạn: 30 câu từ vựng – ngữ pháp, 4 bài đọc (10 câu), 13 câu nghe (giọng kseniya, xenia, baya),
      2 bài viết tự chấm, 4 nhiệm vụ nói có ghi âm và tiêu chí tự chấm. Ngưỡng đạt 66% mỗi phần (xem QUESTIONS mục 12),
      giữ điểm cao nhất trong meta `exam:a1`. Logic `src/lib/exam.ts` có unit test; e2e `tests/e2e/exam.spec.ts`.
- [x] Kiểm tra lại người nói: mọi hội thoại A1 (01–14) và bài nghe đều do nhân vật nữ nói, giọng kseniya / xenia /
      baya, dùng dạng giống cái đúng (была́, ра́да, чита́ла, игра́ла); nhân vật nam chỉ được nhắc tới. Sửa: người kể bài nghe
      A1-04 nói «Я учи́тельница» (trước là учи́тель); thêm từ учи́тельница vào A1-02.
- [x] Rà soát toàn bộ nội dung A1 (trọng âm, chính tả, ngữ pháp, bản dịch). Sửa: A1-03 bài nghe «Моя́ семья́ не больша́я»
      → «ма́ленькая» (viết rời không chuẩn; câu hỏi và giải thích sửa theo); A1-05 «Мы гуля́ем в па́рке?» → «Гуля́ем в
      па́рке?» (lời rủ tự nhiên hơn); A1-08 «Хо́чешь смотре́ть?» → «Хо́чешь?»; A1-09 dịch «Còn hai chị uống gì ạ?» (người
      phục vụ hỏi cả hai); A1-10 dịch «подру́га» thành «bạn (nữ)», tránh hiểu thành «bạn gái». Audio các câu sửa đã sinh lại.
- [x] Tài liệu: bảng Unit A0–A1 và thi thử trong `docs/CURRICULUM.md`, phần còn thiếu so với khung A1.

### Kiểm tra cuối PR 2b (2026-12-17)

- `npm run check` sạch (ESLint, Prettier, `tsc`, `validate:content --strict` 0 lỗi 0 cảnh báo, 196 unit test).
- `npm run build` không lỗi; JS lần tải đầu **82,2 KB gzip** / 200 KB.
- E2E Playwright toàn bộ (375px và 1280px): **124/124 qua**, gồm chặn request ra ngoài origin, axe-core, offline,
  smoke cho 20 Unit, thi thử.
- Lighthouse điện thoại (11 trang, gồm `#/exam/a1`): hiệu năng 91–98, ba mục còn lại đều 100.
- Audio MP3 32 kbps mono (Silero, giọng nữ): **A0 2,3 MB** (387 file), **A1 10,9 MB** (1 285 file), **A2 0,07 MB**
  (21 file), **chung 0,23 MB** (31 file); tổng 13,5 MB. File theo dõi trong git khoảng 20 MB, `.git` khoảng 34 MB — rất xa
  ngưỡng 500 MB.
- Từ điển: 131 mục A0, 354 mục A1. 1 638 đơn vị nội dung đang `reviewed: false` chờ duyệt.

### Bước tiếp theo

1. Chủ dự án duyệt PR 2b; bật GitHub Pages và Yandex (xem `docs/DEPLOY.md`), trả lời `docs/QUESTIONS.md` (mục 1 giấy
   phép Silero, mục 12 ngưỡng đạt).
2. Bổ sung A1 cho đủ khung (sức khoẻ, thời tiết, du lịch, cách 3 cơ bản; tăng từ vựng về gần ~780).
3. Giai đoạn 3: A2 và B1.

### Giọng nữ Silero, chuẩn phát âm văn học (PR riêng, 2026-12-17)

- [x] Toàn bộ audio sinh bằng Silero TTS `v5_6_ru`, giọng nữ: `kseniya` (chính), `xenia` (người nói thứ hai trong
      hội thoại), `baya` (dự phòng). Bỏ Piper (denis, dmitri) khỏi bản build; không dùng Piper `irina`.
- [x] Trọng âm tường minh: U+0301 → `+` trước nguyên âm nhấn (`scripts/lib/silero-text.ts`, 5 unit test); ё giữ
      nguyên; tắt mọi chế độ tự đoán của Silero. Đã kiểm `+` và `ё` nằm trong bộ ký hiệu đầu vào của mô hình.
- [x] Sinh lại toàn bộ audio A0, A1 (và câu nghe của test xếp lớp), MP3 32 kbps mono như trước.
- [x] Giấy phép: README của kho ghi CC BY-NC 4.0, file LICENSE là CC BY-NC-SA 4.0 → áp dụng bản chặt hơn; CREDITS,
      trang Giới thiệu, DECISIONS mục 32 (thu phí/quảng cáo thì phải mua giấy phép thương mại hoặc thay audio).
- [x] Trang ẩn `#/admin/audio` (nghe thường/chậm, đánh dấu lỗi, xuất JSON), kiểm tra văn bản TTS, audio người thật,
      nút nghe chậm 0,75×: đưa từ nhánh 2b sang PR này.
- [x] Theo quyết định của chủ dự án, người nói trong hội thoại là nữ.
  - A0: Ма́ма/Дочь. A1-01: Минь (nữ), Светла́на Ива́новна, Ма́ша; người kể bài nghe là И́ра.
  - Các nhân vật nam vẫn được nhắc tới trong câu, ngữ pháp vẫn dạy đủ dạng nam và nữ (DECISIONS mục 33,
    CONTENT-GUIDE).
  - Đã sinh lại 38 đoạn audio liên quan.
- [x] Đã gộp (#5) và gộp main vào nhánh 2b; hội thoại A1-02, A1-03 cũng đổi người nói sang nữ.
- Câu hỏi (QUESTIONS mục 1): xác nhận giấy phép với Silero.

### Đổi font tiêu đề sang Montserrat (PR riêng, 2026-12-17)

- [x] Tiêu đề Montserrat 700 (hero, số liệu lớn, logo 800), `letter-spacing -0.02em`, `line-height 1.1`; nội dung
      Manrope 400–600. Bỏ Unbounded khỏi bản build, package.json, CREDITS. Logo và icon PWA vẽ lại từ glyph Я Montserrat.
- [x] Phát hiện Manrope không có U+0301 → chữ Kirin trong nội dung dùng Montserrat 400–600 (DECISIONS mục 30).
- [x] `tests/e2e/fonts.spec.ts`: phân tích điểm ảnh vị trí dấu trọng âm trên từng nguyên âm + ảnh mẫu «Моя́ семья́».
- [x] DESIGN.md mục 2.2, trang Giới thiệu, `build:fonts` chạy prettier.
- [x] Đã gộp (#4).

### Sửa giao diện sau PR 2a (PR riêng, 2026-12-17)

- [x] Thanh «Đã có phiên bản mới — Tải lại» (kèm nút «Để sau») nằm ngay dưới thanh trên, dính khi cuộn
      (`src/app/PwaPrompt.tsx`: `UpdateBar`). E2E mô phỏng một lần deploy mới bằng service worker thật.
- [x] Điện thoại: minh hoạ trong thẻ bài tiếp theo cao 150px (trước đó quy tắc `height: 100%` ghi đè nên cao
      ~320px), cắt giữa; khi chưa có lộ trình, thẻ bài tiếp theo đứng trước lời mời lập lộ trình → tên bài và nút
      Bắt đầu nằm trong màn hình đầu tiên ở 360×740 và 375×812.
- [x] Toast «sẵn sàng offline» đặt theo chiều cao THẬT của thanh điều hướng đáy (đo bằng ResizeObserver →
      `--bottom-nav-real`), không che thanh đáy kể cả khi phóng chữ 200% (có e2e kiểm tra).

Cập nhật: 2026-12-16. Chủ dự án đã duyệt kế hoạch Giai đoạn 2, chia làm hai PR:

- **PR 2a**: A (design tokens), B (bố cục), C (thành phần và màn hình), D (planner), E (onboarding, xếp lớp,
  mục tiêu, lộ trình), G (ngân hàng câu hỏi xếp lớp), I (3 trò chơi), 6 Unit A0 kèm audio.
- **PR 2b**: 13 Unit A1 còn lại, thi thử Элементарный, phần còn lại của kiểm thử/tài liệu.

Quyết định đã duyệt: chỉnh màu cho đạt AA; số giờ học lấy từ nguồn công khai và ghi rõ là ước tính; bỏ «tim»;
danh sách cấp/Unit gộp vào trang Lộ trình, trang phụ nằm trong menu thanh trên; tên hiển thị tuỳ chọn trong
Cài đặt. Audio nén MP3 32 kbps, tải theo cấp; dừng hỏi nếu repo vượt 500 MB.

### Giai đoạn 2a — từng bước

- [x] **A. Design tokens** — `src/styles/tokens.css` theo DESIGN.md (đã chỉnh AA: `--ok` sáng `#0B7A4F`,
      `--pri-soft` tối `#1B2349`, chữ tối trên nút chính/xanh lá ở chế độ tối); font ~~Unbounded 600/700~~ (nay Montserrat) + Manrope
      biến thiên + Noto Sans dự phòng (IPA) tự host qua `npm run build:fonts`; logo chữ Я + chấm đỏ, favicon SVG và
      icon PWA mới (`npm run build:icons`); test tương phản `tests/unit/contrast.test.ts` (53 cặp).
- [x] **B. Bố cục** — thanh trên (logo, chip chuỗi ngày/XP, nút menu trang phụ: Tiến độ, Sổ lỗi sai, Bảng tra,
      Cài đặt, Dạng bài tập, Giới thiệu); điều hướng 5 mục (Hôm nay, Lộ trình, Ôn tập, Trò chơi, Từ điển) ở đáy trên
      điện thoại, dạng nút bo tròn giữa thanh trên ở máy tính; màn hình bài tập toàn màn hình (`Immersive`): nút thoát,
      thanh tiến độ, «Câu 4/12», nút Kiểm tra cố định ở đáy, thẻ phản hồi trượt lên kèm «Tiếp tục»; ô đáp án có số
      phím tắt 1–9 và Enter. Bộ thành phần mới trong `src/components/ui.tsx` (nút nổi, Segmented, Ring, Chip…).
      Trang Trò chơi tạm là khung trống tới bước I; `#/learn` và `#/path` đều mở danh sách cấp/Unit tới bước E.
- [x] **C. Thành phần và màn hình** — trang Hôm nay theo mockup: lời chào theo giờ (kèm tên hiển thị nếu có),
      thẻ bài tiếp theo nền `--pri` với thanh 11 phần và minh hoạ SVG theo chủ đề (`Illustration.tsx`, 9 hình tự vẽ),
      vòng mục tiêu ngày + 7 ô ngày trong tuần, thẻ ôn tập (số thẻ đến hạn, ước tính phút, chip phân loại), lộ trình
      theo cấp nối bằng đường dọc, từ của ngày; bố cục 2 cột ≥ 960px. Thẻ tra từ nền tối ngược màu (token `--pop-*`,
      có test tương phản riêng), nút nghe tròn. Trang Unit: cột hẹp 760px, breadcrumb về Lộ trình, thanh tiến độ
      các phần, số thứ tự phần. Danh sách Unit có biểu tượng trạng thái (xong/đang học/khoá). Cài đặt thêm «Tên
      hiển thị» (chỉ lưu trên máy). Kiểu chung của mọi trang (tiêu đề, thẻ thống kê, danh sách, ô chọn, ô nhập) dùng
      token mới. Catalog có thêm `topics` để chọn minh hoạ. Test tương phản: 65 cặp.
- [x] **D. Planner + test xếp lớp (thuần)** — `content/config/level-hours.json` (ước tính từ Cambridge GLH, ТРКИ
      Элементарный, FSI × hệ số 1,5; schema + validate; nhúng vào catalog), `unitsPlanned` trong `levels.json`;
      `src/lib/planner/engine.ts` (khả thi + 3 phương án đã kiểm chứng, sinh lộ trình rải đều tới hạn, buổi học hằng
      ngày, đánh giá tuần dồn ≤ 25%, tạm nghỉ, sinh lại); `placement.ts` (Bayes thích ứng, theo kỹ năng, độ tin cậy,
      lời giải thích). 38 unit test mới. Thiết kế: `docs/PLANNER.md`.
- [x] **E. Onboarding, test xếp lớp, mục tiêu, Lộ trình, «Hôm nay học gì»** — `#/start` (3 bước: mục đích,
      tự đánh giá — «chưa biết chữ Kirin» xếp thẳng A0 —, làm test hoặc tự chọn cấp); `#/placement` (test thích ứng
      ~10 phút, đáp án xáo trộn cố định, câu nghe có audio, câu đọc có đoạn văn, dừng sớm được; kết quả: cấp chung,
      độ tin cậy, cấp từng kỹ năng, lời giải thích, xem lại câu sai); `#/goal` (từ cấp → đến cấp hoặc kỳ thi ТРКИ,
      thời hạn 1–6/12 tháng hoặc ngày cụ thể, ngày/tuần, phút/ngày, ưu tiên kỹ năng; kiểm tra khả thi trực tiếp, chỉ
      cho tạo lộ trình khi khả thi, 3 phương án bấm là áp dụng; mặc định luôn khả thi); trang Lộ trình có khung mục
      tiêu, gợi ý điều chỉnh, mốc dự kiến từng cấp, xem theo tuần/tháng, Tạm nghỉ (dời lộ trình), tự đánh giá các tuần
      đã qua; `#/checkpoint?week=N` (8 câu từ bài kiểm tra các Unit của tuần, điểm theo kỹ năng đưa vào điều chỉnh tuần
      sau); trang chủ có thẻ «Hôm nay học gì» (ôn tập → bài mới → kỹ năng ưu tiên → trò chơi, vừa khít số phút) và một
      nút Bắt đầu. Logic trạng thái ở `src/lib/plan-state.ts`. E2E hai luồng (test xếp lớp → mục tiêu chưa khả thi →
      áp phương án → lộ trình → trang chủ; chưa biết chữ → A0 → tạm nghỉ) ở 375/1280 px, kiểm axe từng màn hình.
- [x] **G. Ngân hàng câu hỏi xếp lớp** — `content/placement/{a0,a1,a2}.json`: 120 câu tự soạn (mỗi cấp 40 câu,
      10 câu mỗi kỹ năng từ vựng/ngữ pháp/đọc/nghe), schema `placementFileSchema`, validate (số câu, đúng 1 đáp án,
      câu nghe có audio, câu đọc có đoạn văn, id, trùng lặp, trọng âm, từ điển, cấp độ), build ra
      `public/data/common/placement.json`, audio câu nghe ở `public/audio/common`. Thêm 43 từ A1 và 32 từ A2 vào
      `content/lexicon` (sẽ chuyển vào Unit khi soạn A1/A2). Unit test chạy engine với ngân hàng thật.
- [x] **I. 3 trò chơi** — `#/games`: Ghép cặp (đồng hồ đếm lên, kỷ lục điểm + thời gian, nhiều vòng, không
      để hai nghĩa giống nhau trong một vòng), Nghe và gõ (tự phát audio, nghe chậm, gợi ý chữ đầu ở mức dễ, chấm bằng
      bộ chấm chung, bàn phím ảo/chuyển tự), Săn trọng âm (bấm nguyên âm được nhấn, phát âm sau khi chọn). Ba mức độ
      khó; chỉ dùng từ của Unit đã học; từ sai được ưu tiên lượt sau và có nút thêm vào ôn tập; XP + thời gian học
      cộng vào hôm nay. Logic thuần `src/lib/games.ts` (11 unit test), e2e chơi hết cả ba trò ở 375/1280 px, kiểm axe.
- [x] **6 Unit A0 + audio** — `content/a0/01…06`: Алфави́т; Сыр, мир, мёд (nguyên âm cứng/mềm, ы/и);
      Хлеб и друг (hữu thanh/vô thanh, vô thanh hoá, đồng hoá); Щи и борщ (ш ж щ ч ц, р rung, л/ль, ъ/ь);
      Молоко́ и вода́ (trọng âm, а́канье, и́канье); Кто э́то? Что э́то? (ИК-1…ИК-4, chữ viết tay). Mỗi Unit đủ 11 phần,
      18–24 từ, 17–18 bài luyện, bài kiểm tra 10 câu. Các từ chức năng э́то, да, нет, вот, кто, что, а, мы, семья́, как,
      и, а́канье chuyển từ A1 xuống A0 (A1-01 còn 21 từ mới). Audio MP3 32 kbps mono: A0 3,5 MB, A1 1,4 MB,
      chung 28 KB. Từ điển offline dùng được khi mới tải một phần các cấp. E2E: mọi Unit mở được, không lỗi a11y.
      Chưa có font chữ viết tay (chưa tìm được font Kirin viết tay giấy phép OFL phù hợp) — phần chữ viết tay mô tả bằng lời.

### Kiểm tra cuối PR 2a (2026-12-16)

- `npm run check` sạch (ESLint, Prettier, `tsc` hai cấu hình, `validate:content --strict`, 176 unit test).
- `npm run build` không lỗi; `npm run size`: JS lần tải đầu **80,7 KB gzip** / 200 KB.
- E2E Playwright (375px và 1280px): 76 test qua, gồm chặn mọi request ra ngoài origin, axe-core không lỗi
  serious/critical trên mọi màn hình mới, offline sau lần tải đầu (tải cấp A0, kiểm cache `level-a0` và audio).
- Lighthouse điện thoại (`npm run lighthouse`, 10 trang gồm `#/start`, `#/placement`, `#/goal`, `#/path`,
  `#/games`): hiệu năng 93–98, khả năng tiếp cận / thực hành tốt / SEO đều 100.
- Audio MP3 32 kbps mono (Piper, giọng denis/dmitri): **A0 2,8 MB** (387 file), **A1 1,2 MB** (192 file),
  **A2 0,16 MB** (34 file — từ của test xếp lớp), **chung 0,26 MB** (31 file — câu nghe của test xếp lớp);
  tổng 4,4 MB. Thư mục `.git` khoảng 11 MB — rất xa ngưỡng 500 MB.
- 727 đơn vị nội dung đang `reviewed: false` chờ duyệt.

### Còn lại cho PR 2b

13 Unit A1 (02–14) kèm audio; chuyển từ trong `content/lexicon/a1.json` vào các Unit; thi thử Элементарный (H);
phần còn lại của J (tài liệu CURRICULUM chi tiết cho A1, rà soát cuối). Chưa làm: deploy thật (cần chủ dự án bật
Pages/Yandex, xem QUESTIONS.md), font chữ viết tay (QUESTIONS.md mục 9), giọng nữ (mục 1).

---

# Giai đoạn 1 (đã gộp qua PR #1)

## Đã xong

**Nền tảng**

- Vite 8, TypeScript 6 (strict), Preact 10, CSS Modules và design tokens (sáng/tối theo hệ thống hoặc tự chọn,
  cỡ chữ, chế độ font dễ đọc, tôn trọng `prefers-reduced-motion`). Phông Noto Sans tự host (Kirin và tiếng Việt).
- Router kiểu hash, chia code theo route. `BASE_PATH` tương đối nên một bản build chạy được ở mọi đường dẫn con.
- PWA: manifest, icon (`npm run build:icons`), service worker precache phần vỏ ứng dụng, cache dữ liệu và audio
  **theo từng cấp**, nút «Tải cấp … để học offline», nhắc cập nhật phiên bản mới.

**Lưu trữ**

- Interface `ProgressStore`, cài đặt bằng IndexedDB (`idb`) và bộ nhớ (fallback).
- Xuất/nhập `.json` có phiên bản và migration; mã chuyển máy (nén) kèm QR `#/import?c=…`; nhắc sao lưu; xoá dữ liệu.

**Học tập**

- 16 dạng bài tập (mục 5), là component dùng chung, cấu hình bằng dữ liệu. Chấm điểm có chuẩn hoá: trọng âm, е/ё
  (có nhắc), hoa/thường, dấu câu. Chấp nhận nhiều đáp án, có bẫy kèm giải thích, chỉ ra lỗi sai đuôi, thiếu/thừa từ,
  sai trật tự.
- FSRS (ts-fsrs): thẻ từ hai chiều, điểm ngữ pháp đã sai, bài tập đã sai. «Ôn hôm nay» có chế độ tự đánh giá và chế
  độ gõ đáp án. Có Sổ lỗi sai với nút «Luyện lại».
- Thẻ tra nhanh khi bấm vào bất kỳ từ tiếng Nga nào: nghĩa, từ gốc, dạng ngữ pháp, nghe, thêm vào ôn tập. Có trang
  Từ điển: tìm không dấu, có/không trọng âm, theo dạng biến đổi, theo chuyển tự Latin.
- Bàn phím ЙЦУКЕН ảo và gõ chuyển tự. Ghi âm (MediaRecorder) so sánh dạng sóng với audio mẫu, không gửi đi đâu.
- Các trang: Trang chủ (mục tiêu ngày, chuỗi ngày có đóng băng, XP, học tiếp, Ôn hôm nay), Học (cấp/Unit,
  khoá/mở, vượt cấp bằng bài kiểm tra), Unit (11 phần), Ôn tập, Sổ lỗi sai, Từ điển, Bảng tra nhanh, Tiến độ (theo
  cấp, điểm Unit, heatmap 26 tuần, XP theo tuần, huy hiệu), Cài đặt, Thư viện 16 dạng bài tập (`#/demo`), Giới thiệu
  và bản quyền, trang duyệt ẩn `#/admin/review` (kèm `npm run apply:review`).

**Nội dung**

- Unit mẫu A1-01 «Знако́мство — Làm quen» đủ 11 phần: 25 từ, hội thoại 2 cảnh, 2 điểm ngữ pháp, phát âm, 27 bài
  luyện tập, nghe, nói, viết, văn hoá, kiểm tra 10 câu.
- Bảng tra A1 (6 phần), từ điển bổ sung 69 mục, cấu hình cấp A0–C2.
- Tổng 157 đơn vị nội dung, tất cả `reviewed: false`.
- Schema Zod và JSON Schema. `npm run validate:content` kiểm tra 8 nhóm: schema, liên kết, trọng âm và ё, từ điển
  và cấp độ, đáp án, đối chiếu pymorphy3, đủ audio, trạng thái duyệt.
- Audio: 167 đoạn mp3 sinh bằng Piper với hai giọng `denis` và `dmitri` (dữ liệu CC0), tổng 1,8 MB, fallback Web
  Speech.

**Lộ trình cá nhân hoá (mục 15.7)**

- Mô hình dữ liệu (`src/lib/planner/types.ts`) và interface `Planner`/`PlacementEngine` (`src/lib/planner/planner.ts`).
- Đã nối vào IndexedDB và file sao lưu. Thiết kế ở `docs/PLANNER.md`. Chưa có giao diện (đúng phạm vi).

**Kiểm thử và CI**

- Vitest: 54 test (chấm điểm, chuẩn hoá, chuyển tự, FSRS, chuỗi ngày, lưu trữ, sao lưu và migration, mở khoá Unit,
  tìm từ điển).
- Playwright: 50 test ở 375px và 1280px. Mọi test chặn request ra ngoài origin và bắt lỗi JS. Có: mọi trang và 11
  phần Unit qua axe-core (0 lỗi serious/critical), không tràn ngang, phóng chữ 200%, các luồng học/ôn/tra từ/sao
  lưu/chuyển máy/bàn phím, và chạy offline với service worker thật.
- `npm run size`: JS lần tải đầu 34,6 KB gzip (ngân sách 200 KB).
- `npm run lighthouse` (khổ điện thoại):
  - Performance 92–98.
  - Accessibility, Best Practices, SEO: 100 ở cả 5 trang được đo.
- `.github/workflows/ci.yml`: lint, format, typecheck, validate, unit; job pymorphy3 kiểm tra `morph.json` đã cập
  nhật; build, size, e2e, Lighthouse.
- `.github/workflows/deploy.yml`: GitHub Pages và Yandex Object Storage (`scripts/deploy-yandex.sh`, secrets lấy từ
  environment).

**Tài liệu**

- `CREDITS.md`, `README.md`
- `docs/DEPLOY.md`, `DECISIONS.md`, `CURRICULUM.md`, `CONTENT-GUIDE.md`, `QUESTIONS.md`, `PLANNER.md`

## Chưa xong (cần chủ dự án hoặc thuộc giai đoạn sau)

- **Triển khai chưa chạy thật**: cần bật GitHub Pages (Source: GitHub Actions), tạo bucket Yandex và thêm secrets —
  xem `docs/DEPLOY.md`. Vì vậy mục «đã deploy và mở được cả hai bản» trong Định nghĩa hoàn thành chưa đạt.
- CI chưa chạy trên GitHub (sẽ chạy khi mở PR). Mọi bước đã chạy được trong môi trường phát triển.
- Nội dung chưa có người duyệt (157 đơn vị `reviewed: false`).
- Chỉ có giọng nam; chưa có giọng nữ có giấy phép rõ ràng.
- Chưa có `content/config/level-hours.json` vì thiếu nguồn đã kiểm chứng. Số từ ТРКИ chưa đối chiếu với văn bản
  chính thức. Xem `docs/QUESTIONS.md`.
- Để Giai đoạn 2: trò chơi, bài kiểm tra xếp lớp, onboarding, giao diện và bản cài đặt planner, nội dung A0–A1, thi
  thử Элементарный.

## Rủi ro

- Giấy phép chuỗi mô hình của giọng `dmitri` (mô hình gốc Hi-Fi TTS) cần xác minh.
- Dữ liệu hình thái dẫn xuất từ OpenCorpora (CC BY-SA) → nội dung phân phối kèm nên dùng giấy phép tương thích (đề
  xuất CC BY-SA 4.0).
- Nội dung do AI soạn: cần người bản ngữ hoặc giáo viên duyệt trước khi coi là chính xác.

## Bước tiếp theo

1. Chủ dự án duyệt PR Giai đoạn 1, trả lời `docs/QUESTIONS.md`, bật Pages và Yandex.
2. Giai đoạn 2:
   - Nhập môn A0 (chữ cái, âm, trọng âm, ngữ điệu) và A1 (15–20 Unit) kèm audio.
   - Ngân hàng câu hỏi xếp lớp A0–A2 và onboarding.
   - Cài đặt planner, có unit test.
   - Thi thử Элементарный.
   - 3 trò chơi đầu tiên.
