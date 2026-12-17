# Lộ trình cá nhân hoá — thiết kế (CLAUDE.md mục 15)

Mọi logic nằm trong `src/lib/planner/`, là **module thuần**: không đọc đồng hồ, không đụng IndexedDB hay giao diện.
"Hôm nay" và mọi dữ liệu đi vào qua tham số; kết quả lưu bằng `ProgressStore.savePlannerState()` và nằm trong file
sao lưu.

| File           | Nội dung                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------ |
| `types.ts`     | Mô hình dữ liệu: hồ sơ, kết quả xếp lớp, mục tiêu, báo cáo khả thi, lộ trình, buổi học, lịch sử. |
| `planner.ts`   | Interface `Planner`, `PlacementEngine`, `PlannerContext`, `PlannerError`.                        |
| `engine.ts`    | Bản cài đặt `Planner` (`planner`, `createPlanner()`).                                            |
| `placement.ts` | Bản cài đặt `PlacementEngine` (`placementEngine`), `explainPlacement`, `skippedPlacement`.       |
| `dates.ts`     | Ngày lịch "YYYY-MM-DD" (tính trên UTC để không lệch giờ mùa hè).                                 |

Test: `tests/unit/planner.test.ts`, `tests/unit/placement.test.ts`.

## Dữ liệu vào

- `content/config/level-hours.json` — số giờ **ước tính** để đi từ cấp trước đến hết mỗi cấp, kèm nguồn và cách tính
  (schema `levelHoursSchema`, kiểm tra trong `validate:content`; nguồn ở `docs/CURRICULUM.md`). Được nhúng vào
  `catalog.json` lúc build (`catalog.levelHours`).
- `content/config/levels.json` — thêm `unitsPlanned`: số Unit dự kiến của cấp (A0: 6, A1: 14, cấp khác 0 = chưa lên
  danh sách). Cấp có ít Unit hơn số này là «nội dung đang được bổ sung».
- `PlannerContext`: hôm nay, danh mục, Unit đã xong, Unit đang dở (`partialUnits`, tỉ lệ 0–1), thời gian trung bình
  thật, các đợt tạm nghỉ.

## Khối lượng việc

Giờ của một cấp chia đều cho `unitsPlanned` Unit (cấp chưa có danh sách là một khối). Mỗi phần việc
(`WorkItem`) có số phút đã gồm học bài, ôn tập, luyện kỹ năng và trò chơi. Unit đã xong bị bỏ; Unit đang dở chỉ tính
phần còn lại. Unit chưa được soạn vẫn tính đủ giờ (để không hứa hão) nhưng tuần chứa nó được đánh dấu
`contentMissing`.

## 15.3 Kiểm tra tính khả thi — `checkFeasibility`

- **Giờ cần** = tổng phút các phần việc từ đầu cấp xuất phát đến hết cấp mục tiêu.
- **Giờ có** = phút/ngày × ngày/tuần × (số ngày tới hạn, trừ ngày tạm nghỉ) / 7. Hạn theo tháng tính từ ngày đặt mục
  tiêu (`goal.createdAt`), nên không trôi khi sinh lại lộ trình.
- Không đủ → câu nói thẳng («Chưa khả thi: cần khoảng 180 giờ nhưng bạn chỉ có khoảng 91 giờ…») và tối đa 3 phương án,
  **mỗi phương án đều đã được kiểm chứng là khả thi** (có test):
  1. kéo dài thời hạn tới ngày sớm nhất đủ giờ;
  2. tăng thời gian: tổ hợp phút/ngày (15/30/45/60/90) × ngày/tuần ít phút nhất mà vẫn kịp (không có thì bỏ);
  3. hạ mục tiêu xuống cấp cao nhất làm kịp (không có thì bỏ).
- Cấp chưa đủ nội dung → `levelsMissingContent` và câu «Nội dung cấp … đang được bổ sung».

## 15.4 Sinh lộ trình — `generatePlan`

- Ném `PlannerError` (kèm báo cáo) nếu không khả thi — **không bao giờ tạo lộ trình mà toán học cho thấy không thể
  hoàn thành** (test quét 180 tổ hợp).
- Rải khối lượng **đều tới hạn** theo ngày học được: mỗi tuần nhận phút = tốc độ × số ngày không nghỉ, nên không tuần
  nào vượt quỹ thời gian và còn chỗ để dồn phần thiếu. Tuần 7 ngày bắt đầu từ hôm nay.
- Mỗi tuần: cấp chính, danh sách Unit, mục tiêu từ mới, phút dự kiến, tỉ lệ kỹ năng theo ưu tiên
  (`PRIORITY_WEIGHTS`), bài kiểm tra ngắn cuối tuần (`checkpoint`), phần dồn từ tuần trước.
- Mốc: đạt từng cấp, thi thử (cấp có kỳ thi ТРКИ), hạn mục tiêu, ngày thi (nếu có).

## 15.4 Buổi học hằng ngày — `buildDailySession`

Tổng phút đúng bằng số phút/ngày đã chọn, thứ tự cố định:
**ôn tập đến hạn → bài mới → kỹ năng ưu tiên → (kiểm tra cuối tuần) → trò chơi củng cố**.

- Ôn tập = thẻ đến hạn × thời gian/thẻ + câu sai chưa luyện × thời gian/câu. Luôn đứng trước bài mới; khi còn bài mới
  thì chiếm tối đa 70% buổi (thẻ còn lại để hôm sau — FSRS chịu được).
- Phần còn lại: 60% bài mới (Unit đang dở, không thì Unit đầu tiên chưa xong của tuần), rồi 60% kỹ năng có tỉ lệ cao
  nhất tuần đó (trừ từ vựng), còn lại là trò chơi. Không còn bài mới → 70% kỹ năng, 30% trò chơi.
- Thời gian: dùng trung bình thật của học viên khi có ≥ 3 mẫu, không thì mặc định (thẻ 12 giây, câu bài tập 40 giây).
- Ngày tạm nghỉ: không bài mới; chỉ gợi ý ôn nhẹ nếu có thẻ đến hạn.

## 15.5 Tự điều chỉnh — `reviewWeek`, `pause`, `regenerate`

- **Chậm** (thiếu > 10% khối lượng tuần, tính bằng Unit lẽ ra phải xong hoặc phút học thiếu): dồn phần thiếu sang các
  tuần sau, **mỗi tuần nhận không quá 25%** khối lượng của nó. Sau đó kiểm tra lại phần còn lại với hạn: không đủ →
  phương án như 15.3; đủ nhưng không dồn hết trong giới hạn 25% → rải lại đều tới hạn.
- **Nhanh** (xong Unit của tuần sau, hoặc học nhiều hơn 120% mà không thiếu gì): đề xuất rút ngắn thời hạn (khi sớm
  ≥ 1 tuần) và/hoặc nâng mục tiêu lên một cấp (nếu kịp).
- Điểm kiểm tra cuối tuần < 70 ở kỹ năng nào → cộng 0,1 vào tỉ lệ kỹ năng đó ở **tuần sau** rồi chuẩn hoá.
- **Tạm nghỉ**: chèn tuần nghỉ (làm tròn lên số tuần), dời phần còn lại và các mốc đạt cấp/thi thử; hạn mục tiêu giữ
  nguyên (giao diện kiểm tra lại khả thi và đề xuất nếu cần). Không phạt ngày bỏ lỡ.
- **Đổi mục tiêu/thời hạn/quỹ thời gian**: `regenerate` sinh lại từ hôm nay, giữ id, tăng `revision`, giữ tiến độ đã
  học (Unit đã xong bị bỏ khỏi khối lượng) và các đợt nghỉ chưa qua.

## 15.1 Bài test xếp lớp thích ứng — `placement.ts`

- Mô hình: trình độ là một cấp L. Xác suất làm đúng câu cấp q: q < L → 0,9; q = L → 0,65; q > L → 0,25 (gần mức
  đoán mò 4 đáp án). Cập nhật hậu nghiệm theo Bayes sau mỗi câu.
- Chọn câu: kỹ năng ít được hỏi nhất (từ vựng, ngữ pháp, đọc, nghe luân phiên) → cấp có xác suất cao nhất theo hậu
  nghiệm của kỹ năng đó (hoặc chung khi kỹ năng chưa có 2 câu) → hai câu liền đúng thì thử cao hơn một nấc. Câu đầu ở
  giữa khoảng cấp mà ngân hàng có. Không lặp câu.
- Dừng khi: ≥ 20 câu, xác suất cấp chung ≥ 0,85 và mỗi kỹ năng có ≥ 5 câu với xác suất ≥ 0,6; hoặc 30 câu; hoặc hết
  10 phút; hoặc hết câu.
- Kết quả: cấp chung + từng kỹ năng, độ tin cậy (= xác suất của cấp chắc nhất). Chỉ ước lượng tới cấp cao nhất đã hỏi
  - 1 nấc (làm đúng hết A2 → xếp B1, không đoán xa hơn).
- `explainPlacement`: «Bạn nên bắt đầu ở cấp A1 (độ tin cậy cao). Bạn đọc tốt ở mức A2 nhưng nghe mới ở mức A0.»;
  độ tin cậy thấp thì gợi ý sửa cấp hoặc làm lại test. `skippedPlacement` cho trường hợp bỏ qua test hoặc chưa biết
  chữ Kirin (→ A0).

## Giới hạn đã biết

- Số giờ là ước tính (xem `docs/CURRICULUM.md` và `docs/QUESTIONS.md` mục 4).
- Thời gian một Unit trong lộ trình (giờ của cấp / số Unit) lớn hơn nhiều thời gian đọc bài (30–60 phút) vì đã gồm ôn
  tập và luyện tập; trang Lộ trình phải nói rõ điều này.
- Ngân hàng câu hỏi hiện có A0–A2 nên test chỉ xếp tới B1.
