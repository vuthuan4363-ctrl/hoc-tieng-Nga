/**
 * Các nhiệm vụ của phần nói (luyện từng phần và «thi như thật» dùng chung): nghe câu hỏi, tự ghi
 * âm, xem câu trả lời mẫu, tự chấm theo tiêu chí rồi lưu điểm. Bản ghi âm chỉ nằm trong bộ nhớ của
 * trang, không lưu, không gửi đi đâu.
 */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { ExamSection, Level } from '../../../content/schema';
import { AudioButton } from '../../components/AudioButton';
import { RuText } from '../../components/RuText';
import { Button, Card } from '../../components/ui';
import { selfScore } from '../../lib/exam';
import { Recorder } from '../lessons/Recorder';
import p from '../pages.module.css';
import x from './Exam.module.css';

export function SpeakingTasks({
  level,
  section,
  passPercent,
  best,
  onSave,
  saveLabel = 'Lưu kết quả phần nói',
  after,
}: {
  level: Level;
  section: ExamSection;
  passPercent: number;
  best?: number;
  onSave: (percent: number) => Promise<void>;
  saveLabel?: string;
  /** Nội dung hiện sau khi lưu (ví dụ liên kết quay về). */
  after?: (saved: number) => ComponentChildren;
}) {
  const [checks, setChecks] = useState(() =>
    section.speaking.map((t) => t.criteria.map(() => false)),
  );
  const [shown, setShown] = useState<boolean[]>(() => section.speaking.map(() => false));
  const [saved, setSaved] = useState<number | null>(null);
  return (
    <>
      {section.speaking.map((task, i) => (
        <Card key={task.id}>
          <div class="stack" style={{ gap: 'var(--sp-3)' }}>
            <h2 class={x.h2}>Nhiệm vụ {i + 1}</h2>
            <p>{task.prompt}</p>
            {task.question && (
              <div class={x.question}>
                <AudioButton
                  text={task.question.ru}
                  voice={task.question.voice}
                  bucket={level}
                  label={`Nghe câu hỏi: ${task.question.ru}`}
                />
                <RuText text={task.question.ru} lang="ru" />
              </div>
            )}
            <Recorder
              reference={
                task.sample[0]
                  ? { text: task.sample[0].ru, voice: task.sample[0].voice, bucket: level }
                  : undefined
              }
            />
            {shown[i] ? (
              <div class="stack" style={{ gap: 'var(--sp-2)' }}>
                <h3 class={x.h3}>Câu trả lời mẫu</h3>
                {task.sample.map((s) => (
                  <div key={s.ru} class={x.question}>
                    <AudioButton text={s.ru} voice={s.voice} bucket={level} />
                    <div>
                      <RuText as="p" text={s.ru} lang="ru" />
                      <p class={p.sub}>{s.vi}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Button onClick={() => setShown(shown.map((v, j) => (j === i ? true : v)))}>
                Xem câu trả lời mẫu
              </Button>
            )}
            <fieldset class={x.criteria}>
              <legend>Tự chấm: đánh dấu tiêu chí bạn đã đạt</legend>
              {task.criteria.map((c, k) => (
                <label key={c}>
                  <input
                    type="checkbox"
                    checked={checks[i]![k]}
                    onChange={() =>
                      setChecks(
                        checks.map((row, j) =>
                          j === i ? row.map((v, m) => (m === k ? !v : v)) : row,
                        ),
                      )
                    }
                  />
                  <RuText text={c} />
                </label>
              ))}
            </fieldset>
          </div>
        </Card>
      ))}
      <Card>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          <p>
            Điểm tự chấm hiện tại: <strong>{selfScore(checks)}%</strong> (cần {passPercent}%
            {best != null ? ` · điểm cao nhất trước đây: ${best}%` : ''})
          </p>
          <Button
            variant="primary"
            big
            disabled={saved != null && !after}
            onClick={() => {
              const pct = selfScore(checks);
              void onSave(pct).then(() => setSaved(pct));
            }}
          >
            {saveLabel}
          </Button>
          {saved != null && after?.(saved)}
        </div>
      </Card>
    </>
  );
}
