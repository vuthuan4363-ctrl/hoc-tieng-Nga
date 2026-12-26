# Hướng dẫn quản lý (cho người không biết code)

Tài liệu này dành cho chủ dự án: cấp mã mời, bật bộ đếm ẩn danh, nhận góp ý, xem số liệu.
Lý do và giới hạn kỹ thuật ở `docs/DECISIONS.md` mục 59 và 63 (mã mời), 60 (bộ đếm), 61 (góp ý).

> **Mã mời chỉ là rào nhẹ.** Web là trang tĩnh và repo đang công khai, nên người rành kỹ thuật vẫn có thể vượt
> qua (sửa bộ nhớ trình duyệt, đọc mã nguồn, tải thẳng file bài học). Rào này chỉ để người vô tình có link không
> vào học được.

---

## 1. Mã mời

Từ PR «Mã mời ký số và trang quản lý» (DECISIONS mục 63), bạn **tự tạo mã ngay trên web**, không cần pull request.
Mỗi mã được «ký» bằng khoá quản lý của bạn. Web chỉ có khoá công khai để kiểm tra chữ ký, nên không ai tự bịa ra mã
được. Mã do bạn tạo có thể vĩnh viễn hoặc có hạn.

### 1.1 Lần đầu: tạo khoá quản lý (làm một lần)

1. Mở web, nhập mã mời của bạn như mọi học viên.
2. Mở trang `#/admin/invites`: gõ thêm `#/admin/invites` vào sau địa chỉ web, ví dụ
   `https://vuthuan4363-ctrl.github.io/hoc-tieng-Nga/#/admin/invites`. Trang này không có trong menu.
3. Mở mục **«Lần đầu: tạo khoá quản lý»**, bấm **«Tạo khoá quản lý»**.
4. Bấm **«Sao chép khoá công khai»**. Đây là một chuỗi 43 ký tự, không phải bí mật.
5. Trên GitHub, mở file `public/config/site.json`, bấm biểu tượng bút chì và dán chuỗi đó vào giữa hai dấu ngoặc
   kép của dòng `"invitePublicKey": ""`. Bấm «Commit changes». Hoặc gửi chuỗi đó trong phiên làm việc để được làm
   giúp qua một pull request.
6. Quay lại trang, bấm **«Tiếp tục»**, rồi bấm **«Xuất file khoá và danh sách mã»**. Cất file `khoa-quan-ly-….json`
   vào nơi an toàn, ví dụ ổ USB hoặc kho mật khẩu. **Mất file này mà trình duyệt cũng bị xoá thì không tạo thêm mã
   được.**

Mã tạo ra chỉ dùng được sau khi bước 5 đã có hiệu lực trên web (GitHub Actions triển khai xong, khoảng vài phút).

> **Giữ kín khoá quản lý.** Ai có khoá (hoặc file xuất) đều tạo được mã. Không gửi khoá qua Zalo hay email, không
> mở trang quản lý trên máy của người khác. Khoá chỉ lưu trong trình duyệt bạn đang dùng, không có trong repo,
> không gửi đi đâu.

### 1.2 Tạo mã cho một người

1. Mở `#/admin/invites`. Nếu trang hỏi khoá: dán khoá, hoặc bấm «Mở file khoá…» và chọn file đã cất.
2. Chọn **hạn dùng**: 1 / 2 / 3 / 4 / 5 tháng (mặc định 3 tháng), **Tự chọn ngày**, hoặc **Vĩnh viễn**. Mã vĩnh viễn
   chỉ nên dùng cho chính bạn.
3. Gõ **ghi chú**, ví dụ «chị Lan». Ghi chú hiện ở máy người học dòng «Bản dành cho: chị Lan» và nằm trong link
   mời. Chỉ ghi tên gọi, không ghi số điện thoại hay email.
4. Bấm **«Tạo mã»**. Trang hiện link mời và mã.
   - **«Sao chép»**: chép link mời để dán vào tin nhắn.
   - **«Chia sẻ (Zalo…)»**: trên điện thoại, mở bảng chia sẻ của máy để chọn Zalo. Máy không có bảng chia sẻ (máy
     tính) thì trang chép sẵn lời mời kèm link để bạn dán vào Zalo.
   - **«Sao chép mã»**: chép riêng mã, khi người học muốn tự dán vào ô «Mã mời».

Mã dài khoảng 100 ký tự nên không gõ tay được; luôn gửi link hoặc sao chép–dán.

### 1.3 Danh sách mã

Bảng «Danh sách mã» có ghi chú, ngày tạo, hạn, trạng thái và nút «Sao chép link» để gửi lại.

- Danh sách chỉ lưu trên trình duyệt này và trong file xuất. Sau mỗi lần tạo mã, nên xuất file lại.
- Mở trang trên máy khác: bấm «Mở file khoá…» và chọn file xuất. Danh sách được gộp vào.
- Trạng thái «đã kích hoạt / chưa kích hoạt» và các nút «Gỡ khoá thiết bị», «Thu hồi ngay» có từ PR «Kích hoạt qua
  máy chủ» (mục 1.6).

### 1.4 Khi hết hạn

Đến hạn, mã tự hết hiệu lực, kể cả khi máy không có mạng. Người học thấy «Mã đã hết hạn, liên hệ người quản lý».
**Tiến độ học vẫn giữ nguyên.** Muốn cho học tiếp, bạn tạo mã mới và gửi lại; người học dán mã mới là học tiếp.

### 1.5 Lộ khoá quản lý

1. Ở `#/admin/invites`, bấm «Khoá trang», rồi mở mục «Tạo khoá mới (khi lộ khoá cũ)» và tạo khoá mới.
2. Thay `invitePublicKey` trong `public/config/site.json` bằng khoá công khai mới (như bước 5 ở mục 1.1).
3. Sau khi web triển khai xong, **mọi mã ký bằng khoá cũ mất hiệu lực** ở lần mở web tiếp theo có mạng. Tạo và gửi
   lại mã cho từng người. Tiến độ của họ vẫn giữ nguyên.

### 1.6 Chặn dùng chung mã giữa nhiều máy

Xem mục 6 (máy chủ kích hoạt), có từ PR «Kích hoạt qua máy chủ».

### 1.7 Mã cũ dạng `NGA-XXXX-XXXX`

Mã tạo bằng cách cũ (DECISIONS mục 59) vẫn dùng được như trước: nhập tay được, không gắn với máy nào. Danh sách nằm
ở `public/config/invites.json`, chỉ có bản băm. Hiện chỉ có **một** mã cũ, mã nhận dạng `i09d2fc`. Muốn thu hồi mã
cũ thì vẫn dùng lệnh:

```bash
npm run invite:list
```

```bash
npm run invite:revoke -- i09d2fc
```

rồi commit `public/config/invites.json` qua pull request. Không nên tạo thêm mã cũ: dùng trang quản lý.

### 1.8 Người học sẽ thấy gì

- Lần đầu mở web: màn hình «Nhập mã mời». Mở link mời rồi bấm «Vào học», hoặc dán link hay mã vào ô. Lần sau vào
  thẳng, kể cả khi không có mạng.
- Mã sai hoặc bị sửa: «Mã không hợp lệ». Sai 5 lần liên tiếp thì phải chờ 30 giây (thời gian chờ tăng dần, tối đa
  15 phút).
- Mã hết hạn: «Mã đã hết hạn, liên hệ người quản lý». **Tiến độ học giữ nguyên.**
- Trang Cài đặt và chân mỗi trang ghi «Bản dành cho: <ghi chú>», nếu mã có ghi chú.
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
  },
  "invitePublicKey": ""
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
| `invitePublicKey`                       | Khoá công khai của người quản lý, lấy ở `#/admin/invites` (mục 1.1)      | Chỉ nhận mã cũ `NGA-XXXX-XXXX`    |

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
