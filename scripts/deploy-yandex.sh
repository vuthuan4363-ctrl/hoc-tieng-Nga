#!/usr/bin/env bash
# Đồng bộ bản build lên Yandex Object Storage (tương thích S3) bằng AWS CLI.
# Khoá đọc từ biến môi trường — KHÔNG ghi khoá vào mã nguồn:
#   AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY  (khoá tĩnh của service account Yandex Cloud)
#   YC_BUCKET                                 (tên bucket đã bật Website hosting)
# Cách dùng: bash scripts/deploy-yandex.sh [thư-mục-build]   (mặc định dist)
set -euo pipefail
DIST="${1:-dist}"
: "${AWS_ACCESS_KEY_ID:?Thiếu AWS_ACCESS_KEY_ID}"
: "${AWS_SECRET_ACCESS_KEY:?Thiếu AWS_SECRET_ACCESS_KEY}"
: "${YC_BUCKET:?Thiếu YC_BUCKET}"
ENDPOINT="https://storage.yandexcloud.net"
export AWS_DEFAULT_REGION="${AWS_DEFAULT_REGION:-ru-central1}"
S3="aws s3 --endpoint-url=$ENDPOINT"

# 1) Tệp có tên băm (assets/, audio/) không bao giờ đổi nội dung → cache lâu.
$S3 sync "$DIST/assets" "s3://$YC_BUCKET/assets" --cache-control "public,max-age=31536000,immutable"
$S3 sync "$DIST/audio" "s3://$YC_BUCKET/audio" --cache-control "public,max-age=31536000,immutable" --content-type audio/mpeg
$S3 sync "$DIST/fonts" "s3://$YC_BUCKET/fonts" --cache-control "public,max-age=31536000,immutable"
# 2) Phần còn lại (index.html, sw.js, manifest, data/…) phải luôn kiểm tra bản mới.
$S3 sync "$DIST" "s3://$YC_BUCKET" --delete --cache-control "no-cache" \
  --exclude "assets/*" --exclude "audio/*" --exclude "fonts/*"
$S3 cp "$DIST/manifest.webmanifest" "s3://$YC_BUCKET/manifest.webmanifest" \
  --content-type application/manifest+json --cache-control no-cache
# 3) Xoá tệp cũ trong các thư mục cache lâu (sau khi index.html mới đã lên).
$S3 sync "$DIST/assets" "s3://$YC_BUCKET/assets" --delete --cache-control "public,max-age=31536000,immutable"
$S3 sync "$DIST/audio" "s3://$YC_BUCKET/audio" --delete --cache-control "public,max-age=31536000,immutable" --content-type audio/mpeg
echo "Đã triển khai lên https://$YC_BUCKET.website.yandexcloud.net/"
