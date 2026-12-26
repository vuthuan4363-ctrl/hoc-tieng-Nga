# YÊU CẦU XÂY DỰNG: Nền tảng tự học tiếng Nga cho người Việt, từ con số 0 đến trình độ gần bản ngữ

> Hướng dẫn cho agent (Codex / Claude Code): đọc hết tài liệu này trước khi viết code.
> Làm theo từng **giai đoạn** ở mục 12. Hết mỗi giai đoạn thì dừng lại, báo cáo và chờ duyệt.
> Không được rút gọn yêu cầu, không để code giả, không dùng dữ liệu "lorem ipsum".
> Chỗ nào chưa rõ thì ghi vào `docs/QUESTIONS.md` và chọn phương án an toàn nhất để làm tiếp.

---

## 1. Mục tiêu sản phẩm

Xây một web app **tử tế, hoàn chỉnh, dùng lâu dài** để người Việt **tự học tiếng Nga** từ lúc
chưa biết chữ nào (A0) đến trình độ thành thạo gần bản ngữ (C2). Trang phải:

- Bám **khung CEFR** và **hệ thống thi ТРКИ/TORFL** của Nga (Элементарный A1 → ТРКИ-4 C2).
  Người học biết mình đang ở đâu và còn thiếu gì để thi đỗ từng cấp.
- Dạy đủ **4 kỹ năng** (nghe, nói, đọc, viết) cùng **phát âm, ngữ pháp, từ vựng, văn hoá**.
- Giải thích bằng **tiếng Việt**, và có **so sánh với tiếng Việt**: chỗ nào người Việt hay sai, vì sao.
- Giữ chân người học: lộ trình rõ ràng, ôn tập ngắt quãng, trò chơi, mục tiêu ngày, chuỗi ngày học.
- Truy cập được **cả ở Việt Nam lẫn ở Nga mà không cần VPN**, không vướng pháp lý (xem mục 2).

Người dùng mục tiêu: học sinh, sinh viên đi du học Nga, người đi làm, người tự học. Phần lớn dùng điện thoại.

---

## 2. Ràng buộc bắt buộc (vi phạm là làm lại)

### 2.1 Bản quyền nội dung
- **Tất cả bài học, giải thích, câu ví dụ, hội thoại, bài tập phải tự soạn mới.**
  Cấm chép, dịch lại hoặc diễn giải sát nội dung của giáo trình có bản quyền (Дорога в Россию,
  Поехали, Русский язык 5 элементов, Глазунова, Златоуст…), kể cả audio, hình ảnh và đáp án.
- Được dùng tác phẩm **đã hết bản quyền** (Пушкин, Лермонтов, Крылов, Тютчев, Чехов, Толстой,
  truyện dân gian…). Văn bản phải lấy từ ấn bản cũng đã hết bản quyền. Ghi nguồn cho từng tác phẩm.
- Dữ liệu mở chỉ được dùng khi giấy phép cho phép, và phải ghi công đúng cách
  (ví dụ: Wiktionary là CC BY-SA, Tatoeba là CC BY 2.0 FR). Lập file `CREDITS.md`
  liệt kê **mọi** nguồn dữ liệu, font, thư viện, giọng đọc kèm giấy phép.
  Nguồn nào chưa rõ giấy phép thì **không dùng**.
- Nội dung do AI sinh ra phải qua bước kiểm tra (mục 9) và được gắn cờ `reviewed: false`
  cho tới khi có người duyệt.

### 2.2 Truy cập được từ cả Việt Nam và Nga
- Ứng dụng là **trang tĩnh** (static), chạy hoàn toàn ở phía trình duyệt, **không cần máy chủ riêng**.
- **Lúc chạy không được gọi bất kỳ tên miền bên ngoài nào**: không Google Fonts, không CDN,
  không Google Analytics, không reCAPTCHA, không YouTube, không API dịch. Mọi font, icon,
  thư viện, audio, ảnh đều phải **đóng gói vào bản build**.
- Kiểm tra tự động: một bài test e2e chặn mọi request ra ngoài origin và phải chạy qua toàn bộ app.
- Triển khai **hai bản giống hệt nhau** từ cùng một mã nguồn:
  1. **GitHub Pages** cho Việt Nam và quốc tế.
  2. **Yandex Object Storage** (static website hosting), hoặc hosting đặt tại Nga, cho người học ở Nga.
  Viết script deploy cho cả hai (GitHub Actions + `aws s3 sync` tới endpoint `storage.yandexcloud.net`),
  với secrets đọc từ biến môi trường, **không** commit khoá. Viết hướng dẫn chi tiết trong `docs/DEPLOY.md`.
- App phải chạy được dưới một **đường dẫn con** (ví dụ `/hoc-tieng-nga/`): dùng base path cấu hình được
  và router kiểu hash, hoặc có fallback 404 cho GitHub Pages.
- Làm thành **PWA**: cài được lên màn hình chính, **học offline** được sau lần tải đầu.
  Service worker cache theo từng cấp độ để không tải hết mọi thứ ngay một lúc.

### 2.3 Quyền riêng tư
- **Không thu thập dữ liệu cá nhân**, không tài khoản, không cookie theo dõi.
  Như vậy không phát sinh nghĩa vụ theo luật dữ liệu cá nhân của Nga (152-ФЗ) hay Nghị định 13/2023 của Việt Nam.
- Tiến độ lưu trong **IndexedDB** của trình duyệt (dùng thư viện nhỏ như `idb`), có:
  - Xuất / nhập file sao lưu `.json` có kiểm tra phiên bản và migration.
  - Mã QR hoặc mã chữ để chuyển tiến độ sang điện thoại khác.
  - Nhắc người dùng sao lưu khi tiến độ đã nhiều.
- Thiết kế lớp lưu trữ dạng interface (`ProgressStore`) để sau này cắm thêm đồng bộ đám mây
  mà không phải sửa các tính năng. Chưa làm phần đồng bộ.

---

## 3. Công nghệ

- **Vite + TypeScript (strict) + Preact** (hoặc React nếu có lý do chính đáng; ghi lý do vào `docs/DECISIONS.md`).
- Định tuyến kiểu hash, chia code theo route và theo cấp độ (lazy load).
- CSS: CSS Modules hoặc vanilla-extract, có design tokens (màu, cỡ chữ, khoảng cách, bo góc). Không dùng Tailwind CDN.
- Nội dung học viết bằng **file dữ liệu tách khỏi code**: `content/<level>/<unit>/*.json` hoặc `.md` có frontmatter,
  kèm **JSON Schema** (hoặc Zod) cho từng loại. Có script `npm run validate:content` kiểm tra schema, liên kết, trọng âm, trùng lặp.
- Test: **Vitest** cho logic (thuật toán ôn tập, chấm điểm, chia từ), **Playwright** cho e2e trên khổ điện thoại và máy tính.
- Chất lượng mã: ESLint, Prettier, `tsc --noEmit` chạy trong CI. Không để `any` nếu không có chú thích lý do.
- Ngân sách hiệu năng: lần tải đầu dưới **200 KB JS nén gzip**; Lighthouse ≥ 90 ở cả bốn mục trên điện thoại.

---

## 4. Chương trình học (cốt lõi của sản phẩm)

### 4.1 Các cấp độ

| Cấp | Tương đương | Mục tiêu "làm được gì" | Từ vựng tích luỹ (theo tối thiểu từ vựng ТРКИ, xấp xỉ) |
|---|---|---|---|
| A0 Nhập môn | — | Đọc, viết chữ Kirin; phát âm chuẩn; trọng âm, ngữ điệu cơ bản (ИК-1…ИК-4) | ~150 |
| A1 | ТРКИ Элементарный | Chào hỏi, giới thiệu, mua sắm, hỏi đường, kể về bản thân | ~780 |
| A2 | ТРКИ Базовый | Đời sống hằng ngày, kể chuyện quá khứ, kế hoạch tương lai | ~1 300 |
| B1 | ТРКИ-1 | Học tập, làm việc ở Nga; đọc báo đơn giản; bày tỏ ý kiến | ~2 300 |
| B2 | ТРКИ-2 | Thảo luận, tranh luận, phim ảnh, văn bản chuyên ngành phổ thông | ~10 000 |
| C1 | ТРКИ-3 | Văn bản học thuật, báo chí, văn học; nói trôi chảy | ~12 000 |
| C2 | ТРКИ-4 | Gần bản ngữ: sắc thái, thành ngữ, phong cách, văn học kinh điển | ~20 000 |

Số liệu ở cột cuối lấy từ các bản tối thiểu từ vựng ТРКИ thường được công bố. Agent phải đối chiếu
lại với tài liệu chính thức hiện hành (Минобрнауки / Государственный институт русского языка им. Пушкина),
ghi nguồn vào `docs/CURRICULUM.md` và chỉ dùng **danh sách chủ điểm và khung ngữ pháp**,
không chép nguyên văn bài thi.

### 4.2 Phạm vi ngữ pháp tối thiểu theo cấp (agent mở rộng chi tiết trong `docs/CURRICULUM.md`)
- **A0**: bảng chữ cái, chữ in và chữ viết tay, nguyên âm cứng/mềm, ъ/ь, giảm nguyên âm (аканье, иканье),
  vô thanh hoá cuối từ, đồng hoá phụ âm, 4 kiểu ngữ điệu đầu tiên.
- **A1**: giống và số của danh từ; đại từ nhân xưng và sở hữu; chia động từ thì hiện tại (nhóm 1, nhóm 2, bất quy tắc thường gặp);
  thì quá khứ; cách 1, 4, 6 (giới từ в/на/о); cách 2 cơ bản (у меня нет…, из…); số đếm và giờ; câu hỏi, phủ định.
- **A2**: đủ **6 cách** của danh từ, tính từ, đại từ ở số ít và số nhiều; **thể động từ** (совершенный/несовершенный)
  ở các thì; thì tương lai; động từ chuyển động không tiền tố (идти/ходить, ехать/ездить…); so sánh hơn;
  câu phức với что, где, когда, потому что, если; мочь/хотеть/нужно/можно/нельзя.
- **B1**: động từ chuyển động **có tiền tố**; mệnh lệnh thức; giả định (бы); câu phức với который;
  động từ -ся; cách dùng thể trong mệnh lệnh và phủ định; trật tự từ và trọng tâm thông tin; số đếm đầy đủ ở các cách.
- **B2**: **phân từ** (chủ động, bị động, đầy đủ, ngắn); **trạng động từ** (деепричастия); câu bị động;
  liên từ phức hợp; lối nói gián tiếp; danh từ hoá; văn phong khẩu ngữ và văn viết.
- **C1**: phong cách học thuật, báo chí, hành chính; cấu trúc câu phức nhiều tầng; tiểu từ và sắc thái
  (же, ведь, -то, ли, разве…); tiền tố và hậu tố cấu tạo từ; cụm từ cố định.
- **C2**: thành ngữ, tục ngữ, chơi chữ; văn phong cổ và văn học; phương ngữ và tiếng lóng (phổ thông, không thô tục);
  biến thể chuẩn mực (орфоэпия, ударение trong từ khó); tu từ học.

### 4.3 Những điểm người Việt hay sai (mỗi điểm cần bài riêng hoặc ghi chú riêng)
- Tiếng Việt có thanh điệu, tiếng Nga có **trọng âm động**: dạy cách nghe và đánh trọng âm, không đọc "có dấu".
- Tổ hợp phụ âm đầu và cuối từ (здравствуйте, взгляд…): người Việt hay chèn nguyên âm hoặc nuốt âm cuối.
- Phân biệt ы/и, л/ль, р rung, ш/щ, ж/з, б/п, cặp cứng/mềm.
- Tiếng Việt không biến hình: **cách, giống, thể, sự hoà hợp** là trọng tâm, cần sơ đồ và bảng tra nhanh.
- Không có mạo từ giống tiếng Anh, nhưng **trật tự từ** mang nghĩa.
- Cách dùng ты/вы, tên và phụ danh (имя-отчество), văn hoá giao tiếp.

### 4.4 Cấu trúc một đơn vị bài học (Unit)
Mỗi cấp gồm nhiều **Unit** theo chủ điểm. Mỗi Unit 30–60 phút, gồm các phần theo thứ tự quen thuộc với người học Việt Nam:

1. **Mục tiêu**: 3–5 câu "Sau bài này bạn có thể…".
2. **Từ mới**: 10–25 từ hoặc cụm, mỗi từ có: dạng có dấu trọng âm, phiên âm IPA, nghĩa tiếng Việt,
   từ loại, giống, các dạng quan trọng (cách 2 số ít, số nhiều; với động từ là cặp thể và chia ngôi), 1–2 câu ví dụ, audio.
3. **Hội thoại hoặc bài đọc mở đầu**: tự soạn, có audio, bản dịch song song ẩn/hiện được.
4. **Ngữ pháp**: giải thích bằng tiếng Việt, ngắn gọn, có bảng, sơ đồ và mục "So với tiếng Việt".
5. **Phát âm**: một điểm phát âm hoặc ngữ điệu trọng tâm, có bài nghe phân biệt.
6. **Luyện tập**: 15–40 bài tập nhiều dạng (mục 5), từ dễ đến khó, có giải thích cho **cả đáp án sai**.
7. **Nghe**: bài nghe theo cấp độ, có câu hỏi hiểu.
8. **Nói**: shadowing (nghe rồi nhại lại), tự ghi âm và nghe lại để so sánh.
9. **Viết**: viết câu hoặc đoạn theo gợi ý, có đáp án mẫu và danh sách tiêu chí tự chấm.
10. **Văn hoá**: một ghi chú ngắn về đời sống, phong tục Nga liên quan chủ điểm.
11. **Tổng kết**: bảng tóm tắt, rồi bài kiểm tra cuối Unit. Đạt ≥ 80% thì mở Unit tiếp theo
    (cho phép bỏ qua bằng bài test vượt cấp).

Mỗi cấp kết thúc bằng một **bài thi thử theo định dạng ТРКИ** (từ vựng–ngữ pháp, đọc, nghe, viết, nói),
có chấm tự động cho phần trắc nghiệm và hướng dẫn tự chấm cho phần viết, nói.

---

## 5. Các dạng bài tập (xây thành component dùng chung, cấu hình bằng dữ liệu)

Trắc nghiệm một hoặc nhiều đáp án; điền vào chỗ trống (gõ, hoặc chọn từ danh sách thả xuống);
**chia đúng dạng** (cách, thể, ngôi); nối cặp; sắp xếp từ thành câu; sắp xếp đoạn văn;
nghe rồi chép chính tả; nghe rồi chọn; **đánh trọng âm** (bấm vào nguyên âm được nhấn);
phân biệt cặp âm tối thiểu; dịch Việt → Nga (chấm theo nhiều đáp án chấp nhận được);
sửa lỗi sai trong câu; chọn thể động từ phù hợp với ngữ cảnh; biến đổi câu (chủ động ↔ bị động, trực tiếp ↔ gián tiếp);
đọc hiểu (đúng / sai / không có thông tin); viết theo gợi ý.

Yêu cầu chấm điểm:
- Chuẩn hoá đáp án: bỏ qua dấu trọng âm, coi е/ё là một, bỏ qua hoa/thường và dấu câu thừa,
  **nhưng** báo cho người học biết nếu họ viết thiếu ё hoặc sai chính tả nhẹ.
- Một câu có thể có **nhiều đáp án đúng**.
- Phản hồi cụ thể: chỉ ra phần sai (ví dụ: sai đuôi cách) chứ không chỉ báo "Sai".

---

## 6. Ôn tập và ghi nhớ

- Dùng thuật toán **FSRS** (thư viện `ts-fsrs`, giấy phép MIT; kiểm tra lại giấy phép) để lên lịch ôn mọi
  từ, cụm từ và cả **điểm ngữ pháp** người học đã sai.
- Hàng đợi **"Ôn hôm nay"** gộp: thẻ đến hạn, câu đã làm sai, từ mới của bài vừa học.
- **Sổ lỗi sai**: tự gom các câu làm sai kèm giải thích, có nút "Luyện lại".
- Thẻ từ hai chiều Nga → Việt và Việt → Nga, kèm audio và câu ví dụ. Có chế độ gõ đáp án và chế độ tự đánh giá.

---

## 7. Trò chơi và động lực (phải gắn với nội dung đang học, không chơi cho vui đơn thuần)

- **Ghép cặp** có tính giờ; **Nghe và gõ**; **Xếp chữ**; **Đúng hay sai nhanh** (60 giây);
  **Săn trọng âm**; **Chuỗi cách** (cho một danh từ, chia nhanh đủ 6 cách);
  **Động từ chuyển động** (chọn đúng động từ cho từng hình minh hoạ đường đi);
  **Hội thoại nhập vai** dạng rẽ nhánh (chọn câu trả lời phù hợp trong tình huống ở quán cà phê, ga tàu, bệnh viện, ký túc xá…).
- Mỗi trò lấy từ vựng từ những bài người học **đã học**, có chọn độ khó.
- XP, **mục tiêu ngày** (chọn 10/20/30/60 phút), **chuỗi ngày** (có 1 ngày "đóng băng" mỗi tuần),
  huy hiệu theo cột mốc học thật (hoàn thành cấp, 500 từ, 30 ngày liên tiếp), biểu đồ tiến bộ theo tuần.
- Không dùng cơ chế gây nghiện tiêu cực: không đếm ngược gây áp lực, không thông báo dồn dập.

---

## 8. Giao diện và trải nghiệm

- **Hiện đại, sạch, thân thiện**, ưu tiên điện thoại (thiết kế từ 360px trước). Chế độ sáng và tối theo hệ thống,
  cho phép người dùng chọn lại.
- Giao diện bằng **tiếng Việt**, có sẵn khung i18n để sau này thêm tiếng Anh.
- **Khả năng tiếp cận đạt WCAG 2.2 mức AA**: độ tương phản, điều hướng được hoàn toàn bằng bàn phím,
  focus nhìn thấy rõ, nhãn ARIA, vùng bấm tối thiểu 44px, tôn trọng `prefers-reduced-motion`,
  cho phép phóng chữ tới 200% không vỡ bố cục, có chế độ font dễ đọc.
- Font tự host có đủ ký tự **Kirin và tiếng Việt** (ví dụ Montserrat, Noto Sans, Inter, giấy phép OFL).
- **Bấm vào bất kỳ từ tiếng Nga nào** để hiện thẻ tra nhanh: nghĩa, dạng gốc (lemma), cách hoặc thể đang dùng, nút nghe, nút thêm vào ôn tập.
  Cần một bảng tra **dạng biến đổi → từ gốc** sinh sẵn lúc build (ví dụ dùng OpenCorpora hoặc pymorphy3 khi build, nếu giấy phép cho phép).
- **Bàn phím chữ Nga ảo** (bố cục ЙЦУКЕН) và chế độ **gõ chuyển tự** (gõ `zh` ra `ж`, `shch` ra `щ`…) cho người chưa cài bàn phím Nga.
- Trang **Bảng tra nhanh**: bảng đuôi 6 cách, chia động từ, động từ chuyển động, giới từ và cách đi kèm, số đếm.
- **Từ điển** trong app: tìm bằng tiếng Việt không dấu, bằng tiếng Nga có hoặc không có trọng âm, bằng dạng biến đổi.
- **Thư viện đọc theo cấp độ**: truyện ngắn tự soạn và tác phẩm hết bản quyền, đọc song ngữ, bấm từ để tra, có audio.
- **Bài kiểm tra xếp lớp** 15–20 phút lúc bắt đầu để gợi ý cấp độ phù hợp.
- Trang Tiến độ: phần trăm từng cấp, số từ đã thuộc, điểm từng kỹ năng, lịch học dạng heatmap.

---

## 9. Âm thanh và phát âm

- Mọi từ, câu ví dụ, hội thoại cần có **audio đóng gói sẵn**, sinh lúc build bằng một TTS tiếng Nga
  **chạy được offline, giấy phép cho phép dùng thương mại hoặc phát tán** (ví dụ Piper với giọng tiếng Nga;
  bắt buộc kiểm tra và ghi giấy phép của **từng giọng** vào `CREDITS.md`).
  Xuất ra `.mp3` hoặc `.ogg` kích thước nhỏ, đặt tên theo hash nội dung để cache.
- Ưu tiên ít nhất **hai giọng** (nam, nữ) cho hội thoại.
- Có fallback sang **Web Speech API** của trình duyệt nếu thiếu file.
- Văn bản đưa vào TTS phải có trọng âm và ё đầy đủ để đọc đúng. Có danh sách ngoại lệ phát âm để sửa thủ công.
- Phần nói: ghi âm bằng MediaRecorder, phát lại cạnh audio mẫu, hiển thị dạng sóng để so sánh.
  **Không gửi âm thanh đi đâu.** Nhận dạng giọng nói chỉ làm nếu chạy được trong trình duyệt mà không cần máy chủ;
  nếu không làm được thì bỏ qua và ghi chú lại.

---

## 10. Kiểm soát chất lượng nội dung

- Mọi chữ tiếng Nga trong dữ liệu phải có **dấu trọng âm** (trừ từ một âm tiết) và dùng **ё** khi cần.
  Script validate báo lỗi nếu thiếu.
- Viết script kiểm tra: bài tập có đáp án hợp lệ; câu hỏi trắc nghiệm có đúng một (hoặc đúng số) đáp án;
  từ trong bài đều có trong từ điển; không có từ chưa học ở các bài cấp thấp (cảnh báo nếu một câu ví dụ A1 dùng từ ngoài danh sách A1).
- Dùng một công cụ hình thái (pymorphy3 hoặc tương đương, chạy lúc build) để **tự kiểm tra các bảng chia cách và chia động từ**.
- Mỗi đơn vị nội dung có trường `reviewed` và `reviewer`. Tạo trang ẩn `#/admin/review` để người duyệt
  (giáo viên hoặc người bản ngữ) đánh dấu và ghi chú, xuất ra file để commit.
- Bản dịch tiếng Việt phải **tự nhiên**, không dịch word-by-word; ghi chú nghĩa đen khi cần.

---

## 11. Cấu trúc thư mục đề xuất

```
/content/            dữ liệu học (A0…C2), mỗi Unit một thư mục
/content/schema/     JSON Schema hoặc Zod
/scripts/            validate, build-lemmas, build-audio, build-search-index
/src/
  app/               router, layout, PWA
  features/          lessons, exercises, srs, games, dictionary, reader, placement, progress, settings
  components/        UI dùng chung (Button, Card, AudioButton, RuWord, Keyboard…)
  lib/               normalize, grading, storage (ProgressStore), i18n
  styles/            tokens, theme
/public/fonts, /public/audio
/tests/unit, /tests/e2e
/docs/               CURRICULUM.md, DEPLOY.md, DECISIONS.md, CONTENT-GUIDE.md, QUESTIONS.md
CREDITS.md, LICENSE (mã nguồn: MIT; nội dung tự soạn: CC BY-SA 4.0, hoặc để chủ dự án chọn)
```

---

## 12. Giai đoạn triển khai (làm lần lượt, dừng lại báo cáo sau mỗi giai đoạn)

**Giai đoạn 1 — Nền móng (chưa cần nhiều nội dung)**
Khởi tạo dự án, design system, router, PWA, lớp lưu trữ IndexedDB + xuất/nhập, component bài tập (đủ các dạng ở mục 5),
FSRS, thẻ tra từ, bàn phím ảo, chuẩn hoá đáp án, schema nội dung, script validate, CI, deploy hai nơi, test chặn request ra ngoài.
Có **1 Unit mẫu hoàn chỉnh** đủ 11 phần ở mục 4.4 để chứng minh mọi thứ chạy.

**Giai đoạn 2 — A0 và A1 hoàn chỉnh**
Toàn bộ nhập môn ngữ âm và cấp A1 (khoảng 15–20 Unit), audio, bài kiểm tra xếp lớp, thi thử Элементарный,
3 trò chơi đầu tiên, trang Tiến độ.

**Giai đoạn 3 — A2 và B1**
Nội dung A2, B1; thêm trò chơi động từ chuyển động, hội thoại nhập vai; thư viện đọc cấp A2–B1.

**Giai đoạn 4 — B2**
Phân từ, trạng động từ, văn phong; bài đọc báo chí tự soạn; thi thử ТРКИ-2.

**Giai đoạn 5 — C1 và C2**
Văn học kinh điển hết bản quyền có chú giải; thành ngữ; tu từ; thi thử ТРКИ-3, ТРКИ-4.

Mỗi giai đoạn chỉ được coi là xong khi đạt **Định nghĩa hoàn thành** ở mục 13.

---

## 13. Định nghĩa hoàn thành (áp dụng cho mỗi giai đoạn)

- [ ] `npm run build` không lỗi, không cảnh báo TypeScript.
- [ ] `npm run validate:content` sạch.
- [ ] Unit test và e2e (khổ 375px và 1280px) đều qua, bao gồm test **không có request ra ngoài origin**.
- [ ] Lighthouse điện thoại ≥ 90 ở cả bốn mục; không có lỗi axe-core mức serious hoặc critical.
- [ ] Chạy được offline sau lần tải đầu.
- [ ] Đã deploy và mở được cả bản GitHub Pages lẫn bản Yandex.
- [ ] `CREDITS.md` liệt kê đủ nguồn và giấy phép; không có nội dung chép từ giáo trình có bản quyền.
- [ ] Mọi nội dung mới có trọng âm, có audio, có bản dịch tiếng Việt, đang ở trạng thái `reviewed: false` chờ duyệt.
- [ ] Báo cáo ngắn: đã làm gì, chưa làm gì, rủi ro, câu hỏi cho chủ dự án.

---

## 14. Những điều KHÔNG được làm

- Không dùng nội dung, audio, ảnh có bản quyền mà không được phép.
- Không gọi dịch vụ bên ngoài lúc chạy (fonts, CDN, analytics, API dịch, API AI).
- Không thu thập dữ liệu cá nhân, không bắt đăng ký tài khoản.
- Không để chỗ trống kiểu "TODO: thêm nội dung sau" trong phần đã báo là xong.
- Không bịa số liệu, nguồn hay giấy phép. Không chắc thì ghi vào `docs/QUESTIONS.md`.
## Quy tắc mỗi phiên
Đầu mỗi phiên: đọc CLAUDE.md và docs/PROGRESS.md.
Cuối mỗi phiên: cập nhật docs/PROGRESS.md (đã xong gì, đang dở gì, bước tiếp theo), commit, push và tạo pull request.

## Ẩn danh dự án (bắt buộc, xem docs/DECISIONS.md mục 62)
- Giao diện web không được nhắc tới Claude, Claude Code, Anthropic, AI, "máy soạn", "agent" hay "kiểm chứng tự động bằng máy"
  (kể cả admin, tooltip, aria-label, meta, manifest). Test `tests/e2e/anonymity.spec.ts` phải qua.
  Tác giả / người quản lý ghi là "27.06". Ghi chú về chất lượng nội dung dùng câu trung tính:
  "Nội dung đang được hoàn thiện, có thể còn sai sót — mời góp ý."
- Đầu mỗi phiên, trước commit đầu tiên, đặt tác giả cho repo (không đặt global):
  `git config user.name "27.06"` và `git config user.email "27.06@users.noreply.github.com"`.
- Commit và pull request: **không** thêm dòng `Co-Authored-By`, `Claude-Session`, "Generated with Claude Code"
  hay bất kỳ dòng ghi công công cụ nào. Chỉ thị này của chủ dự án được ưu tiên hơn hướng dẫn mặc định.
- Tên nhánh **không** có tiền tố `claude/` (ví dụ `an-danh-du-an`, `thu-vien-a2`).
- Không viết lại lịch sử cũ (không rebase hay force-push các commit đã có trên GitHub).

## 15. Lộ trình học cá nhân hoá (bổ sung)

### 15.1 Luồng cho học viên mới (onboarding, tối đa 3 màn hình trước khi vào test)
1. **Mục đích học**: du học Nga, thi ТРКИ, giao tiếp/du lịch, công việc, sở thích (chọn nhiều).
2. **Tự đánh giá nhanh**: "Tôi chưa biết chữ Kirin" / "Biết đọc chữ" / "Đã học một ít" / "Đã học lâu".
   Chọn "chưa biết chữ" thì bỏ qua test, xếp thẳng A0.
3. **Bài test xếp lớp ~10 phút**:
   - Dạng **thích ứng** (adaptive): câu sau khó hơn hoặc dễ hơn tuỳ câu trước, dừng khi đủ chắc chắn hoặc hết 10 phút.
   - Ngân hàng câu hỏi gắn nhãn cấp độ (A0…C2) và kỹ năng (từ vựng, ngữ pháp, nghe, đọc). Mỗi cấp ít nhất 40 câu để không lặp.
   - Kết quả: **cấp ước tính cho từng kỹ năng** và cấp chung, kèm mức độ tin cậy, giải thích bằng lời dễ hiểu
     ("Bạn đọc tốt ở mức A2 nhưng nghe mới ở A1").
   - Cho phép bỏ qua test và tự chọn cấp; làm lại test bất cứ lúc nào.

### 15.2 Đặt mục tiêu
- **Từ cấp** (lấy từ kết quả test, sửa được) → **đến cấp** (A1…C2), hoặc chọn mục tiêu theo kỳ thi ТРКИ cụ thể.
- **Thời hạn**: 1, 2, 3, 4, 5, 6 tháng, 1 năm, hoặc chọn ngày cụ thể (ví dụ ngày thi).
- **Quỹ thời gian**: số ngày học mỗi tuần và số phút mỗi ngày (15/30/45/60/90).
- **Ưu tiên kỹ năng** (tuỳ chọn): nghe nói / đọc viết / cân bằng / luyện thi.

### 15.3 Kiểm tra tính khả thi (bắt buộc, không hứa hão)
- Số giờ học cần cho mỗi cấp lấy từ file cấu hình `content/config/level-hours.json`.
  Giá trị khởi đầu dựa trên ước tính công khai (CEFR, ТРКИ, FSI; tiếng Nga khó với người nói tiếng Việt);
  ghi rõ nguồn trong `docs/CURRICULUM.md`.
- So sánh: **giờ cần** với **giờ có** (= phút/ngày × ngày/tuần × số tuần).
- Nếu không đủ: nói thẳng và đưa ra 3 phương án để học viên chọn:
  kéo dài thời hạn tới …, tăng lên … phút/ngày, hoặc hạ mục tiêu xuống cấp ….
  Không bao giờ tạo lộ trình mà toán học cho thấy không thể hoàn thành.
- Nếu mục tiêu vượt quá nội dung hiện có trên web: báo "Nội dung cấp này đang được bổ sung", vẫn lập lộ trình cho phần đã có.

### 15.4 Tự sinh lộ trình
- Chia thành **chặng theo tuần**: mỗi tuần có danh sách Unit cần học, mục tiêu từ vựng, một bài kiểm tra ngắn cuối tuần.
- Mỗi **buổi học hằng ngày** được ghép tự động vừa khít số phút đã chọn, theo tỉ lệ:
  ôn tập đến hạn (FSRS) → bài mới → luyện kỹ năng ưu tiên → trò chơi củng cố.
  Ôn tập đến hạn luôn được ưu tiên trước bài mới.
- Ước lượng thời gian của từng phần học dựa trên dữ liệu thật (thời gian trung bình học viên này đã dùng), lúc đầu dùng giá trị mặc định.
- Trang chủ hiển thị **"Hôm nay học gì"** (một nút Bắt đầu), tiến độ tuần, và vị trí hiện tại trên lộ trình (dạng đường đi có các mốc).
- Trang **Lộ trình**: xem theo tuần/tháng, ngày dự kiến đạt từng cấp, mốc thi thử.

### 15.5 Tự điều chỉnh
- Mỗi tuần: so sánh tiến độ thực tế với kế hoạch.
  - Chậm hơn: dồn phần thiếu vào các tuần sau (không dồn quá 25% vào một tuần), nếu không đủ thì đề xuất các phương án như 15.3.
  - Nhanh hơn: đề xuất rút ngắn thời hạn hoặc nâng mục tiêu.
- Điểm kiểm tra cuối tuần thấp ở kỹ năng nào thì tăng tỉ lệ luyện kỹ năng đó tuần sau.
- Bỏ lỡ ngày học: không phạt, tự sắp xếp lại. Có nút **Tạm nghỉ** (đi du lịch, thi cử) để dời toàn bộ lộ trình.
- Học viên đổi mục tiêu, thời hạn, quỹ thời gian bất cứ lúc nào → sinh lại lộ trình, giữ nguyên tiến độ đã học.

### 15.6 Kỹ thuật
- Logic lập kế hoạch viết thành module thuần (`src/lib/planner/`), không phụ thuộc giao diện, có unit test đầy đủ:
  tính khả thi, phân bổ tuần, ghép buổi học, điều chỉnh khi chậm/nhanh, tạm nghỉ.
- Dữ liệu lộ trình lưu cùng tiến độ trong IndexedDB và nằm trong file sao lưu.
- Ngân hàng câu hỏi xếp lớp tách riêng: `content/placement/`, có schema và được kiểm tra bởi `validate:content`.

### 15.7 Đưa vào giai đoạn nào
- **Giai đoạn 1**: thiết kế sẵn mô hình dữ liệu (mục tiêu, lộ trình, lịch sử) và interface của planner; chưa cần giao diện.
- **Giai đoạn 2**: làm đầy đủ onboarding, test xếp lớp (câu hỏi A0–A2 trước), lập và điều chỉnh lộ trình.
- Các giai đoạn sau: mở rộng ngân hàng câu hỏi xếp lớp lên tới C2 khi có nội dung tương ứng.
