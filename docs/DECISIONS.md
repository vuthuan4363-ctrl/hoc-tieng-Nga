# Quyết định kỹ thuật

Mỗi mục: quyết định — lý do — hệ quả.

1. **Preact thay vì React.** Đúng gợi ý của CLAUDE.md; nhẹ (~4 KB gzip) giúp giữ ngân sách 200 KB JS. Không dùng
   `preact/compat` hay thư viện router: route và lazy-load tự viết (`src/app/router.ts`, `src/app/lazy.tsx`).
2. **Router kiểu hash + `BASE_PATH` tương đối (`./`).** Một bản build chạy được ở mọi đường dẫn con (GitHub Pages,
   Yandex, thư mục bất kỳ) mà không cần cấu hình máy chủ hay trang 404 fallback.
3. **TypeScript 6 (strict, `noUncheckedIndexedAccess`).** typescript-eslint chưa hỗ trợ TS 7 tại thời điểm viết.
4. **CSS Modules + design tokens (biến CSS)** trong `src/styles/tokens.css`: màu sáng/tối, cỡ chữ (nhân với
   `--font-scale`), khoảng cách, bo góc, vùng bấm 44px, thời lượng chuyển động (tắt khi `prefers-reduced-motion`).
   Chế độ font dễ đọc tăng cỡ chữ, giãn dòng và giãn chữ.
5. **Nội dung là JSON, kiểm tra bằng Zod chỉ lúc build.** `content/schema/index.ts` là nguồn duy nhất của schema;
   JSON Schema (`content/schema/json/`) sinh ra từ đó để trình soạn thảo gợi ý. Ứng dụng chỉ `import type` từ schema
   nên Zod không vào bundle.
6. **Biên dịch nội dung** (`scripts/build-content.ts`) ra `public/data/<cấp>/…` (mỗi Unit một file, từ điển, bảng
   dạng từ, bảng tra) và `public/data/catalog.json` (danh mục + danh sách file theo cấp). Service worker cache
   **theo từng cấp** (`level-a1`…), nút «Tải cấp … để học offline» tải sẵn cả cấp.
7. **Service worker chỉ precache vỏ ứng dụng** (JS, CSS, font, icon). Dữ liệu và audio cache khi dùng
   (StaleWhileRevalidate cho dữ liệu, CacheFirst cho audio vì tên file là băm nội dung). Cập nhật theo kiểu
   _prompt_: người dùng bấm «Cập nhật», không tự tải lại giữa bài.
8. **Audio sinh sẵn lúc build** (Piper ở Giai đoạn 1–2a, Silero từ mục 32), mp3 mono 32 kbps (Giai đoạn 1 dùng 40 kbps; hạ xuống 32 kbps ở Giai đoạn 2 theo duyệt của chủ dự án); tên file = `cyrb53("v1|giọng|văn bản NFC")` →
   văn bản đổi thì tên đổi, cache không bao giờ cũ. Văn bản đưa vào TTS giữ dấu trọng âm U+0301 (Piper đọc đúng
   trọng âm); ngoại lệ phát âm trong `content/audio/overrides.json`. Thiếu file → Web Speech API.
9. ~~**Chỉ hai giọng nam (denis, dmitri).**~~ Thay bằng giọng nữ Silero (mục 32).
10. **Lưu trữ qua interface `ProgressStore`** (`src/lib/storage/types.ts`), cài đặt IndexedDB (`idb`) và bộ nhớ
    (fallback khi trình duyệt chặn IndexedDB, và cho unit test). Ngày giờ lưu dạng epoch ms để sao lưu JSON không
    mất kiểu. Sau này thêm store đồng bộ đám mây mà không phải sửa tính năng.
11. **Sao lưu có phiên bản + migration** (`src/lib/storage/backup.ts`): `BACKUP_VERSION`, bảng `MIGRATIONS[n]`.
    **Mã chuyển máy**: JSON → deflate-raw (`CompressionStream`) → base64url, tiền tố `HTN1.`; nếu vừa 2 953 byte thì
    hiện QR (đường dẫn `#/import?c=…`), không thì dùng mã chữ / file. Không có máy chủ trung gian.
12. **FSRS bằng ts-fsrs** (retention 0,9, bật fuzz và bước ngắn hạn). Thẻ: từ (hai chiều), điểm ngữ pháp đã sai,
    bài tập đã sai. Hàng đợi «Ôn hôm nay»: đến hạn → mới, xen 1 câu sai sau mỗi 4 thẻ.
13. **Chấm điểm** (`src/lib/grading.ts`): chuẩn hoá bỏ trọng âm, е = ё (nhưng nhắc nếu thiếu ё), bỏ hoa/thường và
    dấu câu; nhiều đáp án đúng; "bẫy" có giải thích riêng; phát hiện sai đuôi, thiếu/thừa từ, sai trật tự. Lỗi gõ
    nhẹ chỉ chấp nhận ở dạng chép chính tả/dịch/biến đổi câu, **không bao giờ** bỏ qua lỗi sai đuôi.
14. **Bàn phím ảo ЙЦУКЕН và gõ chuyển tự** (`zh→ж`, `shch→щ`, `e'→э`…) trong `RuInput`; bỏ các tổ hợp mơ hồ.
15. **Tra từ**: mỗi từ tiếng Nga là một nút (mẫu roving tabindex — cả đoạn là một điểm Tab). Bảng dạng biến đổi → từ
    gốc sinh lúc build bằng pymorphy3/OpenCorpora, kiểm tra chéo với các dạng ghi trong nội dung.
16. **Ghi âm (MediaRecorder) và dạng sóng** chỉ trong bộ nhớ tab, không lưu, không gửi đi. **Không làm nhận dạng
    giọng nói**: Web Speech API nhận dạng trên Chrome gửi âm thanh lên máy chủ của Google (vi phạm mục 2.2/2.3), và
    chưa có mô hình nhận dạng tiếng Nga đủ nhỏ để chạy hoàn toàn trong trình duyệt trong ngân sách hiện tại.
17. **Không có giao diện planner ở Giai đoạn 1** (mục 15.7): chỉ mô hình dữ liệu (`src/lib/planner/types.ts`) và
    interface (`src/lib/planner/planner.ts`), đã nằm trong IndexedDB và file sao lưu. Thiết kế: `docs/PLANNER.md`.
18. **Kiểm thử**: Vitest cho logic; Playwright trên bản build thật ở 375px và 1280px, mọi test đều chặn request ra
    ngoài origin và bắt lỗi JS; axe-core (fail với serious/critical); test offline với service worker thật;
    Lighthouse (`npm run lighthouse`) ≥ 90 cả bốn mục trên khổ điện thoại.
19. **Trò chơi (Giai đoạn 2a)**: «Ghép cặp có tính giờ» dùng **đồng hồ bấm giờ đếm lên** và kỷ lục cá nhân thay
    vì đếm ngược, để vừa có yếu tố tốc độ vừa giữ quy tắc «không đếm ngược gây áp lực» (mục 7). Từ chỉ lấy từ các
    Unit đã xong phần Từ mới hoặc đã qua; từ sai được lưu (`game-weak:<trò>`) và xuất hiện trước ở lượt sau.
    Săn trọng âm bỏ các từ có ё (ё luôn mang trọng âm nên không cần đoán). Mỗi câu đúng 2 XP, xong lượt +5 XP.
20. **Màu chỉnh cho đạt WCAG AA** (Giai đoạn 2a, đã duyệt): so với DESIGN.md, `--ok` ở chế độ sáng tối hơn
    (`#0B7A4F`), `--pri-soft` ở chế độ tối là `#1B2349`, chữ trên nút chính/xanh lá ở chế độ tối dùng màu tối
    (`--on-pri`, `--on-ok`). Test `tests/unit/contrast.test.ts` kiểm mọi cặp chữ/nền.
21. **Phông chữ**: ~~Unbounded (tiêu đề)~~ (thay bằng Montserrat, xem mục 30) + Manrope bản biến thiên (thân chữ)
    theo DESIGN.md, Noto Sans làm dự phòng cho ký hiệu IPA. Tất cả OFL 1.1, tự host, sinh lại bằng `npm run build:fonts`.
22. **Không có «tim»/mạng**: màn hình bài tập chỉ hiện «Câu 4/12»; sai không bị khoá bài (mục 7: không dùng cơ chế
    gây áp lực).
23. **Điều hướng**: 5 mục chính (Hôm nay, Lộ trình, Ôn tập, Trò chơi, Từ điển); danh sách cấp/Unit nằm trong trang
    Lộ trình; Tiến độ, Sổ lỗi sai, Bảng tra, Cài đặt, Dạng bài tập, Giới thiệu nằm trong menu thanh trên. Các đường
    dẫn cũ (`#/learn`…) vẫn mở được.
24. **Từ chức năng chuyển từ A1 xuống A0** (э́то, да, нет, вот, кто, что, а, мы, семья́, как, и…): các Unit A0 cần
    chúng để có câu ví dụ thật; validator kiểm «không dùng từ cấp cao hơn».
25. **Từ dùng trong test xếp lớp nằm ở `content/lexicon/<cấp>.json`** cho tới khi Unit tương ứng được soạn (khi đó
    chuyển vào Unit). Nhờ vậy validator vẫn kiểm trọng âm, từ điển và cấp độ cho mọi câu hỏi.
26. **Chữ viết tay**: chưa tìm được font Kirin viết tay có giấy phép OFL rõ ràng phù hợp → phần chữ viết tay ở A0-06
    mô tả bằng lời (nét, cách nối, chữ dễ nhầm), không dùng ảnh hay font chưa rõ giấy phép (xem QUESTIONS.md).
27. **Test xếp lớp thích ứng kiểu Bayes** (`src/lib/planner/placement.ts`): giữ phân phối xác suất trên các cấp cho
    từng kỹ năng, chọn câu ở cấp đang có xác suất cao nhất, dừng khi độ tin cậy đủ, hết câu hoặc hết 10 phút. Đáp án
    xáo trộn theo hạt giống cố định từ id câu để xem lại được.
28. **Mục tiêu mặc định luôn khả thi**: trang Đặt mục tiêu tự chọn thời hạn ngắn nhất (từ 3 tháng) đủ giờ với
    30 phút/ngày; nếu một năm vẫn chưa đủ thì dùng phương án «kéo dài thời hạn» của planner. Nút «Tạo lộ trình» chỉ
    bật khi khả thi (mục 15.3).
29. **Danh sách tuần trong Lộ trình được thu gọn** (tuần trước, tuần này và 6 tuần tới) với nút «Hiện tất cả N tuần»;
    chế độ «Theo tháng» cho cái nhìn tổng thể.
30. **Tiêu đề dùng Montserrat thay Unbounded** (700; hero và số liệu lớn 800; `letter-spacing -0.02em`;
    `line-height 1.1`). Lý do: Unbounded quá rộng và nặng với chữ Việt nhiều dấu; các font Inter, Onest, Nunito Sans
    đặt dấu trọng âm U+0301 lệch vị trí; Montserrat đặt dấu chính xác. Khi kiểm tra bằng fontTools còn phát hiện
    **Manrope không có U+0301** và không có điểm neo dấu cho nguyên âm Kirin (kể cả bản đầy đủ trên google/fonts), nên
    dấu trọng âm trong chữ thân bị lệch trên toàn app. Vì vậy subset Kirin của Manrope bị bỏ: chữ Kirin trong nội dung
    dùng Montserrat 400–600, còn chữ Latin/Việt vẫn là Manrope. `tests/e2e/fonts.spec.ts` kiểm tra vị trí dấu bằng phân
    tích điểm ảnh (đã xác nhận test bắt được lỗi với bộ font cũ) và so ảnh mẫu.
31. **Chất lượng phát âm**: văn bản đưa vào TTS thiếu trọng âm hoặc thiếu ё là **lỗi** (`validate:content` và
    `build:audio` đều chặn, `scripts/lib/tts-check.ts`). Bản thu người thật cùng tên trong `public/audio/human/`
    được ưu tiên hơn giọng máy: danh sách khoá nằm trong `catalog.humanAudio` (sinh lúc build) nên trình phát không
    phải thử tải rồi nhận 404; lỗi tải thì lùi về giọng máy rồi Web Speech. Bản thu người thật bắt buộc có người
    thu và ngày ký giấy đồng ý trong `content/audio/human.json`. Trang ẩn `#/admin/audio` để nghe duyệt và xuất lỗi.
    Nút «Nghe chậm» (0,75×, giữ cao độ) cho từng câu hội thoại.
32. **Toàn bộ audio đổi sang giọng nữ Silero TTS, chuẩn phát âm văn học (chuẩn Moscow)** theo quyết định của chủ dự án.
    - Mô hình `v5_6_ru`, bản tiếng Nga mới nhất trong kho. Giọng chính `kseniya`. Trong hội thoại, người nói thứ hai
      dùng `xenia`; `baya` dành cho người nói thứ ba.
    - Trọng âm truyền tường minh: dấu U+0301 trong nội dung được đổi thành `+` đặt trước nguyên âm nhấn
      (`scripts/lib/silero-text.ts`). Từ một âm tiết có nghĩa cũng được đánh `+`, hư từ không nhấn (в, на, и, не…) thì
      không. ё giữ nguyên. Silero chạy với `put_accent`, `put_yo`, `put_stress_homo`, `put_yo_homo` đều tắt, nên không
      tự đoán trọng âm hay tự thêm ё.
    - Bỏ Piper (denis, dmitri) khỏi bản build. Không dùng Piper `irina` vì giấy phép bộ dữ liệu là Unknown.
    - **Giấy phép phi thương mại.** README của kho ghi CC BY-NC 4.0, còn file LICENSE là CC BY-NC-SA 4.0; dự án theo
      bản chặt hơn. **Nếu web thu phí, gắn quảng cáo hoặc nhận tài trợ thương mại thì phải mua giấy phép thương mại
      của Silero hoặc thay toàn bộ audio** (thu âm người thật theo `docs/RECORDING-GUIDE.md`, hoặc dùng giọng TTS có
      giấy phép cho phép thương mại).
    - Tên file audio có chứa tên giọng (`audioKey`), nên đổi giọng thì mọi file đổi tên và cache cũ tự hết hạn.
33. **Người nói trong hội thoại là nữ**, để khớp với giọng đọc (mục 32).
    - A0: Па́па/Сын → Ма́ма/Дочь.
    - A1-01: Минь là nữ sinh viên; Серге́й Ива́нович → Светла́на Ива́новна; Макси́м → Ма́ша. Người kể bài nghe là И́ра,
      thay cho Ива́н.
    - Ba người nói dùng ba giọng: `kseniya`, `xenia`, `baya`.
    - Nhân vật nam chỉ còn được nhắc tới trong câu. Ngữ pháp vẫn dạy đủ dạng nam và nữ.
    - Quy tắc chi tiết ở `docs/CONTENT-GUIDE.md`.
34. **Audio tải theo Unit, không tải trước cả cấp** (chủ dự án yêu cầu, 2026-12-22).
    - Service worker chỉ precache vỏ app; `data/**` và `audio/**` không nằm trong precache. Có e2e kiểm tra
      (`tests/e2e/audio-loading.spec.ts`).
    - `npm run build:content` sinh `data/<cấp>/audio.json`: danh sách audio và tổng dung lượng của từng Unit và của bài
      thi thử (`<cấp>-exam`).
    - Mở một Unit (đã mở khoá) hoặc bài thi thử thì app tải nền audio của **riêng** bài đó vào cache `level-<cấp>`, tối
      đa 4 file song song. Không tự tải khi trình duyệt bật «tiết kiệm dữ liệu» (`navigator.connection.saveData`) hoặc
      đang offline; khi đó hiện nút «Tải bài này để học offline (… MB)». Mỗi Unit A1 khoảng 0,65–0,85 MB.
    - Nút «Tải cấp … để học offline» ở trang Lộ trình vẫn giữ, chỉ chạy khi người học bấm.
    - Cùng một đoạn audio dùng ở hai cấp được lưu ở cả hai thư mục cấp (hiện 31 file, 106 KB), để gói offline của
      mỗi cấp tự đủ. Giữ nguyên vì phần trùng rất nhỏ.
35. **Báo cáo tuần, nghe liên tục, nhắc học, chuyển máy nhiều QR** (IDEAS mục 8, 2, 4, 3; chủ dự án duyệt 2026-12-22).
    - Nhắc học bằng file `.ics` do người dùng tự mở trong ứng dụng Lịch; app không gửi thông báo đẩy (mục 7 CLAUDE.md).
      Giờ «trôi» (không `TZID`) để lịch theo giờ máy khi đi giữa Việt Nam và Nga; `UID` cố định.
    - Báo cáo tuần chỉ đọc dữ liệu trên máy, không gửi đi; chia sẻ bằng in/PDF của trình duyệt. Thêm hai trường **tuỳ
      chọn** `DayActivity.skills` và `UnitProgress.passedAt`: dữ liệu cũ vẫn hợp lệ nên giữ `BACKUP_VERSION = 1`.
      Kỹ năng suy từ dạng bài tập (`skillOfExercise`); bài viết tự chấm không tính.
    - Nghe liên tục chỉ phát file audio đóng gói sẵn, không lùi về Web Speech khi chạy nền (giọng trình duyệt không ổn
      định, và trên vài trình duyệt có thể gọi máy chủ).
    - Mã chuyển máy `HTN2.` nén thẻ theo cột, làm tròn số thực FSRS tới 0,01 và thời điểm tới phút; file `.json` vẫn
      giữ nguyên độ chính xác. Mã `HTN1.` vẫn nhập được.
    - Chuỗi QR 800 ký tự mỗi mã: QR quá dày rất khó quét từ màn hình. Quét trong app bằng `BarcodeDetector`, không có
      thì jsQR (Apache-2.0, giấy phép ở `public/licenses/jsQR-LICENSE.txt`), tải riêng khi bấm «Quét». Không quét
      bằng dịch vụ ngoài.

36. **Bổ sung từ vựng A1 tới ~780** (chủ dự án yêu cầu, 2026-12-22).
    - Ưu tiên thêm từ vào Unit có sẵn khi hợp chủ điểm (71 từ); phần còn lại thành 3 Unit mới theo chủ điểm Элементарный
      còn thiếu (học đại học, nghề nghiệp, tả người). Không dồn vào lexicon không có bài, để mọi từ A1 đều được dạy, có
      bài luyện và audio.
    - Danh từ chỉ có số nhiều: pymorphy3 đưa về dạng gốc số ít (де́ньги → деньга́), nên bộ kiểm tra và bảng hình thái tra
      thêm theo các dạng khai báo trong `forms` của mục từ (`DictIndex.byForm`).
    - Sửa phát âm TTS bằng danh sách ngoại lệ (`ску́чн` → `ску́шн`), không sửa văn bản hiển thị.
    - Trang `#/admin/review` hiện từng trang 50 mục: nội dung đã hơn 2 000 mục, vẽ một lần làm điện thoại chậm.

37. **Kế hoạch A2 (`docs/PLAN-A2.md`) được duyệt theo đề xuất** (chủ dự án, 2026-12-22).
    - Giai đoạn 3 chia thành 3a (A2) và 3b (B1, lập kế hoạch sau).
    - Động từ chuyển động có tiền tố: A2 dạy по-, при-, у-, в-, вы- với идти́ / е́хать, và за-, до-, пере- ở mức từ
      vựng; B1 dạy hệ thống đầy đủ. Đây là điều chỉnh so với CLAUDE.md mục 4.2 (xếp tiền tố vào B1), theo yêu cầu
      của chủ dự án.
    - 24 Unit A2, ~520 từ mới; thư viện đọc là tính năng chung cho mọi cấp, làm trước (PR 3a-1); có trò chơi
      «Chuỗi cách».
38. **Thư viện đọc** (PR 3a-1, theo kế hoạch A2 mục 5).
    - Mỗi truyện một file `content/library/<cấp>/<id>.json` (schema `storyFileSchema`); id dạng `lib-<tên>`. Truyện là
      một «nhóm audio» riêng như một Unit: dữ liệu `data/<cấp>/<id>.json`, audio tải theo truyện, không precache.
    - Trường `after` ghi Unit mà sau đó người học biết đủ từ. `validate:content` cảnh báo từ học ở Unit sau `after`
      (trừ từ trong `glossary`), nên truyện thật sự đọc được ngay sau Unit đó.
    - Truyện chưa tới lượt **không bị khoá cứng**: danh sách ghi «Nên đọc sau khi học xong Unit …» nhưng vẫn mở được,
      giống bài test vượt cấp của Unit, để người xếp lớp cao hơn hoặc tự học ngoài app không bị chặn. Đây là điều chỉnh
      nhỏ so với kế hoạch («truyện chỉ mở khi…»).
    - Câu hỏi đọc hiểu dùng 4 dạng chung (mcq, reading-tf, order-paragraph, translate), chạy bằng `ExerciseRunner`;
      câu sai vào Sổ lỗi sai như mọi bài tập. Làm xong câu hỏi thì truyện thành «Đã đọc»; điểm cao nhất lưu trong meta
      `library` của tiến độ (có trong file sao lưu).
    - Truyện hết bản quyền (`source.kind = public-domain`) bắt buộc ghi tác giả, tác phẩm, ấn bản, năm và có tên tác
      phẩm trong `CREDITS.md`; `validate:content` kiểm tra điều này.
    - Preload font Montserrat Kirin cỡ thường (11 KB) trong `index.html`: trang truyện có nhiều chữ Nga ngay màn hình
      đầu, font về muộn làm đoạn văn nhảy (CLS 0,12, Lighthouse hiệu năng 90). Sau khi preload: CLS gần 0, hiệu năng 93,
      các trang khác không giảm.
39. **Hoàn thiện trải nghiệm trước A2** (chủ dự án yêu cầu sau khi dùng thử, 2026-12-22).
    - Test xếp lớp: cần ít nhất **8 câu** mới đưa ra cấp (dừng sớm hơn thì mời làm tiếp hoặc tự chọn cấp); câu đã chọn
      đáp án mà bấm «Dừng» vẫn được tính; kết quả **không vượt cấp cao nhất có Unit** (`capToContent`): khi đo được cao
      hơn, gợi ý cấp cao nhất đang có, ghi cấp đo được và nói rõ nội dung cấp cao hơn đang được bổ sung. Từ «Bắt đầu
      học» vào thẳng câu đầu (`#/placement?start=1`); lời dặn gộp vào bước 3.
    - Kiểm tra chữ tiếng Anh: dùng danh sách SCOWL mức 10–35 (gói `wordlist-english`, chỉ lúc kiểm tra) kết hợp cấu trúc
      âm tiết tiếng Việt, nên không bắt nhầm «con», «tin», «ban». Chạy ở ba chỗ: `validate:content` (nội dung), unit
      test (chuỗi i18n), e2e quét chữ hiển thị và aria-label của 20 trang và 35 phần Unit.
    - Giải thích khi sai được sinh bằng hàm thuần `src/lib/explain.ts` cho các dạng không có lời giải thích soạn sẵn cho
      từng lựa chọn (nối cặp, sắp xếp, trọng âm, gõ một từ, chỗ trống ngoài «bẫy»), thay vì bắt người soạn viết thêm
      cho hơn 1 000 bài. Kèm sửa lỗi `stripStress` làm mất dấu sắc/huyền tiếng Việt.
    - Ghi chú «sẵn sàng offline» chỉ một lần duy nhất: cờ trong `localStorage` (không phải dữ liệu cá nhân, không
      theo dõi), hiện thành thanh mỏng trong thanh trên thay cho toast nổi.
    - Nhãn «chờ duyệt» bỏ khỏi giao diện học; trường `reviewed` vẫn giữ nguyên trong dữ liệu và trang admin.
    - Minh hoạ tách thành chunk tải lười (6,6 KB nén cho 34 hình) để lần tải đầu không tăng; trong lúc tải hiện
      nền trời cùng kích thước nên bố cục không xê dịch.
40. **PR 3a-2 — cách số ít A2** (2026-12-22).
    - **Ngân hàng xếp lớp B1 làm trước nội dung B1.** `validate:content` yêu cầu ngân hàng tới cấp ngay trên cấp cao
      nhất có Unit, để test biết người học đã vượt nội dung hay chưa. Có Unit A2 nên cần `content/placement/b1.json`
      (40 câu, 10 mỗi kỹ năng, ngữ pháp B1 theo `docs/CURRICULUM.md`). Kế hoạch A2 không ghi việc này; từ mới trong
      câu hỏi nằm ở `content/lexicon/b1.json` (29 mục) và `lexicon/a2.json` (thêm 11 mục), sẽ chuyển vào Unit khi soạn.
      Kết quả xếp lớp vẫn không vượt A2 (`capToContent`).
    - **Bảng dạng từ: hai chỗ OpenCorpora khác cách app tra.** OpenCorpora lấy «счастие» làm dạng từ điển của
      «сча́стье» và gộp so sánh cao nhất (лу́чший, ближа́йший) vào хоро́ший, бли́зкий. `build_lemmas.py` thêm bảng
      `LEMMA_ALIASES` và quy dạng so sánh cao nhất về dạng giống đực cách 1 cùng gốc, nên лу́чший, ближа́йший là mục từ
      riêng (thẻ tra hiện đúng nghĩa «tốt nhất», «gần nhất») và bảng dạng được kiểm tra.
    - **Bảng tra theo cấp.** Mỗi cấp một file `content/reference/<cấp>.json`; trang Bảng tra có nút chọn cấp khi có hơn
      một file. Bảng A2 chỉ ghi phần mới (tính từ, đại từ, nhóm danh từ đặc biệt), không chép lại bảng A1.
    - **Từ mượn «yoga»** thêm vào danh sách được phép của kiểm tra chữ tiếng Anh (tiếng Việt dùng nguyên dạng).
41. **PR 3a-3 — đại từ và số nhiều A2, trò chơi «Chuỗi cách»** (2026-12-23).
    - **Bảng 6 cách nằm trong mục từ** (trường `cases` của danh từ: `sg`, `pl`, mỗi bảng 6 dạng có trọng âm), không
      tách thành file riêng. Lý do: trò chơi lấy luôn từ các Unit đã tải, thẻ tra từ và từ điển hiện được bảng mà không
      tải thêm gì, và validate kiểm tra các dạng như mọi chữ tiếng Nga khác (trọng âm, ё, có trong từ điển). Có 91 danh từ
      A0–A2 có bảng; danh từ chỉ có số nhiều (де́ти, лю́ди) chỉ có `pl`.
    - **Kiểm tra bảng cách.** `build_lemmas.py` so từng dạng (đã bỏ trọng âm) với pymorphy3, xét mọi từ đồng âm của từ
      gốc: OpenCorpora có hai «стул» (cái ghế: сту́лья; phân: стулы), lấy phân tích đầu tiên thì báo sai. Validate kiểm
      thêm: cách 1 trùng dạng từ điển, khớp `forms.genSg / nomPl / genPl`, mỗi dạng tối đa một dấu trọng âm. Trọng âm
      không kiểm được bằng pymorphy3 (OpenCorpora không có trọng âm); đã so với các chỗ cùng dạng xuất hiện trong nội
      dung (chỉ khác ở hai từ đồng tự hợp lệ), phần còn lại chờ người duyệt (`reviewed: false`).
    - **Danh từ chỉ có số nhiều** (роди́тели, выходны́е): pymorphy3 quy роди́телям về роди́тель, выходны́м về
      выходно́й, không có trong từ điển. `build_lemmas.py` thêm một phân tích trỏ về mục số nhiều, nên mọi cách số nhiều
      của các từ này tra được. Cùng lúc, so khớp từ gốc không phân biệt е / ё (OpenCorpora ghi «вахтер»).
    - **Trò «Chuỗi cách».** Dễ: số ít, chọn 1 trong 3 dạng, lựa chọn sai lấy từ chính bảng của từ đó (không bịa dạng
      không có thật). Vừa: số ít, gõ. Khó: số nhiều, gõ đủ 6 cách. Số ít không hỏi cách 1 (đó là dạng từ điển đang hiện).
      Lời nhắc hiện câu hỏi của cách (кого́? чего́?), không dùng khung giới từ (к, с, о), để tránh phải dạy ко / со / об
      trong trò chơi. Phản hồi ở cách 4 nhắc quy tắc động vật / bất động vật. Đồng hồ chỉ đếm lên, như các trò khác.
    - **Từ đã chú giải trong truyện không bị cảnh báo cấp độ.** Truyện A1 «Пиро́г на день рожде́ния» chú giải «сама́»,
      nay là từ mới của A2-05; validate không còn coi đó là từ vượt cấp.
    - **Phát âm không trùng A1.** A2-05 ôn ж, ш (A1 đã dạy) và thêm ц, е, ё sau ba âm này; A2-06 dạy trọng âm cách 2 số
      nhiều thay cho «trọng âm số nhiều» (A1-02 đã có); A2-07 dạy ь phân cách trong số nhiều -ья (друзья́, бра́тья)
      thay cho «ь giữa từ» (A1-09, A1-22 đã có).
    - **Lexicon A2** đổi mô tả: chứa từ của ngân hàng xếp lớp, tên riêng và từ phụ trong hội thoại, ví dụ; từ mới chính
      thức nằm trong `unit.json`.
    - **Trang Trò chơi** có 4 thẻ: lưới 2 cột từ 720 px, 4 cột từ 1 100 px, không để lẻ một thẻ.
42. **Sửa tận gốc các test e2e chập chờn** (PR 3a-4, 2026-12-23). Mỗi lỗi đều tái hiện được trước khi sửa và có test hồi
    quy hỏng trên mã cũ, qua trên mã mới.
    - **Trò chơi xoá câu trả lời vừa nhập** (CI của `main` đỏ sau khi gộp #15: «Chuỗi cách (khó)», khổ điện thoại, hỏng
      cả lần chạy lại). «Chuỗi cách», «Nghe và gõ», «Săn trọng âm» xoá ô gõ hoặc lựa chọn trong `useEffect` chạy sau
      lần vẽ đầu. Preact chạy effect ở khung hình kế tiếp, hoặc sau tối đa 100 ms nếu không có khung hình, nên chữ gõ
      ngay khi trò vừa mở bị xoá và nút «Kiểm tra» khoá mãi. Người học gõ nhanh cũng gặp. Nay việc xoá nằm trong hàm
      chuyển câu (`next`); effect chỉ báo tiến độ và phát âm. Test hồi quy làm chậm `requestAnimationFrame` để cửa sổ
      đó luôn mở (mã cũ: hỏng «Chuỗi cách» và «Nghe và gõ» ở cả hai khổ).
    - **Đổi giao diện rồi tải lại ngay thì mất lựa chọn** (`flows.spec`, «đổi chế độ tối được lưu», chập chờn trên CI).
      `updateSettings` ghi bản sao giao diện vào `localStorage` ngay, nhưng ghi IndexedDB bất đồng bộ; tải lại trước
      khi giao dịch xong thì lần mở sau đọc giá trị cũ từ IndexedDB và ghi đè cả bản sao mới. Nay cài đặt mới được giữ
      trong `localStorage` («htn-settings-pending», chỉ trên máy, không gửi đi đâu) tới khi IndexedDB ghi xong; lúc khởi
      động còn bản này thì dùng nó và ghi lại. Sau «Xoá toàn bộ dữ liệu» hoặc nhập sao lưu, IndexedDB vẫn là nguồn đúng.
      Hàm gộp `recoverPendingSettings` có unit test; test e2e giả lập đúng trạng thái giao dịch bị huỷ (mã cũ: hỏng).
    - **Smoke test chờ sai phần.** Đổi phần của Unit chỉ đổi hash, trang không tải lại nên `networkidle` trả về ngay
      và «main h2» đầu tiên có thể là tiêu đề của phần trước; axe khi đó chạy lúc phần mới đang hiện. Thêm
      `gotoUnitPart`: chờ vùng mang đúng tên phần và chờ hết «Đang tải…».
    - **Smoke A0-05 (điện thoại):** chỉ hỏng một lần trong phiên này, không có trong log CI 18 lần chạy gần nhất. Thông
      báo lỗi bị lần chạy sau ghi đè nên không biết nó hỏng ở bước nào. Không tái hiện được qua: 3 lần chạy toàn bộ khổ
      điện thoại (318 test), 40 lần chạy riêng, 30 lần làm chậm CPU 6×, 48 lần chạy song song làm chậm 4×, 150 lần tải
      các phần A0-05 chạy axe (không vi phạm, không lỗi JS), axe ngay sau khi đổi phần. Đã loại trừ: thiếu audio, URL
      ngoài, hiệu ứng SVG, nội dung xáo trộn ngẫu nhiên, IndexedDB tạo trước app. Lỗi «chờ sai phần» ở trên là nguyên
      nhân khả dĩ nhất (khớp test này) nhưng chưa chứng minh được. Từ nay chạy e2e luôn lưu toàn bộ log ra file để giữ
      thông báo lỗi. Sau khi sửa: 30 lần chạy riêng A0-05 khổ điện thoại liên tiếp và toàn bộ e2e (222 test) đều
      qua.

43. **Thể động từ trong dữ liệu và công cụ** (PR 3a-4, 2026-12-23).
    - **Cặp thể** (`aspectPair`) nay bắt buộc hai chiều và khác thể: `validate:content` báo lỗi nếu де́лать trỏ tới
      сде́лать mà сде́лать không trỏ lại, hoặc hai mục cùng НСВ / cùng СВ. 50 cặp A1–A2 đã gắn đủ hai chiều; thẻ tra từ
      hiện cặp của mỗi động từ.
    - **Phân tích hình thái theo thể.** pymorphy3 có thể chọn nhầm từ đồng tự khác thể (наре́зать СВ bị nhận là нареза́ть
      НСВ). `build_lemmas.py` nay lọc phân tích theo thể của mục từ (`impf` / `perf`); `collect-tokens.ts` truyền thể.
    - **Phương án nhiễu chỉ dùng dạng có thật.** Bài chọn thể và trắc nghiệm lấy dạng sai từ thể kia, thì khác hoặc ngôi
      khác, không dùng dạng không có thật như «чита́и», «положь». Validator vốn đã chặn từ không có trong từ điển; quy tắc này ghi vào
      `docs/CONTENT-GUIDE.md` để người soạn sau không bịa dạng sai.
    - **Bài «sửa lỗi»** chỉ thay đúng một từ, nên lỗi «бу́ду + СВ» được soạn thành câu mà một từ sửa là đủ
      (бу́ду сдать → сдава́ть), không dùng câu cần sửa hai từ (бу́ду купи́ть → куплю́).
    - **Mục lục bảng tra** cuộn tới tiêu đề có `scroll-margin-top` bằng chiều cao thanh trên; trước đây trên điện
      thoại tiêu đề bị thanh dính che (test e2e mới hỏng trên mã cũ).

44. **Kiểm chứng nội dung tự động thay cho người bản ngữ duyệt** (PR «Kiểm chứng nội dung tự động», 2026-12-23;
    chi tiết `docs/VERIFY.md`).
    - **Hai nguồn trọng âm mở**: OpenRussian (CC BY-SA 4.0) và Wiktionary qua kaikki.org (CC BY-SA 4.0). Chỉ dùng để
      đối chiếu; dữ liệu không đóng gói vào app. 12 dạng sai đã sửa theo nguồn (ghi công trong `CREDITS.md`).
    - **Không chọn từ gốc «có khả năng nhất»** khi một cách viết thuộc nhiều từ gốc: so với hợp mọi trọng âm. Lọc theo
      từ gốc đã từng đề xuất sửa sai (дорого́й → доро́гой, е́ду → еду́); bỏ hướng đó.
    - **Biến thể** chỉ khi hai nguồn khác nhau ở cùng một từ gốc. Khi có, `validate:content` cảnh báo nếu nội dung
      chưa nhắc dạng còn lại («cũng nói …») để dạy cả hai. Hiện chưa có biến thể nào.
    - **Audio giọng máy** kiểm bằng Whisper offline; ngưỡng 90% độ giống sau chuẩn hoá. Whisper nhỏ hay nghe nhầm từ
      đơn, nên file bị báo được nghe lại bằng mô hình `medium`; file còn bị báo hiện ở `#/admin/audio`.
    - **Ngữ điệu ИК**: chỉnh F0 bằng Praat/PSOLA theo mẫu, đo lại, kiểm Whisper còn nghe đúng; không đạt thì giữ audio
      gốc và báo (không phát hành audio bị méo). Trường `pronunciation.drill[].ik` mô tả từ tâm và loại ИК.
    - **Bản thu Commons / Lingua Libre** thay giọng máy cho từ đơn khi: giấy phép từng file là CC0 / CC BY / CC BY-SA,
      mục Wiktionary chứa file có đúng trọng âm của nội dung (không nhận file của từ đồng tự khác trọng âm), Whisper
      nghe đúng. Ưu tiên giọng nữ (cao độ trung vị > 165 Hz); không có thì nhận giọng nam (yêu cầu «chỉ giọng nữ»
      trước đây áp dụng cho hội thoại giọng máy).
    - **Nhãn chờ duyệt**: đơn vị đạt đủ các bước không còn tính là chờ duyệt (trang Giới thiệu ghi tỉ lệ);
      `#/admin/review` giữ nguyên để người duyệt dùng khi có, kèm lý do máy chưa kiểm được.
    - **Parselmouth (GPLv3)** chỉ là công cụ build, không phân phối cùng app, nên không ảnh hưởng giấy phép MIT của mã
      nguồn.

45. **Trò «Động từ chuyển động» và động từ chuyển động không tiền tố** (PR 3a-5a, 2026-12-24).
    - **Tình huống nằm trong file Unit** (mảng `motion`, tuỳ chọn), không tách file riêng: Unit đã được đóng gói, tải
      theo cấp và kiểm trọng âm, từ điển, cờ duyệt, nên tình huống tự có các bước kiểm đó. Trò chỉ lấy tình huống của
      Unit người học đã học (`learnedMotion`).
    - **Hình đường đi tự vẽ bằng SVG** từ hai trường dữ liệu: `route` (một hướng / đi rồi về / nhiều lần / qua lại) và
      `mode` (đi bộ, xe, bay, nước, chạy, mang, dẫn, chở). Hình để `aria-hidden`; nội dung hình được viết thành chú
      thích bằng lời ngay dưới hình, nên người dùng trình đọc màn hình và người nhìn nhận cùng một thông tin.
    - **Phân biệt bằng hình, không bằng mẹo chữ.** Lựa chọn sai lấy từ cặp kia (cùng phương tiện, khác hướng) hoặc cùng
      hướng khác phương tiện; mỗi lựa chọn có giải thích riêng. Mức khó ẩn bản dịch tới khi trả lời, vì bản dịch tiếng
      Việt («đang», «rồi về») gần như cho đáp án.
    - **Làm sai thì thêm động từ đúng vào ôn tập** (`verb` trỏ về mục từ), không thêm câu: thẻ ôn là thẻ từ.
    - **Trò khác không nhận tình huống làm «từ»**: `eligible` lọc riêng, có unit test.
    - **Quá khứ «đi rồi về»** dạy bằng động từ nhiều chiều (ходи́ла = была́), «lúc đang đi thì…» bằng một chiều (шла).
    - **Danh sách file để tải offline tách khỏi `catalog.json`** (sửa CI của PR này): catalog được mọi trang tải lúc
      mở app, mà danh sách file audio trong đó lớn dần theo từng Unit (130 KB, trong đó 118 KB là danh sách file).
      Thêm 298 file audio làm trang thi thử tụt Lighthouse performance xuống 89 trên CI. Nay danh sách đầy đủ nằm ở
      `data/<cấp>/files.json`, chỉ tải khi bấm «Tải cấp … để học offline» hoặc khi trang Lộ trình kiểm tra cấp đã tải
      chưa; catalog còn 18 KB và chỉ giữ file dữ liệu. Test e2e giữ catalog dưới 40 KB, không chứa đường dẫn audio.
46. **Động từ chuyển động có tiền tố trong trò chơi và bài học** (PR 3a-5b, 2026-12-25).
    - **Tám kiểu đường đi mới** (`setoff`, `arrive`, `leave`, `enter`, `exit`, `dropin`, `reach`, `cross`) cho по-,
      при-, у-, в-, вы-, за-, до-, пере-. Mỗi kiểu có hình riêng (vạch xuất phát và vệt tốc độ, vòng tròn ở đích, vòng
      tròn quanh nhà khi rời đi, toà nhà có cửa khi vào/ra, đường vòng ghé vào một toà nhà nhỏ, cột mốc «đến tận»,
      vạch kẻ đường khi đi qua) và chú thích bằng lời riêng; unit test giữ cho 12 hình khác nhau và chú thích không trùng.
    - **Không dạy tiền tố bằng mẹo chữ.** Lựa chọn sai thường là cùng gốc khác tiền tố (вошли́ / вы́шли / перешли́) hoặc
      cùng tiền tố khác thể (зайду́ / захожу́), nên người học phải nhìn hướng đi và ngữ cảnh.
    - **за-, до-, пере- ở A2 chỉ ở mức từ vựng** (theo PLAN-A2): chỉ dạy những động từ hay dùng nhất khi đi lại trong
      thành phố (зайти́, дойти́, дое́хать до…, перейти́, пересе́сть). Hệ thống tiền tố đầy đủ (под-, от-, об-, с-, раз-…)
      và động từ chuyển động có tiền tố với нести́, вести́, везти́ để sang B1.
    - **Phát âm A2-16 đổi từ «phụ âm cuối tiền tố» sang «[j] ở chỗ nối tiền tố»** (прие́хать, пое́хать, уе́хать): ví
      dụ trong kế hoạch (подъе́хать) cần tiền tố под-, chưa dạy ở A2-16. ъ sau tiền tố được dạy ở A2-17 với các từ đã
      học (подъе́зд, отъе́зд, объявле́ние).
    - **Văn bản TTS phải thuần Kirin.** Chú thích kiểu «(nữ)», «(nam nói)» đặt trong câu tiếng Nga sẽ bị giọng máy đọc
      thành âm lạ. `ttsIssues` nay báo lỗi khi có chữ Latin hay chữ Việt ngoài phần phiên âm `[ … ]`; chú thích như vậy
      đặt ở bản dịch hoặc ở trường `form` của ô điền.
47. **Dạng so sánh hơn trong dữ liệu từ, và câu phức ở A2** (PR 3a-6a, 2026-12-25).
    - **Trường `forms.comp` cho tính từ** (лу́чше, быстре́е). 24 tính từ đã học ở A1/A2 được bổ sung dạng này để thẻ tra
      từ hiện «So sánh hơn» và bài A2-18 dùng được ngay. `build_lemmas` kiểm từng dạng bằng pymorphy3; riêng вы́ше, ни́же
      được chấp nhận khi pymorphy3 nhận ra dạng COMP cùng gốc, vì OpenCorpora xếp chúng vào trạng từ высоко́, ни́зко.
    - **до́лжен / должна́ / должны́ có từ gốc riêng.** OpenCorpora gộp các dạng ngắn này vào до́лжный (= thích đáng);
      `build_lemmas` đổi từ gốc của dạng ngắn thành до́лжен để thẻ tra từ và kiểm tra từ vựng đúng nghĩa «phải».
    - **Lời nói gián tiếp: dạy «giữ thì, chỉ đổi ngôi».** Đây là điểm người Việt làm được dễ (tiếng Việt cũng không lùi
      thì), nhưng người đã học tiếng Anh hay lùi thì; bài nhấn mạnh điều này. Lời nhờ, dặn dạy bằng попроси́ть + nguyên
      mẫu; что́бы + quá khứ để sang B1 cùng thức giả định.
    - **Ngữ điệu với ли:** bài chỉ nói điều chắc chắn: câu hỏi trực tiếp dùng ИК-3 ở từ được hỏi; khi chuyển sang ли, từ
      đó lên đầu vế và là trọng tâm, ли không có trọng âm. Không đưa mô tả đường nét chi tiết cho câu gián tiếp.
48. **Thời gian, tiểu sử và động từ -ся ở cuối A2** (PR 3a-6b, 2026-12-25).
    - **Tiểu sử người thật chỉ dùng sự kiện công khai, lời tự soạn.** A2-22 kể về Валенти́на Терешко́ва qua hội thoại
      do dự án viết; chỉ đưa các mốc phổ biến (năm sinh, nơi sinh, nghề trước khi bay, ngày bay, tên gọi «Ча́йка»), không
      trích hay diễn giải sách, bài báo nào. Ghi chú văn hoá về Гага́рин và Phạm Tuân cũng chỉ ghi ngày tháng.
    - **Tên riêng và số thứ tự vào lexicon A2.** Яросла́вль, Валенти́на, Терешко́ва, шестна́дцатый, девятна́дцатый,
      восьмидеся́тый cần cho câu năm và tiểu sử nhưng không phải «từ mới» trọng tâm, nên đặt ở `content/lexicon/a2.json`.
      Терешко́ва chỉ dùng ở cách 1 vì pymorphy3 không nhận ra dạng biến cách của họ này.
    - **Từ chuyển từ lexicon vào Unit:** че́рез, наза́д (A2-21) và поступи́ть (từ lexicon B1, A2-22), vì đây là trọng tâm
      của bài; validate không cho trùng `ru` giữa Unit và lexicon.
    - **-ся: dạy bốn nghĩa thường gặp, không dạy thuật ngữ.** Bài không dùng các tên «phản thân», «tương hỗ»; chỉ ghi
      «chính mình», «nhau», «tự diễn ra», «chỉ có dạng -ся», kèm câu hỏi chỉ cách (чем? с кем? чего́?). Bị động bằng -ся
      (Дом стро́ится) để sang B2 cùng câu bị động.
    - **Cách đọc -ся / -сь:** bài nói cả cách đọc cứng lẫn mềm đều được chấp nhận ngày nay, và chỉ yêu cầu chắc hai
      điểm: -тся / -ться đọc liền [цə], và không bỏ -сь ở cuối.
    - **A2-24 là Unit ôn tập**, không thêm điểm ngữ pháp mới; bảng tổng kết chỉ về các Unit đã học để người học ôn lại.

49. **Sửa lỗi nhỏ đợt UX 2.0** (PR UX2-1, 2026-12-25).
    - **Hình minh hoạ: mỗi hình khai báo một dải «vùng chính» theo chiều dọc** (`FOCUS` trong
      `src/components/illustrations/scenes.tsx`), không đánh dấu từng phần bằng `data-key` như kế hoạch ban đầu.
      Lý do: các hình có bố cục ngang (nhân vật, vật thể nằm cạnh nhau), chỉ bị cắt theo chiều dọc khi khung dẹt hơn
      tỉ lệ 400 × 320; một dải đủ để mô tả và kiểm tra. `Illustration` đo khung thật rồi đặt `viewBox` dời theo dải
      đó (`visibleBand` trong `src/components/illustrationBand.ts`). Mỗi dải cao tối đa 172, vừa khung thấp nhất
      (trang chủ trên điện thoại 343 × 150). Khung đầu Unit trên điện thoại tăng từ 128 lên 156 px.
    - **Trang ẩn `#/admin/art`** hiện mọi hình ở bốn khung thật (đầu Unit điện thoại, đầu Unit máy tính, trang chủ,
      trò chơi) kèm đường viền vùng chính, để người vẽ kiểm tra bằng mắt; e2e kiểm tra vùng chính của cả 60 hình nằm
      trọn trong khung ở cả 375 px và 1280 px.
    - **Hình A2-24 vẽ lại không có cờ.** Bản trong PR #23 vẽ cờ Nga và cờ Việt Nam, trái quy tắc trong
      `docs/design/DESIGN.md` («Không dùng cờ, quốc huy, hay biểu tượng chính trị»). Bản mới: mái vòm củ hành, nón lá
      và hoa sen, nối bằng đường bay.
    - **Tiêu đề tab:** `useAsync` cố ý giữ dữ liệu cũ trong lúc tải lại (để không nháy trang). Trang Unit và trang
      truyện nay so mã Unit / truyện trong dữ liệu với đường dẫn; lệch thì coi như đang tải.
    - **Bài nối cặp có trường tuỳ chọn `kind`** (`meaning`, `sound`, `pair`). Bỏ trống thì đoán: cột phải toàn chữ Nga
      → `pair`; lời hướng dẫn nói «âm», «cách đọc» → `sound`; còn lại → `meaning`. Nhãn cột và lời hướng dẫn ẩn cho
      trình đọc màn hình đổi theo loại. Bốn bài A0 ghi `kind` rõ ràng.
    - **Unit khoá cho xem trước** mục tiêu, thời lượng, chủ điểm và từ mới (chữ, nghĩa, nút nghe); không có bài tập,
      các phần khác vẫn khoá. Từ Lộ trình, Unit khoá mở trang xem trước thay vì vào thẳng bài kiểm tra.

50. **Bài tập sống động hơn** (PR UX2-2, 2026-12-25).
    - **Âm phản hồi sinh bằng Web Audio**, không thêm file: đúng là hai nốt đi lên, sai là hai nốt đi xuống, gần đúng
      là một nốt; âm lượng 0,08. Rung 15–30 ms qua `navigator.vibrate`; Safari trên iPhone không hỗ trợ nên ở đó
      không rung. Hai công tắc riêng trong Cài đặt, mặc định bật.
    - **Chạm chữ Nga để nghe** (`src/features/exercises/tapAudio.ts`): chỉ dùng file đóng gói sẵn, tra qua danh mục
      audio từng cấp (`data/<cấp>/audio.json`, đã có trong cache offline). Chữ chưa có file thì chỉ dùng giọng Web
      Speech có `localService = true`: giọng đọc trực tuyến của trình duyệt (ví dụ giọng Google trên Chrome) sẽ
      gửi văn bản ra ngoài, trái mục 2.2 của CLAUDE.md. Không có giọng Nga trên máy thì không phát. Tắt ở bài nghe,
      bài đánh trọng âm, trắc nghiệm có audio (phát âm sẽ lộ đáp án) và bài thi thử (giữ điều kiện như phòng thi).
      Không đọc phiên âm trong ngoặc vuông, câu có chỗ trống, hay chữ có dưới 90% chữ cái Kirin.
    - **Phím tắt dùng chung ở `ExerciseRunner`** (`hotkeys.ts`), không viết riêng cho từng dạng bài: phần tử đánh dấu
      `data-choice` (1–9), `data-hotkey="enter"` (nút «Kiểm tra» / «Tiếp tục») và `data-hotkey="replay"` (nút nghe
      câu). Khi focus đang ở một nút, liên kết hay ô chọn, Enter / Space để trình duyệt xử lý như bình thường; khi đang
      gõ thì số và Enter thuộc về ô nhập, nghe lại bằng Ctrl + Space. Bài đúng / sai nhiều nhận định và bài chọn thể
      nhiều chỗ trống chỉ nhận phím số khi có một nhận định / một chỗ trống, để phím 1–9 không bị mơ hồ.
    - **Cài đặt «Chuyển động và hiệu ứng»** (theo hệ thống / giảm / luôn bật). App đặt `data-motion="reduce" | "full"`
      trên `<html>` (cả trong đoạn script đầu `index.html`, trước khi vẽ trang); mọi CSS trước đây dùng
      `prefers-reduced-motion` nay dựa vào thuộc tính này, nên lựa chọn trong app áp dụng cho mọi hiệu ứng.
    - **Chuyển câu**: câu mới mờ và trượt vào 14 px trong 180 ms, chỉ khi `data-motion="full"`.

51. **Bàn phím chữ Nga trên màn hình** (PR UX2-3, 2026-12-25).
    - **Bố cục** giống bàn phím tiếng Nga của điện thoại: hai hàng 11 phím (йцукенгшщзх, фывапролджэ), hàng ba
      ⇧ + 9 chữ + xoá lùi, hàng cuối ё, ъ, dấu trọng âm, dấu cách, Enter. Phím cao 48 px. **Chiều rộng không đạt
      44 px trên điện thoại**: 11 phím trên khổ 375 px còn khoảng 26–27 px mỗi phím (đo ở e2e / ảnh chụp: 26,6 px; bản cũ
      13 phím một hàng chỉ 21,5 px); bàn phím tiếng Nga của điện thoại cũng xếp 11 phím một hàng. Mức này trên ngưỡng 24 px của WCAG 2.2 AA (tiêu chí 2.5.8), có khoảng cách giữa
      các phím; e2e kiểm cao ≥ 44 px và rộng ≥ 24 px. Muốn rộng 44 px thì phải chia bàn phím thành 5–6 hàng, không
      còn giống ЙЦУКЕН nữa, nên không làm.
    - **Ba chế độ** trong Cài đặt: tự động (mặc định), luôn hiện khi gõ, chỉ khi bấm nút. Chỉ ô được chọn gần nhất
      tự mở bàn phím, để bài có nhiều chỗ trống không hiện nhiều bàn phím. Bàn phím không đóng khi ô mất focus (đóng
      lúc người học đang bấm «Kiểm tra» sẽ làm nút nhảy chỗ); đóng bằng nút, Esc, hoặc khi chọn ô khác.
    - **Nhận ra máy đã có bàn phím Nga**: khi sự kiện `beforeinput` do bàn phím của máy sinh ra có chữ Kirin (bàn
      phím ảo chèn chữ thẳng vào giá trị nên không sinh sự kiện; chế độ gõ Latin chỉ sinh chữ Latin; dán và kéo thả
      không tính), hoặc trên Chrome / Edge máy tính `navigator.keyboard.getLayoutMap()` cho phím Q ra «й». App lưu
      cờ `ruLayoutDetected` trong cài đặt (có trong file sao lưu); ở chế độ tự động, từ đó bàn phím chỉ mở khi bấm
      nút. Cờ đặt lại được trong Cài đặt. Không gửi gì ra ngoài.
    - **Màn hình cảm ứng**: khi bàn phím ảo sẽ mở, ô nhập đặt `inputmode="none"` để bàn phím của máy không bật lên
      che màn hình. Người có bàn phím Nga trên điện thoại bấm nút bàn phím để tắt bàn phím ảo; ô nhập được chọn lại để
      bàn phím của máy hiện ra, và lần gõ chữ Kirin đầu tiên sẽ đặt cờ ở trên.
    - **Ô tìm từ điển** gõ cả tiếng Việt lẫn tiếng Nga: dùng `RuInput` ở chế độ `mixed`, không gõ phiên âm Latin
      (sẽ đổi chữ Việt thành Kirin) và bàn phím chỉ mở khi bấm nút. Các ô gõ tiếng Nga khác (bài tập, thi thử, trò
      chơi, thẻ ôn) đã dùng `RuInput` từ trước.
    - **Bảng quy tắc gõ phiên âm** hiện cạnh ô nhập khi bật chế độ này; unit test kiểm bảng khớp với bộ chuyển thật
      và đủ 33 chữ.

52. **Audio cho mọi chữ chạm được trong bài tập; bỏ giọng đọc có sẵn của máy** (PR audio lựa chọn, 2026-12-25, theo
    trả lời của chủ dự án ở QUESTIONS mục 16).
    - `src/lib/tapText.ts` là nơi duy nhất quyết định chữ nào chạm được để nghe: lựa chọn trắc nghiệm, hai dạng ở bài
      chọn thể, cột trái (và cột phải nếu là tiếng Nga) của bài nối cặp, ô chữ của bài xếp câu, từ trong bài sửa lỗi.
      App và script sinh audio (`collectAudio`, nhóm `<bài>.tap`) cùng dùng hàm này, nên chữ nào chạm được thì có file.
    - Không đọc: chữ cái lẻ, phiên âm trong ngoặc vuông, câu có chỗ trống, nhãn có chữ số («ИК-1»). Phần gợi ý trong
      ngoặc tròn được bỏ khi đọc («е́здить (мы)» → «е́здить»), dấu câu dính ở đầu / cuối cũng vậy.
    - 1 425 file mới, giọng nữ kseniya (Silero), MP3 32 kbps: A0 18 file (57 KB), A1 589 file (2,4 MB), A2 818 file
      (3,7 MB). File nằm trong danh mục audio của từng Unit, nên được tải và cache offline cùng Unit.
    - Whisper (small, rồi medium cho file bị báo): 1 276 / 1 349 khoá audio mới đạt (94,6 %, thấp hơn mức chung
      97,5 % vì phần lớn là từ đơn rất ngắn). 73 khoá bị báo: chủ yếu là từ một âm tiết (Что, Кто, час, по…) và
      lựa chọn sai cố ý (У ты, с я, Ха́ное). Các file này hiện ở `#/admin/audio` để người duyệt nghe lại.
    - **Bỏ hẳn Web Speech** trong «Chạm chữ Nga để nghe» (cả giọng cài sẵn trên máy): toàn bộ audio là một giọng nữ
      thống nhất. Chữ không có file thì không phát. Mục 50 (giọng `localService`) không còn áp dụng.

53. **Động lực hằng ngày: nhiệm vụ, huy hiệu, ngày đóng băng dự trữ, màn hình ăn mừng** (UX2-4, 2026-12-25).
    - **Nhiệm vụ:** mỗi ngày 3 nhiệm vụ, chọn từ những việc làm được với nội dung đã mở: ôn thẻ đến hạn (tối đa 10),
      học xong một phần mới của Unit đang học, làm đúng 10 câu, thêm từ mới của Unit đang học vào ôn tập, chơi một
      trò chơi (chỉ khi đã có từ để chơi), học đủ số phút mục tiêu ngày. Có thẻ đến hạn thì nhiệm vụ ôn luôn đứng đầu
      (CLAUDE.md mục 15.4); phần còn lại chọn theo ngày bằng hàm băm của ngày, nên cùng ngày luôn ra cùng danh sách.
      Danh sách được lưu khi sinh (meta `quests`) để không đổi trong ngày. Xong mỗi nhiệm vụ +20 XP, cộng một lần.
      Không có đồng hồ đếm ngược, bỏ qua không mất gì.
    - Để đo nhiệm vụ, `DayActivity` có thêm 3 bộ đếm tuỳ chọn: `correct` (câu đúng hoàn toàn), `parts` (phần Unit
      học xong lần đầu), `games` (lượt chơi). Dữ liệu cũ không có các trường này thì tính là 0.
    - **Huy hiệu:** 12 huy hiệu (Unit đầu tiên; xong A0, A1, A2; 100 / 500 / 1 000 từ đã thuộc; 7 / 30 / 100 ngày
      liên tiếp; bài thi thử đầu tiên làm đủ 5 phần; 1 000 lượt ôn thẻ). Hình SVG tự vẽ trong `BadgeArt.tsx`.
      Ngày đạt (meta `badges`) là ngày app **ghi nhận** lần đầu: với tiến độ có từ trước bản này, đó là ngày đầu mở
      app sau khi cập nhật, không phải ngày đạt thật. Huy hiệu đã ghi thì giữ, kể cả khi nhập lại bản sao lưu cũ hơn.
      Huy hiệu chưa đạt hiện «còn thiếu bao nhiêu» và thanh tiến độ.
    - **Ngày đóng băng dự trữ:** giữ quy tắc cũ (mỗi tuần 1 ngày miễn phí). Thêm: đổi 200 XP lấy 1 ngày dự trữ, giữ
      tối đa 2 (meta `streakFreeze`). **Chủ dự án đã duyệt mức này (2026-12-26).** `computeStreak` nhận thêm tham số dự trữ: phủ ngày bỏ lỡ khi tuần đó đã dùng
      ngày miễn phí, chỉ khi người học đã quay lại học sau khoảng bỏ lỡ, chỉ phủ ngày bỏ lỡ **sau** ngày đổi (không
      mua để cứu chuỗi cũ), và khoảng bỏ lỡ dài nhất được phủ là 4 ngày. Ngày dự trữ đã dùng được ghi lại ngay để
      không bị trừ hai lần. Đổi XP không làm giảm tổng XP ở thanh trên; trang Thành tích hiện riêng «XP có thể đổi»
      (tổng XP − XP đã đổi).
    - **Màn hình ăn mừng:** chỉ lần đầu đạt bài kiểm tra cuối Unit; xong Unit cuối của một cấp thì báo xong cấp.
      Hiện huy hiệu vừa đạt, nút «Học tiếp» (Unit kế tiếp) và «Xem thành tích». Hộp thoại có focus trap, Esc hoặc
      nút × để đóng; hoa giấy và hiệu ứng bật lên chỉ chạy khi chế độ chuyển động là «full» (mục 50).
    - **Trang Thành tích** `#/achievements` (menu và trang Thêm): nhiệm vụ hôm nay, chuỗi ngày, ngày dự trữ, huy hiệu.
      Trang Tiến độ chỉ còn danh sách huy hiệu đã đạt và đường dẫn tới trang này. Không có bảng xếp hạng.
    - **Sao lưu:** mọi dữ liệu mới nằm trong `meta`, vốn đã có trong file sao lưu, nên không cần tăng phiên bản sao
      lưu; bản sao lưu cũ không có các khoá này thì dùng giá trị mặc định (có unit test).
    - JS lần tải đầu: 87,7 KB / 200 KB gzip (trước 85,5 KB; chip chuỗi ngày ở thanh trên nay tính cả ngày dự trữ).

54. **Chấm phát âm offline: so sánh phương án (UX2-5a, chỉ nghiên cứu, chưa thêm vào app)** (2026-12-25).

    **Cách đo.** Script `scripts/research/minimal_pairs_asr.py` lấy đủ 39 cặp tối thiểu trong bài tập của app (рот / кот,
    мы́ло / ми́ло, лук / люк, шар / жар…). Cả 78 từ đã có audio giọng máy kseniya trong app. Mỗi file được chép lại bằng
    từng mô hình, chạy trên CPU của máy chủ phiên này, rồi tính ba chỉ số:
    - (1) chép lại đúng từ;
    - (2) không chép thành từ kia trong cặp;
    - (3) chọn bắt buộc «W hay O»: bản chép gần từ nào hơn, đã coi nguyên âm không nhấn о/а, е/и/я như nhau. Chỉ số
      này gần nhất với cách app sẽ chấm một bài cặp tối thiểu.

    | Phương án                                              | Giấy phép (thư viện / mô hình) | Tải về (int8)                                           | (1) đúng từ        | (2) không nhầm cặp | (3) chọn W/O       | Thời gian 78 file |
    | ------------------------------------------------------ | ------------------------------ | ------------------------------------------------------- | ------------------ | ------------------ | ------------------ | ----------------- |
    | Vosk small-ru (Zipformer2, k2/icefall) qua sherpa-onnx | Apache-2.0 / Apache-2.0        | 26,7 MB                                                 | 65/78 (83 %)       | 73/78              | 66/78 (85 %)       | 2,8 giây          |
    | Whisper base (faster-whisper int8)                     | MIT / MIT                      | ≈ 77 MB (ONNX int8: bộ mã hoá 23 MB + bộ giải mã 54 MB) | 39/78 (50 %)       | 72/78              | 55/78 (71 %)       | 45 giây           |
    | Whisper tiny (faster-whisper int8)                     | MIT / MIT                      | ≈ 41 MB (ONNX int8: 10 MB + 31 MB)                      | 29–30/78 (37–38 %) | 74/78              | 51–52/78 (65–67 %) | 25 giây           |

    Nguồn dung lượng và giấy phép: danh sách file của `alphacep/vosk-model-small-ru` (model card ghi apache-2.0, WER
    9,8 % trên Common Voice ru) và `onnx-community/whisper-tiny`, `onnx-community/whisper-base` trên Hugging Face.
    Thư viện `sherpa-onnx` (k2-fsa) giấy phép Apache-2.0. Thời gian đo bằng bản Python trên CPU máy chủ, chỉ để so
    sánh các mô hình với nhau; trong trình duyệt (WebAssembly) sẽ chậm hơn. Chạy hai lần: Vosk và Whisper base ra
    cùng kết quả, Whisper tiny lệch 1 file giữa hai lần.

    **Nhận xét.**
    - Whisper hay «sửa» thành từ có nghĩa thường gặp: кот → вот / пот, лук → бук. Nó cũng là mô hình lớn hơn nhiều mà
      vẫn kém hơn ở từ đơn ngắn, đúng dạng app cần chấm.
    - Vosk small-ru nhỏ nhất, nhanh nhất, đúng nhiều nhất. Phần sai chủ yếu là:
      - nguyên âm không nhấn cuối từ (мы́ло → «мыла»). Đó là cách đọc đúng (аканье), nên khi chấm phải gộp nguyên âm
        không nhấn như chỉ số (3);
      - кот → «вот»;
      - шар → «жар».
    - `vosk-browser` (Kaldi, mô hình small-ru-0.22 khoảng 45 MB) không thử được: mô hình đó tải từ alphacephei.com,
      host này không mở trong mạng của phiên. Bản Zipformer trên Hugging Face mới hơn, nhỏ hơn và chạy bằng sherpa-onnx.

    **Giới hạn của phép đo (ghi rõ, không đoán).**
    - Mới đo trên **giọng máy chuẩn**, chưa đo trên giọng người Việt nói tiếng Nga. Phiên này không thu được giọng người.
      Độ chính xác với người học chắc chắn thấp hơn.
    - Cần chủ dự án hoặc người học thử tự thu khoảng 50–100 từ / câu, gồm cả câu cố ý đọc sai, để đo lại trước khi bật
      cho mọi người.
    - **iPhone / Safari: chưa thử trên máy thật.**
      - sherpa-onnx có bản WebAssembly chạy một luồng. Bản demo chính thức của dự án chạy Zipformer ngay trong trình duyệt,
        «một luồng, không cần máy chủ». Vì vậy không cần SharedArrayBuffer, không cần header COOP/COEP (GitHub Pages
        không đặt được), và về lý thuyết chạy được trên Safari iOS.
      - Whisper qua whisper.cpp cần đa luồng (COOP/COEP) mới đủ nhanh. Qua transformers.js thì WebGPU trên Safari iOS
        chưa ổn định nên phải lùi về WebAssembly, chậm.
      - Playwright của phiên chỉ có Chromium, nên chưa chạy thử bằng WebKit.

    **Đề xuất cho UX2-5b** (chờ chủ dự án duyệt):
    - Dùng **sherpa-onnx (WebAssembly, một luồng) + Vosk small-ru Zipformer int8**.
    - Mô hình khoảng 27 MB cộng phần WebAssembly của sherpa-onnx (sẽ đo khi đóng gói), tự host trong `public/asr/`
      trên Pages và Yandex. Chỉ tải khi người dùng bấm bật, lưu trong Cache API riêng, không nằm trong precache của
      service worker. Có nút xoá mô hình.
    - Âm thanh chỉ xử lý trong trình duyệt.
    - Cách chấm:
      - ở phần Nói và bài cặp tối thiểu, so chữ nhận được với câu mẫu, đã gộp nguyên âm không nhấn;
      - đánh dấu từ nghe chưa rõ;
      - hiện là **gợi ý** («Máy nghe được: …»), không phải điểm;
      - khi bản chép không gần câu mẫu cũng không gần phương án sai thì hiện «chưa chắc».
    - Repo hiện khoảng 98 MB; thêm khoảng 30–40 MB vẫn xa ngưỡng 500 MB. File lớn nhất (25 MB) dưới giới hạn
      100 MB / file của GitHub.

55. **Ngày «có học» chỉ tính khi có hoạt động thật; Lộ trình trang chủ đủ A0–C2** (2026-12-26).
    - **Lỗi:** chỉ mở bài, bấm «Bắt đầu học» ở màn «Mục tiêu» rồi thoát vẫn được 15 XP «học xong một phần»,
      có khi thêm 20 XP nhiệm vụ. Vì ngày học được tính theo «có XP», chuỗi ngày được cộng dù người học chưa làm gì.
    - **Sửa:**
      - Màn «Mục tiêu» vẫn được đánh dấu đã xem (thanh 11 phần), nhưng không cộng XP và không tính là một phần đã
        học.
      - `isActive` không dựa vào XP nữa. Một ngày chỉ là «có học» khi có ≥ 1 câu trả lời bài tập, ≥ 1 thẻ ôn,
        ≥ 1 lượt chơi, ≥ 1 phần bài học xong (từ phần «Từ mới» trở đi), hoặc đồng hồ học đếm được ≥ 1 phút. Đồng hồ
        chỉ chạy khi tab đang hiển thị và có thao tác trong 2 phút gần nhất.
      - Bản ghi ngày mới có dấu `v: 2`. Bản ghi cũ (không có `v`, ghi trước bản sửa) chưa có đủ bộ đếm nên vẫn tính
        theo XP như trước, để không làm đứt chuỗi đã có. Dấu này nằm trong bản ghi `activity`, nên có trong file sao
        lưu; file cũ nhập vào vẫn đọc được.
    - **Lộ trình trang chủ:** trước đây dừng sau 2 cấp chưa có nội dung (tới B2). Nay hiện đủ 7 cấp A0–C2; cấp chưa
      có Unit ghi «Nội dung đang được bổ sung».
    - Test: `tests/unit/activity.test.ts` (6 test mới) và `tests/e2e/day-activity.spec.ts` (3 test × 2 khổ).

56. **Chấm phát âm thử nghiệm: Vosk small-ru chạy bằng ONNX Runtime Web, chỉ gợi ý** (UX2-5b, 2026-12-26; chủ dự án
    duyệt phương án ở mục 54).
    - **Đổi so với đề xuất ở mục 54: không dùng bản WebAssembly của sherpa-onnx.**
      - Gói npm `sherpa-onnx` 2.0.4 là bản dựng cho Node.js: hệ tệp gắn cứng với Node (NODERAWFS, `require("path")`),
        báo lỗi ngay khi chạy trong trình duyệt.
      - Bản dựng cho trình duyệt của dự án chỉ có trong các bản phát hành trên GitHub hoặc các demo; phiên làm việc
        không được đọc các kho đó, và tự dựng thì phải cài toàn bộ bộ công cụ Emscripten.
      - Thay vào đó: cùng mô hình (Vosk small-ru Zipformer int8), chạy bằng **onnxruntime-web 1.31.1** (MIT,
        Microsoft). Phần trích đặc trưng và giải mã viết mới bằng TypeScript (`src/lib/asr/`):
        - Fbank 80 dải mel kiểu Kaldi, đúng cấu hình sherpa-onnx dùng cho mô hình này. Đối chiếu với kaldi-native-fbank
          trên audio của app: sai khác lớn nhất 0,0003, trung bình 3,5·10⁻⁶.
        - Giải mã tham lam (greedy) cho transducer: decoder ngữ cảnh 2 token, bỏ blank và `<unk>`.
      - Chạy lại 78 file cặp tối thiểu trên Node với onnxruntime-web cho bản chép giống hệt bản sherpa-onnx đã đo ở
        mục 54 (кот → «вот», мы́ло → «мыла», шар → «жар»…).
    - **Chạy trong trình duyệt:**
      - Worker module, WebAssembly một luồng: không cần SharedArrayBuffer, không cần header COOP/COEP. Đã kiểm bằng
        Chromium trên một máy chủ không gửi các header này.
      - Lõi `.wasm` lấy từ Cache API của app và đưa thẳng cho ONNX Runtime (`env.wasm.wasmBinary`), nên thư viện
        không tự tải gì từ mạng. Test e2e chặn mọi request ra ngoài origin vẫn qua.
      - Trên máy chủ phiên: nạp mô hình khoảng 3,7 giây, nghe một câu ngắn khoảng 0,3 giây. Trên điện thoại sẽ chậm
        hơn, **chưa đo trên máy thật**.
    - **Tải và lưu:**
      - Mô hình ở `public/asr/vosk-small-ru/` (26,7 MB, giữ nguyên tệp gốc, revision cố định, kiểm sha256 bằng
        `scripts/fetch-asr-model.sh` và unit test).
      - Lõi ONNX Runtime (14,8 MB) là asset có hash của bản build.
      - Tổng **≈ 42 MB**, chỉ tải khi người học bấm «Bật và tải mô hình» trong Cài đặt. Có thanh tiến độ, nút «Huỷ»,
        tải tiếp được nếu đứt. Mỗi tệp được kiểm sha256 trước khi lưu.
      - Lưu trong Cache API `htn-asr-v1`, **không** nằm trong precache của service worker (`globIgnores: asr/**`;
        tệp `.wasm` vốn không khớp mẫu precache). Nút «Xoá mô hình» xoá hẳn bộ nhớ đệm này.
      - JS lần tải đầu không đổi (89,5 KB gzip). Worker (≈ 80 KB) chỉ chạy khi có bản ghi cần nghe.
    - **Cách hiển thị** (theo duyệt của chủ dự án):
      - Sau khi ghi âm ở phần Nói, nếu đã bật, hiện hộp «Gợi ý của máy» có nhãn **«Thử nghiệm»**, gồm:
        - «Máy nghe được: «…»»;
        - từng từ của câu mẫu: khớp (xanh) hoặc **nghe chưa rõ** (gạch sóng, có chữ ẩn cho trình đọc màn hình);
        - một câu nhận xét.
      - **Không có điểm, không có «sai»**, không ghi vào tiến độ, không tính vào điểm qua Unit. Hộp luôn ghi: máy có
        thể nghe nhầm, nhất là với giọng chưa quen.
      - So sánh (`src/lib/asr/score.ts`):
        - bỏ trọng âm, ё → е, bỏ dấu câu;
        - gộp nguyên âm hay bị giảm (о → а; е, я, э → и) ở cả hai phía, để đọc giảm đúng («мыла» cho мы́ло) vẫn
          khớp;
        - căn từ bằng quy hoạch động;
        - từ chỉ «khớp» khi giống hệt sau khi gộp **và** máy đủ chắc (xác suất token thấp nhất ≥ 0,5);
        - không nghe ra từ nào khớp thì báo «máy chưa nghe rõ».
      - Chưa bật thì phần Nói chỉ có một dòng mời bật kèm liên kết tới Cài đặt.
    - **Quyền riêng tư:** âm thanh đi từ trang vào worker trong cùng tab; không lưu, không gửi đi đâu.
    - **Giới hạn còn lại (ghi rõ):**
      - chưa đo trên giọng người Việt;
      - chưa thử trên iPhone / Safari thật (Playwright của phiên chỉ có Chromium);
      - tệp ThirdPartyNotices của ONNX Runtime chưa có trong repo (QUESTIONS mục 17).
    - **Test:**
      - `tests/unit/asr.test.ts`: Fbank khớp số liệu kaldi-native-fbank, giải mã với mô hình giả, ghép token, so sánh
        câu;
      - `tests/unit/node/asr-files.test.ts`: kích thước, sha256 của mô hình và lõi ONNX Runtime;
      - `tests/e2e/asr.spec.ts` (2 test × 2 khổ):
        - micro giả của Chromium phát câu «Э́то банк.»;
        - tải mô hình, ghi âm, máy nghe «это банк» và khớp hết;
        - ở câu mẫu khác máy báo «chưa rõ»;
        - xoá mô hình thì bộ nhớ đệm bị xoá hẳn;
        - chưa bật thì không có gợi ý.
    - Repo tăng khoảng 27 MB (mô hình); tổng vẫn xa ngưỡng 500 MB.

57. **Hướng dẫn cài app lên màn hình chính** (UX2-6, 2026-12-26).
    - **Trang `#/install`** «Cài app lên màn hình chính». Mở sẵn phần đúng với máy đang dùng (đoán từ User-Agent, chỉ đọc
      trên máy; iPadOS tự xưng Macintosh nên nhận thêm bằng màn hình cảm ứng), người học đổi được:
      - **iPhone, iPad:** Safari → nút Chia sẻ (có ghi chú: trên iOS mới nút có thể nằm trong menu «•••») → «Thêm vào MH
        chính» → Thêm;
      - **Android:** Chrome → menu ⋮ → «Cài đặt ứng dụng» hoặc «Thêm vào màn hình chính» → xác nhận;
      - **Máy khác:** Chrome/Edge trên máy tính, Safari trên Mac (Thêm vào Dock), trình duyệt khác.
      - Hình phác điện thoại tự vẽ bằng SVG, khoanh chỗ cần bấm (chỉ trang trí, các bước đã đủ bằng chữ).
      - Ghi chú: cài thẳng từ trình duyệt, không qua kho ứng dụng, không tài khoản; trên iPhone app đã cài và Safari
        giữ tiến độ riêng, nên nhắc dùng Sao lưu.
    - **Nút «Cài đặt app»** chỉ hiện khi trình duyệt phát sự kiện `beforeinstallprompt` (Chrome, Edge…). App bắt sự kiện
      ngay lúc khởi động, chặn thanh cài tự bật của trình duyệt, chỉ mở hộp cài khi người học bấm. Safari không có sự
      kiện này nên chỉ có các bước.
    - **Lời mời một lần:** trong màn «Hoàn thành Unit!» của lần đầu đạt bài kiểm tra cuối Unit có thêm khung «Cài app lên
      màn hình chính?» với nút «Xem cách cài». Cờ `meta.installOfferShown` (ngày giờ) ghi vào IndexedDB ngay khi mời,
      nên không mời lại dù đóng ngay; cờ nằm trong file sao lưu. Không mời nếu app đã chạy dạng cài đặt
      (`display-mode: standalone` hoặc `navigator.standalone`). Nút được focus vẫn là «Học tiếp».
    - **Mở lại được** từ Cài đặt (thẻ «Cài app lên màn hình chính»), trang Giới thiệu (mục Quyền riêng tư) và trang Thêm.
    - **Test:** `tests/unit/install.test.ts` (nhận dạng máy, mời một lần, không mời khi đã cài);
      `tests/e2e/install.spec.ts` (lời mời sau Unit đầu tiên, đổi loại máy, ba lối mở lại; axe).
    - **Chưa kiểm** trên iPhone và Android thật: phiên chỉ có Chromium trên máy chủ. Tên mục menu ghi theo giao diện
      tiếng Việt phổ biến của Safari/Chrome và có ghi chú «tên mục khác nhau tuỳ phiên bản».

58. **Thi thử Ба́зовый và chế độ «thi như thật»** (PLAN-A2 3a-8, 2026-12-26).
    - **Đề A2** (`content/exam/a2.json`):
      - tự soạn theo năm phần của ТРКИ, không chép đề thật;
      - mỗi câu từ vựng–ngữ pháp có `grammarPoint` trỏ về điểm ngữ pháp của một Unit A2. `validate:content` báo lỗi nếu
        điểm đó không tồn tại hoặc thuộc cấp cao hơn;
      - `build:content` thêm vào `exam.json` bảng `points` (tên điểm, Unit), để trang kết quả hiện tên và liên kết mà
        không phải tải mọi Unit.
    - **Thi như thật** (`#/exam/<cấp>/real`, A1 và A2):
      - Tuỳ chọn, mặc định tắt (ô chọn ở trang đề). Cách luyện từng phần cũ vẫn giữ nguyên.
      - Làm lần lượt năm phần. Mỗi phần có đồng hồ «đã làm / còn», ẩn được (`role="timer"`, `aria-live="off"`
        để trình đọc màn hình không đọc mỗi giây). Hết giờ gợi ý chỉ hiện một dòng nhắc, không khoá bài, không đếm
        ngược gây áp lực (CLAUDE.md mục 7).
      - Ba phần chấm tự động không báo đúng/sai cho tới khi nộp phần (`deferred` trong ChromeContext: Feedback ẩn,
        trả lời xong sang câu sau). Phần viết vẫn tự chấm từng bài như cũ. Phần nói tự chấm theo tiêu chí
        (component `SpeakingTasks` dùng chung với cách luyện từng phần).
      - Nộp sớm có hộp hỏi lại; câu chưa làm tính sai. «Tạm dừng» giữ câu đang làm trong bộ nhớ trang; rời trang thì
        mất lượt thi đang làm (ghi rõ ở màn hình bắt đầu). Chọn cách này vì đơn giản, không phải lưu trạng thái dở.
      - Không cộng XP, không tính ngày học khi đang thi. Câu sai chỉ vào Sổ lỗi sai và FSRS khi người học bấm «Đưa vào
        ôn tập» (`reviewExamMistakes`; dùng chung `saveMistake` với `recordExercise`).
      - Câu sai nhóm theo điểm ngữ pháp, nhóm nhiều câu lên trước. Đề A1 chưa gắn điểm ngữ pháp nên nhóm theo phần.
      - Kết quả lưu vào meta `examHistory:<cấp>` (20 lần gần nhất, nằm trong file sao lưu, không đổi phiên bản sao
        lưu) và cập nhật điểm cao nhất từng phần (`exam:<cấp>`).

59. **Mã mời: rào nhẹ trước mọi trang** (PR «Quản lý truy cập và thống kê», phần 1, 2026-12-26; chủ dự án yêu cầu).
    - **Cách chạy:**
      - Lần đầu mở web chỉ hiện màn hình «Nhập mã mời» (`src/app/Root.tsx`, `src/features/access/`), ở mọi đường
        dẫn, kể cả `#/admin/*`.
      - Trước khi nhập đúng mã, app học (bài học, audio, service worker) chưa được gắn vào trang. Chỉ có JS khung, font
        và hai file cấu hình nhỏ được tải.
      - Mã đúng được ghi vào localStorage (`htn-access`: mã nhận dạng công khai, ngày hết hạn). Lần sau vào thẳng,
        kể cả offline. Nằm ngoài IndexedDB nên file sao lưu và chuyển máy bằng QR không mang theo: máy mới phải nhập
        mã, tiến độ học không bị ảnh hưởng.
      - Mỗi lần mở web, nếu có mạng, app tải lại `config/invites.json` (không qua bộ nhớ đệm, không nằm trong
        precache). Mã đã thu hồi hoặc không còn trong danh sách → về màn hình mã mời, kèm lời báo «tiến độ vẫn còn
        nguyên». Hết hạn được kiểm tra cả khi offline (ngày hết hạn lưu kèm).
      - Link mời `#/invite/<mã>` điền sẵn mã rồi xoá mã khỏi thanh địa chỉ và lịch sử trình duyệt.
      - Sai 5 lần liên tiếp thì phải chờ 30 giây; mỗi lần sai thêm, thời gian chờ gấp đôi, tối đa 15 phút. Lưu ở
        localStorage nên tải lại trang vẫn phải chờ.
      - Gõ bằng bàn phím Nga vẫn nhận: chữ Kirin trông giống Latin (А, В, Е, К, М, Н, Р, С, Т, Х…) được đổi về Latin.
    - **Lưu mã:**
      - Repo chỉ có bản băm PBKDF2-HMAC-SHA-256 (muối 16 byte, 100 000 vòng) của mã trong `public/config/invites.json`,
        cùng ngày tạo, ngày hết hạn, ngày thu hồi.
      - Dùng một muối chung cho cả file (thay vì muối riêng từng mã), để trình duyệt chỉ băm một lần cho mỗi lần thử.
        Nhiều vòng lặp làm việc dò mã từ bản băm công khai tốn thời gian hơn SHA-256 một vòng.
      - Mã: `NGA-XXXX-XXXX`, 8 ký tự từ 31 chữ và số dễ đọc (bỏ 0, O, 1, I, L), khoảng 8,5 × 10¹¹ khả năng.
      - Mã dạng chữ và ghi chú chỉ nằm trong `.invites.local.json` (đã .gitignore) trên máy chạy lệnh. Phiên làm việc
        trên đám mây mất file này khi kết thúc; vẫn thu hồi được bằng mã đầy đủ hoặc mã nhận dạng.
    - **Lệnh:** `npm run invite:new -- --note "…" [--expires NĂM-THÁNG-NGÀY] [--count N]`, `invite:list`,
      `invite:revoke -- <mã | 4 ký tự cuối | mã nhận dạng>` (`scripts/invite.ts`; hướng dẫn: `docs/ADMIN.md`).
    - **Giới hạn (nói rõ với chủ dự án):**
      - Đây là rào nhẹ. Web là trang tĩnh và repo đang công khai, nên người rành kỹ thuật vẫn vượt qua được: sửa
        localStorage, đọc mã nguồn, hoặc tải thẳng file dữ liệu và audio theo đường dẫn. Rào này chỉ chặn người vô
        tình có link.
      - Mã mới và mã thu hồi chỉ có hiệu lực sau khi commit `invites.json` và web được triển khai lại.
      - Lần đầu nhập mã cần có mạng.
    - **Không cho công cụ tìm kiếm lập chỉ mục:** `<meta name="robots" content="noindex, nofollow">` và `robots.txt`
      `Disallow: /`. Lighthouse bỏ mục SEO `is-crawlable` (chặn lập chỉ mục là có chủ ý). Lighthouse đo thêm màn hình mã
      mời, rồi ghi trạng thái «đã nhập mã» vào trình duyệt đo để đo các trang của app.
    - **Kiểm thử:**
      - e2e dùng danh sách mã thử (bản băm sinh lúc chạy test, `tests/e2e/access.ts`), thay cho file thật bằng
        `context.route`. Mặc định trình duyệt test đã nhập mã.
      - `invite.spec.ts` kiểm tra:
        - chưa có mã thì không vào được trang nào, không tải dữ liệu hay audio, không cài service worker;
        - mã đúng, mã sai, mã hết hạn, mã thu hồi;
        - link mời; giới hạn số lần thử; dòng liên hệ.
      - `invite-offline.spec.ts`: offline sau khi nhập mã.

60. **Bộ đếm ẩn danh, chỉ khi người học đồng ý** (PR «Quản lý truy cập và thống kê», phần 2, 2026-12-26; chủ dự án
    yêu cầu, thay đổi có chủ ý so với mục 2.2 của CLAUDE.md «không gọi tên miền ngoài»: đây là ngoại lệ **duy nhất**).
    - **So sánh dịch vụ** (yêu cầu: không cookie, không lưu IP, không định danh, có gói miễn phí, máy chủ ở EU). Các
      trang umami.is và docs.umami.is không truy cập được từ môi trường làm việc (DNS bị chặn). Vì vậy thông tin về Umami
      lấy từ **mã nguồn** (github.com/umami-software/umami, nhánh master), còn gói giá lấy từ kết quả tìm kiếm.
      **Chủ dự án cần xem lại giá và giới hạn trên trang chính thức khi tạo tài khoản.**

      | Dịch vụ                  | Cookie / định danh                                                                                                                                         | Gói miễn phí                                                                                                   | Máy chủ                                 | Sự kiện có thuộc tính                   | Cách gửi                                                            |
      | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------- | --------------------------------------- | ------------------------------------------------------------------- |
      | **Umami Cloud** (chọn)   | Không cookie. Mã phiên = băm(website, IP, trình duyệt, muối đổi hằng tháng). IP chỉ dùng để băm và suy ra quốc gia, không lưu thành trường (theo mã nguồn) | Có (gói Hobby; theo tìm kiếm khoảng 100 000 sự kiện/tháng, giữ 6 tháng; nguồn khác ghi số khác → cần kiểm tra) | Chọn vùng **EU** hoặc Mỹ khi đăng ký    | Có (`name` + `data`)                    | API JSON `POST /api/send`, `/api/batch`; không cần tải script ngoài |
      | GoatCounter              | Không cookie; băm IP+trình duyệt+muối, giữ trong bộ nhớ 8 giờ                                                                                              | Miễn phí cho dùng phi thương mại                                                                               | Không tìm được thông tin vị trí máy chủ | Sự kiện chỉ là tên, không có thuộc tính | Script hoặc pixel                                                   |
      | Plausible                | Không cookie                                                                                                                                               | Không (chỉ dùng thử)                                                                                           | EU                                      | Có                                      | Script                                                              |
      | Cloudflare Web Analytics | Không cookie                                                                                                                                               | Có                                                                                                             | Công ty Mỹ, mạng toàn cầu               | Không có sự kiện tuỳ chỉnh              | Script beacon của Cloudflare                                        |

      Chọn **Umami Cloud, vùng EU**: duy nhất đáp ứng đủ «miễn phí + EU + sự kiện có giá trị». App gửi thẳng tới API
      bằng `fetch`, không tải script nào từ máy chủ ngoài: chỉ có dữ liệu đi, không có mã ngoài chạy trong app.

    - **Cấu hình:**
      - `public/config/site.json` → `analytics.websiteId` và `analytics.host` (bắt buộc `https://`).
      - Để trống (như hiện tại) thì không hỏi, không gửi gì.
      - `disabledHosts`: tên miền luôn tắt bộ đếm (mặc định `yandexcloud.net`, bản đặt tại Nga).
      - File đọc lúc chạy, không cần build lại; chỉ cần commit và triển khai.
    - **Khi nào được đếm:**
      - Hỏi «Đồng ý / Không» **một lần** ngay sau màn hình mã mời. Đổi lại được trong Cài đặt.
      - Không bao giờ hỏi và không gửi khi:
        - múi giờ thuộc Nga (27 múi giờ IANA có mã RU trong `zone1970.tab`, gồm `Europe/Simferopol`);
        - ngôn ngữ trình duyệt là `ru` hoặc `ru-RU`;
        - trình duyệt bật Do Not Track hoặc Global Privacy Control;
        - chạy ở tên miền trong `disabledHosts`.
      - Lựa chọn lưu ở localStorage (`htn-analytics`), không nằm trong file sao lưu.
    - **Dữ liệu gửi:**
      - **Lượt xem:**
        - đường dẫn đã lọc: chỉ giữ phần định danh nội dung như `/unit/a1-03/vocab`; bỏ query (ô tìm từ điển…);
          `#/invite/…` và đường dẫn lạ thành `/khac`;
        - tên miền giới thiệu (không gửi đường dẫn);
        - cỡ màn hình, ngôn ngữ trình duyệt;
        - chế độ trình duyệt hay đã cài như app (sự kiện «Mở web»);
        - quốc gia, thiết bị, hệ điều hành, trình duyệt: máy chủ Umami tự suy ra.
      - **Sự kiện:** tên tiếng Việt + giá trị chung (danh sách đầy đủ ở `#/admin/stats` và trang Quyền riêng tư):
        - nhập mã mời (không kèm mã);
        - test xếp lớp (cấp);
        - mục tiêu (cấp đầu → đích, số tháng);
        - bắt đầu / xong / bỏ dở phần Unit. Bỏ dở = rời phần đó hoặc ẩn trang khi chưa bấm xong;
        - câu làm sai (mã câu);
        - trò chơi;
        - bật chấm phát âm, đổi bàn phím Nga, nghe liên tục;
        - lỗi audio, lỗi trang (tên loại lỗi, loại máy, trình duyệt; không gửi thông báo lỗi, vì có thể chứa nội dung).
      - **Không gửi:** nội dung người học gõ, ghi âm, tiến độ theo từng người, mã mời, mã định danh nào do app tạo.
        `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`.
    - **Cách gửi:**
      - Gộp trong bộ nhớ (tối đa 200 sự kiện), gửi lần đầu sau 5 giây, rồi 2 phút một lần, và khi ẩn trang.
      - Tối đa 6 lần gửi mỗi phiên, vượt thì bỏ.
      - Offline thì bỏ cả lô, không lưu để gửi sau.
      - Dùng `/api/batch`; máy chủ trả 404/405 thì gửi từng sự kiện tới `/api/send`.
    - **Giới hạn:**
      - Máy chủ Umami vẫn thấy IP như mọi request HTTP (dùng để băm và suy ra quốc gia). Mã phiên băm đổi mỗi tháng,
        nên trong một tháng các lượt của cùng một máy/trình duyệt gom được thành một «phiên» trên bảng điều khiển.
        Đó là định danh ngắn hạn do máy chủ tạo, app không gửi mã nào.
      - Số liệu chỉ gồm người đã đồng ý.
      - Người ở Nga dùng bản GitHub Pages với múi giờ hoặc ngôn ngữ khác vẫn có thể được hỏi.
    - **Kiểm thử:**
      - `tests/unit/analytics.test.ts`: điều kiện bật/tắt, lọc đường dẫn, giá trị sự kiện.
      - `tests/e2e/analytics.spec.ts`:
        - fixture chặn request chỉ cho **đúng một** máy chủ giả và chỉ hai đường dẫn API;
        - trước khi đồng ý không gửi gì;
        - từ chối thì không gửi;
        - offline thì bỏ;
        - múi giờ Moskva, ngôn ngữ ru-RU và cấu hình trống thì không hỏi, không gửi;
        - không kèm mã mời hay chữ người học gõ.
      - Mọi test khác chạy với cấu hình thật (trống) và vẫn yêu cầu không có request ra ngoài.

61. **Góp ý bằng link, không máy chủ** (PR «Quản lý truy cập và thống kê», phần 3, 2026-12-26; chủ dự án yêu cầu).
    - **Nơi đặt:**
      - Form ngắn ở trang Thêm.
      - Cuối mỗi Unit, phần Tổng kết, sau nút «Góp ý về bài này».
    - **Nội dung form:**
      - Loại: lỗi nội dung / lỗi phát âm / đề xuất / khác.
      - Nội dung: tối đa 1 500 ký tự, để link không quá dài.
      - Tự kèm mã Unit, nơi góp ý và phiên bản app. Không kèm dữ liệu cá nhân, tiến độ hay mã mời.
    - **Cách gửi:**
      - Có `feedbackEmail` trong `public/config/site.json` → nút «Gửi qua email» mở link `mailto:` điền sẵn tiêu đề
        và nội dung.
      - Có `githubRepo` → nút «Gửi qua GitHub» mở `https://github.com/<repo>/issues/new?title=…&body=…` ở tab mới.
      - App không tự gửi gì, không gọi máy chủ nào: người học xem lại rồi tự bấm gửi trong ứng dụng email hoặc trên
        GitHub.
      - Email để trống, chủ dự án tự điền. `githubRepo` mặc định là repo của dự án.
    - **Giới hạn:**
      - Gửi qua email thì người nhận thấy địa chỉ email của người gửi.
      - Issue GitHub là công khai và cần tài khoản GitHub. Form ghi rõ cả hai điều này.
      - Máy không có ứng dụng email thì link `mailto:` không mở được gì.
    - **Kiểm thử:**
      - `tests/unit/feedback.test.ts`: mã hoá link.
      - `tests/e2e/feedback.spec.ts`: href điền sẵn, chặn gửi khi chưa viết, form cuối Unit kèm mã Unit. Fixture chặn
        request ngoài xác nhận không có request nào.

62. **Ẩn danh dự án** (2026-12-26; chủ dự án yêu cầu).
    - **Giao diện:**
      - Không nhắc tới Claude, Claude Code, Anthropic, AI, «máy soạn», «agent» hay «kiểm chứng tự động bằng máy» ở bất
        kỳ trang nào, kể cả Giới thiệu, Quyền riêng tư, các trang admin, tooltip, `aria-label`, thẻ meta và manifest.
      - Tác giả và người quản lý ghi là **27.06**: trang Giới thiệu, `<meta name="author">`, `package.json`.
    - **Ghi công:**
      - Trang Giới thiệu giữ đủ ghi công bắt buộc, viết trung tính, mục đổi tên thành «Nguồn và giấy phép»: phông chữ,
        Silero TTS, OpenCorpora/pymorphy3, OpenRussian, Wiktionary, bản thu Wikimedia Commons / Lingua Libre, thư viện.
      - Ghi công Wikisource sẽ thêm khi có văn bản lấy từ đó (3a-7).
    - **Ghi chú về nội dung:**
      - Thay ghi chú «soạn với sự hỗ trợ…» và khung «Kiểm chứng nội dung» bằng một câu trung tính: «Nội dung đang được
        hoàn thiện, có thể còn sai sót — mời góp ý.»
      - Dữ liệu vẫn giữ trường `reviewed` / `reviewer` để theo dõi việc duyệt (mục 10 của CLAUDE.md). Chỉ cách diễn
        đạt trên giao diện thay đổi.
      - Trang `#/admin/review` gọi các bước đối chiếu lúc build là «đạt kiểm tra lúc build».
    - **Kiểm thử:** `tests/e2e/anonymity.spec.ts`.
      - Tải hẳn từng trang (mọi loại trang, đủ 11 phần một Unit, mọi truyện, admin, màn hình mã mời và hỏi đồng ý),
        quét chữ hiển thị và các thuộc tính `aria-label`, `title`, `alt`, `placeholder`, thẻ meta.
      - Quét cả toàn bộ `dist/data`, `index.html` và manifest.
      - Báo lỗi nếu có Claude, Anthropic, AI, «máy soạn», agent. «AI» chỉ bắt chữ hoa viết riêng, để chữ «ai» tiếng
        Việt vẫn dùng được.
      - Test này phát hiện một lỗi có từ trước: mở thẳng `#/games?g=…` khi chưa đủ từ đã học thì trang lỗi. Đã sửa:
        chỉ hiện danh sách, thẻ khoá ghi cách mở.
    - **Quy trình git từ nay:**
      - Không thêm dòng ghi công công cụ (`Co-Authored-By`, `Claude-Session`, «Generated with …») vào commit hay PR.
      - Tên nhánh không có tiền tố `claude/`.
      - Tác giả và người commit: `27.06 <27.06@users.noreply.github.com>`, đặt trong `.git/config` của repo, không đặt
        global. Container trên đám mây là tạm thời, nên mỗi phiên đặt lại (xem CLAUDE.md).
      - Không viết lại lịch sử cũ: các commit, nhánh và PR trước vẫn giữ nguyên tên và dòng ghi công.
    - **Giới hạn:**
      - Repo công khai: lịch sử git, tên nhánh cũ, mô tả các PR trước và tài liệu trong `docs/` vẫn còn nhắc tới công
        cụ đã dùng.
      - Bản thân file hướng dẫn cho agent tên là `CLAUDE.md`, vì công cụ đọc đúng tên file này.
      - Việc ẩn danh chỉ áp dụng cho giao diện web và các commit / PR từ nay.

63. **Mã mời ký số và máy chủ kích hoạt nhỏ: so sánh dịch vụ, thiết kế** (2026-12-26; chủ dự án yêu cầu, thay cho cách
    cấp mã ở mục 59. Viết **trước** khi làm. Chia hai PR: «Mã mời ký số và trang quản lý», rồi «Kích hoạt qua máy chủ»).
    - **Vì sao đổi:**
      - Cách ở mục 59 lưu bản băm trong repo, nên mỗi lần tạo hay thu hồi mã đều phải qua PR.
      - Một mã nhập được trên bao nhiêu máy cũng được, nên không chặn được việc chia sẻ mã.
      - Chủ dự án muốn tự tạo mã trên một trang web và chặn chia sẻ mã.
    - **So sánh dịch vụ cho máy chủ kích hoạt.** Yêu cầu: miễn phí; ưu tiên truy cập được từ Nga; lưu được một bảng nhỏ
      và gắn mã với thiết bị một cách nguyên tử (hai máy nhập cùng lúc thì chỉ một máy được); triển khai được từ GitHub
      Actions với khoá để trong GitHub Secrets; người không biết code tự tạo tài khoản được.

      | Dịch vụ                                    | Chi phí                                                                                                                  | Truy cập từ Nga                                                                                                                                                                                                     | Lưu trữ / nguyên tử                                                                                                | Tạo tài khoản                                                                                          |
      | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
      | **Cloudflare Workers + D1**                | Gói Free, không cần thẻ                                                                                                  | **Rủi ro**: từ 09/06/2025 nhà mạng Nga bóp băng thông tới Cloudflare, chỉ ~16 KB đầu của mỗi kết nối đi qua (Cloudflare tự công bố). Mỗi lần kích hoạt chỉ trao đổi vài KB nên _có thể_ vẫn qua. **Phải thử thật.** | D1 (SQLite) ghi tuần tự, `INSERT … ON CONFLICT` là nguyên tử. KV thì không dùng được (nhất quán chậm tới ~60 giây) | Email, không thẻ                                                                                       |
      | Yandex Cloud Functions + YDB serverless    | Free tier mỗi tháng: 1 triệu lần gọi hàm; YDB 1 triệu thao tác và 1 GB (theo trang ưu đãi, chưa đối chiếu trang billing) | Tốt (máy chủ ở Nga); từ Việt Nam truy cập bình thường                                                                                                                                                               | YDB có giao dịch tuần tự hoá                                                                                       | Cần tài khoản thanh toán (thẻ). **Chưa rõ** thẻ Việt Nam có được chấp nhận không. API YDB phức tạp hơn |
      | Deno Deploy, Vercel, Netlify (hàm + KV/DB) | Có gói miễn phí                                                                                                          | Không có số liệu riêng. Theo các bài viết về đợt bóp băng thông 2025, Hetzner, DigitalOcean, OVH cũng bị ảnh hưởng, nên các nhà cung cấp nước ngoài đều có rủi ro tương tự                                          | Tuỳ dịch vụ, thường phải ghép thêm một DB bên ngoài                                                                | Email                                                                                                  |
      | VK Cloud, Selectel, Timeweb (Nga)          | Trả phí, thanh toán kiểu Nga                                                                                             | Tốt                                                                                                                                                                                                                 | Tuỳ                                                                                                                | Khó với người ở Việt Nam                                                                               |

      Nguồn: blog Cloudflare «Russian Internet users are unable to access the open Internet» (2025); trang free tier của
      Yandex Cloud (`yandex.cloud/ru/docs/billing/concepts/serverless-free-tier`, trang ưu đãi `yandex.cloud/ru-kz/all-offers`);
      trang giới hạn D1 và Durable Objects của Cloudflare. Các con số có thể thay đổi, nên kiểm tra lại khi tạo tài khoản.

    - **Đề xuất: Cloudflare Workers + D1, có phương án dự phòng làm sẵn.**
      - **Lý do chọn:**
        - Không cần thẻ.
        - Người không biết code tự làm được.
        - Thử được toàn bộ logic ngay trong môi trường làm việc: D1 là SQLite, Node 22 có sẵn `node:sqlite`.
        - Triển khai bằng GitHub Actions.
      - **Điểm yếu:** truy cập từ Nga chưa chắc chắn. Vì vậy:
        1. Có quy trình nhờ một người ở Nga thử (mở `/health`, rồi kích hoạt một mã thử) **trước khi** bật cho mọi người
           (docs/ADMIN.md).
        2. Lõi máy chủ (`server/activation/core.ts`) viết theo chuẩn Web (Request/Response) và tách lớp lưu trữ, nên
           chuyển sang Yandex Cloud Functions + YDB chỉ cần thêm một lớp nối khoảng 100 dòng, không đụng tới web.
        3. Dự phòng ngay trong mã mời: khi tạo mã có thể chọn «Không cần kích hoạt qua máy chủ», dành cho người ở nơi
           không kết nối được máy chủ. Mã này vẫn ký số và có hạn dùng, nhưng không gắn với thiết bị, nên không chặn được
           chia sẻ. Đây là lựa chọn có ý thức của người quản lý cho từng mã.
    - **Thiết kế mã mời ký số (PR 1).**
      - **Khoá quản lý:**
        - Là cặp khoá Ed25519, tạo ngay trong trình duyệt của chủ dự án ở `#/admin/invites`.
        - Khoá bí mật chỉ nằm ở localStorage của trình duyệt đó. Có nút xuất file để cất.
        - Khoá công khai được ghi vào `public/config/site.json` (`invitePublicKey`) bằng một PR hoặc sửa trực tiếp trên
          GitHub. Khoá công khai không phải bí mật.
      - **Nội dung mã:**
        - Phiên bản và cờ (ví dụ «không cần kích hoạt»).
        - Mã định danh ngẫu nhiên 6 byte.
        - Hạn dùng: số ngày tính từ 2025-01-01, 0 = vĩnh viễn; hết hiệu lực sau 23:59 giờ Việt Nam của ngày đó.
        - Ghi chú (tối đa 40 byte).
        - Chữ ký Ed25519 trên các trường trên. Ghi chú được ký qua **bản băm SHA-256**, để máy chủ kiểm tra chữ ký mà
          không cần nhận ghi chú.
        - Mã mã hoá base64url (dài khoảng 100 ký tự), nên chủ yếu gửi bằng link `#/invite/<mã>` hoặc sao chép–dán.
        - Ô nhập ở cổng nhận được cả mã, cả link dán vào, cả mã cũ dạng `NGA-XXXX-XXXX`.
        - Trên web có khoá công khai để kiểm tra; mã có chữ ký giả hoặc bị sửa một ký tự đều bị từ chối.
      - **Thư viện:** `@noble/ed25519` (MIT, không phụ thuộc gì, dùng SHA-512 của Web Crypto). Không dùng Ed25519 của
        Web Crypto vì iOS dưới 17 và Chrome dưới 137 chưa có.
      - **Hết hạn:** kiểm tra theo đồng hồ máy, không cần mạng. Màn hình hiện «Mã đã hết hạn, liên hệ người quản lý»,
        tiến độ học giữ nguyên. Từ PR 2, máy chủ cũng kiểm tra hạn theo đồng hồ của nó.
      - **Mã cũ** (mục 59, bản băm trong `public/config/invites.json`): vẫn dùng được, không gắn thiết bị, quản lý bằng
        `npm run invite:*` như trước. Lưu ý: repo hiện chỉ có **một** mã cũ (`i09d2fc`). Mã vĩnh viễn thứ hai của chủ dự
        án tạo bằng trang quản lý mới.
      - **Danh sách mã** (ghi chú, ngày tạo, hạn, mã đầy đủ để sao chép lại) chỉ lưu trên trình duyệt của người quản lý
        và nằm trong file xuất. Không có trong repo, không gửi lên máy chủ.
      - **«Bản dành cho: <ghi chú>»:** hiện ở trang Cài đặt và chân trang, đọc từ mã đã lưu trên máy người học.
    - **Thiết kế kích hoạt (PR 2).**
      - **Kích hoạt:**
        - Máy người học tạo một mã thiết bị ngẫu nhiên 16 byte (localStorage).
        - Lần đầu nhập mã: gửi `POST /activate` với các trường đã ký (không kèm ghi chú) và mã thiết bị.
        - Máy chủ kiểm tra chữ ký, hạn và trạng thái thu hồi, rồi gắn mã với thiết bị bằng một câu SQL nguyên tử.
        - Máy khác nhập cùng mã thì nhận «Mã đã được dùng trên thiết bị khác».
      - **Kiểm tra lại:**
        - Sau khi kích hoạt, web học offline như thường.
        - Khi có mạng, tối đa 6 giờ một lần (lúc mở web hoặc khi có mạng trở lại), gửi `POST /check`.
        - Kết quả «đã thu hồi», «hết hạn» hay «đã gỡ khỏi máy này» sẽ khoá máy, tiến độ giữ nguyên.
        - Không gọi được máy chủ thì vẫn cho học.
      - **Lệnh quản lý** (trạng thái, gỡ khoá thiết bị, thu hồi ngay):
        - Ký bằng khoá quản lý, kèm thời điểm. Máy chủ chỉ nhận lệnh lệch không quá 5 phút, để không dùng lại được.
        - Không có khoá quản lý thì không gọi được.
      - **Máy chủ chỉ lưu:** mã định danh, mã thiết bị ngẫu nhiên, thời điểm kích hoạt, thời điểm thu hồi.
        - Không lưu IP, tên, email, ghi chú, hạn dùng.
        - Tắt nhật ký (`observability`) của Worker.
        - Cloudflare vẫn thấy IP ở tầng mạng như mọi máy chủ web; điều này được ghi rõ ở trang Quyền riêng tư.
      - **Ngoại lệ «không gọi tên miền ngoài»:** máy chủ kích hoạt là ngoại lệ thứ hai, sau bộ đếm (mục 60).
        - Chỉ gọi đúng địa chỉ trong `site.json` (`activation.url`).
        - Test e2e chặn mọi địa chỉ khác.
        - Chưa cấu hình `activation.url` thì mã ký số chỉ được kiểm tra offline, chưa chặn được chia sẻ.
    - **Giới hạn (ghi rõ trong PR):**
      - Chặn được việc dùng chung **một mã** trên nhiều máy.
      - Repo và trang web là công khai: người rành kỹ thuật vẫn đọc được nội dung từ mã nguồn, hoặc sửa localStorage để vượt
        cổng. Đây là rào cho người dùng thường, không phải DRM.
      - Xoá dữ liệu trình duyệt, đổi trình duyệt, hay trên iPhone mở link trong Zalo rồi Safari rồi app trên màn hình chính
        đều là «thiết bị khác», vì mỗi nơi có bộ nhớ riêng. Cổng mã mời hướng dẫn mở đúng nơi; người quản lý có nút «Gỡ
        khoá thiết bị».
      - Lộ khoá quản lý thì ai cũng tạo được mã. Khi đó phải tạo khoá mới và thay khoá công khai; mọi mã cũ ký bằng khoá
        cũ sẽ mất hiệu lực.
    - **Chi tiết khi làm PR 2.**
      - Mã đã phát trước khi bật máy chủ: máy người học tự gọi `/activate` ở lần kiểm tra đầu tiên có mạng, nên máy nào
        kiểm tra trước thì giữ mã. Ghi rõ ở docs/ADMIN.md mục 6.6.
      - Mã «không cần kích hoạt»: `/check` gửi không kèm mã thiết bị, máy chủ chỉ trả lời đã thu hồi hay chưa.
      - Máy chủ mất dữ liệu (ví dụ tạo lại D1): `/check` của máy đang dùng mã sẽ gắn lại mã với chính máy đó, thay vì
        khoá người đang học hợp lệ.
      - Lỗi mạng, máy chủ trả lời sai dạng, hay đồng hồ lệch đều **không** khoá người học. Chỉ ba câu trả lời rõ ràng
        («đã thu hồi», «hết hạn», «thiết bị khác / đã gỡ khoá») mới khoá.
      - Cổng mã mời nhắc mở bằng trình duyệt khi đang ở trong Zalo, Messenger…, và trên iPhone nhắc cài app trước rồi
        mới nhập mã (chỉ hiện khi đã bật máy chủ).
      - Kiểm thử: lõi máy chủ chạy với D1 giả lập bằng `node:sqlite` cả trong unit test lẫn e2e (Playwright chuyển yêu
        cầu tới `https://kich-hoat.example.test` vào lõi đó), nên e2e thử cả hai thiết bị, gỡ khoá, thu hồi thật.
      - Phần nối với Yandex Cloud **chưa viết**; chỉ làm khi thử ở Nga (docs/ADMIN.md mục 6.4) thất bại.

64. **Thư viện đọc A2: 7 truyện tự soạn, 3 truyện Толсто́й từ Wikisource** (PR 3a-7, 2026-12-26; chủ dự án chọn nguồn
    ru.wikisource.org).
    - **Truyện tự soạn:** mỗi khối Unit một truyện (mở sau A2-04, 08, 12, 15, 17, 20, 24), nhân vật quen thuộc (Лан,
      Ка́тя, Ни́на Петро́вна), mỗi truyện 160–190 từ, ôn lại ngữ pháp của khối đó (cách 2–6, thể, động từ chuyển
      động có tiền tố, câu điều kiện, lời nói gián tiếp, -ся). Giọng nữ (kseniya, xenia, baya).
    - **Truyện Толсто́й:** «Ко́сточка», «Котёнок» (trang «Первая русская книга для чтения»), «Лев и соба́чка» («Вторая
      русская книга для чтения»). Giữ nguyên câu chữ; chỉ thêm trọng âm, chữ ё, chia đoạn dài. Chú giải dài hơn truyện
      tự soạn vì văn bản dùng từ cổ (по́дле, услыха́ли, ба́рин…). Mở muộn (sau A2-21, A2-22, A2-24) để người học đã
      có đủ ngữ pháp.
    - **Ghi nguồn đúng hiện trạng:** hai trang Wikisource không ghi ấn bản gốc. Trang riêng «Лев и собачка (Толстой)»
      ghi nguồn là bộ 22 tập (1978–1985), nên không lấy từ trang đó. Schema thêm trường tuỳ chọn `source.url` (bản lưu
      oldid cố định, chỉ hiện dạng chữ, app không gọi tới). Câu nguồn trên trang truyện đổi thành «…, in lần đầu năm
      1875; tác phẩm đã hết bản quyền. Văn bản lấy từ …», không còn ghi «theo ấn bản …» khi không biết ấn bản. Việc
      đối chiếu với bản in trước 1917 để lại cho người duyệt (QUESTIONS câu 18).
    - **Lấy văn bản:** đọc trang bằng `action=raw` (API `api.php` của Wikisource trả 429 cho phiên này), vài giây một
      yêu cầu, User-Agent dự án như mọi lần gọi Wikimedia khác. App lúc chạy không gọi Wikisource.
    - **Từ điển:** thêm 112 mục từ A2 thông dụng và tên riêng (ве́рить, держа́ть, коне́ц, перево́д, зверь, хозя́ин…) vào
      `content/lexicon/a2.json`; từ hiếm hay từ cổ chỉ nằm trong chú giải của truyện.

65. **Kế hoạch B1 (ТРКИ-1) được duyệt theo đề xuất** (2026-12-26; chủ dự án duyệt `docs/PLAN-B1.md`).
    - 30 Unit trong 8 khối, tối đa 25 từ mỗi Unit, mục tiêu cộng dồn ~2 300 từ.
    - B1 có thêm động từ vị trí, tính từ ngắn và **nhận biết** phân từ bị động ngắn; phân từ đầy đủ giữ ở B2.
    - Thứ tự PR: 3a-9, 3b-0 (công cụ soát), 3b-1…3b-10.
    - Thư viện B1: 8 bài tự soạn và 4 tác phẩm hết bản quyền (Толсто́й, Крыло́в, Че́хов). Kiểm trường «Источник»
      trên Wikisource trước khi chọn trang.
    - Soát chất lượng hai lớp (PLAN-B1 mục 8): kiểm chéo tự động lúc build (LanguageTool, kho câu mở, dịch ngược opus-mt,
      độ khó văn bản) chỉ để đánh dấu, chỗ máy nghi ngờ được đánh dấu rõ. Chưa có người duyệt bản ngữ; tạm thời một
      người Việt sống ở Nga đọc mẫu khi có thể. Ngưỡng dưới 2 lỗi nặng trên 100 câu; nhật ký ở `docs/REVIEW-LOG.md`.
      Các công cụ này không đóng gói vào app, app lúc chạy không gọi máy chủ nào.

66. **Trò chơi «Hội thoại nhập vai»: kịch bản rẽ nhánh nằm trong Unit** (PR 3a-9, 2026-12-26).
    - **Dữ liệu:** trường `roleplay` của Unit (giống `motion`), nên kịch bản đi qua đúng các bước kiểm tra sẵn có:
      trọng âm, từ đã học, chuỗi tiếng Anh lọt vào giao diện, audio, cache offline, trạng thái `reviewed`.
      Mỗi kịch bản có người nói cùng (tên, vai, giọng) và các lượt; mỗi lựa chọn mang nhãn `best` / `ok` / `wrong`,
      lời giải thích tiếng Việt và lượt tiếp theo (`next`).
    - **validate:content** kiểm tra: id duy nhất, lượt bắt đầu tồn tại, mỗi lượt hỏi có ≥ 2 lựa chọn và ≥ 1 câu hay
      nhất, lựa chọn `best`/`ok` phải có `next`, mọi lượt tới được từ lượt đầu, có lượt kết thúc và lượt nào cũng đi
      tới được kết thúc, giọng người học khác giọng người nói cùng.
    - **Cách chơi:** chọn sai mà không có nhánh riêng thì chọn lại ở lượt đó (câu sai bị gạch). Câu «tạm được» vẫn đi
      tiếp, nhưng giải thích chỉ ra cách nói tự nhiên hơn; một số câu tạm được dẫn sang nhánh khác (ví dụ không nhắc giờ
      yên lặng thì nửa đêm phải sang gõ cửa). Điểm tính theo lần chọn đầu ở mỗi lượt; màn kết quả liệt kê câu hay nhất
      ở các lượt chọn sai, không có nút thêm vào ôn tập (câu dài, không phải mục từ).
    - **Độ khó:** dễ hiện bản dịch cả câu nói lẫn lựa chọn; vừa ẩn bản dịch (nút «Xem nghĩa»); khó chỉ cho nghe câu
      của người nói cùng (nút «Hiện chữ»), lựa chọn chỉ bằng tiếng Nga.
    - **4 kịch bản đầu**, mỗi kịch bản mở khi học xong phần Từ mới của Unit chứa nó, chỉ dùng từ đã có trong từ điển tới
      cấp đó (thêm 4 mục từ: жаль, случи́ться, бо́лее, что́-нибудь): ký túc xá (A2-07, tiệc của hàng xóm), nhà ga
      (A2-17, mua vé tàu), quán cà phê (A2-18, gọi món theo lời khuyên), phòng khám (A2-21, gọi điện đặt lịch). Hai
      giọng nữ khác nhau cho hai người nói (người học: kseniya; người nói cùng: xenia hoặc baya).
    - **Ngân hàng xếp lớp A2** (40 câu, 10 mỗi kỹ năng) đã rà lại: mọi từ ở phần từ vựng đều được dạy trong Unit A1–A2
      (забы́ть học cùng cặp thể với забыва́ть ở A2-10), câu ngữ pháp đều thuộc phạm vi đã dạy ở A2.

67. **Công cụ soát câu chạy lúc build, máy chỉ đánh dấu; duyệt người theo mẫu** (PR 3b-0, 2026-12-27; PLAN-B1 mục
    8.2–8.3, chủ dự án duyệt ở #42 câu 6–7).
    - **Bước mới** (chi tiết trong `docs/VERIFY.md`): 6. LanguageTool 6.8 tiếng Nga, máy chủ cục bộ; 7. đếm cụm
      «động từ + giới từ + cách» trong một phần Wikipedia tiếng Nga (pymorphy3 tách từ gốc; chỉ báo khi động từ đủ
      phổ biến ≥ 200 lần mà không gặp cách nào trong số cách có thể); 8. dịch ngược bằng opus-mt ru→vi và vi→ru,
      chấm chrF, báo khi **cả hai** hướng dưới 25 (một hướng thấp thường do mô hình nhỏ dịch sai); 9. độ khó văn bản
      (≥ 95% từ đã học tới chỗ đó hoặc có chú giải; văn bản dưới 40 từ chỉ báo khi có ≥ 2 từ chưa học; câu trung bình
      không quá mức của cấp); 2b. mọi dạng từ trong bảng ngữ pháp, bảng tổng kết, Bảng tra phải có trong pymorphy3,
      OpenRussian hoặc Wiktionary.
    - **Câu đưa vào kiểm:** `scripts/verify/sentences.ts` gom câu chắc chắn đúng (câu ví dụ, hội thoại, bài đọc, đáp án
      chuẩn, lựa chọn đúng, câu nhập vai không sai), bỏ phương án sai cố ý, câu có chỗ trống, từ đơn: 2 881 câu.
    - **Mỗi cảnh báo phải được xử lý:** sửa nội dung, hoặc ghi lý do vào `content/verify/*-ignore.json`. Chỗ giữ nguyên
      mà chưa chắc thì thêm `needsReview: true` để vào mẫu duyệt. Dòng ngoại lệ không còn khớp được báo để xoá.
    - **Chạy thử trên A0–A2 tìm được và đã sửa:** «На́ша тре́нер / Я ва́ша тре́нер» → «Наш тре́нер / Я ваш тре́нер»
      (A2-12, LanguageTool); bài nghe A1-07 dùng сего́дня, суббо́та trước khi học (bỏ câu mở đầu); bài nghe A2-09 dùng
      тепе́рь, помогу́ trước khi học (đổi thành сейча́с, bỏ câu «За́втра я тебе́ помогу́»); bản dịch «Пло́хо» ở A1-15
      «Em thấy mệt» → «Em thấy không khoẻ». Audio của 4 đoạn đổi đã sinh lại, Whisper đạt.
    - **Dịch ngược** báo 153/2 416 câu; đọc từng câu thì gần hết là mô hình dịch sai (câu ngắn, lời chào, tên riêng),
      1 câu sửa, 3 câu dịch theo ngữ cảnh cuộc gọi được giữ và gắn `needsReview`.
    - **Duyệt mẫu:** chế độ mới ở `#/admin/review`. Khối và hạt giống trong `content/verify/review-blocks.json`; mẫu
      chọn bằng băm SHA-256 của «hạt giống:câu», nên chọn lại được và câu mới không làm đổi mẫu cũ. Bốn ô lỗi (ngữ pháp,
      tự nhiên, trọng âm, bản dịch); lỗi nặng là sai ngữ pháp, sai trọng âm, dịch sai nghĩa. Kết quả lưu trên máy (meta của
      ProgressStore, có trong file sao lưu), xuất cùng file duyệt; `npm run apply:review` gộp vào
      `content/verify/review-sample-results.json` và ghi dòng vào `docs/REVIEW-LOG.md`. Khối có ≥ 2 lỗi nặng / 100 câu
      thì duyệt toàn bộ. Mẫu A2: 526 câu trong 8 khối.
    - **Không** đóng gói công cụ nào vào app; trang duyệt chỉ đọc file mẫu tĩnh (`data/common/review-sample.json`, cache
      lúc chạy khi mở trang, không tải trước cho người học).
    - **Tatoeba không dùng** (QUESTIONS câu 20).

68. **B1 bắt đầu: khối «Học tập» B1-01…B1-04, ngân hàng xếp lớp B2, từ điển B2** (PR 3b-1, 2026-12-27; theo
    `docs/PLAN-B1.md`).
    - **Bốn Unit** đủ 11 phần, mỗi Unit 25 từ mới, 25–27 bài luyện, bài kiểm tra cuối 10 câu, hội thoại 180–210 từ, chỉ
      giọng nữ (kseniya, xenia, baya). Tính từ ngắn ⁺ (B1-03) dạy theo mục 3 của kế hoạch; `content/config/levels.json`
      đặt `unitsPlanned: 30` cho B1.
    - **Mạch truyện:** kế hoạch ghi «Lan vào khoa dự bị». Nhưng ở A2 Lan đã giới thiệu mình là sinh viên năm ba, nên
      ở B1 Lan vẫn là sinh viên năm ba và kèm một nhân vật mới, **Линь**, học viên khoa dự bị. Giữ được sự liền mạch với
      A2 mà vẫn có người mới đến để giới thiệu trường, lịch thi, nội quy.
    - **Ngân hàng xếp lớp B2** (`content/placement/b2.json`, 40 câu: 10 từ vựng, 10 ngữ pháp, 10 đọc trên 4 đoạn, 10 nghe
      có audio): `validate:content` yêu cầu ngân hàng của cấp kế tiếp ngay khi một cấp có nội dung (như A2 → B1 trước
      đây). Câu B2 cần một số từ chưa có trong Unit nào, nên thêm **`content/lexicon/b2.json`**; từ nào sau này vào Unit
      B2 thì chuyển sang Unit đó.
    - **Từ điển B1** (`content/lexicon/b1.json`): từ dùng trong ví dụ, ghi chú, bài nghe mà không nằm trong 25 từ mới (tên
      riêng, số thứ tự, từ thường gặp như проси́ть, горя́чий). успе́ть, привы́кнуть, специа́льность chuyển từ lexicon vào
      từ mới của B1-01, B1-04; пятна́дцатый, мно́гие, програ́мма chuyển từ lexicon B2 xuống B1 vì bài B1 dùng.
    - **Soát:** validate --strict sạch; verify:stress: dạng của пересда́ть, специалите́т không có trong nguồn nào, giữ theo
      сдать. (Đính chính ở PR 3b-2: lúc đẩy nhánh 3b-1, báo cáo vẫn còn 8 dạng lệch chưa sửa, như сере́дина → середи́на; xem mục 69.)
      verify:cross: LanguageTool bắt «Коменда́нт разреши́ла» (văn viết chuẩn cần giống đực) → đổi chủ ngữ thành
      Ве́ра Ива́новна ở 4 chỗ và sửa ghi chú từ коменда́нт; 1 cảnh báo văn phong (hai кото́рый trong bài nghe B1-04, cố ý)
      và cụm «сдать с пе́рвого ра́за» ghi lý do; dịch ngược báo 15 câu B1, đọc lại đều do mô hình dịch sai ngày tháng
      hoặc từ chuyên ngành, ghi lý do vào `content/verify/backtranslate-ignore.json`; Whisper và ИК xem `docs/PROGRESS.md` mục 3b-1.
    - **Văn hoá:** chưa đối chiếu được hai nguồn cho từng dữ kiện (mạng lúc soạn không mở được trang tham khảo). Ghi
      rõ trong `docs/sources/b1.md`, viết dữ kiện chung chung, không có số liệu; chờ người kiểm.
    - **Duyệt mẫu:** thêm khối `b1-hoc-tap` vào `content/verify/review-blocks.json`. Theo mục 8.3, Unit đầu khối (B1-01)
      duyệt toàn bộ.
69. **B1 khối «Con người»: B1-05…B1-08** (PR 3b-2, 2026-12-27; theo `docs/PLAN-B1.md`).
    - **Bốn Unit** đủ 11 phần, mỗi Unit 25 từ mới, 25 bài luyện, bài kiểm tra cuối 10 câu, chỉ giọng nữ: B1-05
      «Каки́е они́?» (кото́рый ở đủ 6 cách, giới từ trước кото́рый; ИК-5 khi khen chê), B1-06 «Мы познако́мились в
      Москве́» (-ся tương hỗ, друг дру́га; đuôi -тся / -ться), B1-07 «Жизнь замеча́тельной же́нщины» (пока́, пока́ не, как
      то́лько, по́сле того́ как, до того́ как, пе́ред тем как; ngữ điệu câu phức dài), B1-08 «Семья́ и поколе́ния» (свой ở
      đủ 6 cách, весь, ка́ждый, любо́й; ИК-3 và ИК-4 trong câu hỏi).
    - **B1-07 là tiểu sử người thật** (nhà toán học Со́фья Ковале́вская, 1850–1891; bài nghe về А́нна Па́влова). Chọn vì
      kế hoạch cần một tiểu sử để dạy liên từ thời gian, và người học Việt ít biết về hai người phụ nữ này. Chỉ dùng dữ
      kiện phổ thông, không trích văn bản nào. Chưa đối chiếu được nguồn (ru.wikisource.org trả lỗi 429 suốt phiên
      soạn), nên mọi năm tháng ghi «chưa kiểm» trong `docs/sources/b1.md`, kèm gợi ý nguồn hết bản quyền để kiểm.
    - **Từ vựng:** trùng отноше́ние với A2-24 nên B1-06 dùng знако́мить; пока́ đã có ở A1 nên không làm từ mới ở B1-07,
      chỉ dạy nghĩa liên từ trong phần ngữ pháp. Từ phụ (tên riêng, tên nước, động từ trong ví dụ) thêm vào
      `content/lexicon/b1.json`.
    - **Sửa lỗi tồn từ 3b-1** (verify:stress bắt): середи́на (B1-02, 4 dạng), Хано́е, родно́й (B1-04), измени́вшие (ngân
      hàng xếp lớp B2). Ở B1-03, lựa chọn sai thứ ba của câu kiểm tra 4 bị gõ nhầm thành «за́нята» (trùng đáp án đúng nếu
      bỏ trọng âm); đổi thành за́нято cho khớp lời giải thích đã viết. Câu «không có dạng lệch» ở mục 68 là sai, đã
      đính chính.
    - **Biến thể:** nguồn còn ghi поддержива́ть; ghi chú ở B1-06 nói rõ cách nhấn phổ biến là подде́рживать.
    - **Soát:** xem `docs/PROGRESS.md` mục 3b-2.
    - **Duyệt mẫu:** thêm khối `b1-con-nguoi`; Unit đầu khối (B1-05) duyệt toàn bộ.

70. **B1 khối «Chuyển động có tiền tố», phần 1: B1-09…B1-11** (PR 3b-3a, 2026-12-27; theo `docs/PLAN-B1.md`).
    - **Tách 3b-3 làm hai PR**, như kế hoạch cho phép: 3b-3a gồm B1-09, B1-10, B1-11 và bốn cảnh mới про- / об- / под- /
      от-; 3b-3b gồm B1-12, B1-13 và cảnh с- / раз-. Lý do: năm Unit cùng lúc cộng audio và soát quá lớn cho một lần duyệt.
    - **Ba Unit** đủ 11 phần, mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu, chỉ giọng nữ: B1-09 «Как пройти́?»
      (про-, пере-, об-; ми́мо, вокру́г + cách 2, че́рез + cách 4; trọng âm quá khứ прошла́), B1-10 «Подъе́хать к до́му»
      (под-, от-, до-; к / от với người; ъ sau tiền tố), B1-11 «Что ты принесла́?» (нести́ / вести́ / везти́ có tiền tố; ё
      trong принёс, привёз). Mỗi Unit có 8–9 vòng cho trò «Động từ chuyển động».
    - **Trò chơi:** thêm 4 kiểu đường đi `pass` (про-), `circle` (об-), `approach` (под-), `away` (от-) vào schema
      `motionRound`, mỗi kiểu một hình SVG và chú thích tiếng Việt riêng; test đơn vị kiểm 12 kiểu hình khác nhau.
    - **Từ vựng:** пройти́, подойти́ chuyển từ `content/lexicon/b1.json` sang từ mới. принести́ ở lại `lexicon/a2.json` vì
      truyện đọc A2 đã dùng; B1-11 dạy nó trong phần ngữ pháp. гриб đã có ở A0-03 nên B1-11 dùng мали́на. Các động từ НСВ
      chỉ nhắc trong ghi chú (относи́ть, уноси́ть…) thêm vào lexicon B1. B1-07 bỏ «прошло́» (đổi thành «где она́ жила́ в
      де́тстве») để không dùng пройти́ trước khi học. Thêm 'marina' vào danh sách tên riêng Latin được phép.
    - **Lỗi tự bắt khi soạn:** verify:stress phát hiện 4 trọng âm sai của chính bài mới (жда́ла, положи́м, сумо́к, забра́ла)
      trước khi sinh audio cuối; đã sửa thành ждала́, поло́жим, су́мок, забрала́. «про́шла» là lựa chọn sai cố ý.
    - **Văn hoá:** địa chỉ ко́рпус / строе́ние, taxi qua ứng dụng, dây an toàn ghế sau, да́ча và đi hái nấm. Ghi «chưa
      kiểm» trong `docs/sources/b1.md`.
    - **Soát:** xem `docs/PROGRESS.md` mục 3b-3a. **Duyệt mẫu:** thêm khối `b1-chuyen-dong`; Unit đầu khối (B1-09) duyệt
      toàn bộ.

71. **B1 khối «Chuyển động có tiền tố», phần 2: B1-12, B1-13** (PR 3b-3b, 2026-12-27; theo `docs/PLAN-B1.md`).
    - **Chủ dự án yêu cầu làm liên tục** (2026-12-27): soạn hết B1 không dừng giữa các khối, mỗi khối một nhánh tách từ
      nhánh trước, chỉ gửi link compare của nhánh mới nhất sau mỗi 2–3 khối để mở một PR gộp. Câu hỏi không gấp ghi vào
      `docs/QUESTIONS.md` và làm theo phương án đề xuất.
    - **Hai Unit** đủ 11 phần, mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu, chỉ giọng nữ: B1-12 «Встре́ча
      выпускнико́в» (с-…-ся tụ lại, раз-…-ся toả ra; съе́здить / сходи́ть / сбе́гать «đi một chuyến rồi về»; сойти́,
      спусти́ться / подня́ться; с trước phụ âm hữu thanh đọc [z]), B1-13 «Вре́мя лети́т» (nghĩa bóng: идёт дождь, вре́мя
      лети́т, (кому́) идёт, часы́ спеша́т / отстаю́т; cụm cố định вы́йти за́муж, прийти́ в го́лову, уйти́ на пе́нсию…; ngữ điệu
      kể chuyện). B1-12 có 8 vòng cho trò «Động từ chuyển động»; B1-13 không có vòng vì nghĩa bóng không vẽ được thành
      đường đi.
    - **Trò chơi:** thêm 2 kiểu đường đi `gather` (с-…-ся: nhiều mũi tên dồn về một điểm) và `scatter` (раз-…-ся: toả ra
      từ một điểm). Đủ sáu cảnh про-, об-, под-, от-, с-, раз- mà PLAN-B1 mục 7 đề ra.
    - **Cặp thể:** съе́хаться / разъе́хаться và спусти́ться / подня́ться là cặp nghĩa ngược, không phải cặp thể, nên không
      đánh dấu `aspectPair`; cặp thể thật (поднима́ться, спуска́ться) thêm vào lexicon B1.
    - **Minh hoạ:** mỗi Unit trong một cấp phải có hình riêng; B1-12 dùng `guests`, B1-13 dùng `weather`.
    - **Lỗi tự bắt khi soạn:** verify:stress phát hiện Ха́ное, сво́их trong bài viết mẫu B1-13; đã sửa thành Хано́е, свои́х
      trước khi sinh audio.
    - **Soát:** xem `docs/PROGRESS.md` mục 3b-3b. **Duyệt mẫu:** khối `b1-chuyen-dong` nay gồm B1-09…B1-13.

72. **B1 khối «Mệnh lệnh, phủ định, giả định, что́бы»: B1-14…B1-17** (PR 3b-4, 2026-12-27; theo `docs/PLAN-B1.md`).
    - **Bốn Unit** đủ 11 phần, mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu, chỉ giọng nữ: B1-14 «Сове́ты
      врача́» (thể của mệnh lệnh: СВ cho một việc cụ thể, НСВ cho thói quen, lời mời, lời giục; не + НСВ khi cấm hoặc
      khuyên đừng; ИК-2 trong mệnh lệnh), B1-15 «Не забу́дь!» (не + СВ là lời cảnh báo điều không cố ý: не упади́!,
      смотри́ не…; не на́до + НСВ; ИК-2 / ИК-3), B1-16 «Е́сли бы я была́…» (е́сли бы + quá khứ cho điều không có thật, so
      với е́сли + tương lai của A2-19; бы trong lời ước, lời khuyên, lời nhờ lịch sự; бы không nhấn), B1-17 «Я хочу́,
      что́бы…» (cùng chủ ngữ → nguyên thể, khác chủ ngữ → что́бы + quá khứ; lời nhờ gián tiếp; что́бы chỉ mục đích; что́бы
      / что / что бы; ч + т đọc [ʂt]).
    - **Minh hoạ:** `clinic`, `suitcase`, `space`, `neighbors` (mỗi Unit trong cấp một hình riêng).
    - **Cặp thể:** разби́ть, проли́ть, заряди́ть, проспа́ть ở B1-15 trỏ tới dạng НСВ mới thêm vào lexicon B1 (разбива́ть,
      пролива́ть, заряжа́ть, просыпа́ть) để cặp hai chiều. пожела́ть, покорми́ть không đánh dấu cặp vì dạng НСВ (жела́ть,
      корми́ть) đã có ở A2 mà chưa trỏ lại; không sửa bài A2 trong khối này.
    - **Dạng từ:** pymorphy3 chỉ biết quá khứ «промокну́л» cho промо́кнуть, trong khi dạng chuẩn là промо́к, промо́кла
      (từ điển chính tả). Không ghi bảng quá khứ của từ này để khỏi báo sai; dạng chuẩn nêu trong ghi chú của từ.
    - **Lỗi tự bắt khi soạn:** verify:stress phát hiện 6 trọng âm sai trong bản nháp (По́нятно, остали́сь, подаро́к,
      проветри́вайте, просту́диться, са́ма) và 2 dạng không chuẩn (заря́дишь, заря́дят); đã sửa thành Поня́тно, оста́лись,
      пода́рок, прове́тривайте, простуди́ться, сама́, заряди́шь, зарядя́т trước khi sinh audio. Validator bắt «Ха-ха» không
      dấu và «что-то» thiếu trọng âm; đã viết lại câu hoặc thêm dấu (что́-то).
    - **Văn hoá:** bảo hiểm y tế và giấy chứng nhận ốm, số 103 / 112, chữa cảm dân gian; «присе́сть на доро́жку»; truyện
      «Ска́зка о рыбаке́ и ры́бке» (Пу́шкин, 1833, hết bản quyền; chỉ kể tóm tắt, không trích); điều ước đêm Giao thừa; giấy
      báo tiền nhà, tục cho mèo vào nhà mới trước. Ghi «chưa kiểm» trong `docs/sources/b1.md`.
    - **Soát:** xem `docs/PROGRESS.md` mục 3b-4. **Duyệt mẫu:** thêm khối `b1-menh-lenh`; Unit đầu khối (B1-14) duyệt
      toàn bộ.

73. **B1 khối «Công việc»: B1-18…B1-21** (PR 3b-5, 2026-12-27; theo `docs/PLAN-B1.md`).
    - **Bốn Unit** đủ 11 phần, mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu, chỉ giọng nữ: B1-18 «Ищу́
      рабо́ту» (-ся mang nghĩa bị động: здесь говоря́т → говори́тся, дом стро́ится; hậu tố chỉ người -тель, -ница, -чик /
      -щик, -ист; trọng âm của danh từ -тель), B1-19 «В о́фисе» (стоя́ть – ста́вить, лежа́ть – класть, висе́ть – ве́шать;
      dạng ngắn chỉ trạng thái; phụ âm đôi và [ʂː]), B1-20 «Официа́льное письмо́» (bố cục thư trang trọng, cặp từ thường
      ngày → trang trọng; ngắt nhịp khi đọc thư), B1-21 «По-мо́ему…» (хотя́, несмотря́ на, одна́ко; bày tỏ, đồng ý, phản
      bác; ИК-3 khi hỏi lại).
    - **Minh hoạ:** `work`, `desk`, `message`, `speech`.
    - **Chuyển cấp từ vựng:** уважа́емый, несмотря́, одна́ко, вы́вод, сомнева́ться, большинство́, связь nằm trong lexicon B2
      (thêm ở 3b-1 cho ngân hàng xếp lớp B2) nhưng là từ học ở B1-20, B1-21. Đã bỏ khỏi `content/lexicon/b2.json`: sáu từ
      trở thành từ mới trong Unit, несмотря́ và связь chuyển sang lexicon B1. Vì vậy 7 audio câu xếp lớp B2 có chứa các từ
      này được sinh lại trong thư mục `public/audio/b1` (cùng nội dung, thư mục theo cấp từ khó nhất).
    - **Validator:** «из-за», «из-под» được phép không có dấu trọng âm (giới từ ghép không nhấn, trọng âm rơi vào từ
      sau), như обо, изо đã có. Từ «ложи́ть» có trong lexicon B1 với ghi chú «dạng KHÔNG chuẩn, nên tránh» vì bài B1-19
      nhắc người học tránh nó; mục từ không có bảng dạng.
    - **Lỗi tự bắt khi soạn:** verify:stress phát hiện 5 trọng âm sai trong bản nháp (наве́сти, наво́дишь, наво́дят,
      благода́рю, у́стал); đã sửa thành навести́, наводи́шь, наводя́т, благодарю́, уста́л trước khi sinh audio. Validator bắt
      hai mục từ trùng id với A2 (откры́т, закры́т dạng ngắn trùng id động từ откры́ть, закры́ть): đổi id thành
      `otkryt-short`, `zakryt-short`. Câu nghe trọng âm руководи́тель có ba lựa chọn trùng nhau khi bỏ dấu: đổi sang chọn
      âm tiết được nhấn.
    - **Văn hoá:** làm thêm của sinh viên nước ngoài, phỏng vấn; чаепи́тие và гардеро́б ở văn phòng; заявле́ние, viết hoa
      Вы; ста́роста và thói quen tranh luận. Ghi «chưa kiểm» trong `docs/sources/b1.md`.
    - **Soát:** xem `docs/PROGRESS.md` mục 3b-5. **Duyệt mẫu:** thêm khối `b1-cong-viec`; Unit đầu khối (B1-18) duyệt
      toàn bộ.

74. **B1 khối «Truyền thông, môi trường, sức khoẻ»: B1-22…B1-25** (PR 3b-6, 2027-01-02; theo `docs/PLAN-B1.md`).
    - **Bốn Unit** đủ 11 phần, mỗi Unit 25 từ mới, 25 bài luyện, kiểm tra cuối 10 câu, chỉ giọng nữ: B1-22 «Что пи́шут в
      газе́тах?» (trật tự từ: thông tin mới ở cuối câu; «được…», «người ta…» bằng НСВ + -ся và ngôi 3 số nhiều không chủ
      ngữ; по слова́м, по да́нным + cách 2; ngữ điệu đọc tin), B1-23 «Жизнь в Интерне́те» (-то / -нибудь; никто́ не… và
      не́где, не́когда, не́кого, не́чего + nguyên thể; trọng âm ни- / не́-), B1-24 «Приро́да и эколо́гия» (из-за + cách 2,
      благодаря́ + cách 3, потому́ что, так как; поэ́тому, поэ́тому и, вот почему́; không dùng hai từ nối «так как…
      поэ́тому…»; trọng âm danh từ trừu tượng), B1-25 «Здоро́вый о́браз жи́зни» (so sánh hơn + cách 2 / чем, как мо́жно,
      всё + so sánh hơn, чем…, тем…, на + số lượng; nhận biết -е́йший; всех / всего́; trọng âm so sánh hơn).
    - **Minh hoạ:** `interview`, `phone`, `nature`, `food`.
    - **из-за không dấu:** lexicon B1 và hai câu ở B1-06, B1-09 viết «и́з-за». Giới từ này đọc lướt [ɪzzə], trọng âm rơi vào
      từ sau (validator đã cho phép viết không dấu từ 3b-5). Đã thống nhất viết «из-за» ở mọi nơi, chuyển mục từ sang từ
      mới của B1-24; bộ kiểm văn bản TTS (`scripts/lib/tts-check.ts`) thêm «из-за», «из-под» vào danh sách giới từ đọc
      lướt. Audio của các câu liên quan ở B1-06, B1-09 được sinh lại.
    - **Chuyển cấp từ vựng:** состоя́ться, иссле́дование, обсужда́ться có trong lexicon B2 (ngân hàng xếp lớp B2) nhưng là từ
      mới của B1-22: đã bỏ khỏi `content/lexicon/b2.json`.
    - **Lỗi tự bắt khi soạn:** verify:stress phát hiện 12 trọng âm sai trong bản nháp (аккау́нт, ка́нала, сорти́рую và
      các dạng, по́няла, вре́дна, стано́виться, Ха́ное); đã sửa theo OpenRussian và Wiktionary (акка́унт, кана́ла, сортиру́ю,
      поняла́, вредна́, станови́ться, Хано́е) trước khi sinh audio. Validator bắt: bài chọn trọng âm у́мнее / умне́е có lựa
      chọn trùng nhau khi bỏ dấu (đổi thành mô tả chỗ nhấn); id `ves` (вес) trùng với весь ở A2 (đổi thành `ves-massa`);
      проду́кт đã là từ của A1-07 (bỏ khỏi B1-25); измени́ть thuộc B2 (thay bằng поменя́ть trong bài mẫu).
    - **Văn hoá:** báo quận phát miễn phí, bản tin «Вре́мя»; ứng dụng ngân hàng và lừa đảo giả danh ngân hàng; суббо́тник,
      thùng phân loại rác; ба́ня, закаля́ть, thể thao ở công viên. Ghi «chưa kiểm» trong `docs/sources/b1.md`.
    - **Soát:** xem `docs/PROGRESS.md` mục 3b-6. **Duyệt mẫu:** thêm khối `b1-truyen-thong`; Unit đầu khối (B1-22) duyệt
      toàn bộ.
75. **B1 khối «Văn hoá và ôn tập»: B1-26…B1-30 và bảng tra B1** (PR 3b-7, 2027-01-02; theo `docs/PLAN-B1.md`).
    - **Năm Unit** đủ 11 phần, chỉ giọng nữ: B1-26 «Теа́тр и кино́» (понра́виться, восхища́ться + cách 5, аплоди́ровать +
      cách 3, сто́ит + nguyên thể; câu hỏi gián tiếp với ли, phân biệt với е́сли; ИК-5 trong câu cảm thán), B1-27 «Ру́сские
      пра́здники» (số đếm ở các cách, о́ба / о́бе, полтора́, дво́е / тро́е; ngày tháng восьмо́е / восьмо́го ма́рта, с… по…),
      B1-28 «Путеше́ствие по Росси́и» (số lớn ở cách 2: о́коло двухсо́т, бо́лее ты́сячи; ôn động từ chuyển động khi đi xa;
      đọc tên địa danh dài), B1-29 «Моё мне́ние» (từ nối lập luận, câu phức khi viết luận; ИК-3 ở từ nối), B1-30 «Росси́я,
      Вьетна́м и я» (ôn toàn bộ B1 theo ý định nói; cấu trúc năm phần của đề ТРКИ-1 và mẹo làm bài; ôn ИК-1…ИК-5).
      B1-26…B1-29 có 25 từ mới, B1-30 có 24; số bài luyện 22–24 (trong khoảng 15–40 của CLAUDE.md mục 4.4).
    - **Minh hoạ:** `leisure`, `newyear`, `voyage`, `compare`, `countries` (đã có sẵn, không vẽ mới).
    - **Bảng tra B1** (`content/reference/b1.json`, 8 mục): tiền tố chuyển động và giới từ đi kèm (kèm нести́, вести́,
      везти́), кото́рый ở 6 cách, bốn loại động từ -ся, động từ vị trí, số đếm ở mọi cách (1–5, 40, 100, 200, 1000),
      liên từ thời gian / nguyên nhân / nhượng bộ / mục đích, -то và -нибудь cùng никто́ / не́где, бы và что́бы. Trang
      Bảng tra tự thêm cấp B1 (danh sách cấp lấy từ dữ liệu); thêm dòng giới thiệu B1.
    - **Công cụ hình thái:** pymorphy3 gộp ba biến thể chuẩn dưới từ gốc khác (дости́чь → дости́гнуть, гуля́нье →
      гуля́ние, потряса́ющий → потряса́ть), nên validator báo «không biết» và bỏ qua bảng dạng. `scripts/build_lemmas.py`
      nay nhận phân tích có chính từ đó ở dạng từ điển (nguyên thể; cách 1 số ít có nhãn V-be; phân từ dùng như tính từ,
      giống đực cách 1) rồi kiểm bảng dạng như thường. Cả ba bảng dạng đều khớp.
    - **Chuyển cấp từ vựng:** сле́довательно, убеди́ть, влия́ние, учи́тывать có trong lexicon B2 nhưng là từ mới của B1-29:
      bỏ khỏi `content/lexicon/b2.json`. а́втор, предпочита́ть, убежда́ть (cặp thể của убеди́ть) chuyển từ lexicon B2 sang
      B1 vì đã dùng trong bài B1.
    - **Lỗi tự bắt khi soạn:** verify:stress phát hiện 9 trọng âm sai trong bản nháp (до́поздна, на́звали, паде́жи, пло́хое,
      пригла́шаю, пя́ти, распреде́лят, слова́ри, сходи́т ở nghĩa «đi xuống»); đã sửa theo OpenRussian và Wiktionary (допоздна́,
      назва́ли, падежи́, плохо́е, приглаша́ю, пяти́, распределя́т, словари́, схо́дит) trước khi sinh audio. Validator bắt:
      Рождество́ và то́чка зре́ния đã là từ mới ở A2-08 và B1-21 (bỏ khỏi B1-27, B1-29, thay bằng наро́дный và
      доказа́тельство); у́жас đã có ở lexicon A2 (thay bằng боеви́к); chữ «tulip» trong phần tiếng Việt (đổi thành «uất kim
      hương»); ghi chú phát âm có chữ Latin lẫn Kirin («Ир-кút-xcơ») và cách tách âm tiết bằng gạch nối (viết lại bằng
      IPA); «сожгу́т чу́чело» đổi thành «бу́дут сжига́ть» cho hợp cấp.
    - **Văn hoá:** đi nhà hát (гардеро́б, антра́кт, «Теа́тр начина́ется с ве́шалки»); kỳ nghỉ đầu năm, Ма́сленица, 9/5, 8/3;
      tàu xuyên Siberia, купе́ / плацка́рт, 11 múi giờ; сочине́ние ở trường phổ thông; quan hệ giáo dục Việt – Nga và ngưỡng
      đạt ТРКИ-1 (khoảng 66% mỗi phần, theo mức thường được công bố). Ghi «chưa kiểm» trong `docs/sources/b1.md`.
    - **Chưa làm trong khối này:** «Nghe tốc độ tự nhiên» cho B1-01…B1-30 và `promptRu` cho câu hỏi B1 cần mã của nhánh
      `toc-do-audio-de-bai` (bộ chọn tốc độ, `TaskText`, bảng đề chuẩn), nhánh này chưa gộp vào `main`. Làm ở khối 3b-7b
      trên nhánh tách từ `b1-van-hoa` có gộp `toc-do-audio-de-bai`.
    - **Soát:** xem `docs/PROGRESS.md` mục 3b-7. **Duyệt mẫu:** thêm khối `b1-van-hoa`; Unit đầu khối (B1-26) duyệt
      toàn bộ.
76. **Tốc độ audio, đề bài tiếng Nga tăng dần, dạng bài «Nghe tốc độ tự nhiên»** (2026-12-27; góp ý của một người học
    đang sống ở Nga, chủ dự án chuyển tiếp; nhánh `toc-do-audio-de-bai` tách từ `main`. Số 68–75 đã dùng ở các nhánh B1
    nên mục này lấy số 76; bản nháp trước ghi 73, trùng với mục khối 3b-5).
    - **Tốc độ audio 0.5× / 0.75× / 1×** (`src/lib/audioSpeed.ts`, `src/components/SpeedControl.tsx`):
      - một chỗ quyết định tốc độ cho mọi audio: hàm `play()` dùng lựa chọn của người học khi nút không đặt tốc độ cố
        định; trang Nghe liên tục dùng cùng lựa chọn. Luôn giữ cao độ giọng (`preservesPitch`, thêm
        `webkitPreservesPitch` cho Safari cũ); Web Speech dự phòng cũng theo tốc độ đã chọn;
      - **hai nhóm lựa chọn**: A0–A1 (mặc định 0.75×) và từ A2 (mặc định 1×). Lưu riêng từng nhóm để người học chọn
        0.75× ở A1 không làm chậm audio B1 về sau. Lưu ở localStorage (`htn-audio-speed`), không gửi đi đâu, không cần
        sao lưu;
      - bộ chọn hiện ở: đầu trang Unit, bài tập có audio, câu nghe của test xếp lớp, trang Nghe liên tục, thư viện đọc,
        trò «Nghe và gõ»; trang có audio nhiều cấp (Từ điển, Ôn hôm nay, Trò chơi, Cài đặt) hiện hai bộ chọn A0–A1 và từ
        A2. Nút «nghe chậm» (ốc sên) nay chậm hơn một nấc so với tốc độ đang chọn (1× → 0.75×, 0.75× → 0.5×);
      - **chế độ «thi như thật» khoá 1×** như phòng thi ТРКИ (`SpeedLockContext`); thi thử dạng luyện tập vẫn chọn được;
      - nhóm nút là `radiogroup`, mỗi nút cao 44px, đổi bằng phím mũi tên.
    - **Ngôn ngữ đề bài theo cấp** (`src/lib/taskLang.ts`, `src/components/TaskText.tsx`):
      - A0–A1: đề tiếng Việt, dưới có dòng tiếng Nga nhỏ; A2: song ngữ, có nút «Đề bằng tiếng Nga» (lưu
        `htn-ru-tasks`); B1 trở lên: chỉ tiếng Nga như ТРКИ, nút «Xem nghĩa tiếng Việt» mở từng đề. Áp dụng cho đề bài
        tập (cả thi thử, ôn lỗi sai, bài đọc thư viện) và câu hỏi test xếp lớp (theo cấp của từng câu);
      - đề tiếng Nga lấy từ trường mới `instructionRu` / `promptRu`; không có thì tra **bảng đề chuẩn** (mẫu regex,
        lời đề kiểu ТРКИ tự soạn, có trọng âm). Bảng phủ hết đề của A0–A2, thi thử, thư viện trên `main` và 51 đề của
        B1-01…B1-17; test đơn vị báo lỗi nếu có đề chưa dịch hoặc thiếu trọng âm;
      - câu hỏi test xếp lớp: 4 mẫu lặp lại dịch bằng code, 66 câu riêng có `promptRu` trong dữ liệu;
      - `validate:content` chỉ kiểm trọng âm và ё của `instructionRu` / `promptRu`, **không** kiểm từ điển hay cấp từ:
        lời đề là ngôn ngữ chỉ dẫn, cố ý cao hơn cấp của bài (người học thi ТРКИ phải quen lời đề thật);
      - đề có thông tin tình huống bằng tiếng Việt («Bạn đang hỏi một thầy giáo…») dịch theo mẫu chung nên mất phần
        tình huống ở bản tiếng Nga; ở A0–A1 tiếng Việt vẫn là dòng chính, ở B1+ người học bấm «Xem nghĩa». Từ nay đề có
        tình huống cần viết `instructionRu` riêng;
      - câu hỏi trắc nghiệm (`prompt`) của Unit chưa có `promptRu`; phần lớn câu ở A0–A2 hỏi nghĩa tiếng Việt nên giữ
        tiếng Việt. B1 bổ sung dần (PLAN-B1 mục 7).
    - **Dạng bài «Nghe tốc độ tự nhiên»** (có nuốt âm) từ B1, chỉ mở sau khi học xong từ của Unit: ghi vào PLAN-B1 mục 7,
      làm ở khối 3b-7 cho cả B1; PLAN-B2 (soạn sau khi xong B1) có dạng bài này từ Unit đầu tiên.

77. **«Nghe tốc độ tự nhiên» cho B1-01…B1-30 và câu hỏi tiếng Nga cho bài nghe B1** (PR 3b-7b, 2027-01-02; theo
    PLAN-B1 mục 7 và mục 76 ở trên).
    - **Dữ liệu:** trường tuỳ chọn `listening.natural` của Unit (`content/schema/index.ts`): người nói, 4–8 lượt
      (`ru` bản chuẩn, `say` bản «nói» khi câu có chỗ nuốt âm, `vi`), bảng `reductions` (dạng nghe thấy → dạng chuẩn,
      ghi chú tiếng Việt), 2–4 câu hỏi hiểu và một câu chép chính tả (`dictation.say` / `answers`). Giao diện dựng câu
      chép chính tả thành bài `dictation` id `<unit>.nat.d` (`src/lib/natural.ts`), nên Sổ lỗi sai, ôn tập và chấm điểm
      dùng lại như mọi bài khác. `validate:content` bắt buộc có phần này từ B1.
    - **Audio:** giọng đọc nhanh là cùng giọng nữ Silero (kseniya, xenia, baya), khoá audio mang hậu tố `-fast`;
      `build-audio` tăng tốc ×1.2 bằng `atempo` của ffmpeg (giữ cao độ), vẫn MP3 32 kbps mono. Chọn 1.2 ở giữa khoảng
      1.15–1.25 của kế hoạch. Nút tốc độ 0.5× / 0.75× / 1× vẫn áp dụng lên trên (1× = tốc độ nhanh đã sinh).
    - **Bản «nói»:** dạng nuốt âm thường gặp trong khẩu ngữ (щас, чё, ничё, здра́сте, сёдня, то́ка, ско́ка, ваще́, тыщ,
      грит, грят, спаси́б, пожа́луста, чек, мож, када́, зна́ш, чтоб, тож, phụ danh Ива́нна / Никола́вна, gọi tắt tên Маш,
      Оль, Даш, Мари́н). Vẫn ghi trọng âm để giọng máy đọc đúng; `validate:content` kiểm trọng âm và ё của `say` /
      `spoken`, **không** kiểm từ điển (dạng nuốt âm không phải mục từ). Dạng nói tắt nhắc lại trong giải thích tiếng
      Việt cũng được miễn kiểm từ điển. Mọi `spoken` phải có trong `content/verify/spoken-forms.json`; `verify:asr`
      dùng danh sách này để coi Whisper viết dạng chuẩn («сейчас») hay dạng nói tắt («щас») đều đúng.
    - **Lời chuẩn:** mọi câu `ru` dùng từ đã có trong từ điển ở cấp ≤ B1 (thêm 11 mục B1: вообще́, кста́ти, показа́ться,
      удиви́тельный, жа́ловаться, постара́ться, нажа́ть, записа́ть, акт, пла́кать, ви́дно). `verify:stress` đối chiếu cả
      bản «nói»: Wiktionary ghi «ваще́», nên sửa «ва́ще» → «ваще́».
    - **Khoá:** `src/lib/naturalLock.ts` (hàm thuần, có unit test): mở khi Unit đã đạt (kể cả nhờ test vượt cấp), hoặc
      đã xong phần «Từ mới» và mọi thẻ từ của Unit (không tính thẻ tạm ngưng) đã ôn ít nhất một lần. Trước đó phần Nghe
      hiện thẻ khoá với hai điều kiện, số thẻ đã ôn và nút tới «Từ mới» hoặc «Ôn hôm nay». Bài nằm cuối phần Nghe, sau
      bài nghe thường; không tính vào điểm hoàn thành phần Nghe.
    - **Câu hỏi tiếng Nga:** 90 câu hỏi nghe hiểu B1 (`listening.exercises`, dạng đề ТРКИ) có `promptRu` riêng; câu
      hỏi của «Nghe tốc độ tự nhiên» cũng có `promptRu`. Sáu câu hỏi lặp lại («Câu nào đúng?», «Bạn nghe thấy từ
      nào?»…) dịch bằng mẫu `promptRuOf` trong `src/lib/taskLang.ts`. Câu hỏi trắc nghiệm còn lại của B1 (luyện tập,
      kiểm tra cuối Unit) phần lớn hỏi nghĩa tiếng Việt hoặc trích câu tiếng Việt, nên giữ tiếng Việt: xem
      QUESTIONS mục 21.
