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

Cần bật máy chủ kích hoạt (mục 6). Khi đã bật:

- Danh sách mã có thêm trạng thái **Chưa kích hoạt / Đã kích hoạt (ngày) / Hết hạn / Đã thu hồi**, và hai nút:
  - **«Gỡ khoá thiết bị»**: người học đổi điện thoại, hoặc lỡ mở link trong Zalo rồi mới mở bằng trình duyệt. Bấm
    nút này, rồi bảo họ nhập lại mã trên máy mới. Máy cũ bị khoá ở lần kiểm tra tiếp theo.
  - **«Thu hồi ngay»**: mã mất hiệu lực vĩnh viễn, không hoàn tác được. Máy đang dùng bị khoá ở lần mở web tiếp
    theo có mạng.
- Ô **«Không cần kích hoạt qua máy chủ»** khi tạo mã: dành cho người không kết nối được máy chủ (mục 6.5) hoặc cho
  chính bạn khi học trên nhiều máy. Mã này không chặn được chia sẻ, nhưng vẫn thu hồi được.
- Thứ tự an toàn: chỉ bấm hai nút trên trang của bạn, trên máy của bạn. Mọi lệnh gửi máy chủ đều được ký bằng khoá
  quản lý; không có khoá thì máy chủ từ chối.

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
  "invitePublicKey": "",
  "activation": { "url": "" }
}
```

| Mục                                     | Ý nghĩa                                                                  | Để trống thì                       |
| --------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------- |
| `contact`                               | Email hoặc link (bắt đầu bằng `https://`) để người chưa có mã liên hệ    | Ẩn dòng «Chưa có mã?»              |
| `feedbackEmail`                         | Email nhận góp ý                                                         | Ẩn nút «Gửi qua email»             |
| `githubRepo`                            | Repo nhận góp ý dạng Issue (`tên-tài-khoản/tên-repo`)                    | Ẩn nút «Gửi qua GitHub»            |
| `siteUrls`                              | Địa chỉ các bản web, dùng để in link mời. Thêm địa chỉ bản Yandex khi có | Link mời chỉ in phần `#/invite/…`  |
| `analytics.websiteId`, `analytics.host` | Mã site và máy chủ Umami (mục 3)                                         | Không hỏi, không đếm gì            |
| `analytics.disabledHosts`               | Tên miền luôn tắt bộ đếm (mặc định: bản đặt tại Nga)                     | —                                  |
| `invitePublicKey`                       | Khoá công khai của người quản lý, lấy ở `#/admin/invites` (mục 1.1)      | Chỉ nhận mã cũ `NGA-XXXX-XXXX`     |
| `activation.url`                        | Địa chỉ máy chủ kích hoạt (mục 6), dạng `https://….workers.dev`          | Không gắn mã với máy, không gọi gì |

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

---

## 6. Máy chủ kích hoạt (chặn dùng chung mã)

Vì sao chọn Cloudflare Workers + D1, giới hạn và rủi ro: DECISIONS mục 63. Tóm tắt:

- Người học nhập mã lần đầu thì web hỏi máy chủ một lần (**cần Internet**). Máy chủ ghi «mã này thuộc thiết bị X»
  (X là chuỗi ngẫu nhiên do trình duyệt tự tạo). Máy khác nhập cùng mã bị từ chối: «Mã đã được dùng trên thiết bị
  khác».
- Sau đó web học **offline** bình thường. Khi có mạng, tối đa 6 giờ một lần, web hỏi lại để áp dụng thu hồi và gỡ
  khoá. Không kết nối được máy chủ thì người học **không** bị khoá.
- Máy chủ chỉ lưu 4 trường: mã nhận dạng của mã mời, mã thiết bị ngẫu nhiên, lúc kích hoạt, lúc thu hồi. **Không**
  lưu IP, tên, email, ghi chú, tiến độ. Nhật ký yêu cầu của Cloudflare được tắt trong cấu hình
  (`[observability] enabled = false`).
- Gói miễn phí của Cloudflare đủ dư cho vài trăm người học (mỗi người vài yêu cầu một ngày).

Bạn tự tạo tài khoản và tự bấm từng bước dưới đây. Không ai khác cần biết mật khẩu hay token của bạn. Tên nút trên
trang Cloudflare có thể đổi chút ít theo thời gian; ý chính giữ nguyên.

### 6.1 Tạo tài khoản Cloudflare (làm một lần)

1. Mở `https://dash.cloudflare.com/sign-up`, đăng ký bằng email của bạn, xác nhận email. Chọn gói **Free**. Không
   cần thêm tên miền, không cần thẻ thanh toán.
2. Ở menu trái, mở **Workers & Pages** (có thể nằm trong mục «Compute»). Lần đầu mở, Cloudflare có thể hỏi chọn tên
   miền phụ `….workers.dev`: chọn một tên trung tính (không phải tên thật của bạn), vì tên này nằm trong địa chỉ máy
   chủ mà người học nhìn thấy được.
3. Lấy **Account ID**: ở trang chủ tài khoản hoặc trang Workers & Pages có ô «Account ID» kèm nút sao chép. Lưu tạm
   lại.

### 6.2 Tạo API token cho GitHub

1. Bấm biểu tượng người ở góc phải → **My Profile** → **API Tokens** → **Create Token**.
2. Chọn mẫu **«Edit Cloudflare Workers»** → **Use template**.
3. Ở phần **Permissions**, bấm «+ Add more» và thêm dòng: **Account** → **D1** → **Edit**.
4. **Account Resources**: chọn đúng tài khoản của bạn. **Zone Resources**: để «All zones» hoặc bỏ nếu được hỏi
   (không dùng tên miền riêng).
5. **Continue to summary** → **Create Token**. Sao chép token **ngay**: Cloudflare chỉ hiện một lần.

Token này cho phép triển khai máy chủ. Lộ token thì vào lại trang API Tokens, bấm «Roll» hoặc xoá token, rồi tạo
token mới và thay trong GitHub.

### 6.3 Lưu vào GitHub Secrets và chạy triển khai

1. Trên GitHub, mở repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
2. Tạo hai secret:
   - Tên `CLOUDFLARE_API_TOKEN`, giá trị là token ở bước 6.2.
   - Tên `CLOUDFLARE_ACCOUNT_ID`, giá trị là Account ID ở bước 6.1.
3. Kiểm tra `public/config/site.json` đã có `invitePublicKey` (mục 1.1). Workflow đọc khoá công khai từ đó và
   **không bao giờ** cần khoá quản lý bí mật.
4. Mở tab **Actions** → **Deploy activation server** → **Run workflow** → chọn nhánh `main` → **Run workflow**.
5. Chờ khoảng 1–2 phút, mở lượt chạy vừa xong. Phần **Summary** ghi «Máy chủ kích hoạt đã chạy» và địa chỉ dạng
   `https://htn-activation.<tên-của-bạn>.workers.dev`.
6. Mở `<địa chỉ>/health` trên điện thoại của bạn: phải thấy `OK: htn-activation`.

Workflow tự tạo cơ sở dữ liệu D1 tên `htn-activation` ở lần chạy đầu, và **không xoá dữ liệu cũ** ở các lần sau.
Sau này mỗi khi mã nguồn máy chủ đổi trên `main`, workflow tự chạy lại.

### 6.4 Nhờ người ở Nga thử trước khi bật cho mọi người

Cloudflare đôi khi bị chậm hoặc chặn ở Nga (DECISIONS mục 63). Máy chủ chỉ trao đổi vài trăm byte mỗi lần, nhưng
vẫn cần thử thật:

1. Nhờ một người đang ở Nga, **không bật VPN**, mở `<địa chỉ>/health` lần lượt bằng **4G/5G** và bằng **Wi-Fi ở nhà**
   (nếu được thì thử hai nhà mạng khác nhau, ví dụ МТС và Билайн). Mỗi lần ghi lại: có thấy `OK: htn-activation`
   không, chờ bao lâu.
2. Nếu cả hai đều thấy `OK`, làm thử trọn vẹn:
   - Bạn tạo một mã thử, ghi chú «thử Nga».
   - Tạm thời điền `activation.url` (bước 6.6) rồi chờ web triển khai xong.
   - Người ở Nga mở link mời, bấm «Vào học»: phải vào được.
   - Người đó mở cùng link trên máy thứ hai: phải thấy «Mã đã được dùng trên thiết bị khác».
   - Bạn bấm «Thu hồi ngay» mã thử; người đó tắt hẳn web, chờ ít phút rồi mở lại: phải bị khoá với «Mã đã bị thu
     hồi».
3. Có bước nào không được thì làm theo mục 6.5.

### 6.5 Nếu ở Nga không kết nối được máy chủ

Theo thứ tự, từ dễ tới khó:

1. **Mã «Không cần kích hoạt» cho người ở Nga**: tạo mã cho họ với ô này được đánh dấu. Họ vào học không cần máy chủ;
   mã vẫn có hạn dùng, chữ ký, và vẫn thu hồi được nếu thỉnh thoảng máy họ kết nối được. Đổi lại, không chặn được
   chia sẻ mã đó.
2. **Gắn tên miền riêng** cho Worker (trong Cloudflare: Worker → Settings → Domains & Routes), rồi thử lại như mục
   6.4. Cần mua tên miền, và **có thể không giúp được**: nếu việc chặn là theo địa chỉ máy chủ của Cloudflare thì đổi
   tên miền vẫn bị chặn.
3. **Chuyển máy chủ sang Yandex Cloud** (Cloud Functions + YDB, đặt tại Nga). Lõi máy chủ (`server/activation/core.ts`)
   đã tách khỏi Cloudflare để dễ chuyển, nhưng **phần nối với Yandex chưa được viết**: cần một PR riêng. Nhược điểm:
   có thể chậm hơn từ Việt Nam, và Yandex Cloud yêu cầu tạo tài khoản thanh toán (kể cả khi dùng trong hạn mức miễn phí).

### 6.6 Bật cho mọi người

1. Sửa `public/config/site.json` (mục 2), điền địa chỉ ở bước 6.3:

   ```json
   "activation": { "url": "https://htn-activation.<tên-của-bạn>.workers.dev" }
   ```

2. Commit qua pull request như mọi thay đổi khác. Sau khi web triển khai xong:
   - Người học mới: nhập mã lần đầu cần mạng, mỗi mã một máy.
   - Người đang học bằng mã ký số: máy của họ tự kích hoạt ở lần kiểm tra tiếp theo có mạng. **Máy nào kiểm tra
     trước thì giữ mã.** Nếu một người đang học trên hai máy, máy thứ hai sẽ bị khoá: tạo thêm mã cho máy đó, hoặc
     dùng mã «Không cần kích hoạt».
   - Mã cũ dạng `NGA-XXXX-XXXX` không bị ảnh hưởng: không gắn máy, như trước.
3. Muốn tắt: xoá địa chỉ (để `"url": ""`). Web trở lại chỉ kiểm tra chữ ký và hạn dùng; dữ liệu trên máy chủ vẫn còn.

### 6.7 Lưu ý cho người học dùng iPhone, Zalo

Mỗi trình duyệt có bộ nhớ riêng, nên với máy chủ, đó là **những máy khác nhau**:

- Mở link trong Zalo (hay Messenger) là trình duyệt riêng của Zalo. Web nhắc người học «Mở bằng trình duyệt» trước
  khi bấm «Vào học».
- Trên iPhone, Safari và app đã «Thêm vào MH chính» cũng là hai nơi riêng. Web nhắc cài app trước rồi mới nhập mã
  trong app.
- Lỡ kích hoạt nhầm chỗ: bạn bấm «Gỡ khoá thiết bị» (mục 1.6), người học nhập lại mã ở đúng chỗ.

### 6.8 Giới hạn (nói thẳng)

- Chặn được việc **dùng chung một mã trên nhiều máy**. Không chặn được người rành kỹ thuật lấy nội dung: mã nguồn và
  nội dung học nằm trong repo công khai, và web là trang tĩnh.
- Người học xoá dữ liệu trình duyệt thì mất mã thiết bị, phải nhờ bạn «Gỡ khoá thiết bị». Tiến độ của họ cũng mất
  nếu họ chưa sao lưu (xoá dữ liệu trình duyệt luôn xoá cả tiến độ).
- Thu hồi và gỡ khoá chỉ có tác dụng khi máy người học có mạng. Máy luôn offline thì vẫn học được tới hết hạn mã.
- Cloudflare thấy địa chỉ IP của máy gọi tới, như mọi máy chủ trên Internet. Máy chủ không ghi IP vào cơ sở dữ liệu
  và đã tắt nhật ký.
