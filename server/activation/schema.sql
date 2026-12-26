-- Máy chủ kích hoạt mã mời (DECISIONS mục 63). Chỉ lưu đúng bốn trường; không IP, không tên, không ghi chú.
CREATE TABLE IF NOT EXISTS codes (
  id TEXT PRIMARY KEY,        -- mã định danh ngẫu nhiên của mã mời (12 ký tự hex)
  device TEXT,                -- mã thiết bị ngẫu nhiên (22 ký tự), NULL = chưa gắn / đã gỡ khoá
  activated_at INTEGER,       -- thời điểm kích hoạt (ms)
  revoked_at INTEGER          -- thời điểm thu hồi (ms), NULL = chưa thu hồi
);
