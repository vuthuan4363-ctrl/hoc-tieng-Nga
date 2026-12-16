# Lộ trình cá nhân hoá — thiết kế (CLAUDE.md mục 15)

Giai đoạn 1 chỉ làm **mục 15.7**: mô hình dữ liệu và interface. Giao diện, bản cài đặt và test xếp lớp làm ở
Giai đoạn 2.

## Mã nguồn

- `src/lib/planner/types.ts` — kiểu dữ liệu (thuần, không phụ thuộc giao diện):
  - `LearnerProfile`: mục đích học (`LearningPurpose[]`), tự đánh giá, kết quả xếp lớp gần nhất.
  - `PlacementAnswer`, `SkillEstimate`, `PlacementResult`: cấp ước tính chung và theo kỹ năng
    (từ vựng, ngữ pháp, nghe, đọc) kèm độ tin cậy.
  - `Goal`: từ cấp → đến cấp hoặc kỳ thi (`TorflExam` → `EXAM_LEVEL`), thời hạn (số tháng hoặc ngày cụ thể),
    quỹ thời gian (`TimeBudget`: ngày/tuần, phút/ngày 15/30/45/60/90), ưu tiên kỹ năng.
  - `LevelHoursConfig`: số giờ cần cho từng cấp, **bắt buộc có `sources`**.
  - `FeasibilityReport` + `FeasibilityOption` (kéo dài thời hạn / tăng phút mỗi ngày / hạ mục tiêu).
  - `Plan` → `PlanWeek[]` (Unit của tuần, mục tiêu từ vựng, kiểm tra cuối tuần, phần dồn từ tuần trước, tạm nghỉ),
    `Milestone[]`, `Pause[]`; `DailySession` → `SessionBlock[]` (ôn tập → bài mới → kỹ năng ưu tiên → trò chơi).
  - `TimeEstimates`: thời gian trung bình thật của học viên cho từng phần (trung bình chạy).
  - `WeekActual`, `WeekReview`, `PlanEvent`: so sánh thực tế với kế hoạch, lịch sử thay đổi.
  - `PlannerState` (`schemaVersion: 1`): tất cả những thứ trên, lưu bằng `ProgressStore.getPlannerState()` /
    `savePlannerState()` và **nằm trong file sao lưu** (đã có test).
- `src/lib/planner/planner.ts` — interface:
  - `Planner.checkFeasibility(goal, ctx)` — giờ cần (từ `LevelHoursConfig`) so với giờ có
    (phút/ngày × ngày/tuần × số tuần); không đủ → 3 phương án; cấp chưa có nội dung → `levelsMissingContent`.
  - `Planner.generatePlan(goal, ctx)` — ném `PlannerError` (kèm `FeasibilityReport`) nếu toán học cho thấy không thể hoàn thành.
  - `Planner.buildDailySession(plan, goal, date, ctx)` — ghép buổi học vừa khít số phút; ôn tập đến hạn luôn trước.
  - `Planner.reviewWeek(plan, goal, actual, ctx)` — chậm: dồn phần thiếu (≤ 25% mỗi tuần), không đủ thì đề xuất;
    nhanh: đề xuất rút ngắn / nâng mục tiêu; điểm kỹ năng thấp → tăng tỉ lệ tuần sau.
  - `Planner.pause(plan, pause, ctx)`, `Planner.regenerate(plan, goal, ctx)` — giữ nguyên tiến độ đã học.
  - `PlacementEngine` — test xếp lớp thích ứng: `nextQuestion`, `estimate`, `explain`.

## Việc của Giai đoạn 2

1. Có nguồn cho `content/config/level-hours.json` (xem `docs/QUESTIONS.md` mục 4), thêm schema và kiểm tra trong
   `validate:content`.
2. Cài đặt `Planner` và `PlacementEngine` thuần, unit test đủ: khả thi, phân bổ tuần, ghép buổi, chậm/nhanh,
   tạm nghỉ, đổi mục tiêu.
3. Ngân hàng câu hỏi xếp lớp `content/placement/` (≥ 40 câu mỗi cấp A0–A2, gắn cấp + kỹ năng), có schema.
4. Giao diện: onboarding 3 màn hình, test xếp lớp ~10 phút, đặt mục tiêu, trang Lộ trình, «Hôm nay học gì» trên
   trang chủ (hiện trang chủ đang gợi ý Unit tiếp theo + Ôn hôm nay).
