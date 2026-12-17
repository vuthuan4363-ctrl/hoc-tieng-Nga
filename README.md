# Học tiếng Nga — tự học từ A0 đến C2

Web app tự học tiếng Nga cho người Việt, từ lúc chưa biết chữ Kirin đến trình độ gần bản ngữ, bám khung CEFR và kỳ
thi ТРКИ/TORFL. Giải thích bằng tiếng Việt, có so sánh với tiếng Việt.

- **Trang tĩnh**, chạy hoàn toàn trong trình duyệt, **không gọi tên miền ngoài** → dùng được ở Việt Nam và Nga không
  cần VPN. Cài được lên màn hình chính (PWA), **học offline** sau lần tải đầu.
- **Không tài khoản, không thu thập dữ liệu.** Tiến độ lưu trong IndexedDB; sao lưu/nhập file `.json`, mã QR chuyển máy.
- Bài học 11 phần, 16 dạng bài tập, ôn tập ngắt quãng FSRS, sổ lỗi sai, tra từ bằng một chạm, bàn phím ЙЦУКЕН ảo và
  gõ chuyển tự, audio sinh sẵn (Silero TTS, giọng nữ), ghi âm so sánh dạng sóng.

## Phát triển

Cần Node ≥ 20.

```bash
npm ci
npm run dev            # biên dịch nội dung rồi chạy Vite ở http://localhost:5173
```

```bash
npm run check          # lint, format, typecheck, validate:content, unit test
npm run build          # bản build tĩnh trong dist/
npm run test:e2e       # Playwright 375px + 1280px (chạy sau build)
npm run size           # JS lần tải đầu < 200 KB gzip
npm run lighthouse     # Lighthouse điện thoại ≥ 90 cả bốn mục
```

Soạn nội dung: [`docs/CONTENT-GUIDE.md`](docs/CONTENT-GUIDE.md). Triển khai: [`docs/DEPLOY.md`](docs/DEPLOY.md).
Quyết định kỹ thuật: [`docs/DECISIONS.md`](docs/DECISIONS.md). Chương trình: [`docs/CURRICULUM.md`](docs/CURRICULUM.md).
Tiến độ dự án: [`docs/PROGRESS.md`](docs/PROGRESS.md).

## Giấy phép

Mã nguồn: MIT ([LICENSE](LICENSE)). Nội dung tự soạn trong `content/`: đề xuất CC BY-SA 4.0, chờ chủ dự án xác nhận.
Nguồn dữ liệu, phông chữ, giọng đọc, thư viện: [CREDITS.md](CREDITS.md).
