# Hướng dẫn thu âm cho người bản ngữ

Audio trong ứng dụng hiện do máy đọc (Silero TTS, giọng nữ; xem `CREDITS.md`). Giọng máy có thể đọc sai trọng âm, sai âm
hoặc ngữ điệu lạ. Một **bản thu người thật** đặt đúng tên file sẽ được ứng dụng dùng **thay cho** giọng máy, không
cần sửa nội dung hay mã nguồn. Tài liệu này dành cho người thu âm (người bản ngữ, giáo viên) và người quản lý mã
nguồn.

## 1. Trước khi thu: giấy đồng ý (bắt buộc)

Không đưa bất kỳ bản thu nào vào repo khi chưa có **giấy đồng ý cho phép sử dụng** do người thu ký. Giấy cần có:

- Họ tên người thu (và tên muốn hiển thị trong phần ghi công, có thể là bút danh).
- Nội dung đồng ý: cho phép dự án sao chép, chỉnh sửa kỹ thuật (cắt, chuẩn hoá âm lượng, nén) và phát hành các bản
  thu trong ứng dụng và trên mọi nơi triển khai (GitHub Pages, Yandex Object Storage), không giới hạn thời gian.
- Giấy phép phát hành các bản thu: đề xuất **CC BY-SA 4.0**, cùng giấy phép với nội dung tự soạn; hoặc CC BY 4.0
  hay CC0 nếu người thu muốn.
- Xác nhận người thu đọc giọng của chính mình và không đọc lại bản thu của người khác.
- Quyền rút lại: người thu có thể yêu cầu gỡ bản thu; dự án gỡ ở phiên bản kế tiếp.
- Ngày ký và chữ ký. Người dưới 18 tuổi cần thêm chữ ký của cha mẹ hoặc người giám hộ.

Giấy đồng ý là dữ liệu cá nhân: **lưu ngoài repo** (do chủ dự án giữ). Trong repo chỉ ghi vào
`content/audio/human.json`:

```json
{
  "speakers": [
    {
      "id": "olga",
      "name": "О́льга К.",
      "consentSigned": "2027-01-15",
      "license": "CC BY-SA 4.0"
    }
  ],
  "files": { "1hv1zh35hvh": "olga" }
}
```

`npm run validate:content` **báo lỗi** nếu một file trong `public/audio/human/` chưa có người thu trong
`files`, hoặc người thu thiếu ngày ký giấy đồng ý hay giấy phép. Người thu cũng được thêm vào mục giọng đọc của
`CREDITS.md`.

## 2. Biết cần thu những gì

- **Trang `#/admin/audio`** (trang ẩn trong ứng dụng): chọn Unit, nghe từng đoạn. Dưới mỗi đoạn có dòng
  «tên file …mp3»: đó là tên file phải đặt cho bản thu của đoạn đó.
- Hoặc xuất danh sách CSV (mở bằng Excel / LibreOffice):

  ```bash
  npm run audio:list -- a1-02
  ```

  Kết quả ở `reports/recording/a1-02.csv`, gồm các cột tên file, văn bản (có dấu trọng âm), giọng máy hiện tại và
  nơi dùng. Dùng `a1` để lấy cả cấp.

Nên ưu tiên thu: (1) các đoạn đã bị đánh dấu lỗi ở `#/admin/audio`; (2) hội thoại và bài nghe; (3) từ mới.

**Đọc đúng văn bản như in, kể cả trọng âm.** Nếu thấy văn bản sai (trọng âm, chính tả, câu không tự nhiên), đừng
tự đọc khác đi: đánh dấu lỗi ở `#/admin/audio` (loại «Khác», ghi chú rõ) để người soạn sửa văn bản trước. Văn bản
đổi thì tên file cũng đổi.

## 3. Thiết bị và phòng thu

- **Micro**: micro USB hoặc micro cài áo có dây đều được; điện thoại đời mới cũng dùng được nếu đặt cố định. Tránh
  micro có sẵn của laptop và tai nghe Bluetooth (chất lượng thấp, có nén).
- **Khoảng cách**: miệng cách micro 15–20 cm, hơi lệch sang một bên để tránh tiếng bật hơi (п, б, т). Dùng màng
  lọc hoặc một lớp vải mỏng nếu có.
- **Phòng**: phòng nhỏ, yên tĩnh, có rèm, thảm, tủ quần áo hoặc chăn treo để giảm vang. Tắt quạt, điều hoà, tủ lạnh
  gần đó; đóng cửa sổ. Thử thu 5 giây im lặng: nghe lại không được có tiếng ù hay tiếng xe.
- **Phần mềm**: Audacity (miễn phí, mã nguồn mở) hoặc ứng dụng ghi âm của điện thoại ở chế độ không nén (WAV).

## 4. Cách đọc

- Giọng chuẩn (литерату́рная но́рма), tốc độ tự nhiên, rõ ràng, **như đọc cho người mới học** nhưng không kéo dài
  từng âm. Ứng dụng có sẵn nút «Nghe chậm» (0,75×), nên không cần tự đọc chậm.
- Từ đơn: đọc như từ đứng một mình, ngữ điệu kết thúc (ИК-1).
- Câu hỏi, câu cảm thán: dùng ngữ điệu tự nhiên tương ứng (ИК-2, ИК-3…).
- Hội thoại: đọc như đang nói với người đối diện. Nếu có nhiều người thu, phân vai theo giới tính nhân vật.
- Mỗi đoạn để **0,3–0,5 giây im lặng** ở đầu và cuối; không thở mạnh, không chép miệng ở đầu và cuối.
- Thu mỗi đoạn 2 lần, chọn lần tốt hơn.

## 5. Định dạng file

- Thu ở **WAV, 44,1 hoặc 48 kHz, 16 bit, mono**. Giữ lại bản WAV gốc ngoài repo.
- Chuẩn hoá âm lượng khoảng **−16 LUFS** (Audacity: Effect → Volume → Loudness Normalization), đỉnh không quá
  −1 dBFS. Cắt bớt im lặng thừa nhưng vẫn giữ 0,3 giây ở hai đầu.
- Xuất ra **MP3 mono 32 kbps** như audio giọng máy (cùng dung lượng, cùng chất lượng cho giọng nói). Lệnh mẫu với
  ffmpeg:

  ```bash
  ffmpeg -i ban-thu.wav -ac 1 -ar 24000 -c:a libmp3lame -b:a 32k -af loudnorm=I=-16:TP=-1 1hv1zh35hvh.mp3
  ```

## 6. Đặt tên và đưa vào dự án

1. Đặt tên file **đúng bằng tên file** ở `#/admin/audio` hoặc cột `file` của CSV, ví dụ `1hv1zh35hvh.mp3`.
   Tên này là mã băm của (giọng máy, văn bản có trọng âm); mỗi đoạn có một tên riêng.
2. Chép file vào `public/audio/human/`.
3. Ghi người thu cho từng file trong `content/audio/human.json` (mục 1) và thêm người thu vào `CREDITS.md`.
4. Chạy:

   ```bash
   npm run validate:content
   ```

   Lệnh này báo lỗi nếu bản thu chưa có người thu hoặc giấy đồng ý, và cảnh báo nếu tên file không khớp đoạn nào
   (thường do văn bản đã được sửa sau khi xuất danh sách: xuất lại danh sách và đổi tên file).

5. `npm run build`, mở `#/admin/audio`: đoạn có bản thu hiện nhãn «Người thật». Nghe lại một lượt rồi commit.

`npm run build:audio -- --prune` **không bao giờ xoá** file trong `public/audio/human/`.

## 7. Báo lỗi audio giọng máy

Ở `#/admin/audio`, bấm «Đánh dấu lỗi» dưới đoạn đọc sai, chọn loại (sai trọng âm / sai âm / ngữ điệu lạ / khác),
ghi chú ngắn (ví dụ «nhấn vào о đầu, đúng là молоко́»). Dấu lỗi lưu trên máy của người duyệt. Xong một đợt, bấm
«Xuất danh sách lỗi» và gửi file `audio-issues-<ngày>.json` cho người quản lý mã nguồn để commit vào
`content/audio/issues/`. Cách xử lý từng lỗi:

- Văn bản sai trọng âm hoặc chính tả → sửa nội dung, chạy lại `npm run build:audio -- --prune`.
- Giọng máy đọc sai dù văn bản đúng → thêm ngoại lệ vào `content/audio/overrides.json`, hoặc thu bản người thật.
