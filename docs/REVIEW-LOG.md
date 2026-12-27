# Nhật ký duyệt mẫu

Theo dõi phần người đọc duyệt theo mẫu (PLAN-B1 mục 8.3; chủ dự án đã duyệt ở #42, câu 6).

## Cách làm

1. Mở `#/admin/review`, nhập tên hoặc biệt danh người duyệt **đồng ý công khai** (không ghi email hay số điện
   thoại), chọn chế độ **«Duyệt mẫu»**.
2. Chọn khối, đọc từng câu. Câu đúng: bấm «Câu đúng». Câu có lỗi: đánh dấu loại lỗi, ghi câu đúng nên viết thế nào
   vào ô ghi chú, bấm «Lưu lỗi». Kết quả lưu trên máy, không gửi đi đâu.
3. Bấm «Xuất file duyệt», gửi file cho người quản lý mã nguồn.
4. Người quản lý chạy `npm run apply:review -- review-….json`: kết quả gộp vào
   `content/verify/review-sample-results.json` và mỗi khối có thêm một dòng ở bảng dưới.
5. Sửa từng lỗi đã ghi, rồi commit.

## Mẫu và ngưỡng

- Cấu hình: `content/verify/review-blocks.json` (khối, hạt giống `seed`, tỉ lệ `rate`, ngưỡng).
- Vào mẫu, duyệt toàn bộ: Unit đầu mỗi khối, đề thi thử, câu bị máy đánh dấu (LanguageTool, kho câu, dịch ngược;
  kể cả chỗ đã ghi lý do bỏ qua nhưng còn `needsReview`).
- Còn lại: 15% câu, chọn bằng băm SHA-256 của «hạt giống:câu». Chọn lại được, và thêm câu mới không làm đổi mẫu của
  các câu cũ. Xem cỡ mẫu từng khối: `npx tsx scripts/verify/sample.ts`.
- **Lỗi nặng**: sai ngữ pháp, sai trọng âm, bản dịch sai nghĩa. «Không tự nhiên» là lỗi nhẹ, vẫn phải sửa nhưng không
  tính vào ngưỡng.
- Khối **đạt** khi mẫu có dưới **2 lỗi nặng trên 100 câu**. Vượt ngưỡng thì duyệt **toàn bộ** khối đó.
- Lỗi lặp lại thì thêm thành quy tắc mới trong `docs/CONTENT-GUIDE.md`.

## Hiện trạng

- 2026-12-27: chạy thử trên A2 (3b-0). Mẫu A2 có 523 câu trong 8 khối. **Chưa có người duyệt bản ngữ**. Người thân của chủ dự
  án ở Nga (người Việt) sẽ đọc mẫu khi có thể. Cho tới lúc đó, nội dung dựa vào kiểm chéo tự động (docs/VERIFY.md)
  và vẫn ở trạng thái `reviewed: false`.

## Nhật ký

Các cột lỗi đếm số câu có loại lỗi đó. Một câu có thể có nhiều loại lỗi.

| Ngày | Khối | Đã đọc / mẫu | Ngữ pháp | Tự nhiên | Trọng âm | Dịch sai nghĩa | Lỗi nặng / 100 câu | Quyết định | Người duyệt |
| ---- | ---- | ------------ | -------- | -------- | -------- | -------------- | ------------------ | ---------- | ----------- |
