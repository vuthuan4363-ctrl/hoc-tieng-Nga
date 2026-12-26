/**
 * Đồng hồ của chế độ «thi như thật»: thời gian đã làm và còn lại so với thời gian gợi ý của phần.
 * Ẩn được; hết giờ chỉ nhắc nhẹ một lần, không khoá bài (CLAUDE.md mục 7: không gây áp lực).
 * role="timer" với aria-live="off": trình đọc màn hình không đọc mỗi giây, chỉ đọc khi người học
 * tìm tới.
 */
import { Clock } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import { Button } from '../../components/ui';
import { formatClock, spokenDuration } from '../../lib/exam';
import x from './Exam.module.css';

/** Số giây đã trôi qua kể từ `start` (ms), cập nhật mỗi giây. */
export function useElapsed(start: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return Math.max(0, Math.floor((now - start) / 1000));
}

export function ExamClock({
  elapsed,
  minutes,
  visible,
  onToggle,
}: {
  elapsed: number;
  minutes: number;
  visible: boolean;
  onToggle: () => void;
}) {
  const limit = minutes * 60;
  const over = elapsed >= limit;
  return (
    <div class={x.clockWrap}>
      <div class={x.clock}>
        <Clock size={18} aria-hidden="true" />
        {visible ? (
          <p
            role="timer"
            aria-live="off"
            aria-label={`Đã làm ${spokenDuration(elapsed)}, ${over ? 'đã hết thời gian gợi ý' : `còn ${spokenDuration(limit - elapsed)}`}`}
            data-testid="exam-clock"
          >
            Đã làm <strong>{formatClock(elapsed)}</strong>
            {' · '}
            {over ? (
              'hết giờ gợi ý'
            ) : (
              <>
                còn <strong>{formatClock(limit - elapsed)}</strong>
              </>
            )}
          </p>
        ) : (
          <p class="muted">Đồng hồ đang ẩn</p>
        )}
        <Button small variant="ghost" onClick={onToggle} aria-pressed={!visible}>
          {visible ? 'Ẩn đồng hồ' : 'Hiện đồng hồ'}
        </Button>
      </div>
      {over && (
        <p role="status" class={x.overtime}>
          Đã hết {minutes} phút gợi ý của phần này. Không sao: bạn cứ làm tiếp, xong thì nộp phần.
        </p>
      )}
    </div>
  );
}
