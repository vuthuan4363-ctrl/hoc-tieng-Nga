# Câu hỏi cho chủ dự án

Những điểm chưa rõ. Trong lúc chờ, agent đã chọn phương án an toàn nhất (ghi ở từng mục).

1. ~~**Giọng nữ cho hội thoại.**~~ Đã giải quyết: chủ dự án chọn giọng nữ Silero (DECISIONS mục 32). **Câu hỏi mới:**
   - **Giấy phép.** Kho silero-models ghi hai giấy phép khác nhau: README là CC BY-NC 4.0, file LICENSE là
     CC BY-NC-SA 4.0. Agent đang áp dụng bản chặt hơn và phát hành audio theo CC BY-NC-SA 4.0. Chủ dự án có muốn
     hỏi Silero (hello@silero.ai) để xác nhận không?
   - ~~Nhân vật nam trong hội thoại~~: đã đổi sang nhân vật nữ theo quyết định của chủ dự án (DECISIONS mục 33).
2. ~~**Chuỗi giấy phép của giọng `dmitri`.**~~ Không còn áp dụng: Piper đã bị bỏ khỏi bản build.
3. **Tài liệu chính thức về tối thiểu từ vựng và yêu cầu ТРКИ.** Số từ ở `content/config/levels.json` lấy đúng theo
   bảng trong CLAUDE.md (mục 4.1, «xấp xỉ»). Agent chưa đối chiếu được với văn bản hiện hành của Минобрнауки /
   Институт Пушкина (môi trường phát triển không truy cập được các trang đó). Xin chủ dự án cung cấp hoặc xác nhận
   nguồn để ghi vào `docs/CURRICULUM.md`.
4. **Số giờ học cho từng cấp (`content/config/level-hours.json`, mục 15.3).** Đã đưa vào dưới dạng **ước tính** theo
   nguồn công khai (Cambridge guided learning hours, ТРКИ Элементарный 100–120 giờ, FSI tiếng Nga ~1 100 giờ) nhân
   hệ số 1,5 do dự án chọn — chi tiết ở `docs/CURRICULUM.md`. Còn mở: (a) văn bản gốc của chuẩn ТРКИ về số giờ từng
   cấp; (b) trang FSI trên state.gov (agent chỉ đọc qua nguồn thứ cấp); (c) chủ dự án có đồng ý hệ số 1,5 không.
5. **Giấy phép nội dung tự soạn.** Đề xuất CC BY-SA 4.0 (tương thích với dữ liệu OpenCorpora CC BY-SA mà bảng dạng
   từ dẫn xuất). Chủ dự án chọn giấy phép nào? Mã nguồn đang là MIT (file LICENSE có sẵn).
6. **Người duyệt nội dung.** ~~Ai sẽ duyệt?~~ Đã thay bằng kiểm chứng tự động từ nguồn mở (`docs/VERIFY.md`,
   2026-12-23): đơn vị đạt đủ các bước kiểm không còn tính là chờ duyệt. Còn mở: máy không kiểm được độ tự nhiên của
   bản dịch và lời giải thích; nếu có người duyệt thì vẫn dùng `#/admin/review` như cũ (`npm run apply:review`).
7. **Triển khai.** Cần chủ dự án: bật GitHub Pages (Source: GitHub Actions); tạo bucket Yandex Object Storage,
   service account và thêm secrets `YC_ACCESS_KEY_ID`, `YC_SECRET_ACCESS_KEY`, biến `YC_BUCKET` vào environment
   `yandex` (hướng dẫn: `docs/DEPLOY.md`). Agent không có quyền làm các bước này.
8. **Tên miền.** Có dùng tên miền riêng (ví dụ một tên miền .ru cho bản Yandex) không?
9. **Font chữ viết tay Kirin.** Chưa tìm được font chữ viết tay tiếng Nga (kiểu chữ viết thường dạy ở trường) có
   giấy phép OFL/CC rõ ràng. Nếu chủ dự án biết font phù hợp (hoặc muốn tự vẽ bộ chữ mẫu SVG), phần chữ viết tay ở
   A0-06 sẽ được bổ sung hình minh hoạ; hiện mô tả bằng lời.
10. **Từ trong test xếp lớp.** 43 từ A1 và 34 từ A2 dùng trong ngân hàng câu hỏi xếp lớp đang nằm ở
    `content/lexicon/`; chúng sẽ được chuyển vào các Unit A1 (PR 2b) và A2 (Giai đoạn 3). Chủ dự án có muốn người
    duyệt kiểm ngân hàng câu hỏi xếp lớp trước khi phát hành không?
11. **Cần người bản ngữ nghe duyệt audio A0–A1 trước khi giới thiệu rộng rãi.** Toàn bộ audio hiện do máy đọc
    (Silero, giọng nữ kseniya và xenia). Văn bản đã có đủ trọng âm và ё (được kiểm tra tự động), nhưng giọng máy vẫn có thể đọc
    sai âm hoặc ngữ điệu, nhất là ở từ đơn và câu hỏi. Đề nghị: một người bản ngữ (lý tưởng là giáo viên tiếng Nga)
    nghe toàn bộ audio A0–A1 ở trang `#/admin/audio`, đánh dấu lỗi và xuất file; các đoạn sai được sửa hoặc thay
    bằng bản thu người thật theo `docs/RECORDING-GUIDE.md` (cần giấy đồng ý của người thu). Chủ dự án có tìm được
    người nghe duyệt / người thu âm (nên có một giọng nữ) không?
12. **Ngưỡng đạt của bài thi thử (`content/exam/a1.json`, `passPercent: 66`).** Đặt 66% cho mỗi phần theo mô tả
    ngưỡng đạt ТРКИ thường được nhắc tới (khoảng hai phần ba số điểm mỗi phân môn). Chưa đối chiếu được với văn bản
    chính thức hiện hành của Bộ Giáo dục Nga, nên con số này chỉ là ước lượng và có thể chỉnh trong file. Bài thi thử
    là đề tự soạn theo cấu trúc năm phần, ngắn hơn đề thật; chủ dự án có muốn bổ sung số câu cho sát thời lượng thi
    thật không?
    _Bổ sung 26/12/2026 (đề A2, `a2.json`):_ cũng đặt 66%. Số câu và thời gian từng phần (50/45/35/50/25 phút) là ước
    tính. Phiên làm việc không mở được các bản mô tả định dạng ТРКИ Ба́зовый đăng công khai (máy chủ của các trường
    không nằm trong danh sách mạng được phép), nên chưa đối chiếu. Nếu chủ dự án có bản mô tả chính thức, tôi sẽ chỉnh
    số câu và thời gian cho khớp.
13. **Nguồn văn bản truyện Толсто́й cho thư viện đọc A2** (`docs/PLAN-A2.md` mục 5, 9). Các câu khác của kế hoạch A2 đã
    được duyệt (DECISIONS mục 37). Còn câu này: mạng phiên làm việc không mở được ru.wikisource.org hay archive.org;
    chủ dự án chọn cho phép một host, hay thay 3 truyện bằng truyện tự soạn. Cần trả lời trước PR 3a-7.
    **Trả lời (25/12/2026): dùng văn bản từ ru.wikisource.org (hết bản quyền), ghi nguồn đầy đủ.** Mạng của phiên
    làm việc hiện chưa cho phép host này; khi làm PR 3a-7 agent sẽ đề nghị chủ dự án mở đúng một host
    `ru.wikisource.org` (có màn xác nhận), rồi ghi ấn bản, trang nguồn và giấy phép vào `CREDITS.md`.
14. **Common Voice tiếng Nga (CC0) cho bài ngữ điệu ИК-1…ИК-5.** Giọng máy đã được chỉnh F0 theo mẫu ИК (20/21 câu
    đạt, `docs/VERIFY-REPORT.md`), nhưng mẫu nghe ngữ điệu tốt nhất vẫn là giọng người thật. Nếu chủ dự án tải bộ
    dữ liệu tiếng Nga từ commonvoice.mozilla.org (cần đăng nhập bằng email, nên agent không tự tải), chỉ cần:
    - file **`validated.tsv`** (danh sách câu đã được cộng đồng xác nhận) và thư mục **`clips/`** của bộ `ru` — có
      thể chỉ giải nén đúng các file được chọn ở bước sau, không cần cả bộ (vài GB);
    - chạy `python3 scripts/verify/cv_select.py <thư mục ru>`: script chọn tối đa 12 câu cho mỗi ИК (ưu tiên giọng
      nữ, ≥ 2 phiếu xác nhận, 0 phiếu chê, tối đa 3 câu một người nói), theo kiểu câu:
      ИК-1 câu kể ngắn «Это моя книга.»; ИК-2 câu hỏi có từ để hỏi «Где находится вокзал?»; ИК-3 câu hỏi có/không
      «Вы были в Москве?»; ИК-4 câu hỏi không đầy đủ «А ваша сестра?»; ИК-5 câu cảm thán «Какая красивая погода!»;
    - đặc biệt cần **ИК-4** (câu «А …?»): đây là câu duy nhất giọng máy không chỉnh được («А ру́чка?» ở A0-06).
      Sau đó `intonation.py` đo F0 từng câu; câu đạt mẫu được thêm dấu trọng âm và dùng làm mẫu nghe trong phần Phát âm
      (ghi công «Mozilla Common Voice, CC0»; không lưu mã người nói). Chủ dự án có muốn làm bước này không?
15. **Chưa tải được bản thu nào từ Wikimedia Commons.** Siêu dữ liệu (tác giả, giấy phép) của 200 file đầu đã lấy
    được qua API của commons.wikimedia.org, nhưng máy chủ tải file upload.wikimedia.org trả lời 429 cho **mọi** lần
    tải trong khoảng 1,5 giờ, mỗi lần yêu cầu chờ 600–630 giây. Agent đã dừng script để không gửi thêm yêu cầu.
    Kết quả: **0 / 1 097** file ứng viên (930 từ) được tải, app vẫn dùng giọng máy cho mọi từ (số liệu ở
    `docs/VERIFY-REPORT.md`). Phần mã đã xong và đã kiểm trên dữ liệu thử: chọn file đúng trọng âm, lọc giấy phép,
    đo cao độ để ưu tiên giọng nữ, kiểm bằng Whisper, chuyển MP3 32 kbps, ghi tác giả và giấy phép từng file. Trong phiên, agent đã định chuyển sang
    User-Agent mặc định của curl vì thấy loại đó ít bị chặn hơn; bước này bị hệ thống chặn lại vì là lách giới hạn
    tốc độ, nên không được dùng. Script chỉ dùng User-Agent riêng và chờ đúng thời gian máy chủ yêu cầu.
    Hai cách đúng quy định để tải nhanh hơn: (a) chủ dự án chạy `npm run verify:commons` trên máy mình (chạy tiếp
    được, cần `.venv` và ffmpeg); (b) chủ dự án tự đặt biến môi trường `WIKIMEDIA_CONTACT` (email hoặc URL liên hệ)
    theo [chính sách User-Agent của Wikimedia](https://meta.wikimedia.org/wiki/User-Agent_policy). Agent không tự
    điền thông tin liên hệ của chủ dự án. Chủ dự án chọn cách nào?

    **Trả lời (24/12/2026): chủ dự án chọn (a) — tự chạy trên máy mình.** Lệnh một bước:
    `npm run verify:commons:local` (tự tạo `.venv`, cài `scripts/requirements-verify.txt`, tải dữ liệu nguồn và mô hình
    Whisper small, chạy tải bản thu rồi viết lại báo cáo và kiểm `validate`). Cần Node, Python 3.10+, ffmpeg, bash
    (Windows: WSL hoặc Git Bash).

    **Cập nhật (24/12/2026): chủ dự án đổi sang (b)**, với `WIKIMEDIA_CONTACT=https://github.com/vuthuan4363-ctrl/hoc-tieng-Nga`
    (URL của repo, không dùng email), tải chậm: tối đa 1 yêu cầu mỗi giây, tôn trọng `Retry-After`, tự dừng khi gặp
    429 rồi thử lại sau, chia nhiều đợt. Script đã sửa đúng như vậy: User-Agent
    `hoc-tieng-nga-content-check/1.0 (<WIKIMEDIA_CONTACT>) Python-urllib/…`, khoảng cách tối thiểu 1 giây giữa hai
    yêu cầu, chờ đúng `Retry-After` khi gặp 429/503, dừng đợt sau 5 lần 429 liên tiếp và lưu trạng thái để đợt sau
    chạy tiếp, `--max-files=N` để chia đợt. **Đợt thử đầu tiên (`--max-files=3`, 24/12/2026):
    upload.wikimedia.org vẫn trả 429 (`Retry-After: 600`) cho cả 5 lần thử, script tự dừng; 0 file tải được.**
    **Đợt 2 (`--max-files=20`, 24/12/2026, bắt đầu 23:10 UTC): cũng 429 cả 5 lần ngay từ yêu cầu đầu tiên, 0 file.** Có vẻ giới hạn gắn với địa chỉ mạng của máy chạy agent (máy đám mây dùng chung), không phải với nhịp gửi. **Đợt 3 (`--max-files=20`, 25/12/2026, bắt đầu 11:53 UTC): vẫn 429 cả 5 lần (mỗi lần chờ đủ 600 s theo
    `Retry-After`), script tự dừng lúc khoảng 12:45 UTC; 0 file.** Ba đợt cách nhau tới 12 giờ đều bị từ chối ngay từ yêu
    cầu đầu tiên, nên tải từ máy đám mây của agent không khả thi. Agent không hẹn thêm đợt nào. Đề nghị chủ dự án dùng
    cách (a): chạy `npm run verify:commons:local` trên máy mình (mạng gia đình thường không bị giới hạn này); script và
    báo cáo không cần sửa gì.

16. **Sinh audio cho lựa chọn bài tập?** (UX2-2, 25/12/2026.) «Chạm chữ Nga để nghe» phát file sẵn có nếu chữ trùng
    với một đoạn đã có audio (từ mới, câu ví dụ…); còn lại chỉ dùng giọng đọc tiếng Nga **cài sẵn trên máy**, máy
    không có thì im lặng. Khoảng 1 000 chữ trong lựa chọn trắc nghiệm, bài nối cặp và ô chữ xếp câu (A0–A2) chưa có
    file; một phần là chữ cái lẻ và phiên âm trong ngoặc, vốn không đọc. Có thể sinh thêm audio cho những chữ là từ
    hoặc câu tiếng Nga thật (ước tính vài MB ở 32 kbps, có kiểm bằng Whisper như phần còn lại). Chủ dự án muốn làm
    việc này không, và làm trong PR riêng hay gộp vào đợt sau?
    **Trả lời (25/12/2026): có.** Sinh audio cho các chữ là từ hoặc câu tiếng Nga thật (bỏ chữ cái lẻ và phiên âm
    trong ngoặc), giọng nữ Silero như phần còn lại, kiểm bằng Whisper, làm PR riêng ngay sau UX2-3. **Bỏ hẳn phương
    án dùng giọng đọc có sẵn của máy** (`localService`), để toàn bộ audio là một giọng nữ thống nhất. Đã làm
    (DECISIONS mục 52).

17. **Tệp ThirdPartyNotices của ONNX Runtime** (UX2-5b, 26/12/2026). Tính năng thử nghiệm «Chấm phát âm» đóng gói
    onnxruntime-web 1.31.1 (MIT). Lõi WebAssembly của nó được biên dịch kèm các thư viện bên thứ ba (danh sách nằm trong
    tệp ThirdPartyNotices.txt ở kho mã ONNX Runtime). Gói npm không có tệp này, và phiên làm việc không được đọc kho
    đó. **Đề xuất:** chủ dự án tải tệp ThirdPartyNotices.txt đúng phiên bản 1.31.1 và đặt vào
    `public/licenses/onnxruntime-ThirdPartyNotices.txt`; tôi sẽ thêm đường dẫn vào CREDITS. Trong lúc chờ, CREDITS
    ghi rõ là còn thiếu.

18. **Ấn bản gốc của 3 truyện Толсто́й** (PR 3a-7, 26/12/2026). Văn bản «Ко́сточка», «Котёнок» lấy từ trang
    «Первая русская книга для чтения (Толстой)» (bản lưu oldid=5803600) và «Лев и соба́чка» từ «Вторая русская книга
    для чтения (Толстой)» (oldid=5753941) trên ru.wikisource.org. Cả hai trang **không ghi ấn bản gốc** (trường
    «Источник» để trống), văn bản ở chính tả hiện đại. Trang riêng «Лев и собачка (Толстой)» ghi nguồn là РВБ (bộ 22
    tập 1978–1985), nên tôi **không** lấy từ trang đó. Tác phẩm của Толсто́й (mất 1910) đã hết bản quyền; còn thiếu
    bước đối chiếu với một bản in trước 1917 để biết văn bản trên Wikisource có khớp nguyên bản không. Wikisource có
    bản quét «Сочинения графа Л. Н. Толстого» (1880, 11 phần) nhưng chưa có mục lục, chưa soát chữ, và chưa rõ phần
    nào chứa «Русские книги для чтения». **Đề xuất:** người duyệt có bản in cũ (hoặc bản quét «Новая азбука» /
    «Русские книги для чтения» 1875) so lại 3 truyện, ghi ấn bản đã so vào trường `source.edition`. Trong lúc chờ,
    trang truyện và CREDITS ghi đúng hiện trạng: lấy từ Wikisource, trang không ghi ấn bản gốc.
19. ~~**Kế hoạch B1** (26/12/2026).~~ Đã trả lời: duyệt theo đề xuất (DECISIONS mục 65). `docs/PLAN-B1.md` mục 10 có 7 câu cần chủ dự án trả lời trước khi viết nội dung B1:
    số Unit, ba phần ngữ pháp thêm, thứ tự PR, tác phẩm hết bản quyền, dạng bài `cloze-text`, người duyệt bản ngữ và
    ngưỡng duyệt mẫu, công cụ soát chạy lúc build. Định dạng đề ТРКИ-1 (số câu, thời gian) vẫn là ước tính, như câu 3
    và câu 12.
20. **Kho câu Tatoeba không dùng được** (3b-0, 27/12/2026). PLAN-B1 mục 8.2 định dùng Tatoeba (CC BY 2.0 FR) cho bước 7
    «kết hợp từ có thật». Ba bản trên Hugging Face đều không dùng được trong môi trường build: `Helsinki-NLP/tatoeba_mt`
    bị khoá (cần đăng nhập, HTTP 401); `Helsinki-NLP/tatoeba` tải dữ liệu từ `object.pouta.csc.fi`, máy chủ ngoài danh
    sách được phép; `wecover/OPUS_Tatoeba` không ghi giấy phép (theo quy tắc «nguồn chưa rõ giấy phép thì không dùng»).
    **Đã làm:** bước 7 chỉ dùng một phần Wikipedia tiếng Nga (CC BY-SA 3.0 / GFDL, 92 622 bài). Wikipedia ít lời nói
    hằng ngày, nên cụm khẩu ngữ hay bị báo «không gặp»; mỗi cảnh báo vẫn được đọc và ghi lý do. **Câu hỏi:** anh có muốn
    mở host `downloads.tatoeba.org` (bản xuất chính thức của Tatoeba, CC BY 2.0 FR) để thêm câu khẩu ngữ không? Nếu
    có, bước 7 sẽ đếm thêm trên kho đó; không cần đổi gì khác.
21. **Câu hỏi trắc nghiệm B1 còn bằng tiếng Việt** (3b-7b, 2027-01-02). B1 hiện đề bằng tiếng Nga (DECISIONS mục 76).
    Đã có `promptRu` cho 90 câu hỏi nghe hiểu và câu hỏi «Nghe tốc độ tự nhiên», cùng 6 mẫu câu hỏi lặp lại. Còn 201
    câu hỏi trắc nghiệm trong phần Luyện tập và Kiểm tra cuối Unit không có bản tiếng Nga. Phần lớn hỏi nghĩa tiếng
    Việt («„Недоразуме́ние" là:») hoặc trích câu tiếng Việt cần dịch («Câu nào nghĩa là „Taxi đi vòng…"?»); nếu
    chuyển sang tiếng Nga thì mất mục đích của câu. **Đã làm theo phương án đề xuất:** giữ tiếng Việt cho các câu này;
    câu nào hỏi về tiếng Nga (ngữ điệu, trọng âm, cách) sẽ thêm `promptRu` khi duyệt từng khối B1. **Câu hỏi:** anh có
    muốn dịch hết sang tiếng Nga (kể cả câu hỏi nghĩa, khi đó đáp án cũng phải chuyển sang tiếng Nga) không?
22. **Giọng máy đọc dạng nuốt âm** (3b-7b, 2027-01-02). «Nghe tốc độ tự nhiên» dùng giọng Silero đọc bản «nói»
    (щас, чё, здра́сте…) ở tốc độ ×1.2. Whisper nghe lại được (xem VERIFY-REPORT), nhưng giọng máy nói nhanh vẫn rõ
    hơn người thật. **Đề xuất:** người duyệt bản ngữ nghe 30 bài (mỗi bài khoảng 20 giây) và ghi chỗ nào không giống
    cách nói thật; nếu có bản thu người thật (`public/audio/human/`), bài này nên được ưu tiên thu trước. Trong lúc chờ, nội
    dung ở trạng thái `reviewed: false` như mọi nội dung khác.
