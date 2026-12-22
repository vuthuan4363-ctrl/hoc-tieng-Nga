# Quy chuẩn thiết kế giao diện

> Dành cho agent: đây là hướng thiết kế đã được chủ dự án chọn. Bản mẫu trực quan nằm ở
> `docs/design/mockup.html` (mở bằng trình duyệt để xem). Làm lại giao diện hiện có theo đúng
> tài liệu này. Bản mẫu dùng Google Fonts chỉ để xem trước; trong app **phải tự host font** (mục 2.2).

## 1. Tinh thần thiết kế

- **Hiện đại, sáng sủa, thân thiện**: như một app học ngôn ngữ thương mại tốt, không giống trang tài liệu.
- **Mỗi màn hình có một việc chính** và một nút chính nổi bật. Người học luôn biết bấm vào đâu tiếp theo.
- **Có bản sắc Nga** nhưng tiết chế: màu xanh cô-ban và đỏ, chữ Я trong logo, minh hoạ mái vòm theo phong cách phẳng.
  Không dùng cờ, quốc huy, hay biểu tượng chính trị.
- **Khen thưởng rõ ràng**: đúng thì xanh lá và có lời giải thích; sai thì nhẹ nhàng, chỉ ra chỗ sai, không gây áp lực.

## 2. Design tokens

Khai báo toàn bộ bằng CSS custom properties trong `src/styles/tokens.css`, có bản sáng và bản tối
(dùng `light-dark()` hoặc `[data-theme]`). Không viết mã màu trực tiếp trong component.

### 2.1 Màu

| Token | Sáng | Tối | Dùng cho |
|---|---|---|---|
| `--bg` | `#F4F6FB` | `#0D111D` | nền app |
| `--card` | `#FFFFFF` | `#161C2D` | thẻ, ô chọn |
| `--ink` | `#111726` | `#EEF1F8` | chữ chính |
| `--mute` | `#5B6478` | `#9AA3B8` | chữ phụ |
| `--line` | `#E3E7F0` | `#262E45` | viền |
| `--pri` | `#2D4BE0` | `#6F86FF` | màu chính: nút, liên kết, trạng thái đang chọn |
| `--pri-soft` | `#E8ECFF` | `#1E2750` | nền nhạt của màu chính |
| `--red` | `#E63946` | `#E63946` | điểm nhấn trang trí (chấm logo, minh hoạ), **không dùng cho chữ** |
| `--red-ink` | `#C1121F` | `#FF7A84` | chữ màu đỏ (cảnh báo, tim) |
| `--gold` | `#FFC23D` | `#FFC23D` | XP, chuỗi ngày, ngày đã học |
| `--gold-soft` | `#FFF4D6` | `#3A3118` | hộp thông báo lộ trình |
| `--ok` | `#11895A` | `#4DD69B` | đúng, hoàn thành |
| `--ok-soft` | `#E2F7EE` | `#143327` | nền phản hồi đúng |
| `--bad` | `#C1121F` | `#FF7A84` | sai |
| `--bad-soft` | `#FDE7E9` | `#3A1A1E` | nền phản hồi sai |

Mọi cặp chữ/nền phải đạt **WCAG AA** (≥ 4.5:1 cho chữ thường, ≥ 3:1 cho chữ lớn và thành phần giao diện).
Viết một test tự động kiểm tra độ tương phản của các cặp token chính.

**Màu nhấn theo cấp** (đặt bằng `data-level="a0"`… trên phần tử bọc; mặc định `--lvl` = `--pri`). Dùng cho nhãn cấp,
dải màu thẻ cấp ở Lộ trình, biểu tượng Unit đang mở, phần đang học ở thanh 11 phần, viền minh hoạ Unit. Chữ trên màu
nhấn dùng `--on-lvl` (trắng ở chế độ sáng, `#0D111D` ở chế độ tối). Mọi cặp được `tests/unit/contrast.test.ts` kiểm tra.

| Cấp | `--lvl-*` sáng | nền nhạt sáng | `--lvl-*` tối | nền nhạt tối |
|---|---|---|---|---|
| A0 | `#0B6E78` (xanh mòng két) | `#DEF3F4` | `#4FD1DB` | `#12343A` |
| A1 | `#2D4BE0` (xanh cô-ban) | `#E8ECFF` | `#8196FF` | `#1B2349` |
| A2 | `#0B7A4F` (xanh lá) | `#E2F7EE` | `#4DD69B` | `#143327` |
| B1 | `#8A5A00` (hổ phách) | `#FFF1D6` | `#F2C45C` | `#3A3118` |
| B2 | `#6A3BD1` (tím) | `#EFE8FF` | `#B49BFF` | `#2A2050` |
| C1 | `#B0215A` (hồng đậm) | `#FDE6EF` | `#FF8FB8` | `#3B1A29` |
| C2 | `#1B2B8F` (chàm) | `#E3E6F7` | `#A9B6FF` | `#20264A` |

### 2.2 Chữ

- **Tiêu đề**: Montserrat 700 (thẻ hero và số liệu lớn được dùng 800), `letter-spacing: -0.02em`, `line-height: 1.1`.
  Token: `--font-head`, `--head-weight`, `--head-weight-hero`, `--head-letter`, `--head-lh`.
- **Nội dung**: Manrope 400–600 cho chữ Latin và chữ Việt.
- **Chữ Kirin trong nội dung**: Manrope **không có** ký tự dấu trọng âm U+0301 và không có điểm neo dấu cho nguyên âm
  Kirin, nên trình duyệt ghép dấu lệch hoặc làm chữ rộng ra. Vì vậy subset `cyrillic` của Manrope không được nạp;
  chữ Kirin trong nội dung rơi về Montserrat 400/500/600 (đặt dấu đúng trên mọi nguyên âm, chữ thường và chữ hoa).
- Tự host bằng `@fontsource/montserrat` (700/800: subset `latin`, `latin-ext`, `cyrillic`, `vietnamese`;
  400–600: chỉ `cyrillic`) và `@fontsource-variable/manrope` (`latin`, `latin-ext`, `vietnamese`); Noto Sans
  `latin-ext` làm dự phòng cho ký hiệu IPA. Định dạng woff2, `font-display: swap`. Giấy phép OFL ghi trong `CREDITS.md`.
- **Chế độ font dễ đọc**: tiêu đề dùng cùng font nội dung, bỏ khoảng chữ âm, `line-height` 1.3.
- **Kiểm tra dấu trọng âm**: `tests/e2e/fonts.spec.ts` chụp từng nguyên âm có và không có U+0301 ở tiêu đề (700, 800)
  và nội dung (400, 600), phân tích điểm ảnh: chữ không được rộng ra, dấu phải nằm trên đỉnh chữ và căn giữa trong
  phạm vi nét chữ. Thêm một ảnh mẫu («Моя́ семья́», «А́нна и Ю́рий»…) so với ảnh gốc.
- Cỡ chữ: tiêu đề trang `clamp(26px, 3.4vw, 38px)`; tiêu đề thẻ 17px; nội dung 16px; chữ phụ 13–14px (không nhỏ hơn 13px).
  **Câu tiếng Nga trong bài tập: 20–22px**, đậm, line-height 1.7 để dấu trọng âm không chạm dòng trên.

### 2.3 Khoảng cách, bo góc, đổ bóng

- Thang khoảng cách 4px: 4, 8, 12, 16, 20, 24, 32, 40.
- Bo góc: thẻ lớn 24px, nút và ô chọn 14–16px, chip 999px, khung điện thoại trong mockup 40px.
- Đổ bóng thẻ: `0 1px 2px rgba(17,23,38,.04), 0 8px 24px -12px rgba(17,23,38,.12)`; ở chế độ tối giảm còn viền.
- **Nút chính kiểu "nổi"**: có bóng đặc 4px phía dưới (`box-shadow: 0 4px 0 <màu đậm hơn>`), khi nhấn thì dịch xuống 2px.

### 2.4 Chuyển động

- Thời lượng 150–250ms, easing `cubic-bezier(.2,.8,.2,1)`.
- Hiệu ứng khi trả lời đúng: thẻ phản hồi trượt lên từ đáy, thanh tiến độ chạy tới, biểu tượng «Đúng rồi» bật nhẹ.
- Hoàn thành bài (bài tập, kiểm tra, trò chơi) đạt yêu cầu: cúp bật lên và một chùm chấm nhỏ toả ra (khoảng 0,5 giây,
  component `Burst`). Chỉ trang trí, `aria-hidden`.
- Tắt mọi chuyển động khi `prefers-reduced-motion: reduce` (chùm chấm ẩn hẳn).

## 3. Bố cục

- **Điện thoại (< 860px)**: một cột. Thanh trên chỉ có logo, chuỗi ngày, XP. **Thanh điều hướng ở đáy màn hình**
  gồm 5 mục: Hôm nay, Lộ trình, Ôn tập, Trò chơi, Từ điển. Có tôn trọng `safe-area-inset-bottom`.
- **Máy tính (≥ 960px)**: lưới **2 cột** tỉ lệ khoảng 1.65 : 1, rộng tối đa 1200px.
  Cột trái là việc chính (bài tiếp theo, mục tiêu ngày, ôn tập); cột phải là thông tin hỗ trợ (lộ trình, từ của ngày).
  Thanh điều hướng dạng các nút bo tròn ở giữa thanh trên, mục đang chọn có nền `--pri-soft`.
- **Màn hình bài tập**: toàn màn hình, không có thanh điều hướng. Trên cùng là nút thoát, thanh tiến độ và số tim (nếu dùng);
  nút chính cố định ở đáy, rộng hết bề ngang. Trên máy tính, nội dung bài tập rộng tối đa 640px, căn giữa.
- Mọi thứ phải dùng được khi phóng chữ 200% và ở bề ngang 360px mà không cuộn ngang.

## 4. Thành phần chính (xem mockup)

| Thành phần | Mô tả |
|---|---|
| **Logo** | Ô vuông bo góc 12px màu `--pri`, chữ Я trắng font Montserrat 800 (icon PWA vẽ từ đường nét glyph Я, không cần font lúc chạy), chấm đỏ nhỏ ở góc trên bên phải. Xuất thêm `favicon.svg` và icon PWA 192/512px. |
| **Thẻ bài tiếp theo (hero)** | Nền `--pri`, chữ trắng. Trái: nhãn cấp/Unit, tên bài tiếng Nga (to), tên tiếng Việt, thanh các phần của bài (vàng là đã xong), nút trắng "Học tiếp". Phải: minh hoạ SVG. |
| **Vòng mục tiêu ngày** | Vòng tròn tiến độ (conic-gradient hoặc SVG) màu `--ok`, số phút ở giữa; dưới là 7 ô ngày trong tuần (vàng là đã học, viền nét đứt là hôm nay). |
| **Thẻ ôn tập** | Số thẻ đến hạn thật to màu `--pri`, ước tính số phút, nút "Ôn ngay", các chip phân loại. |
| **Lộ trình** | Danh sách mốc theo cấp, nối bằng đường dọc; mốc xong màu xanh lá, mốc hiện tại màu chính có quầng sáng. Hộp vàng nhạt cho biết đang đúng, chậm hay nhanh hơn tiến độ. |
| **Từ của ngày** | Từ tiếng Nga có trọng âm, nút nghe tròn, nghĩa, thông tin ngữ pháp, một câu ví dụ trong ô nền nhạt. |
| **Ô lựa chọn đáp án** | Cao ≥ 54px, viền 2px, bóng đặc 3px phía dưới, có số phím tắt 1–4. Các trạng thái: thường, đang chọn (`--pri`), đúng (`--ok`), sai (`--bad`), vô hiệu. Hỗ trợ phím 1–4 và Enter. |
| **Thẻ phản hồi** | Trượt lên từ đáy. Đúng: nền `--ok-soft`, tiêu đề "Chính xác!". Sai: nền `--bad-soft`, hiện đáp án đúng và giải thích. Một nút "Tiếp tục" cùng màu. |
| **Thẻ tra từ** | Hiện khi bấm vào một từ tiếng Nga bất kỳ: nền tối (`--ink`), từ gốc, từ loại, giống, số nhiều/cặp thể, nghĩa, nút "Nghe" và "+ Ôn tập". Đóng bằng Esc hoặc bấm ra ngoài. Quản lý focus đúng chuẩn. |
| **Bộ chọn dạng phân đoạn** | Dùng cho thời hạn, số phút mỗi ngày, mức độ: các ô bằng nhau, ô đang chọn viền và nền màu chính. Dùng `role="radiogroup"`. |
| **Hộp khả thi** | Nền `--gold-soft`. Ghi "Khả thi" hoặc "Chưa khả thi" kèm con số và các phương án điều chỉnh. |
| **Chip** | Chuỗi ngày (biểu tượng lửa), XP (biểu tượng ngôi sao), nhãn chủ đề. |

## 5. Minh hoạ và biểu tượng

- **Minh hoạ**: SVG phẳng tự vẽ, không dùng ảnh chụp. Hình đơn giản, có một hướng sáng, gradient hai màu gần nhau.
  Bộ minh hoạ nằm ở `src/components/illustrations/scenes.tsx`, tải lười một lần cho cả app: mái vòm (trang chủ),
  ba hình trò chơi và **một hình riêng cho mỗi Unit** (trường `art` trong `unit.json`; trong một cấp không Unit nào
  trùng hình). Hình Unit hiện ở đầu trang Unit (điện thoại: phía trên; máy tính: bên phải, viền dưới màu của cấp) và ở
  thẻ «Bài tiếp theo». Không vẽ cờ, chữ thập đỏ hay biểu tượng chính trị. Mỗi hình dưới 8 KB (có unit test).
  Tất cả là `aria-hidden` vì chỉ để trang trí.
- **Biểu tượng**: bộ Lucide (giấy phép ISC), import từng icon qua npm để tree-shake. Không dùng emoji làm biểu tượng.

## 6. Giọng văn trên giao diện

- Tiếng Việt tự nhiên, ngắn gọn, xưng "bạn".
- Khi sai: "Gần đúng rồi! Đuôi đúng phải là -у vì đây là cách 4." Không viết "Sai!".
- Con số luôn cụ thể: "Còn 8 phút", "24 thẻ đến hạn", "Dự kiến đạt B1 vào 12/2027".

## 7. Danh sách kiểm tra khi làm xong

- [ ] Trang chủ, bài học, bài tập, ôn tập, lộ trình, đặt mục tiêu, từ điển, cài đặt đều dùng token và thành phần ở trên.
- [ ] Ảnh chụp e2e ở 375px và 1280px, chế độ sáng và tối, đối chiếu với `docs/design/mockup.html`.
- [ ] Dấu trọng âm hiển thị đúng vị trí ở mọi cỡ chữ.
- [ ] axe-core không có lỗi serious hoặc critical; Lighthouse Accessibility ≥ 95.
- [ ] Vẫn không có request nào ra ngoài origin (font, icon, minh hoạ đều được đóng gói).
