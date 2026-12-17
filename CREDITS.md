# Ghi công và giấy phép

Mọi thành phần bên thứ ba được dùng trong dự án, kèm giấy phép. Thành phần nào chưa rõ giấy phép thì **không dùng**.
Thông tin giấy phép thư viện npm lấy từ trường `license` trong `package.json` của chính gói đã cài
(kiểm tra lại bằng `npm ls` / `node -p "require('<gói>/package.json').license"` khi nâng cấp).

## 1. Nội dung học

| Thành phần                                                                | Nguồn                                                                                     | Giấy phép                                                           |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Bài học, hội thoại, câu ví dụ, bài tập, giải thích, bảng tra (`content/`) | Soạn mới cho dự án, có sự hỗ trợ của AI; **chưa có người duyệt** (`reviewed: false`)      | Đề xuất CC BY-SA 4.0 — chờ chủ dự án xác nhận (`docs/QUESTIONS.md`) |
| Danh sách chủ điểm, khung ngữ pháp theo cấp                               | Tham khảo khung CEFR và cấu trúc kỳ thi ТРКИ; **không** chép nội dung, bài thi hay đáp án | —                                                                   |

Không dùng nội dung, audio, hình ảnh hay đáp án của bất kỳ giáo trình có bản quyền nào.

## 2. Dữ liệu ngôn ngữ (dùng lúc build)

| Thành phần                                                                                | Dùng cho                                                                                                                                 | Giấy phép                                                                       |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [pymorphy3](https://github.com/no-plagiarism/pymorphy3) 2.0.6                             | Phân tích hình thái lúc build: bảng dạng từ → từ gốc, kiểm tra chéo bảng chia trong nội dung                                             | MIT                                                                             |
| [pymorphy3-dicts-ru](https://github.com/no-plagiarism/pymorphy3-dicts) 2.4.417150.4580142 | Gói từ điển tiếng Nga cho pymorphy3                                                                                                      | Gói: MIT; dữ liệu từ điển lấy từ OpenCorpora                                    |
| [OpenCorpora](https://opencorpora.org) — từ điển hình thái                                | Nguồn dữ liệu của pymorphy3-dicts-ru. Kết quả phân tích được lưu trong `content/_generated/morph.json` và `public/data/<cấp>/morph.json` | CC BY-SA (ghi công OpenCorpora; dữ liệu dẫn xuất phân phối theo cùng điều kiện) |
| DAWG2-Python 0.9.0                                                                        | Thư viện đọc từ điển của pymorphy3                                                                                                       | MIT                                                                             |

Ghi công theo yêu cầu CC BY-SA: «Dữ liệu hình thái: © OpenCorpora, CC BY-SA». Dòng này cũng xuất hiện ở trang
«Giới thiệu & bản quyền» trong ứng dụng.

## 3. Giọng đọc và công cụ TTS (dùng lúc build)

Audio trong `public/audio/` được sinh sẵn lúc build bằng Piper, chạy offline. Ứng dụng chỉ phát file mp3 đã đóng gói;
nếu thiếu file thì dùng Web Speech API của trình duyệt (không gọi mạng từ phía ứng dụng).

| Thành phần                                                                      | Dùng cho                                                              | Giấy phép                                                                                                                                                                    |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Piper](https://github.com/OHF-Voice/piper1-gpl) (`piper-tts` 1.9.2)            | Công cụ tổng hợp giọng nói lúc build. **Không** đóng gói vào ứng dụng | GPL-3.0-or-later (chỉ là công cụ; file âm thanh đầu ra không phải mã dẫn xuất)                                                                                               |
| onnxruntime 1.32.0                                                              | Chạy mô hình Piper lúc build                                          | MIT                                                                                                                                                                          |
| Giọng `ru_RU-denis-medium`                                                      | Giọng nam 1 (mặc định, lời dẫn, nhân vật nam)                         | Dữ liệu huấn luyện: CC0 ([OHF-Voice/voice-datasets](https://github.com/OHF-Voice/voice-datasets)); tinh chỉnh từ mô hình gốc `rdh` (dữ liệu CC0) — theo MODEL_CARD của giọng |
| Giọng `ru_RU-dmitri-medium`                                                     | Giọng nam 2 (nhân vật thứ hai trong hội thoại)                        | Dữ liệu huấn luyện: CC0 ([OHF-Voice/voice-datasets](https://github.com/OHF-Voice/voice-datasets)); tinh chỉnh từ mô hình gốc `hifi_tts_92` — xem ghi chú dưới                |
| Kho mô hình [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices) | Nơi tải hai giọng trên                                                | MIT (giấy phép của kho)                                                                                                                                                      |

Ghi chú:

- Giọng `irina` (giấy phép không rõ) và `ruslan` (CC BY-NC-SA — cấm dùng thương mại) **không** được dùng.
- Hiện chưa có giọng **nữ** tiếng Nga nào trong piper-voices có giấy phép rõ ràng cho phép phân phối → hội thoại tạm dùng hai giọng nam. Xem `docs/QUESTIONS.md`.
- `dmitri` tinh chỉnh từ mô hình gốc huấn luyện trên bộ Hi-Fi TTS (người đọc số 92). Giấy phép của bộ dữ liệu gốc đó
  cần được chủ dự án xác minh thêm trước khi phát hành chính thức (`docs/QUESTIONS.md`). Nếu không đạt, chỉ cần chạy
  lại `npm run build:audio` với một giọng.

### Giọng người thật

Bản thu người thật (`public/audio/human/`) được dùng thay cho giọng máy khi có. Mỗi người thu phải ký giấy đồng ý và
được ghi trong `content/audio/human.json` (xem `docs/RECORDING-GUIDE.md`). **Hiện chưa có bản thu người thật nào.**

## 4. Phông chữ

| Thành phần                                                                                                              | Dùng cho                                        | Giấy phép                                          |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------- |
| Montserrat 5.3.1 (gói `@fontsource/montserrat`; 700/800: latin, latin-ext, cyrillic, vietnamese; 400/500/600: cyrillic) | Tiêu đề, số lớn, logo; chữ Kirin trong nội dung | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) |
| Manrope bản biến thiên 5.3.2 (gói `@fontsource-variable/manrope`; latin, latin-ext, vietnamese; trục độ đậm)            | Chữ thân Latin/Việt, nút, giao diện             | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) |
| Noto Sans 5.3.1 (gói `@fontsource/noto-sans`; latin-ext; 400/700)                                                       | Dự phòng cho ký hiệu IPA                        | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) |

## 5. Thư viện chạy trong ứng dụng (đóng gói vào bản build)

| Gói                                                                           | Phiên bản | Giấy phép     |
| ----------------------------------------------------------------------------- | --------- | ------------- |
| preact                                                                        | 10.29.8   | MIT           |
| idb                                                                           | 8.0.4     | ISC           |
| ts-fsrs (thuật toán FSRS)                                                     | 5.4.2     | MIT           |
| qrcode-generator                                                              | 2.0.4     | MIT           |
| lucide-preact (biểu tượng)                                                    | 1.93.0    | ISC           |
| workbox-window (qua vite-plugin-pwa)                                          | 7.4.1     | MIT           |
| Hàm băm cyrb53 (`src/lib/hash.ts`, viết lại theo thuật toán công bố của bryc) | —         | Public domain |

## 6. Công cụ phát triển (không đóng gói)

| Gói                                                             | Phiên bản | Giấy phép                           |
| --------------------------------------------------------------- | --------- | ----------------------------------- |
| vite                                                            | 8.4.4     | MIT                                 |
| @preact/preset-vite                                             | 2.10.6    | MIT                                 |
| vite-plugin-pwa                                                 | 2.0.0     | MIT                                 |
| typescript                                                      | 6.0.3     | Apache-2.0                          |
| zod (schema nội dung, chỉ lúc build)                            | 4.6.7     | MIT                                 |
| tsx                                                             | 4.23.16   | MIT                                 |
| vitest                                                          | 5.1.2     | MIT                                 |
| fake-indexeddb                                                  | 6.2.9     | Apache-2.0                          |
| happy-dom                                                       | 21.0.4    | MIT                                 |
| @playwright/test                                                | 1.63.0    | Apache-2.0                          |
| axe-core, @axe-core/playwright                                  | 4.14.1    | MPL-2.0                             |
| lighthouse                                                      | 13.8.0    | Apache-2.0                          |
| chrome-launcher                                                 | 1.2.3     | Apache-2.0                          |
| eslint                                                          | 10.17.0   | MIT                                 |
| prettier                                                        | 3.10.3    | MIT                                 |
| ffmpeg (libmp3lame) — mã hoá mp3 lúc build, cài từ hệ điều hành | —         | LGPL/GPL (công cụ, không phân phối) |
