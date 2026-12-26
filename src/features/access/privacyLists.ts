/** Danh sách dữ liệu được đếm / không bao giờ gửi: dùng chung cho màn hình hỏi đồng ý và trang Quyền riêng tư. */
export const COUNTED = [
  'Trang đã mở (ví dụ «Unit A1-03, phần Từ mới»), không kèm nội dung tìm kiếm hay ô nhập.',
  'Trang giới thiệu bạn tới (chỉ tên miền), quốc gia (máy chủ đếm suy ra từ địa chỉ IP rồi bỏ IP).',
  'Loại thiết bị, hệ điều hành, trình duyệt, cỡ màn hình, ngôn ngữ trình duyệt; mở trong trình duyệt hay đã cài như app.',
  'Nhập mã mời thành công (không gửi mã).',
  'Hoàn thành test xếp lớp (cấp được xếp); chọn mục tiêu (cấp đầu → cấp đích, số tháng).',
  'Bắt đầu, hoàn thành hoặc bỏ dở từng phần của Unit.',
  'Mã câu bài tập làm sai (ví dụ «a1-03.ex12»), không gửi câu bạn đã gõ.',
  'Trò chơi đã chơi; bật chấm phát âm, đổi bàn phím Nga, dùng «Nghe liên tục».',
  'Lỗi phát audio hoặc lỗi trang (loại lỗi, loại máy, trình duyệt).',
];

export const NEVER_SENT = [
  'Nội dung bạn gõ, bản ghi âm giọng nói.',
  'Tiến độ học của riêng bạn, điểm số theo từng người.',
  'Mã mời, tên, email hay bất kỳ mã định danh lâu dài nào. App không đặt cookie.',
];
