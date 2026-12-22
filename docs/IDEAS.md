# Ý tưởng tính năng

Danh sách do chủ dự án đề xuất ngày 2026-12-22. Mỗi mục ghi: **đã có gì** trong mã hiện tại, **cần làm gì**, **độ
khó**, **rủi ro** với các ràng buộc ở CLAUDE.md (mục 2: không gọi ra ngoài, không thu dữ liệu; mục 7: không gây áp
lực), và **đề xuất giai đoạn**.

Thang độ khó: **Dễ** (vài file, không phụ thuộc mới) · **Vừa** (một tính năng trọn vẹn, có thể thêm thư viện nhỏ) ·
**Khó** (công nghệ chưa chắc chạy được, hoặc khối lượng nội dung lớn).

## Trạng thái

- **Đã làm** (PR tiện ích nhỏ sau PR #8): mục 4, 8, 2, 3. Chi tiết ở `docs/PROGRESS.md` và `docs/DECISIONS.md` mục 35.
- **Đã duyệt, chưa làm:** mục 7 (chế độ «thi như thật» tuỳ chọn, mặc định tắt), làm cùng thi thử A2.
- **Chưa làm:** mục 1, 5, 6.

## Thứ tự đề xuất

1. **PR nhỏ ngay sau PR #8:** mục 2 (nghe kiểu podcast), 3 (QR: phần còn thiếu), 4 (nhắc học bằng `.ics`), 8 (báo cáo
   tuần). Cả bốn đều chỉ là phần mềm: dùng lại dữ liệu và audio sẵn có, không cần nội dung mới, không cần máy chủ.
2. **Giai đoạn 3 (A2–B1):** mục 5 (truyện song ngữ), vì CLAUDE.md đã xếp thư viện đọc A2–B1 vào đây; mục 7 (bấm giờ
   thi thử, tuỳ chọn) làm cùng thi thử A2.
3. **Xen giữa, PR riêng:** mục 6 (tô chữ viết tay), gắn với A0. Cần tự vẽ dữ liệu nét chữ.
4. **Nghiên cứu, chưa hứa:** mục 1 phần nâng cao (nhận dạng giọng nói offline). Chỉ làm nếu thử nghiệm đạt các điều
   kiện ở dưới.

## 1. Luyện nói: ghi âm, so sánh dạng sóng; nâng cao: nhận dạng giọng nói offline

- **Đã có:** `src/features/lessons/Recorder.tsx` ghi âm bằng MediaRecorder, phát lại cạnh audio mẫu, vẽ dạng sóng.
  Bản ghi chỉ nằm trong bộ nhớ tab, không lưu, không gửi đi. Phần Nói của mọi Unit và của thi thử đang dùng nó.
- **Cần làm (cơ bản):**
  - đặt hai dạng sóng thẳng hàng theo thời gian;
  - cắt khoảng lặng đầu và cuối;
  - tuỳ chọn lưu bản ghi tốt nhất vào IndexedDB, có giới hạn dung lượng và nút xoá.
- **Cần làm (nâng cao):** nhận dạng giọng nói tiếng Nga chạy hoàn toàn trong trình duyệt, rồi so chữ nhận được với
  câu mẫu để chấm.
  - Ứng viên cần thử: Vosk (bản WebAssembly) với mô hình tiếng Nga cỡ nhỏ, hoặc whisper.cpp bản WebAssembly.
  - **Phải kiểm tra lại giấy phép** của cả thư viện lẫn mô hình trước khi dùng, ghi vào `CREDITS.md`.
- **Độ khó:** cơ bản **Dễ–Vừa**; nâng cao **Khó**.
- **Rủi ro:**
  - **Không được dùng Web Speech API để nhận dạng.** Trên Chrome nó gửi âm thanh lên máy chủ, vi phạm mục 2.2 và 2.3
    (`docs/DECISIONS.md` mục 16).
  - Mô hình nặng hàng chục MB: phải tải theo yêu cầu, không đưa vào lần tải đầu.
  - Điện thoại yếu có thể chạy chậm.
  - Độ chính xác với giọng người học (có lỗi phát âm) chưa rõ. Chấm sai còn hại hơn không chấm.
- **Điều kiện để làm:**
  - chạy được offline trên điện thoại tầm trung;
  - người dùng chủ động bật và tải mô hình;
  - có cách hiển thị «không chắc» thay vì chấm cứng.
- **Đề xuất:** phần cơ bản xếp vào PR luyện nói ở Giai đoạn 3; phần nâng cao làm thử nghiệm riêng, có báo cáo trước khi
  quyết định.

## 2. Chế độ nghe «podcast»

- **Đã có:**
  - audio đóng gói sẵn theo cấp, được service worker cache;
  - nghe chậm 0,75× (`src/lib/audio.ts`, `playbackRate`);
  - danh sách từ và câu theo Unit trong dữ liệu.
- **Cần làm:**
  - trang `#/listen` tạo danh sách phát từ các Unit **đã học**: hội thoại, từ mới kèm câu ví dụ, hoặc thẻ ôn đến hạn;
  - mỗi câu tiếng Nga có thể kèm một khoảng lặng để người nghe nhại theo;
  - có tuỳ chọn đọc nghĩa tiếng Việt bằng chữ trên màn hình (không có audio tiếng Việt);
  - điều khiển: phát, dừng, bỏ qua, lặp, tốc độ 0,75× / 1×;
  - Media Session API để điều khiển từ màn hình khoá và tai nghe.
- **Chạy nền:** dùng một phần tử `<audio>` phát nối tiếp các file. Trình duyệt điện thoại thường cho phát tiếp khi
  khoá màn hình, nhưng mỗi hệ điều hành xử lý khác nhau, nhất là Safari iOS. Cần thử trên máy thật và ghi giới hạn vào
  tài liệu.
- **Offline:** chỉ phát file đã có trong cache. Nút «Tải cấp này để nghe offline» dùng lại cơ chế cache theo cấp.
- **Độ khó:** **Vừa**.
- **Rủi ro:** câu thiếu file audio sẽ phải lùi về Web Speech. Khi chạy nền, Web Speech không ổn định, nên chế độ
  podcast nên bỏ qua những câu thiếu file.
- **Đề xuất:** PR nhỏ sau PR #8.

## 3. Chuyển tiến độ giữa thiết bị bằng QR (không cần máy chủ)

- **Đã có** (Giai đoạn 1, `src/lib/storage/backup.ts`, `docs/DECISIONS.md` mục 11):
  - mã chuyển máy: JSON nén deflate rồi mã hoá base64url, tiền tố `HTN1.`;
  - nếu mã vừa một QR (≤ 2 953 byte) thì hiện QR dẫn tới `#/import?c=…`;
  - nếu không vừa thì dùng mã chữ hoặc file `.json`.
- **Còn thiếu:**
  - Tiến độ lớn (nhiều thẻ FSRS) sẽ vượt một mã QR. Cần **chuỗi nhiều QR** (QR 1/5, 2/5…, tự chuyển), máy nhận ghép
    lại và kiểm tra tổng kiểm.
  - **Quét QR ngay trong app.** Hiện người dùng phải quét bằng app camera, nên link mở ra bằng trình duyệt mặc định có
    thể khác trình duyệt đang dùng app, và dữ liệu IndexedDB thì riêng cho từng trình duyệt.
    - Quét bằng `BarcodeDetector` nếu trình duyệt có, không thì dùng một thư viện giải mã QR chạy cục bộ.
    - Phải kiểm tra giấy phép thư viện; camera chỉ dùng tại chỗ.
  - Hướng dẫn rõ trên màn hình.
- **Độ khó:** **Vừa** (nhiều QR và quét bằng camera); riêng phần hướng dẫn và cảnh báo trình duyệt là **Dễ**.
- **Rủi ro:** quyền camera trên iOS chỉ có qua HTTPS. GitHub Pages và Yandex đều chạy HTTPS, nên không vấn đề.
- **Đề xuất:** PR nhỏ sau PR #8.

## 4. Nhắc học hằng ngày bằng file lịch `.ics`

- **Đã có:** không có.
- **Cần làm:**
  - Trong Cài đặt hoặc trang Lộ trình: chọn giờ, chọn ngày trong tuần (lấy từ quỹ thời gian của lộ trình nếu có), rồi
    tải về `hoc-tieng-nga.ics`.
  - File gồm một `VEVENT` lặp lại (`RRULE:FREQ=WEEKLY;BYDAY=…`), thời lượng bằng số phút mỗi ngày, kèm `VALARM` nhắc
    trước.
  - Nội dung sự kiện có đường dẫn mở app.
  - Tạo file hoàn toàn trên máy; không đăng ký lịch online, không gửi đi đâu.
- **Độ khó:** **Dễ**. Định dạng iCalendar (RFC 5545) đơn giản; có unit test kiểm tra nội dung file.
- **Rủi ro:** mỗi ứng dụng lịch nhập `VALARM` hơi khác nhau. Khi đổi lịch học, người dùng phải tải lại file và xoá sự
  kiện cũ; cần ghi rõ trên màn hình (dùng `UID` cố định để một số ứng dụng tự thay thế).
- **Hợp mục 7:** chỉ nhắc một lần mỗi ngày do người dùng chọn, không thông báo dồn dập.
- **Đề xuất:** PR nhỏ sau PR #8.

## 5. Truyện đọc song ngữ theo cấp độ

- **Đã có:**
  - `RuText`: bấm từ để tra, có bảng dạng từ và lemma;
  - audio theo hash;
  - bản dịch ẩn hoặc hiện trong hội thoại.

  Tức là phần hạ tầng hiển thị đã đủ.

- **Cần làm:**
  - **Phần mềm:**
    - schema `content/reader/<level>/*.json`;
    - trang `#/reader` có danh sách theo cấp, đọc song ngữ theo câu hoặc đoạn, audio;
    - đánh dấu đã đọc, thêm từ vào ôn tập.
  - **Nội dung:**
    - truyện tự soạn theo từ vựng từng cấp, được validator kiểm tra;
    - tác phẩm hết bản quyền (ở cấp cao), ghi nguồn ấn bản.
- **Độ khó:** phần mềm **Vừa**; nội dung **Khó** về khối lượng (mỗi truyện cần trọng âm, bản dịch tự nhiên, audio và
  người duyệt).
- **Đề xuất:** **Giai đoạn 3**, đúng như CLAUDE.md mục 12 («thư viện đọc cấp A2–B1»). Có thể làm sớm 3–5 truyện A1
  để thử khung.

## 6. Luyện viết chữ Nga viết tay (tô nét)

- **Đã có:** A0-01 dạy chữ in và chữ viết tay bằng hình minh hoạ; chưa có phần tương tác.
- **Cần làm:**
  - **Dữ liệu nét:** tự vẽ đường nét SVG có thứ tự và hướng cho 33 chữ hoa và 33 chữ thường kiểu chữ viết tay Nga, cùng
    các nét nối thường gặp. Không lấy từ giáo trình hay font có bản quyền.
  - **Màn tô:**
    - canvas với Pointer Events, chạy được bằng ngón tay và bút;
    - hiện nét mẫu mờ và mũi tên hướng;
    - chấm độ khớp bằng khoảng cách tới đường mẫu và thứ tự nét.
  - **Chế độ viết từ ngắn**, có nối chữ.
- **Độ khó:** **Vừa–Khó**. Phần khó là dữ liệu nét (tự vẽ, cần người duyệt) và chấm cho hợp lý, không bắt bẻ.
- **Tiếp cận (WCAG):** đây là bài tập phụ, luôn cho phép bỏ qua. Không bắt buộc với người không dùng được thao tác vẽ.
- **Đề xuất:** PR riêng sau PR nhỏ ở trên, gắn vào A0 (chữ viết tay nằm trong phạm vi A0).

## 7. Thi thử ТРКИ có bấm giờ, báo cáo điểm theo kỹ năng

- **Đã có** (`src/features/exam/ExamPage.tsx`):
  - 5 phần theo định dạng ТРКИ;
  - mỗi phần ghi thời lượng gợi ý;
  - lưu điểm cao nhất của từng phần, tức đã có điểm theo kỹ năng;
  - phần nói và viết tự chấm theo tiêu chí.
- **Còn thiếu:**
  - **Bấm giờ:**
    - chế độ «Thi như thật» bật theo ý người dùng, mặc định tắt;
    - đồng hồ hiện thời gian đã làm và thời gian còn lại, có thể ẩn;
    - hết giờ thì nhắc nhẹ và cho nộp, không khoá bài.
  - **Báo cáo:**
    - trang kết quả tổng hợp 5 phần, so với ngưỡng đạt;
    - liệt kê câu sai theo điểm ngữ pháp, đưa vào ôn tập;
    - lưu lịch sử các lần thi để xem tiến bộ.
- **Độ khó:** **Dễ–Vừa**.
- **Rủi ro với mục 7 CLAUDE.md** («không đếm ngược gây áp lực»): vì vậy bấm giờ chỉ là tuỳ chọn để luyện thi, không
  bật sẵn, và không gắn với XP hay chuỗi ngày.
- **Đề xuất:** **Giai đoạn 3**, làm cùng thi thử Базовый (A2) để dùng chung cho mọi cấp.

## 8. Báo cáo học tập hằng tuần

- **Đã có:**
  - `src/lib/activity.ts`: phút học, XP theo ngày, khoá tuần;
  - trang Tiến độ: heatmap 26 tuần, XP theo tuần, điểm kỹ năng;
  - planner: kiểm tra cuối tuần (`CheckpointPage`) và so tiến độ với kế hoạch.
- **Cần làm:**
  - Trang `#/report/<tuần>` gom một tuần thành một báo cáo dễ đọc:
    - số phút so với mục tiêu;
    - số ngày học;
    - từ mới đã học và từ đã thuộc (FSRS);
    - Unit hoàn thành;
    - độ chính xác theo kỹ năng;
    - các điểm ngữ pháp hay sai nhất (từ Sổ lỗi sai);
    - so sánh với tuần trước;
    - gợi ý tuần tới (từ planner).
  - Tuần mới mở app thì hiện một thẻ «Báo cáo tuần trước» ở trang chủ. Chỉ là thẻ trong app, không phải thông báo đẩy.
  - Nút in hoặc lưu PDF (bằng in của trình duyệt) và xuất ảnh, để người học tự gửi cho giáo viên nếu muốn. App không
    gửi đi đâu.
- **Độ khó:** **Dễ–Vừa**. Dữ liệu đã có; chủ yếu là tổng hợp, kèm unit test cho hàm tổng hợp.
- **Rủi ro:** cần thêm vài số liệu chưa lưu theo ngày (ví dụ số câu đúng/sai theo kỹ năng mỗi ngày). Phải mở rộng
  `DayActivity` và thêm migration sao lưu (tăng `BACKUP_VERSION`).
- **Đề xuất:** PR nhỏ sau PR #8.

## Phạm vi PR nhỏ đề xuất (mục 2, 3, 4, 8)

Thứ tự làm: 4 → 8 → 2 → 3, từ dễ đến khó; mỗi mục một commit, kèm ảnh chụp.

- **Mục 4:** sinh file `.ics` và unit test.
- **Mục 8:** hàm tổng hợp tuần (thuần, có unit test), trang báo cáo, thẻ ở trang chủ; mở rộng `DayActivity` và
  migration sao lưu.
- **Mục 2:** trang nghe liên tục, Media Session, tải cấp để nghe offline; e2e kiểm tra phát nối tiếp và không có request
  ra ngoài.
- **Mục 3:** chuỗi nhiều QR và quét trong app. Nếu thư viện quét QR không có giấy phép rõ ràng thì chỉ dùng
  `BarcodeDetector` (trình duyệt không hỗ trợ thì vẫn dùng mã chữ). Ghi lại lựa chọn vào `docs/DECISIONS.md`.

Không đổi nội dung học và không thêm audio, nên dung lượng repo hầu như không tăng.
