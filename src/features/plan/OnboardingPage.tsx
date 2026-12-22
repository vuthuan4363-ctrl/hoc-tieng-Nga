/**
 * Luồng cho học viên mới (CLAUDE.md mục 15.1): tối đa 3 màn hình trước khi vào test.
 * 1. Mục đích học (chọn nhiều) → 2. Tự đánh giá → 3. Làm test xếp lớp hoặc tự chọn cấp.
 * Chọn «chưa biết chữ Kirin» thì bỏ qua test, xếp thẳng A0.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Level } from '../../../content/schema';
import { navigate } from '../../app/router';
import { Button, Card, ErrorState, Loading, PageHead, Segmented } from '../../components/ui';
import { loadPlanData, savePlanner } from '../../lib/plan-state';
import { MIN_FOR_RESULT, skippedPlacement } from '../../lib/planner/placement';
import type { LearnerProfile, LearningPurpose, SelfAssessment } from '../../lib/planner/types';
import { useAsync } from '../../lib/useAsync';
import { LV, PURPOSES, SELF } from './labels';
import s from './Plan.module.css';

export function StepDots({ step, total }: { step: number; total: number }) {
  return (
    <p class={s.steps}>
      <span class={s.dots} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} class={`${s.dot} ${i <= step ? s.dotOn : ''}`} />
        ))}
      </span>
      Bước {step + 1}/{total}
    </p>
  );
}

const SELF_LEVELS: Level[] = ['a0', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

export default function OnboardingPage() {
  const st = useAsync(() => loadPlanData(), []);
  const [step, setStep] = useState(0);
  const [purposes, setPurposes] = useState<LearningPurpose[]>([]);
  const [self, setSelf] = useState<SelfAssessment | null>(null);
  const [choose, setChoose] = useState(false);
  const [level, setLevel] = useState<Level>('a1');
  const [busy, setBusy] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (st.status !== 'ok') return;
    const p = st.data.state.profile;
    if (p) {
      setPurposes(p.purposes);
      setSelf(p.selfAssessment);
    }
    // Chỉ điền sẵn một lần khi dữ liệu vừa tải xong, không ghi đè lựa chọn đang sửa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.status]);
  // Chuyển bước: đưa tiêu điểm về tiêu đề để trình đọc màn hình đọc nội dung mới.
  useEffect(() => head.current?.focus(), [step, choose]);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const data = st.data;

  const saveProfile = async (placementLevel: Level | null) => {
    setBusy(true);
    const now = Date.now();
    const old = data.state.profile;
    const profile: LearnerProfile = {
      purposes,
      selfAssessment: self ?? 'some',
      placement:
        placementLevel !== null ? skippedPlacement(placementLevel, now) : (old?.placement ?? null),
      createdAt: old?.createdAt ?? now,
      updatedAt: now,
    };
    await savePlanner(
      { ...data.state, profile },
      { kind: 'profile-updated' },
      ...(profile.placement && placementLevel !== null
        ? [{ kind: 'placement-taken' as const, result: profile.placement }]
        : []),
    );
    setBusy(false);
  };

  const toggle = (p: LearningPurpose) =>
    setPurposes((xs) => (xs.includes(p) ? xs.filter((x) => x !== p) : [...xs, p]));

  return (
    <section class="stack" style={{ maxWidth: 'var(--content-w)', marginInline: 'auto' }}>
      <PageHead
        title="Bắt đầu học"
        lead="Ba bước ngắn để lập lộ trình riêng cho bạn. Mọi thông tin chỉ lưu trên thiết bị này."
      />
      <StepDots step={step} total={3} />
      {step === 0 && (
        <Card>
          <fieldset class="stack" style={{ gap: 'var(--sp-3)', border: 0, padding: 0, margin: 0 }}>
            <legend>
              <h2 ref={head} tabIndex={-1}>
                Bạn học tiếng Nga để làm gì?
              </h2>
              <p class={s.optionSub}>Chọn một hoặc nhiều mục.</p>
            </legend>
            <div class={s.options}>
              {PURPOSES.map(([id, label, sub]) => (
                <label key={id} class={s.option}>
                  <input
                    type="checkbox"
                    checked={purposes.includes(id)}
                    onChange={() => toggle(id)}
                  />
                  <span>
                    {label}
                    <span class={s.optionSub}>{sub}</span>
                  </span>
                </label>
              ))}
            </div>
            <div class={s.actions}>
              <Button variant="primary" big disabled={!purposes.length} onClick={() => setStep(1)}>
                Tiếp tục
              </Button>
            </div>
          </fieldset>
        </Card>
      )}
      {step === 1 && (
        <Card>
          <fieldset class="stack" style={{ gap: 'var(--sp-3)', border: 0, padding: 0, margin: 0 }}>
            <legend>
              <h2 ref={head} tabIndex={-1}>
                Bạn đang ở đâu?
              </h2>
            </legend>
            <div class={s.options}>
              {SELF.map(([id, label, sub]) => (
                <label key={id} class={s.option}>
                  <input
                    type="radio"
                    name="self"
                    checked={self === id}
                    onChange={() => setSelf(id)}
                  />
                  <span>
                    {label}
                    <span class={s.optionSub}>{sub}</span>
                  </span>
                </label>
              ))}
            </div>
            <div class={s.actions}>
              <Button variant="secondary" onClick={() => setStep(0)}>
                Quay lại
              </Button>
              <Button
                variant="primary"
                big
                disabled={!self || busy}
                onClick={async () => {
                  if (self === 'no-cyrillic') {
                    await saveProfile('a0');
                    navigate('/goal');
                  } else setStep(2);
                }}
              >
                Tiếp tục
              </Button>
            </div>
          </fieldset>
        </Card>
      )}
      {step === 2 && !choose && (
        <Card>
          <div class="stack" style={{ gap: 'var(--sp-3)' }}>
            <h2 ref={head} tabIndex={-1}>
              Bài test xếp lớp (khoảng 10 phút)
            </h2>
            <ul class="stack" style={{ gap: 'var(--sp-2)' }}>
              <li>
                20–30 câu từ vựng, ngữ pháp, đọc và nghe. Câu sau khó hơn hoặc dễ hơn tuỳ câu trước,
                bài dừng khi đủ chắc chắn.
              </li>
              <li>Không cần chuẩn bị. Chưa biết thì chọn đáp án bạn đoán là đúng nhất.</li>
              <li>Có câu nghe: hãy bật loa hoặc đeo tai nghe.</li>
              <li>
                Muốn dừng sớm thì làm ít nhất {MIN_FOR_RESULT} câu để có kết quả; hết 10 phút bài tự
                dừng.
              </li>
            </ul>
            <div class={s.actions}>
              <Button
                variant="primary"
                big
                disabled={busy}
                onClick={async () => {
                  await saveProfile(null);
                  navigate('/placement', { start: '1' });
                }}
              >
                Làm bài test
              </Button>
              <Button variant="secondary" onClick={() => setChoose(true)}>
                Bỏ qua, tự chọn cấp
              </Button>
            </div>
            <Button variant="ghost" onClick={() => setStep(1)}>
              Quay lại
            </Button>
          </div>
        </Card>
      )}
      {step === 2 && choose && (
        <Card>
          <div class="stack" style={{ gap: 'var(--sp-3)' }}>
            <h2 ref={head} tabIndex={-1} id="self-level">
              Chọn cấp bắt đầu
            </h2>
            <p>Bạn có thể làm bài test xếp lớp bất cứ lúc nào ở trang Lộ trình.</p>
            <Segmented
              labelId="self-level"
              options={SELF_LEVELS.map((l) => ({ value: l, label: LV(l) }))}
              value={level}
              onChange={setLevel}
              columns={4}
            />
            <div class={s.actions}>
              <Button variant="secondary" onClick={() => setChoose(false)}>
                Quay lại
              </Button>
              <Button
                variant="primary"
                big
                disabled={busy}
                onClick={async () => {
                  await saveProfile(level);
                  navigate('/goal');
                }}
              >
                Tiếp tục
              </Button>
            </div>
          </div>
        </Card>
      )}
    </section>
  );
}
