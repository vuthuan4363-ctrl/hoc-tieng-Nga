/**
 * Thi thử cuối cấp theo định dạng ТРКИ (CLAUDE.md mục 4.4): năm phần — từ vựng–ngữ pháp, đọc,
 * nghe chấm tự động; viết và nói tự chấm theo tiêu chí. Mặc định là luyện từng phần, không đồng hồ;
 * bật «Thi như thật» (RealExam.tsx) thì làm lần lượt năm phần, có đồng hồ ẩn được.
 * Route: #/exam/<cấp>, #/exam/<cấp>/real và #/exam/<cấp>/speaking.
 */
import { LEVELS } from '../../../content/schema/constants';
import type { ExamFile, ExamSection, ExamSectionId, Level } from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { href, navigate } from '../../app/router';
import { RuText } from '../../components/RuText';
import { Badge, Card, ErrorState, LinkButton, Loading, Note, PageHead } from '../../components/ui';
import { loadExam } from '../../lib/data';
import {
  examHistoryKey,
  examKey,
  recordSection,
  spokenDuration,
  summarize,
  summarizeAttempt,
  type ExamAttempt,
  type ExamResult,
} from '../../lib/exam';
import { notifyProgress, useProgressVersion, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { ExerciseRunner } from '../exercises/ExerciseRunner';
import { OfflineUnit } from '../lessons/OfflineUnit';
import p from '../pages.module.css';
import { RealExam } from './RealExam';
import { SpeakingTasks } from './SpeakingTasks';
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
    const [exam, result, history] = await Promise.all([
      loadExam(level).catch(() => null),
      store.getMeta<ExamResult>(examKey(level)),
      store.getMeta<ExamAttempt[]>(examHistoryKey(level)),
    ]);
    return exam ? { exam, result, history: history ?? [] } : null;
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

  const { exam, result, history } = st.data;
  const real = sub === 'real';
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
      <p>{exam.description}</p>
      <OfflineUnit level={level} group={`${level}-exam`} />
      <Card>
        <label class={x.modeToggle}>
          <input
            type="checkbox"
            checked={real}
            onChange={() => navigate(real ? `/exam/${level}` : `/exam/${level}/real`)}
          />
          <span>
            <strong>Thi như thật</strong>
            <span class={p.sub}>
              Làm lần lượt năm phần, có đồng hồ (ẩn được), chưa xem đáp án cho tới khi nộp từng
              phần. Không cộng XP.
            </span>
          </span>
        </label>
      </Card>
      {real ? (
        <RealExam exam={exam} level={level} />
      ) : (
        <PracticeMode exam={exam} level={level} result={result} sum={sum} onSave={save} />
      )}
      <History exam={exam} history={history} />
    </section>
  );
}

function PracticeMode({
  exam,
  level,
  result,
  sum,
  onSave,
}: {
  exam: ExamFile;
  level: Level;
  result: ExamResult | undefined;
  sum: ReturnType<typeof summarize>;
  onSave: (id: ExamSectionId, percent: number) => Promise<void>;
}) {
  return (
    <>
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
              noTapAudio
              exercises={sec.exercises}
              bucket={level}
              unitId={null}
              label={sec.title}
              intro={sec.intro}
              passPercent={exam.passPercent}
              best={result?.[sec.id]?.best ?? null}
              onComplete={(pct) => void onSave(sec.id, pct)}
            />
          )}
        </div>
      ))}
    </>
  );
}

/** Các lần «thi như thật» gần nhất (mới nhất trước). */
function History({ exam, history }: { exam: ExamFile; history: ExamAttempt[] }) {
  if (!history.length) return null;
  return (
    <Card>
      <h2 class={x.h2}>Các lần thi như thật</h2>
      <ul class={x.history}>
        {history.map((a) => {
          const s = summarizeAttempt(a);
          return (
            <li key={a.at}>
              <span>
                {new Date(a.at).toLocaleDateString('vi-VN', {
                  day: 'numeric',
                  month: 'numeric',
                  year: 'numeric',
                })}{' '}
                <span class="muted">· {spokenDuration(s.seconds)}</span>
              </span>
              <Badge tone={s.passedAll ? 'ok' : 'warn'}>
                Đạt {s.passed}/{exam.sections.length} phần
              </Badge>
            </li>
          );
        })}
      </ul>
    </Card>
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
  const level = exam.level;
  return (
    <section class={`stack ${x.page}`}>
      <p class={x.crumb}>
        <a href={href(`/exam/${level}`)}>Thi thử {level.toUpperCase()}</a> › {section.title}
      </p>
      <PageHead title={`Thi thử ${level.toUpperCase()} · Phần nói`} lead={section.intro} />
      <SpeakingTasks
        level={level}
        section={section}
        passPercent={exam.passPercent}
        best={best}
        onSave={onSave}
        after={(saved) => (
          <p role="status">
            Đã lưu {saved}% — {saved >= exam.passPercent ? 'đạt' : 'chưa đạt'}.{' '}
            <a href={href(`/exam/${level}`)}>Về bài thi thử</a>
          </p>
        )}
      />
    </section>
  );
}
