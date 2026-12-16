# Tiến độ dự án

## Trạng thái: Giai đoạn 1 (Nền móng) — xong phần mã nguồn, chờ duyệt và chờ chủ dự án bật triển khai

Cập nhật: 2026-12-16.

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
