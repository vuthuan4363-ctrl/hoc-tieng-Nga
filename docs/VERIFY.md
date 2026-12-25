# Kiểm chứng nội dung tự động

Thay cho bước người bản ngữ duyệt từng chữ, mọi nội dung được máy đối chiếu với nguồn mở lúc build. Kết quả chi
tiết: [`VERIFY-REPORT.md`](VERIFY-REPORT.md). Trang `#/admin/review` vẫn giữ để người duyệt (giáo viên, người bản ngữ)
duyệt thêm khi có.

## Máy kiểm gì, không kiểm gì

| Bước                                                                                   | Công cụ, nguồn                                                    | Đạt khi                                                                                                        | Kết quả                                    |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| 1. Trọng âm mọi dạng từ (từ vựng, câu ví dụ, hội thoại, bài tập, giải thích, bảng tra) | OpenRussian + Wiktionary (kaikki.org)                             | dạng từ có trong ít nhất một nguồn với đúng trọng âm đó                                                        | `content/_generated/stress-verify.json`    |
| 2. Bảng 6 cách                                                                         | bảng biến cách của hai nguồn                                      | từng ô khớp ô cùng cách, cùng số                                                                               | như trên (`caseIssues`)                    |
| 3. Phát âm audio giọng máy                                                             | Whisper `small`, file bị báo thì nghe lại bằng `medium` (offline) | văn bản Whisper chép lại giống văn bản gốc ≥ 90% (bỏ trọng âm, dấu câu, е/ё, nguyên âm giảm, vô thanh cuối từ) | `content/audio/asr.json`                   |
| 4. Ngữ điệu ИК của câu luyện ngữ điệu                                                  | Praat (parselmouth): chỉnh rồi đo F0                              | đường cao độ đạt mọi điều kiện của mẫu ИК và Whisper vẫn nghe đúng câu                                         | `content/_generated/intonation.json`       |
| 5. Bản thu người thật thay giọng máy                                                   | Wikimedia Commons / Lingua Libre                                  | giấy phép CC0 / CC BY / CC BY-SA, đúng trọng âm, Whisper nghe đúng                                             | `content/audio/human.json` (mục `commons`) |

Máy **không** kiểm được: độ tự nhiên của bản dịch tiếng Việt, độ đúng của lời giải thích ngữ pháp, sự phù hợp văn
hoá. Các phần này vẫn dựa vào quy tắc soạn (`docs/CONTENT-GUIDE.md`) và người duyệt khi có.

Một **đơn vị nội dung** (Unit, mục từ, bài tập, phần hội thoại…) là «đã kiểm chứng tự động» khi mọi từ, ô bảng và
đoạn audio nằm trong nó đều đạt (logic ở `scripts/lib/auto-verify.ts`). Đơn vị đạt không còn tính là «chờ duyệt»; đơn
vị chưa đạt hiện lý do ở `#/admin/review`.

## Cách phân loại trọng âm

| Loại         | Nghĩa                                                                         | Xử lý                                                                               |
| ------------ | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `verified`   | khớp cả hai nguồn                                                             | đạt                                                                                 |
| `homograph`  | khớp một nguồn; nguồn kia chỉ biết một từ đồng tự khác trọng âm (Ка́ти / кати́) | đạt                                                                                 |
| `one`        | chỉ một nguồn có dạng này, và khớp                                            | đạt                                                                                 |
| `variant`    | hai nguồn ghi khác nhau ở **cùng một từ gốc**, nội dung khớp một nguồn        | đạt; `validate:content` cảnh báo nếu nội dung chưa nhắc dạng còn lại («cũng nói …») |
| `fixed`      | không nguồn nào ủng hộ trọng âm của nội dung, mọi nguồn có từ đều thống nhất  | `--apply` tự sửa theo nguồn, ghi `stress-fixes.json`                                |
| `suspect`    | lệch nguồn, nhưng các nguồn không thống nhất                                  | cần người xem                                                                       |
| `unknown`    | không nguồn nào có dạng này (tên riêng, thuật ngữ hiếm)                       | cần người xem                                                                       |
| `distractor` | dạng sai cố ý (phương án sai, bẫy, từ cần sửa) trong bài về trọng âm          | đạt, không sửa                                                                      |
| `quoted`     | chỉ xuất hiện trong «…» ở lời giải thích                                      | đạt nếu câu là lời cảnh báo («đọc nhầm «купи́шь»»), còn lại cần người xem            |
| `unmarked`   | không dấu ở chỗ được phép (не́ был, на́ пол)                                    | đạt                                                                                 |

Từ một âm tiết, từ có ё và chữ viết tắt in hoa được bỏ qua (trọng âm hiển nhiên).

## Chạy lại

Cần Python venv `.venv` (requirements ở `scripts/requirements-audio.txt` cùng `faster-whisper`, `praat-parselmouth`),
ffmpeg, mạng tới `github.com`, `kaikki.org`, `huggingface.co`, `commons.wikimedia.org`, `upload.wikimedia.org`.

```bash
npm run verify:fetch          # tải OpenRussian, dữ liệu kaikki (~950 MB), mô hình Whisper vào .cache/
npm run verify:stress         # đối chiếu trọng âm và bảng cách, viết VERIFY-REPORT.md
npm run verify:stress:apply   # như trên và tự sửa các dạng «fixed»
npm run verify:asr            # Whisper small cho mọi file (~1 s/file; chạy lại chỉ chép file mới/đã đổi),
                              # medium cho file bị báo, ghi content/audio/asr.json và phần audio của báo cáo
npm run verify:intonation     # chỉnh và đo ngữ điệu ИК
npm run verify:commons        # bản thu Commons (Wikimedia giới hạn tốc độ; chạy lại tiếp được)
npm run verify:commons:local  # như trên nhưng tự chuẩn bị .venv, dữ liệu nguồn, mô hình (chạy trên máy cá nhân)
npm run verify:report         # viết lại phần 3–5 của VERIFY-REPORT.md
npm run build:content && npm run validate:content
```

Sau khi thêm nội dung mới: chạy lại `verify:stress` (bắt buộc), `verify:asr` cho audio mới, `verify:intonation` nếu
có câu luyện ngữ điệu mới (trường `pronunciation.drill[].ik`).

## Ghi chú kỹ thuật

- **Từ đồng tự.** So với **hợp** mọi trọng âm của mọi từ gốc có cùng cách viết (за́мок / замо́к), không chọn một từ
  gốc «có khả năng nhất»: cách chọn đó đã từng làm sửa sai дорого́й → доро́гой.
- **ё trong nguồn.** OpenRussian đôi khi ghi е́ thay cho ё (те́тей); cùng vị trí trọng âm nên coi là khớp.
- **Whisper và từ đơn.** Mô hình nhỏ hay nghe nhầm từ đơn (Такси́ → «Покси»): file bị báo được nghe lại bằng mô hình
  `medium`, lấy kết quả tốt hơn. File vẫn bị báo hiện ở `#/admin/audio` (bộ lọc «Máy báo lệch»).
- **Ngữ điệu.** Mốc từ lấy từ Whisper; âm tiết nhấn ước lượng trên phần có thanh của từ. Đường F0 mẫu dựng theo nửa
  cung so với cao độ trung vị của chính câu, thay bằng PSOLA. Chỉnh quá xa giọng gốc làm méo âm, nên script thử
  nhẹ dần (100%, 80%, 65%) và chỉ thay file khi đạt mẫu **và** Whisper còn nghe đúng; không đạt thì giữ audio gốc
  và báo. Chạy lại không chỉnh chồng (nhận ra file đã chỉnh bằng mã băm).
- **Commons.** Wikimedia giới hạn tốc độ theo IP. Script gửi User-Agent riêng kèm liên hệ lấy từ biến môi trường
  `WIKIMEDIA_CONTACT` (không có thì ghi «offline build tool»), tối đa 1 yêu cầu mỗi giây, chờ đúng `Retry-After` khi
  gặp 429/503, dừng đợt sau 5 lần 429 liên tiếp; `--max-files=N` chia đợt. Giấy phép, file gốc và kết quả kiểm lưu
  vào `.cache/verify/` để đợt sau chạy tiếp. `--finalize` dùng phần đã tải mà không gọi mạng.
  Ví dụ: `WIKIMEDIA_CONTACT=https://github.com/vuthuan4363-ctrl/hoc-tieng-Nga npm run verify:commons -- --max-files=50`.
- **Giấy phép công cụ.** Parselmouth/Praat là GPLv3: chỉ chạy lúc build, không phân phối cùng ứng dụng.
