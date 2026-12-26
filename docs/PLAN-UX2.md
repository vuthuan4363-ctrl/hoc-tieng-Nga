# Kế hoạch UX 2.0

Chủ dự án yêu cầu ngày 2026-12-25, sau khi gộp PR 3a-6b (#23): làm đợt nâng cấp trải nghiệm trước thi thử Ба́зовый và
thư viện đọc A2.

**Thứ tự:** mỗi mục là một PR nhỏ, làm theo thứ tự dưới đây. Riêng mục 5 tách làm hai PR: so sánh trước, làm sau.
Xong UX 2.0 thì quay lại thi thử Ба́зовый (PLAN-A2 3a-8) và thư viện đọc A2 (3a-7).

## Ràng buộc chung (mọi PR)

- **Lúc chạy không gọi máy chủ ngoài**; test e2e chặn request ra ngoài origin vẫn phải qua.
- **Không thu thập dữ liệu, không tài khoản.** Dữ liệu mới (nhiệm vụ, huy hiệu, đóng băng, cài đặt âm thanh…) lưu trong
  IndexedDB và nằm trong file sao lưu. Trường mới là tuỳ chọn, nên file sao lưu cũ vẫn nhập được.
- **Ngân sách JS lần tải đầu:** hiện là 84,7 KB / 200 KB gzip (`scripts/check-size.ts`).
  - Mỗi PR ghi con số trước và sau.
  - Tính năng mới tải lười theo trang nếu được.
  - Mô hình nhận dạng giọng nói (mục 5) không bao giờ nằm trong lần tải đầu.
- **Kiểm tra trước khi mở PR:**
  - `npm run check`, `npm run build`;
  - e2e đầy đủ ở 375 px và 1280 px;
  - không có lỗi axe mức serious hoặc critical;
  - Lighthouse trong CI không tụt dưới ngưỡng hiện có.
- **Ảnh trước / sau** ở 375 px và 1280 px cho mỗi PR, gửi kèm báo cáo.
- **Khả năng tiếp cận:**
  - mọi hiệu ứng tôn trọng `prefers-reduced-motion`, và lựa chọn «Giảm chuyển động» trong Cài đặt (thêm ở UX2-2,
    vì app chưa có);
  - âm thanh và rung chỉ là phụ: phản hồi đúng / sai vẫn có chữ và màu;
  - vùng bấm tối thiểu 44 px.
- **Không cơ chế gây nghiện tiêu cực** (CLAUDE.md mục 7):
  - không đếm ngược gây áp lực, không thông báo đẩy;
  - không bảng xếp hạng;
  - không phạt khi bỏ lỡ.

## UX2-1. Sửa lỗi nhỏ

**Hình minh hoạ bị cắt ở khổ điện thoại** (A2-16 bị cắt đầu nhân vật):

- Nguyên nhân dự kiến: khung hình đầu Unit ở 375 px thấp hơn tỉ lệ 400 × 370 của SVG, nên phần trên bị cắt
  (`slice`). Sẽ xác nhận khi sửa.
- Cách sửa:
  - định nghĩa một «vùng an toàn» chung cho mọi hình;
  - chỉnh khung (hoặc `preserveAspectRatio`) để vùng đó luôn hiện đủ;
  - sửa từng hình có chi tiết nằm ngoài vùng an toàn.
- Test e2e mới chạy qua **mọi** tên hình ở 375 px và 1280 px. Mỗi hình đánh dấu các phần chính (nhân vật, vật thể)
  bằng `data-key`; test kiểm tra hộp bao của các phần đó nằm trong khung nhìn thấy được.

**Tiêu đề tab hiện tên bài cũ trong lúc chuyển trang:**

- Nguyên nhân dự kiến: `UnitPage` giữ dữ liệu Unit trước trong lúc tải Unit mới, nên hiệu ứng đặt tiêu đề chạy với
  tên cũ.
- Sửa: chỉ đặt tiêu đề khi dữ liệu đã tải thuộc đúng Unit trên đường dẫn; trong lúc tải, dùng tiêu đề chung. Kiểm tra
  cả `LibraryPage`.
- Test e2e: chuyển từ Unit này sang Unit khác, tiêu đề không lúc nào chứa tên Unit cũ.

**Bài nối cặp chữ ↔ âm ghi «chọn nghĩa»:**

- Thêm trường tuỳ chọn cho bài nối cặp để ghi loại cặp: nghĩa, âm, chữ in ↔ chữ viết tay, dạng từ…
- Hướng dẫn và nhãn trợ năng đổi theo loại. Khi bài không ghi loại thì đoán từ dữ liệu (cột phải là chữ Nga hay
  tiếng Việt).
- `validate:content` cảnh báo khi lời hướng dẫn nói «nghĩa» mà cột phải không phải tiếng Việt.

**Trang Unit đang khoá cho xem trước** (thay cho thẻ «đang khoá» hiện nay):

- Hiện mục tiêu, thời lượng, chủ điểm và danh sách từ mới (chỉ chữ, nghĩa, nút nghe; không có bài tập).
- Vẫn có nút «Làm bài kiểm tra vượt cấp» và đường dẫn về Unit đang mở.
- Các phần khác của Unit đang khoá vẫn không vào được.

**Đã làm (khác kế hoạch):** thay vì `data-key` cho từng phần, mỗi hình khai báo một dải vùng chính theo chiều dọc;
lý do ở DECISIONS mục 49.

## UX2-2. Bài tập sống động hơn

**Chạm chữ hoặc từ Nga trong bài tập thì phát âm:**

- Đã có: `RuText` bấm từ để mở thẻ tra từ, và `AudioButton`.
- Mới, trong bài tập:
  - chạm vào lựa chọn hoặc ô chữ tiếng Nga (nối cặp, xếp câu, trắc nghiệm) thì phát audio sẵn có của chữ hoặc từ đó;
  - nếu không có file thì dùng Web Speech API (phát âm, không phải nhận dạng; chạy trên máy).
- Không phát khi người dùng đã tắt âm thanh.
- Không làm lộ đáp án ở bài nghe: những bài đang kiểm tra kỹ năng nghe thì không bật tính năng này.

**Âm thanh đúng / sai và rung nhẹ:**

- Âm ngắn sinh bằng Web Audio (không thêm file), âm lượng nhỏ.
- Rung `navigator.vibrate` 15–30 ms, chỉ trên máy hỗ trợ. Safari trên iPhone không hỗ trợ, nên ở đó không rung.
- Cài đặt có hai công tắc «Âm thanh phản hồi» và «Rung», mặc định bật. Hai công tắc này độc lập với chế độ giảm
  chuyển động.

**Hiệu ứng chuyển câu:**

- Câu mới trượt hoặc mờ dần vào, khoảng 150–200 ms.
- Tắt hẳn khi `prefers-reduced-motion`, hoặc khi bật lựa chọn mới «Giảm chuyển động» trong Cài đặt (theo hệ thống /
  luôn bật / luôn tắt). Lựa chọn này áp dụng cho mọi hiệu ứng có sẵn của app.
- Focus chuyển tới câu mới như hiện nay.

**Phím tắt trên máy tính:**

- Đã có 1–4 và Enter ở trắc nghiệm. Mở rộng cho mọi dạng bài:
  - 1–9 chọn đáp án (trắc nghiệm, chọn từ, đúng / sai / không có thông tin);
  - Enter: kiểm tra, rồi sang câu tiếp;
  - Space: nghe lại audio của câu. Không áp dụng khi đang gõ trong ô nhập; khi đó Ctrl + Space nghe lại.
- Có dòng gợi ý phím tắt (chỉ hiện khi dùng chuột hoặc bàn phím, ẩn trên màn cảm ứng) và mục trong trang Giới thiệu.
- Không đè lên phím của trình đọc màn hình.

## UX2-3. Bàn phím Kirin trên màn hình cho mọi ô gõ tiếng Nga

- **Đã có:** `Keyboard.tsx` (ЙЦУКЕН) và `RuInput.tsx` (nút bật bàn phím, gõ chuyển tự trong Cài đặt). Đang dùng ở bài
  tập gõ, thẻ ôn và trò chơi.
- **Cần làm:**
  - rà mọi ô gõ tiếng Nga còn dùng `<input>` thường (từ điển, thi thử, nghe chép, trang Nghe…) và chuyển sang
    `RuInput`;
  - bố cục ЙЦУКЕН đủ ё, ъ, ь, phím xoá, cách, Enter, chuyển chữ hoa; phím to ít nhất 44 px trên điện thoại (có thể
    thêm một hàng nếu cần);
  - **gõ phiên âm Latin**: bật / tắt ngay cạnh ô (đã có quy tắc trong `translit.ts`), có bảng quy tắc xem nhanh;
  - **tự ẩn nếu máy đã có bàn phím Nga**: khi người dùng gõ chữ Kirin bằng bàn phím của máy (sự kiện `beforeinput`
    có chữ Kirin không do bàn phím ảo sinh ra), app ghi nhớ «máy có bàn phím Nga» và mặc định ẩn bàn phím ảo (vẫn mở
    lại được bằng nút). Trên Chrome máy tính có thể dùng thêm `navigator.keyboard.getLayoutMap()` nếu có.
  - Lựa chọn này lưu trong cài đặt, đặt lại được.
- **Trợ năng:** bàn phím ảo là các nút thật, có nhãn; không bắt focus; đóng bằng Esc.

## UX2-4. Động lực hằng ngày

- **3 nhiệm vụ mỗi ngày:**
  - sinh xác định theo ngày và theo những gì người học đang có, chạy trên máy (ví dụ: ôn hết thẻ đến hạn; học xong
    một phần của Unit đang học; làm 10 câu đúng; chơi một trò ôn từ đã học);
  - không có nhiệm vụ đòi nội dung chưa mở;
  - hoàn thành được cộng XP nhỏ;
  - không có đồng hồ đếm ngược, không mất gì khi bỏ qua.
- **Huy hiệu theo cột mốc:**
  - mở rộng danh sách hiện có ở trang Tiến độ (Unit đầu tiên, 100 / 500 từ, 7 / 30 ngày, hoàn thành cấp);
  - thêm: hoàn thành A0, A2, 1 000 từ, 100 ngày, lần thi thử đầu tiên, 1 000 thẻ ôn;
  - mỗi huy hiệu ghi ngày đạt;
  - huy hiệu là hình SVG tự vẽ, không tải ảnh ngoài.
- **Đóng băng chuỗi:**
  - giữ nguyên quy tắc đã có (CLAUDE.md mục 7): mỗi tuần tự đóng băng 1 ngày miễn phí;
  - thêm: đổi XP lấy «ngày đóng băng» dự trữ, tối đa 2 cái, giá cố định ghi rõ;
  - dùng tự động khi bỏ lỡ một ngày mà tuần đó đã dùng ngày miễn phí;
  - `computeStreak` thêm tham số số ngày dự trữ, có unit test.
- **Màn hình ăn mừng:**
  - khi xong Unit (đạt bài kiểm tra) hoặc xong một cấp;
  - hiệu ứng nhẹ, tắt theo chế độ giảm chuyển động;
  - nút «Học tiếp» và «Xem thành tích»; đóng bằng Esc.
- **Trang Thành tích** `#/achievements`: huy hiệu (đạt / chưa đạt và còn thiếu bao nhiêu), nhiệm vụ hôm nay, chuỗi
  ngày và ngày đóng băng dự trữ.
- **Dữ liệu:** bảng `meta` hoặc store mới trong IndexedDB; thêm vào file sao lưu, tăng phiên bản sao lưu nếu cần,
  có migration và test nhập file cũ.

## UX2-5. Chấm phát âm offline cho phần Nói (IDEAS mục 1, phần nâng cao)

### UX2-5a. So sánh phương án (chỉ nghiên cứu, ghi vào DECISIONS.md; chưa thêm vào app)

- **Ứng viên:**
  - Vosk small-ru qua WebAssembly (`vosk-browser`);
  - Whisper tiny / base qua WebAssembly (whisper.cpp) hoặc qua ONNX Runtime Web / transformers.js, có WebGPU nếu máy hỗ
    trợ;
  - nếu thấy hợp, một mô hình nhận dạng âm vị nhỏ.
- **Tiêu chí, đo thật chứ không chép số quảng cáo:**
  - **giấy phép** của thư viện **và** của mô hình (ghi đường dẫn tới văn bản giấy phép). Mô hình nào giấy phép không
    rõ thì loại;
  - **dung lượng tải** (nén), dung lượng bộ nhớ khi chạy, thời gian khởi động;
  - **độ chính xác**:
    - đo trên audio mẫu của app;
    - đo trên bản thu tiếng Nga giọng người Việt, nếu chủ dự án cung cấp được, vì phiên này không tự thu được giọng
      người. Nếu không có thì ghi rõ là chưa đo, không đoán;
  - **tốc độ** trên máy chủ CI và ước tính cho điện thoại tầm trung;
  - **iPhone / Safari:** WebAssembly SIMD, threads (cần COOP/COEP; GitHub Pages không đặt được header này), WebGPU.
    Chạy thử bằng WebKit của Playwright; ghi rõ phần nào chưa thử được trên máy thật.
- **Ràng buộc:**
  - mô hình chỉ tải khi người dùng bấm bật;
  - tự host trên Pages và Yandex cùng app, không tải từ CDN ngoài;
  - âm thanh không rời khỏi máy;
  - nếu mô hình quá lớn cho git (repo đang khoảng 92 MB; quy tắc dừng hỏi ở 500 MB) thì đề xuất cách đóng gói trước
    khi làm.
- **Cách chấm phải trung thực:** so chữ nhận được với câu mẫu để chỉ ra từ nghe chưa rõ. Khi độ tin cậy thấp thì hiện
  «chưa chắc», không chấm cứng.
- **Kết quả:** bảng so sánh trong DECISIONS.md, đề xuất một phương án (hoặc không làm). Báo chủ dự án trước khi sang 5b.

### UX2-5b. Làm theo phương án đã chọn

- Công tắc «Chấm phát âm (tải mô hình … MB)» trong Cài đặt và ở phần Nói; có thanh tải, có nút xoá mô hình.
- Mô hình được cache riêng, không nằm trong precache của service worker.
- Ghi giấy phép mô hình và thư viện vào `CREDITS.md`.
- Chủ dự án đã duyệt (26/12/2026): hiển thị là «gợi ý» kèm nhãn «Thử nghiệm», không chấm điểm cứng, không tính
  vào điểm qua Unit. Đã làm: DECISIONS mục 56.

## UX2-6. Hướng dẫn cài như app

- Đã có `PwaPrompt.tsx` (cập nhật phiên bản, sẵn sàng offline).
- Thêm màn hướng dẫn «Thêm vào Màn hình chính», hiện **một lần** sau khi học xong Unit đầu tiên, và không hiện nếu app
  đã chạy dạng cài đặt (`display-mode: standalone`):
  - **iPhone / iPad Safari:** các bước Chia sẻ → Thêm vào Màn hình chính, có hình minh hoạ tự vẽ;
  - **Android / Chrome:** dùng `beforeinstallprompt` nếu trình duyệt có (nút «Cài đặt»), nếu không thì hướng dẫn qua
    menu ⋮;
  - **trình duyệt khác:** hướng dẫn chung.
- Mở lại được từ Cài đặt và trang Giới thiệu. Lần đã hiện lưu trong IndexedDB.
- Đã làm: DECISIONS mục 57.

## Theo dõi

| PR    | Nội dung                    | Trạng thái       |
| ----- | --------------------------- | ---------------- |
| UX2-1 | Sửa lỗi nhỏ                 | đã gộp #24       |
| UX2-2 | Bài tập sống động hơn       | đã gộp #25       |
| UX2-3 | Bàn phím Kirin              | đã gộp #26       |
| UX2-4 | Động lực hằng ngày          | đã gộp #28       |
| UX2-5 | Chấm phát âm offline (a, b) | 5a: #29; 5b: #31 |
| UX2-6 | Hướng dẫn cài như app       | PR mở            |
