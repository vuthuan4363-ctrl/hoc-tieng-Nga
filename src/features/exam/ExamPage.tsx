/**
 * Thi thử cuối cấp theo định dạng ТРКИ (CLAUDE.md mục 4.4): năm phần — từ vựng–ngữ pháp, đọc,
 * nghe chấm tự động; viết và nói tự chấm theo tiêu chí. Không đếm ngược (mục 7): thời gian chỉ là gợi ý.
 * Route: #/exam/<cấp> và #/exam/<cấp>/speaking.
 */
import { useState } from 'preact/hooks';
import {
  LEVELS,
  type ExamFile,
  type ExamSection,
  type ExamSectionId,
  type Level,
} from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { href } from '../../app/router';
import { AudioButton } from '../../components/AudioButton';
import { RuText } from '../../components/RuText';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  LinkButton,
  Loading,
  Note,
  PageHead,
} from '../../components/ui';
import { loadExam } from '../../lib/data';
import { examKey, recordSection, selfScore, summarize, type ExamResult } from '../../lib/exam';
import { notifyProgress, useProgressVersion, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { ExerciseRunner } from '../exercises/ExerciseRunner';
import { OfflineUnit } from '../lessons/OfflineUnit';
import { Recorder } from '../lessons/Recorder';
import p from '../pages.module.css';
import x from './Exam.module.css';

const SECTION_HINT: Record<ExamSectionId, string> = {
  lexgram: 'Chấm tự động',
  reading: 'Chấm tự động',
  listening: 'Chấm tự động',
  writing: 'Tự chấm theo tiêu chí',
  speaking: 'Tự chấm theo tiêu chí',
};

export default function ExamPage({ route }: PageProps) {
  const store = useStore();
  const version = useProgressVersion();
  const level = (route.segments[1] ?? 'a1') as Level;
  const sub = route.segments[2];
  const st = useAsync(async () => {
    if (!LEVELS.includes(level)) return null;
    const [exam, result] = await Promise.all([
      loadExam(level).catch(() => null),
      store.getMeta<ExamResult>(examKey(level)),
    ]);
    return exam ? { exam, result } : null;
  }, [level, version]);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  if (!st.data)
    return (
      <section class="stack">
        <PageHead title="Thi thử" />
        <Note tone="info" title="Cấp này chưa có bài thi thử">
          Nội dung đang được bổ sung. <a href={href('/path')}>Về Lộ trình</a>
        </Note>
      </section>
    );

  const { exam, result } = st.data;
  const save = async (id: ExamSectionId, percent: number) => {
    const cur = await store.getMeta<ExamResult>(examKey(level));
    await store.setMeta(examKey(level), recordSection(cur, id, percent));
    notifyProgress();
  };

  const speaking = exam.sections.find((s) => s.id === 'speaking')!;
  if (sub === 'speaking')
    return (
      <SpeakingPage
        exam={exam}
        section={speaking}
        best={result?.speaking?.best}
        onSave={(pct) => save('speaking', pct)}
      />
    );

  const sum = summarize(result, exam.passPercent);
  return (
    <section class={`stack ${x.page}`}>
      <p class={x.crumb}>
        <a href={href('/path')}>Lộ trình</a> › {level.toUpperCase()} · Thi thử
      </p>
      <PageHead title={<RuText text={exam.titleRu} />} lead={exam.titleVi} />
      <Badge tone="warn">Nội dung đang chờ giáo viên duyệt</Badge>
      <p>{exam.description}</p>
      <OfflineUnit level={level} group={`${level}-exam`} />
      <Note tone="info" title={`Đạt: mỗi phần từ ${exam.passPercent}% trở lên`}>
        Làm từng phần theo thứ tự nào cũng được, làm lại bao nhiêu lần cũng được; app giữ điểm cao
        nhất. Thời gian ghi ở mỗi phần chỉ để bạn tự canh, không có đồng hồ đếm ngược.
      </Note>

      <Card>
        <h2 class={x.h2}>Kết quả</h2>
        <ul class={x.results}>
          {exam.sections.map((sec) => {
            const r = result?.[sec.id];
            const ok = r && r.best >= exam.passPercent;
            return (
              <li key={sec.id}>
                <span>{sec.title}</span>
                {r ? (
                  <Badge tone={ok ? 'ok' : 'warn'}>
                    {r.best}% · {ok ? 'đạt' : 'chưa đạt'}
                  </Badge>
                ) : (
                  <span class="muted">chưa làm</span>
                )}
              </li>
            );
          })}
        </ul>
        <p role="status" class={x.verdict}>
          {sum.done < exam.sections.length
            ? `Đã làm ${sum.done}/${exam.sections.length} phần.`
            : sum.passedAll
              ? 'Chúc mừng! Bạn đạt cả năm phần của bài thi thử cấp này.'
              : `Còn ${exam.sections.length - sum.passed} phần chưa đạt. Hãy ôn lại các Unit liên quan rồi làm lại phần đó.`}
        </p>
      </Card>

      {exam.sections.map((sec, i) => (
        <div key={sec.id} class="stack" style={{ gap: 'var(--sp-2)' }}>
          <h2 class={x.h2}>
            Phần {i + 1}. {sec.title}
          </h2>
          <p class={p.sub}>
            Khoảng {sec.minutes} phút · {SECTION_HINT[sec.id]}
          </p>
          {sec.id === 'speaking' ? (
            <Card class={x.launch}>
              <p>{sec.intro}</p>
              <p class={p.sub}>
                {sec.speaking.length} nhiệm vụ
                {result?.speaking ? ` · điểm cao nhất: ${result.speaking.best}%` : ''}
              </p>
              <LinkButton variant="primary" href={href(`/exam/${level}/speaking`)}>
                Vào phần nói
              </LinkButton>
            </Card>
          ) : (
            <ExerciseRunner
              exercises={sec.exercises}
              bucket={level}
              unitId={null}
              label={sec.title}
              intro={sec.intro}
              passPercent={exam.passPercent}
              best={result?.[sec.id]?.best ?? null}
              onComplete={(pct) => void save(sec.id, pct)}
            />
          )}
        </div>
      ))}
    </section>
  );
}

function SpeakingPage({
  exam,
  section,
  best,
  onSave,
}: {
  exam: ExamFile;
  section: ExamSection;
  best: number | undefined;
  onSave: (percent: number) => Promise<void>;
}) {
  const [checks, setChecks] = useState(() =>
    section.speaking.map((t) => t.criteria.map(() => false)),
  );
  const [shown, setShown] = useState<boolean[]>(() => section.speaking.map(() => false));
  const [saved, setSaved] = useState<number | null>(null);
  const level = exam.level;
  return (
    <section class={`stack ${x.page}`}>
      <p class={x.crumb}>
        <a href={href(`/exam/${level}`)}>Thi thử {level.toUpperCase()}</a> › {section.title}
      </p>
      <PageHead title={`Thi thử ${level.toUpperCase()} · Phần nói`} lead={section.intro} />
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
            Điểm tự chấm hiện tại: <strong>{selfScore(checks)}%</strong> (cần {exam.passPercent}%
            {best != null ? ` · điểm cao nhất trước đây: ${best}%` : ''})
          </p>
          <Button
            variant="primary"
            big
            onClick={() => {
              const pct = selfScore(checks);
              void onSave(pct).then(() => setSaved(pct));
            }}
          >
            Lưu kết quả phần nói
          </Button>
          {saved != null && (
            <p role="status">
              Đã lưu {saved}% — {saved >= exam.passPercent ? 'đạt' : 'chưa đạt'}.{' '}
              <a href={href(`/exam/${level}`)}>Về bài thi thử</a>
            </p>
          )}
        </div>
      </Card>
    </section>
  );
}
