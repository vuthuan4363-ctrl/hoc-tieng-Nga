# Hướng dẫn quản lý (cho người không biết code)

Tài liệu này dành cho chủ dự án: cấp mã mời, bật bộ đếm ẩn danh, nhận góp ý, xem số liệu.
Lý do và giới hạn kỹ thuật ở `docs/DECISIONS.md` mục 59 (mã mời), 60 (bộ đếm), 61 (góp ý).

> **Mã mời chỉ là rào nhẹ.** Web là trang tĩnh và repo đang công khai, nên người rành kỹ thuật vẫn có thể vượt
> qua (sửa bộ nhớ trình duyệt, đọc mã nguồn, tải thẳng file bài học). Rào này chỉ để người vô tình có link không
> vào học được.

---

## 1. Mã mời

### 1.1 Cách nhanh nhất: nhắn cho Claude

Trong một phiên Claude Code với repo này, bạn chỉ cần nhắn, ví dụ:

- «tạo 5 mã mời cho lớp K12»
- «tạo 1 mã mời cho chị Lan, hết hạn 30/6/2027»
- «thu hồi mã …WXYZ» (4 ký tự cuối) hoặc «thu hồi mã NGA-7K3P-Q9WX»
- «liệt kê mã mời»

Claude sẽ:

1. chạy lệnh ở mục 1.2;
2. gửi bạn **mã và link mời ngay trong chat**. Link mời dạng `https://…/#/invite/NGA-7K3P-Q9WX`; người nhận bấm
   là mã được điền sẵn;
3. commit file `public/config/invites.json` (chỉ có bản băm, không có mã) và mở pull request.

**Mã mới chỉ dùng được sau khi bạn gộp (merge) pull request và web được triển khai lại** (GitHub Actions tự làm,
khoảng vài phút). Mã bị thu hồi cũng chỉ hết tác dụng sau bước này.

Claude **không lưu mã ở đâu khác**. Bạn tự lưu mã ở nơi an toàn: ghi chú điện thoại, bảng tính riêng…
Ghi chú kèm mã («lớp K12», «chị Lan») chỉ nằm trong file `.invites.local.json` trên máy chạy lệnh. File này không
bao giờ được đưa lên GitHub, và mất khi phiên Claude trên đám mây kết thúc.

### 1.2 Tự chạy lệnh (nếu bạn có máy đã cài Node.js)

```bash
npm run invite:new -- --note "lớp K12" --count 5
```

```bash
npm run invite:new -- --note "chị Lan" --expires 2027-06-30
```

```bash
npm run invite:list
```

```bash
npm run invite:revoke -- WXYZ
```

- `--note`: ghi chú để bạn nhớ mã cho ai (chỉ lưu trên máy bạn).
- `--expires`: ngày hết hạn dạng NĂM-THÁNG-NGÀY. Hết hạn lúc 23:59 ngày đó, giờ Việt Nam. Bỏ trống = không hết hạn.
- `--count`: số mã cần tạo (1–100).
- `invite:revoke` nhận mã đầy đủ, 4 ký tự cuối (chỉ trên máy đã tạo mã) hoặc mã nhận dạng như `i3f9a1c` (xem
  bằng `invite:list`).

Sau đó commit `public/config/invites.json`, đưa lên GitHub và gộp vào nhánh `main`.

### 1.3 Người học sẽ thấy gì

- Lần đầu mở web: màn hình «Nhập mã mời». Nhập đúng thì vào học, lần sau vào thẳng, kể cả khi không có mạng.
- Nhập sai: báo nhẹ nhàng. Sai 5 lần liên tiếp thì phải chờ 30 giây (thời gian chờ tăng dần, tối đa 15 phút).
- Mã hết hạn hoặc bị thu hồi: lần sau mở web (khi có mạng), trình duyệt đó phải nhập mã mới. **Tiến độ học vẫn
  giữ nguyên.**
- Chuyển máy bằng QR hoặc file sao lưu vẫn chạy như cũ. Máy mới cũng phải nhập mã (dùng lại mã cũ được nếu mã
  còn hiệu lực).
- Dòng «Chưa có mã? Liên hệ người quản lý: …» chỉ hiện khi bạn điền `contact` (mục 2).

---

## 2. File cấu hình `public/config/site.json`

Sửa trực tiếp trên GitHub: mở file → bấm biểu tượng bút chì → sửa → «Commit changes».
Web đọc file này mỗi lần mở, nên **không cần build lại**, chỉ cần chờ triển khai xong.

```json
{
  "contact": "",
  "feedbackEmail": "",
  "githubRepo": "vuthuan4363-ctrl/hoc-tieng-Nga",
  "siteUrls": ["https://vuthuan4363-ctrl.github.io/hoc-tieng-Nga/"],
  "analytics": {
    "provider": "umami",
    "websiteId": "",
    "host": "",
    "disabledHosts": ["yandexcloud.net"]
  }
}
```

| Mục                                     | Ý nghĩa                                                                  | Để trống thì                      |
| --------------------------------------- | ------------------------------------------------------------------------ | --------------------------------- |
| `contact`                               | Email hoặc link (bắt đầu bằng `https://`) để người chưa có mã liên hệ    | Ẩn dòng «Chưa có mã?»             |
| `feedbackEmail`                         | Email nhận góp ý                                                         | Ẩn nút «Gửi qua email»            |
| `githubRepo`                            | Repo nhận góp ý dạng Issue (`tên-tài-khoản/tên-repo`)                    | Ẩn nút «Gửi qua GitHub»           |
| `siteUrls`                              | Địa chỉ các bản web, dùng để in link mời. Thêm địa chỉ bản Yandex khi có | Link mời chỉ in phần `#/invite/…` |
| `analytics.websiteId`, `analytics.host` | Mã site và máy chủ Umami (mục 3)                                         | Không hỏi, không đếm gì           |
| `analytics.disabledHosts`               | Tên miền luôn tắt bộ đếm (mặc định: bản đặt tại Nga)                     | —                                 |

Email để trống: bạn tự điền khi muốn.

---

## 3. Bộ đếm ẩn danh (Umami Cloud)

Đã chọn **Umami Cloud, vùng EU** (so sánh với GoatCounter, Plausible, Cloudflare ở DECISIONS mục 60). Bạn tự tạo
tài khoản; Claude không tạo giúp. Giao diện và gói giá của Umami có thể thay đổi: kiểm tra lại giới hạn gói miễn phí
khi đăng ký.

1. Vào trang Umami (umami.is), chọn dùng **Umami Cloud** và đăng ký.
2. Khi được hỏi vùng lưu dữ liệu (data region), chọn **EU**.
3. Chọn gói miễn phí (Hobby).
4. Thêm website mới:
   - tên: «Học tiếng Nga»;
   - tên miền: `vuthuan4363-ctrl.github.io`.
5. Mở phần cài đặt của website, sao chép **Website ID** (chuỗi dạng `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`).
6. Tìm địa chỉ máy chủ nhận số liệu:
   - Trong đoạn mã theo dõi (tracking code) Umami đưa cho bạn có dòng `src="https://…/script.js"`. Phần
     `https://…` trước `/script.js` chính là `host`. Ví dụ: `https://cloud.umami.is` hoặc
     `https://gateway.umami.is` tuỳ thời điểm.
   - **Không** dán đoạn mã đó vào web: app tự gửi số liệu, không tải script ngoài.
7. Điền vào `public/config/site.json`:
   ```json
   "analytics": { "provider": "umami", "websiteId": "<Website ID>", "host": "https://<máy chủ>", "disabledHosts": ["yandexcloud.net"] }
   ```
8. Commit. Sau khi web triển khai lại, người học sẽ được hỏi «Đồng ý / Không» một lần.
9. Kiểm tra:
   - mở web trên điện thoại, bấm «Đồng ý», mở vài trang;
   - sau khoảng một phút, xem bảng điều khiển Umami có lượt xem mới.

Bộ đếm luôn tắt (không hỏi, không gửi) khi:

- múi giờ hoặc ngôn ngữ của trình duyệt thuộc Nga;
- trình duyệt bật «Do Not Track» hoặc «Global Privacy Control»;
- web chạy ở tên miền trong `disabledHosts`.

Muốn tắt hẳn bộ đếm: xoá `websiteId` (để `""`) rồi commit.

## 4. Xem và đọc số liệu

Trang ẩn `#/admin/stats` trên web (ví dụ `https://vuthuan4363-ctrl.github.io/hoc-tieng-Nga/#/admin/stats`) có:

- trạng thái bộ đếm;
- danh sách sự kiện;
- cách đọc.

Tóm tắt:

- **Tổng quan** trên Umami: lượt xem, trang xem nhiều, nguồn giới thiệu, quốc gia, thiết bị, hệ điều hành, trình
  duyệt, cỡ màn hình, ngôn ngữ.
- **Events → «Bỏ dở phần Unit»**, xem theo `unit` và `phan`: so với «Bắt đầu phần Unit». Phần nào bỏ dở nhiều thì
  có thể quá dài, khó hoặc lỗi.
- **«Câu làm sai»** theo `cau`: mã câu như `a1-03.ex12`. Câu sai nhiều có thể đề chưa rõ hoặc thiếu đáp án chấp
  nhận được.
- **«Xong test xếp lớp»** theo `cap`: người học mới đang ở cấp nào.
- **«Chọn mục tiêu»** theo `lo_trinh`, `so_thang`.
- **«Lỗi audio», «Lỗi trang»** theo `trinh_duyet`, `thiet_bi`.

Số liệu chỉ gồm người đã đồng ý, và không gắn với người nào: không xem được tiến độ của riêng ai.

## 5. Góp ý

- Người học bấm «Góp ý» ở trang Thêm hoặc cuối mỗi Unit, chọn loại, viết nội dung.
- «Gửi qua GitHub» mở trang tạo Issue đã điền sẵn trong repo `githubRepo`. Bạn nhận thông báo Issue mới như mọi
  Issue khác. Người gửi cần tài khoản GitHub, và Issue là công khai.
- «Gửi qua email» (khi bạn điền `feedbackEmail`) mở ứng dụng thư của người học với tiêu đề và nội dung điền sẵn.
- Mỗi góp ý tự kèm mã Unit (nếu có) và phiên bản app, để bạn biết lỗi ở đâu.
