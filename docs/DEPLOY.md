# Triển khai

Ứng dụng là **trang tĩnh**: thư mục `dist/` sau `npm run build`. Cùng một bản build được đưa lên **hai nơi**:

1. **GitHub Pages** — cho Việt Nam và quốc tế.
2. **Yandex Object Storage** (static website hosting) — cho người học ở Nga.

Lúc chạy, ứng dụng **không gọi bất kỳ tên miền nào khác** ngoài chính nơi nó được tải về (fonts, audio, dữ liệu đều
nằm trong `dist/`). Test e2e `tests/e2e/fixtures.ts` chặn và báo lỗi mọi request ra ngoài origin.

## Đường dẫn con

`BASE_PATH` mặc định là `./` (tương đối) và router dùng hash (`#/learn`), nên **một bản build chạy được ở mọi đường
dẫn**: `https://<user>.github.io/hoc-tieng-Nga/`, `https://<bucket>.website.yandexcloud.net/`, hay thư mục con bất kỳ.
Không cần trang 404 fallback. Nếu muốn đường dẫn tuyệt đối: `BASE_PATH=/hoc-tieng-Nga/ npm run build`.

## Tự động bằng GitHub Actions

`.github/workflows/deploy.yml` chạy khi push vào `main` (hoặc bấm _Run workflow_):

- job `build`: `npm ci` → `validate:content` → `build` → `size`, rồi lưu `dist/`.
- job `github-pages`: đăng `dist/` lên Pages.
- job `yandex`: đồng bộ `dist/` lên bucket bằng `scripts/deploy-yandex.sh`. **Tự bỏ qua** nếu chưa cấu hình secrets.

### Bật GitHub Pages (một lần)

1. Repo → **Settings → Pages** → _Build and deployment_ → _Source_: chọn **GitHub Actions**.
2. Push vào `main` hoặc chạy workflow _Deploy_. Địa chỉ hiện ở bước `github-pages` của workflow.

### Tạo bucket Yandex Object Storage (một lần)

1. Vào [console.yandex.cloud](https://console.yandex.cloud) → **Object Storage** → _Create bucket_.
   - Tên bucket (ví dụ `hoc-tieng-nga`), _Read access to objects_: **Public**, _Storage class_: Standard.
2. Trong bucket → **Website** → bật _Hosting_, _Home page_: `index.html`, _Error page_: `index.html`.
   Trang sẽ ở `https://<tên-bucket>.website.yandexcloud.net/`.
3. **Service accounts** → tạo service account (ví dụ `deploy-hoc-tieng-nga`), cấp vai trò `storage.editor`
   cho thư mục (folder) chứa bucket.
4. Trong service account → _Create new key_ → **Create static access key**. Ghi lại _Key ID_ và _Secret key_
   (secret chỉ hiện một lần).
5. Trong GitHub: **Settings → Environments** → tạo environment `yandex`, rồi thêm:
   - _Secrets_: `YC_ACCESS_KEY_ID` = Key ID, `YC_SECRET_ACCESS_KEY` = Secret key.
   - _Variables_: `YC_BUCKET` = tên bucket.
6. Chạy lại workflow _Deploy_.

**Không** ghi khoá vào mã nguồn hay file nào trong repo. Script chỉ đọc từ biến môi trường.

### Tên miền riêng (tuỳ chọn)

- GitHub Pages: Settings → Pages → _Custom domain_, thêm bản ghi CNAME ở nhà cung cấp tên miền.
- Yandex: đặt tên bucket trùng tên miền (ví dụ `ru.example.com`) và trỏ CNAME tới
  `ru.example.com.website.yandexcloud.net`; HTTPS cấu hình qua Certificate Manager của Yandex Cloud.

## Triển khai thủ công (từ máy của bạn)

```bash
npm ci
npm run build
```

GitHub Pages: đẩy nội dung `dist/` lên nhánh `gh-pages` hoặc dùng workflow ở trên.

Yandex (cần [AWS CLI](https://aws.amazon.com/cli/)):

```bash
export AWS_ACCESS_KEY_ID=<Key ID>
export AWS_SECRET_ACCESS_KEY=<Secret key>
export YC_BUCKET=<tên bucket>
bash scripts/deploy-yandex.sh dist
```

Script đặt `Cache-Control` dài hạn cho tệp có tên băm (`assets/`, `audio/`, `fonts/`) và `no-cache` cho
`index.html`, `sw.js`, `manifest.webmanifest`, `data/` — để người dùng luôn nhận bản mới mà vẫn học được offline.

## Kiểm tra sau khi triển khai

- Mở cả hai địa chỉ, vào một Unit, bấm nghe audio.
- DevTools → _Network_: không có request nào tới tên miền khác.
- DevTools → _Application → Service workers_: đã kích hoạt; tắt mạng rồi tải lại vẫn mở được.
