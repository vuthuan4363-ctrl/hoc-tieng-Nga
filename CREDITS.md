# Ghi công và giấy phép

Mọi thành phần bên thứ ba được dùng trong dự án, kèm giấy phép. Thành phần nào chưa rõ giấy phép thì **không dùng**.
Thông tin giấy phép thư viện npm lấy từ trường `license` trong `package.json` của chính gói đã cài
(kiểm tra lại bằng `npm ls` / `node -p "require('<gói>/package.json').license"` khi nâng cấp).

## 1. Nội dung học

| Thành phần                                                                | Nguồn                                                                                     | Giấy phép                                                           |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Bài học, hội thoại, câu ví dụ, bài tập, giải thích, bảng tra (`content/`) | Soạn mới cho dự án, có sự hỗ trợ của AI; **chưa có người duyệt** (`reviewed: false`)      | Đề xuất CC BY-SA 4.0 — chờ chủ dự án xác nhận (`docs/QUESTIONS.md`) |
| Danh sách chủ điểm, khung ngữ pháp theo cấp                               | Tham khảo khung CEFR và cấu trúc kỳ thi ТРКИ; **không** chép nội dung, bài thi hay đáp án | —                                                                   |

### Tác phẩm hết bản quyền trong thư viện đọc

| Tác phẩm                                                                   | Dùng ở                                       | Văn bản lấy từ                                                                                                                                          | Tình trạng bản quyền                |
| -------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Лев Толстой, «Косточка» (in lần đầu 1875, «Русские книги для чтения»)      | `content/library/a2/lib-kostochka.json`      | ru.wikisource.org, trang «Первая русская книга для чтения (Толстой)», bản lưu https://ru.wikisource.org/w/index.php?oldid=5803600 (lấy ngày 2026-12-26) | Hết bản quyền: tác giả mất năm 1910 |
| Лев Толстой, «Котёнок» (in lần đầu 1875, «Русские книги для чтения»)       | `content/library/a2/lib-kotyonok.json`       | ru.wikisource.org, như trên, oldid=5803600                                                                                                              | Hết bản quyền: tác giả mất năm 1910 |
| Лев Толстой, «Лев и собачка» (in lần đầu 1875, «Русские книги для чтения») | `content/library/a2/lib-lev-i-sobachka.json` | ru.wikisource.org, trang «Вторая русская книга для чтения (Толстой)», bản lưu https://ru.wikisource.org/w/index.php?oldid=5753941 (lấy ngày 2026-12-26) | Hết bản quyền: tác giả mất năm 1910 |

Hai trang Wikisource trên **không ghi ấn bản gốc** (trường «Источник» để trống), văn bản ở chính tả hiện đại.
Dự án chỉ thêm dấu trọng âm, chữ ё và chia đoạn dài; không sửa câu chữ. Chưa đối chiếu với một bản in trước 1917
(xem `docs/QUESTIONS.md`). Bản dịch tiếng Việt, chú giải và câu hỏi do dự án tự soạn.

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

### Dữ liệu và công cụ kiểm chứng nội dung (chỉ lúc build, xem `docs/VERIFY.md`)

Dùng để **đối chiếu** trọng âm, bảng biến cách và phát âm của nội dung tự soạn; không đóng gói vào ứng dụng. Ở
12 dạng từ mà nội dung đánh trọng âm sai, vị trí trọng âm đã được sửa theo hai nguồn dưới đây (danh sách trong
`docs/VERIFY-REPORT.md` và `content/_generated/stress-fixes.json`).

| Thành phần                                                                                                                                                                                                                            | Dùng cho                                                                                          | Giấy phép                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Dữ liệu từ điển [OpenRussian](https://en.openrussian.org) — kho [Badestrand/russian-dictionary](https://github.com/Badestrand/russian-dictionary) (bản CSV, commit `50e210c`, 2021-08-09)                                             | Đối chiếu trọng âm mọi dạng từ, đối chiếu bảng 6 cách                                             | CC BY-SA 4.0 — © OpenRussian.org và cộng đồng đóng góp                                     |
| Dữ liệu tiếng Nga của [Wiktionary](https://en.wiktionary.org) (tiếng Anh), trích bằng [wiktextract](https://github.com/tatuylonen/wiktextract) và phát hành tại [kaikki.org](https://kaikki.org/dictionary/Russian/) (bản 2026-10-30) | Đối chiếu trọng âm và bảng biến cách; tìm liên kết tới bản thu phát âm trên Wikimedia Commons     | CC BY-SA 4.0 và GFDL (theo Wiktionary) — © các tác giả Wiktionary; trích xuất: Tatu Ylonen |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) 1.2.1, [CTranslate2](https://github.com/OpenNMT/CTranslate2) 4.9.4                                                                                                        | Chạy nhận dạng giọng nói offline để kiểm phát âm toàn bộ audio giọng máy                          | MIT                                                                                        |
| Mô hình Whisper `small` và `medium` (OpenAI), bản chuyển đổi [Systran/faster-whisper-small](https://huggingface.co/Systran/faster-whisper-small) / `-medium`                                                                          | Như trên                                                                                          | MIT                                                                                        |
| [Parselmouth](https://github.com/YannickJadoul/Parselmouth) 0.4.7 (giao diện Python của [Praat](https://www.fon.hum.uva.nl/praat/))                                                                                                   | Đo và chỉnh đường cao độ (F0) câu luyện ngữ điệu ИК; ước lượng giọng nam / nữ của bản thu Commons | **GPLv3** — chỉ là công cụ chạy lúc build, **không** đóng gói hay phân phối cùng ứng dụng  |

### Công cụ kiểm chéo câu (chỉ lúc build, PLAN-B1 mục 8.2; xem `docs/VERIFY.md`)

Chỉ dùng để **đánh dấu** câu cần người xem; không sinh nội dung, không đóng gói hay phân phối cùng ứng dụng. Giấy
phép đã kiểm ngày 2026-12-27 (file pom trong jar, thẻ mô hình và thẻ dữ liệu trên Hugging Face, siêu dữ liệu gói
Python).

| Thành phần                                                                                                                                                                                                                                        | Dùng cho                                                                                                                           | Giấy phép                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [LanguageTool](https://languagetool.org) 6.8: `languagetool-server`, bộ luật tiếng Nga `org.languagetool:language-ru` (Maven Central)                                                                                                             | Kiểm ngữ pháp, chính tả câu tiếng Nga (bước 6), chạy máy chủ cục bộ `localhost`                                                    | **LGPL 2.1** — chỉ chạy lúc build                                            |
| [Apache Maven](https://maven.apache.org) 3.9.9 (archive.apache.org)                                                                                                                                                                               | Tải các jar của LanguageTool                                                                                                       | Apache 2.0                                                                   |
| Một phần Wikipedia tiếng Nga: bộ dữ liệu [wikimedia/wikipedia](https://huggingface.co/datasets/wikimedia/wikipedia), bản `20231101.ru`, file `train-00002-of-00021.parquet` (92 622 bài)                                                          | Đếm cụm «động từ + giới từ + cách» trong văn bản thật (bước 7). Chỉ dùng số đếm; không chép câu nào vào nội dung, không commit kho | CC BY-SA 3.0 và GFDL — © các tác giả Wikipedia                               |
| Mô hình dịch [Helsinki-NLP/opus-mt-ru-vi](https://huggingface.co/Helsinki-NLP/opus-mt-ru-vi) (`15b6e46`) và [opus-mt-vi-ru](https://huggingface.co/Helsinki-NLP/opus-mt-vi-ru) (`5bd0075`) — Language Technology Research Group, Đại học Helsinki | Dịch ngược để đánh dấu bản dịch lệch nghĩa (bước 8). Kết quả máy dịch không dùng làm nội dung                                      | Apache 2.0                                                                   |
| [Transformers](https://github.com/huggingface/transformers) 5.27.1, [PyTorch](https://pytorch.org) 2.15, [SentencePiece](https://github.com/google/sentencepiece) 0.2.3, [sacremoses](https://github.com/hplt-project/sacremoses) 0.2.0           | Chạy mô hình dịch offline                                                                                                          | Apache 2.0; PyTorch: BSD-3-Clause và các giấy phép kèm theo; sacremoses: MIT |
| [sacreBLEU](https://github.com/mjpost/sacrebleu) 2.6.0 (chỉ số chrF)                                                                                                                                                                              | Chấm độ giống giữa bản dịch ngược và bản dịch của bài                                                                              | Apache 2.0                                                                   |
| [PyArrow](https://arrow.apache.org) 27.0.0                                                                                                                                                                                                        | Đọc file parquet của Wikipedia                                                                                                     | Apache 2.0                                                                   |
| [pymorphy3](https://github.com/no-plagiarism/pymorphy3) 2.0.6 (từ điển OpenCorpora)                                                                                                                                                               | Tách từ gốc cho bước 7; kiểm dạng từ trong bảng ngữ pháp (bước 2b)                                                                 | MIT; từ điển OpenCorpora CC BY-SA                                            |

Không dùng Tatoeba: bản trên Hugging Face hoặc bị khoá (cần đăng nhập), hoặc tải từ máy chủ ngoài danh sách được
phép, hoặc không ghi giấy phép (`docs/QUESTIONS.md` câu 20).

## 3. Giọng đọc và công cụ TTS (dùng lúc build)

Audio trong `public/audio/` được sinh sẵn lúc build bằng **Silero TTS**, chạy offline. Ứng dụng chỉ phát file mp3 đã
đóng gói; nếu thiếu file thì dùng Web Speech API của trình duyệt (không gọi mạng từ phía ứng dụng).

| Thành phần                                                                                                                        | Dùng cho                                                       | Giấy phép                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Silero Models](https://github.com/snakers4/silero-models) — mô hình TTS tiếng Nga `v5_6_ru`, tác giả **Silero Team** (silero.ai) | Sinh toàn bộ audio tiếng Nga lúc build                         | **Phi thương mại.** README của kho ghi CC BY-NC 4.0; file [`LICENSE`](https://github.com/snakers4/silero-models/blob/master/LICENSE) của kho là **CC BY-NC-SA 4.0**. Dự án áp dụng điều khoản chặt hơn: CC BY-NC-SA 4.0 |
| Giọng `kseniya` (nữ)                                                                                                              | Giọng chính: từ vựng, câu ví dụ, lời dẫn, người nói thứ nhất   | như trên                                                                                                                                                                                                                |
| Giọng `xenia` (nữ)                                                                                                                | Người nói thứ hai trong hội thoại                              | như trên                                                                                                                                                                                                                |
| Giọng `baya` (nữ)                                                                                                                 | Dự phòng cho người nói thứ ba (hiện chưa dùng)                 | như trên                                                                                                                                                                                                                |
| [PyTorch](https://pytorch.org)                                                                                                    | Chạy mô hình Silero lúc build. **Không** đóng gói vào ứng dụng | BSD-3-Clause                                                                                                                                                                                                            |
| ffmpeg + LAME                                                                                                                     | Nén MP3 32 kbps mono lúc build                                 | LGPL/GPL (công cụ hệ thống, không đóng gói)                                                                                                                                                                             |

Ghi nguồn audio (hiển thị ở trang «Giới thiệu & bản quyền»): _Audio tiếng Nga được tổng hợp bằng Silero TTS
(Silero Team, https://github.com/snakers4/silero-models), giấy phép phi thương mại CC BY-NC(-SA) 4.0._

Ghi chú:

- Vì giấy phép mô hình là phi thương mại, **audio sinh ra chỉ được dùng cho mục đích phi thương mại**. Nếu web thu phí,
  gắn quảng cáo hoặc có tài trợ thương mại thì phải mua giấy phép thương mại của Silero hoặc thay toàn bộ audio
  (xem `docs/DECISIONS.md` mục 32).
- Do file `LICENSE` có điều khoản ShareAlike, các file trong `public/audio/` (trừ `public/audio/human/`) được phát
  hành theo **CC BY-NC-SA 4.0**, tách khỏi giấy phép của phần nội dung chữ.
- Không dùng giọng Piper `irina` (giấy phép bộ dữ liệu: Unknown). Hai giọng Piper `denis`, `dmitri` dùng ở Giai đoạn
  1–2a đã bị bỏ khỏi bản build cùng với Piper.

### Giọng người thật

Bản thu người thật (`public/audio/human/`) được dùng thay cho giọng máy khi có. Có hai nguồn, cả hai ghi trong
`content/audio/human.json`:

1. **Người thu của dự án**: ký giấy đồng ý, ghi ở `speakers` / `files` (xem `docs/RECORDING-GUIDE.md`). Hiện chưa có.
2. **Wikimedia Commons / Lingua Libre** (mục `commons`): bản thu phát âm từ vựng do cộng đồng Wiktionary và
   [Lingua Libre](https://lingualibre.org) đóng góp, tìm qua liên kết audio trong dữ liệu Wiktionary của kaikki.org.
   Chỉ nhận file có giấy phép **CC0, CC BY hoặc CC BY-SA** (đọc từ Commons cho **từng file**). Với mỗi file, mục
   `commons` ghi: tên file trên Commons, **tác giả**, **giấy phép** và liên kết giấy phép, liên kết trang nguồn, và
   các thay đổi đã làm (cắt khoảng lặng hai đầu, chuẩn hoá âm lượng, chuyển MP3 32 kbps mono). Danh sách đầy đủ cũng
   hiện ở trang «Giới thiệu & bản quyền» của ứng dụng. Các file này giữ nguyên giấy phép gốc của từng file (file CC
   BY-SA phân phối lại theo CC BY-SA cùng phiên bản), không theo giấy phép của audio giọng máy.

### Mô hình nhận dạng giọng nói (tính năng thử nghiệm «Chấm phát âm»; chỉ tải khi người học bấm bật)

| Thành phần                                                                                                                                                                                                                                                           | Dùng cho                                                                                         | Giấy phép                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| [Vosk small-ru](https://huggingface.co/alphacep/vosk-model-small-ru) (Zipformer2 int8, Alpha Cephei, huấn luyện bằng k2-fsa/icefall), revision `4d68c40`; các tệp `encoder/decoder/joiner.int8.onnx`, `tokens.txt` giữ nguyên, đặt trong `public/asr/vosk-small-ru/` | Nghe bản ghi âm ở phần Nói ngay trong trình duyệt rồi gợi ý từ nào nghe chưa rõ                  | Apache-2.0 (theo model card; văn bản đầy đủ `public/asr/vosk-small-ru/LICENSE-Apache-2.0.txt`) |
| [kaldi-native-fbank](https://github.com/csukuangfj/kaldi-native-fbank) 1.24.0 (Python, chỉ lúc phát triển)                                                                                                                                                           | Sinh số liệu đối chiếu `tests/unit/fixtures/fbank-ref.json` cho unit test của bộ trích đặc trưng | Apache-2.0                                                                                     |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) 2.0.4, faster-whisper (chỉ lúc nghiên cứu, `scripts/research/`)                                                                                                                                                 | So sánh mô hình ở UX2-5a (DECISIONS mục 54); không đóng gói                                      | Apache-2.0; MIT                                                                                |

## 4. Phông chữ

| Thành phần                                                                                                              | Dùng cho                                        | Giấy phép                                          |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------- |
| Montserrat 5.3.1 (gói `@fontsource/montserrat`; 700/800: latin, latin-ext, cyrillic, vietnamese; 400/500/600: cyrillic) | Tiêu đề, số lớn, logo; chữ Kirin trong nội dung | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) |
| Manrope bản biến thiên 5.3.2 (gói `@fontsource-variable/manrope`; latin, latin-ext, vietnamese; trục độ đậm)            | Chữ thân Latin/Việt, nút, giao diện             | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) |
| Noto Sans 5.3.1 (gói `@fontsource/noto-sans`; latin-ext; 400/700)                                                       | Dự phòng cho ký hiệu IPA                        | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) |

## 5. Thư viện chạy trong ứng dụng (đóng gói vào bản build)

| Gói                                                                                                                                                                              | Phiên bản | Giấy phép                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| preact                                                                                                                                                                           | 10.29.8   | MIT                                                                                                                                                                                                                                                                          |
| idb                                                                                                                                                                              | 8.0.4     | ISC                                                                                                                                                                                                                                                                          |
| ts-fsrs (thuật toán FSRS)                                                                                                                                                        | 5.4.2     | MIT                                                                                                                                                                                                                                                                          |
| qrcode-generator                                                                                                                                                                 | 2.0.4     | MIT                                                                                                                                                                                                                                                                          |
| jsQR (giải mã QR khi trình duyệt không có BarcodeDetector; tải riêng khi bấm «Quét mã QR»)                                                                                       | 1.4.0     | Apache-2.0 (`public/licenses/jsQR-LICENSE.txt`)                                                                                                                                                                                                                              |
| lucide-preact (biểu tượng)                                                                                                                                                       | 1.93.0    | ISC                                                                                                                                                                                                                                                                          |
| workbox-window (qua vite-plugin-pwa)                                                                                                                                             | 7.4.1     | MIT                                                                                                                                                                                                                                                                          |
| onnxruntime-web (ONNX Runtime Web, Microsoft; gói JS `ort.wasm.bundle` và lõi WebAssembly `ort-wasm-simd-threaded.wasm`) — chỉ tải khi người học bật «Chấm phát âm (thử nghiệm)» | 1.31.1    | MIT (`public/licenses/onnxruntime-web-LICENSE.txt`). Lõi WebAssembly được biên dịch từ mã C++ của ONNX Runtime cùng các thư viện bên thứ ba mà dự án ONNX Runtime liệt kê trong tệp ThirdPartyNotices.txt của họ; gói npm không kèm tệp này (xem `docs/QUESTIONS.md` mục 17) |
| Fbank kiểu Kaldi và giải mã transducer (`src/lib/asr/`) — viết mới theo mô tả thuật toán công khai của Kaldi / kaldi-native-fbank và sherpa-onnx, không chép mã                  | —         | Theo giấy phép mã nguồn của dự án                                                                                                                                                                                                                                            |
| Hàm băm cyrb53 (`src/lib/hash.ts`, viết lại theo thuật toán công bố của bryc)                                                                                                    | —         | Public domain                                                                                                                                                                                                                                                                |

## 6. Công cụ phát triển (không đóng gói)

| Gói                                                                                                                                              | Phiên bản | Giấy phép                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ----------------------------------------------------------------------------------------------------------- |
| vite                                                                                                                                             | 8.4.4     | MIT                                                                                                         |
| @preact/preset-vite                                                                                                                              | 2.10.6    | MIT                                                                                                         |
| vite-plugin-pwa                                                                                                                                  | 2.0.0     | MIT                                                                                                         |
| typescript                                                                                                                                       | 6.0.3     | Apache-2.0                                                                                                  |
| zod (schema nội dung, chỉ lúc build)                                                                                                             | 4.6.7     | MIT                                                                                                         |
| tsx                                                                                                                                              | 4.23.16   | MIT                                                                                                         |
| vitest                                                                                                                                           | 5.1.2     | MIT                                                                                                         |
| fake-indexeddb                                                                                                                                   | 6.2.9     | Apache-2.0                                                                                                  |
| happy-dom                                                                                                                                        | 21.0.4    | MIT                                                                                                         |
| @playwright/test                                                                                                                                 | 1.63.0    | Apache-2.0                                                                                                  |
| axe-core, @axe-core/playwright                                                                                                                   | 4.14.1    | MPL-2.0                                                                                                     |
| lighthouse                                                                                                                                       | 13.8.0    | Apache-2.0                                                                                                  |
| chrome-launcher                                                                                                                                  | 1.2.3     | Apache-2.0                                                                                                  |
| eslint                                                                                                                                           | 10.17.0   | MIT                                                                                                         |
| prettier                                                                                                                                         | 3.10.3    | MIT                                                                                                         |
| ffmpeg (libmp3lame) — mã hoá mp3 lúc build, cài từ hệ điều hành                                                                                  | —         | LGPL/GPL (công cụ, không phân phối)                                                                         |
| wordlist-english (danh sách SCOWL mức 10–35 của Kevin Atkinson) — kiểm tra không lọt chữ tiếng Anh ra giao diện, chỉ dùng trong validate và test | 1.2.1     | Gói: MIT; danh sách SCOWL: giấy phép kiểu MIT/BSD của SCOWL (xem `node_modules/wordlist-english/Copyright`) |

## 7. Dịch vụ bên ngoài lúc chạy

- **Umami Cloud** (umami.is): bộ đếm ẩn danh, **chỉ khi chủ dự án bật trong `public/config/site.json` và người học
  đồng ý** (DECISIONS mục 60). App không đóng gói hay tải mã nào của Umami; chỉ gửi số liệu tới API của dịch vụ.
  Mã nguồn máy chủ Umami: github.com/umami-software/umami (giấy phép MIT). Hiện chưa bật.
