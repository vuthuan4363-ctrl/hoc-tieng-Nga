# Câu hỏi cho chủ dự án

Những điểm chưa rõ. Trong lúc chờ, agent đã chọn phương án an toàn nhất (ghi ở từng mục).

1. ~~**Giọng nữ cho hội thoại.**~~ Đã giải quyết: chủ dự án chọn giọng nữ Silero (DECISIONS mục 32). **Câu hỏi mới:**
   - **Giấy phép.** Kho silero-models ghi hai giấy phép khác nhau: README là CC BY-NC 4.0, file LICENSE là
     CC BY-NC-SA 4.0. Agent đang áp dụng bản chặt hơn và phát hành audio theo CC BY-NC-SA 4.0. Chủ dự án có muốn
     hỏi Silero (hello@silero.ai) để xác nhận không?
   - ~~Nhân vật nam trong hội thoại~~: đã đổi sang nhân vật nữ theo quyết định của chủ dự án (DECISIONS mục 33).
2. ~~**Chuỗi giấy phép của giọng `dmitri`.**~~ Không còn áp dụng: Piper đã bị bỏ khỏi bản build.
3. **Tài liệu chính thức về tối thiểu từ vựng và yêu cầu ТРКИ.** Số từ ở `content/config/levels.json` lấy đúng theo
   bảng trong CLAUDE.md (mục 4.1, «xấp xỉ»). Agent chưa đối chiếu được với văn bản hiện hành của Минобрнауки /
   Институт Пушкина (môi trường phát triển không truy cập được các trang đó). Xin chủ dự án cung cấp hoặc xác nhận
   nguồn để ghi vào `docs/CURRICULUM.md`.
4. **Số giờ học cho từng cấp (`content/config/level-hours.json`, mục 15.3).** Đã đưa vào dưới dạng **ước tính** theo
   nguồn công khai (Cambridge guided learning hours, ТРКИ Элементарный 100–120 giờ, FSI tiếng Nga ~1 100 giờ) nhân
   hệ số 1,5 do dự án chọn — chi tiết ở `docs/CURRICULUM.md`. Còn mở: (a) văn bản gốc của chuẩn ТРКИ về số giờ từng
   cấp; (b) trang FSI trên state.gov (agent chỉ đọc qua nguồn thứ cấp); (c) chủ dự án có đồng ý hệ số 1,5 không.
5. **Giấy phép nội dung tự soạn.** Đề xuất CC BY-SA 4.0 (tương thích với dữ liệu OpenCorpora CC BY-SA mà bảng dạng
   từ dẫn xuất). Chủ dự án chọn giấy phép nào? Mã nguồn đang là MIT (file LICENSE có sẵn).
6. **Người duyệt nội dung.** Toàn bộ 157 đơn vị nội dung đang `reviewed: false`. Ai sẽ duyệt (giáo viên / người bản
   ngữ)? Quy trình: mở `#/admin/review`, đánh dấu, xuất file, chạy `npm run apply:review -- <file>`.
7. **Triển khai.** Cần chủ dự án: bật GitHub Pages (Source: GitHub Actions); tạo bucket Yandex Object Storage,
   service account và thêm secrets `YC_ACCESS_KEY_ID`, `YC_SECRET_ACCESS_KEY`, biến `YC_BUCKET` vào environment
   `yandex` (hướng dẫn: `docs/DEPLOY.md`). Agent không có quyền làm các bước này.
8. **Tên miền.** Có dùng tên miền riêng (ví dụ một tên miền .ru cho bản Yandex) không?
9. **Font chữ viết tay Kirin.** Chưa tìm được font chữ viết tay tiếng Nga (kiểu chữ viết thường dạy ở trường) có
   giấy phép OFL/CC rõ ràng. Nếu chủ dự án biết font phù hợp (hoặc muốn tự vẽ bộ chữ mẫu SVG), phần chữ viết tay ở
   A0-06 sẽ được bổ sung hình minh hoạ; hiện mô tả bằng lời.
10. **Từ trong test xếp lớp.** 43 từ A1 và 34 từ A2 dùng trong ngân hàng câu hỏi xếp lớp đang nằm ở
    `content/lexicon/`; chúng sẽ được chuyển vào các Unit A1 (PR 2b) và A2 (Giai đoạn 3). Chủ dự án có muốn người
    duyệt kiểm ngân hàng câu hỏi xếp lớp trước khi phát hành không?
11. **Cần người bản ngữ nghe duyệt audio A0–A1 trước khi giới thiệu rộng rãi.** Toàn bộ audio hiện do máy đọc
    (Silero, giọng nữ kseniya và xenia). Văn bản đã có đủ trọng âm và ё (được kiểm tra tự động), nhưng giọng máy vẫn có thể đọc
    sai âm hoặc ngữ điệu, nhất là ở từ đơn và câu hỏi. Đề nghị: một người bản ngữ (lý tưởng là giáo viên tiếng Nga)
    nghe toàn bộ audio A0–A1 ở trang `#/admin/audio`, đánh dấu lỗi và xuất file; các đoạn sai được sửa hoặc thay
    bằng bản thu người thật theo `docs/RECORDING-GUIDE.md` (cần giấy đồng ý của người thu). Chủ dự án có tìm được
    người nghe duyệt / người thu âm (nên có một giọng nữ) không?
12. **Ngưỡng đạt của bài thi thử (`content/exam/a1.json`, `passPercent: 66`).** Đặt 66% cho mỗi phần theo mô tả
    ngưỡng đạt ТРКИ thường được nhắc tới (khoảng hai phần ba số điểm mỗi phân môn). Chưa đối chiếu được với văn bản
    chính thức hiện hành của Bộ Giáo dục Nga, nên con số này chỉ là ước lượng và có thể chỉnh trong file. Bài thi thử
    là đề tự soạn theo cấu trúc năm phần, ngắn hơn đề thật; chủ dự án có muốn bổ sung số câu cho sát thời lượng thi
    thật không?
13. **Nguồn văn bản truyện Толсто́й cho thư viện đọc A2** (`docs/PLAN-A2.md` mục 5, 9). Các câu khác của kế hoạch A2 đã
    được duyệt (DECISIONS mục 37). Còn câu này: mạng phiên làm việc không mở được ru.wikisource.org hay archive.org;
    chủ dự án chọn cho phép một host, hay thay 3 truyện bằng truyện tự soạn. Cần trả lời trước PR 3a-7.
