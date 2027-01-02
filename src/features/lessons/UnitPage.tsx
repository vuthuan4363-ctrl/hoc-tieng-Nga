/** Trang một Unit: 11 phần theo mục 4.4, mỗi phần một route #/unit/<id>/<phần>. */
import { Check, Lock } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { DictEntry, Exercise, Unit } from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { href, navigate } from '../../app/router';
import { AudioButton } from '../../components/AudioButton';
import { Blocks } from '../../components/Blocks';
import { RuText } from '../../components/RuText';
import { SpeedControl } from '../../components/SpeedControl';
import { Illustration } from '../../components/Illustration';
import { EntryDetails } from '../../components/WordPopup';
import {
  Button,
  Card,
  ErrorState,
  LinkButton,
  Loading,
  Note,
  ProgressBar,
} from '../../components/ui';
import { playSequence, stopAudio } from '../../lib/audio';
import { nextUnit, unitStatuses } from '../../lib/course';
import { levelOfUnit, loadCatalog, loadUnit } from '../../lib/data';
import { markPartDone, recordScore } from '../../lib/progress';
import { UNIT_PARTS, type UnitPart, type UnitProgress } from '../../lib/storage/types';
import { useProgressVersion, useSettings, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { ExerciseRunner } from '../exercises/ExerciseRunner';
import { Celebration } from '../achievements/Celebration';
import p from '../pages.module.css';
import { PART_LABELS } from './parts';
import { OfflineUnit } from './OfflineUnit';
import { Recorder } from './Recorder';
import { NaturalListening } from './NaturalListening';
import { noBreakHyphens } from '../../lib/nobr';
import { partClosed, partDone, partOpened } from '../../lib/analytics';
import { Feedback } from '../feedback/Feedback';

interface PartProps {
  unit: Unit;
  progress: UnitProgress | undefined;
  onDone: () => void;
  locked: boolean;
}

function DoneButton({
  onDone,
  label = 'Xong phần này, học tiếp',
}: {
  onDone: () => void;
  label?: string;
}) {
  return (
    <Button variant="primary" block onClick={onDone}>
      {label}
    </Button>
  );
}

function Goals({ unit, onDone }: PartProps) {
  return (
    <div class="stack">
      <Card>
        <h3>Sau bài này bạn có thể…</h3>
        <ul>
          {unit.goals.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <p class={p.sub}>
          Thời lượng khoảng {unit.minutes} phút · Chủ điểm: {unit.topics.join(', ')}
        </p>
      </Card>
      <DoneButton onDone={onDone} label="Bắt đầu học" />
    </div>
  );
}

function asDict(unit: Unit, e: Unit['vocab'][number]): DictEntry {
  return { ...e, level: unit.level, unit: unit.id, keys: [], viKey: '' };
}

function Vocab({ unit, onDone }: PartProps) {
  return (
    <div class="stack">
      <p>
        Bấm loa để nghe; dấu ◌́ cho biết âm tiết được nhấn. Bấm «Xong» để đưa {unit.vocab.length} từ
        vào hàng đợi ôn tập (hai chiều Nga → Việt và Việt → Nga).
      </p>
      <ul class={p.wordGrid} aria-label="Từ mới">
        {unit.vocab.map((e) => (
          <li key={e.id} class={p.listItem} style={{ alignItems: 'flex-start' }}>
            <AudioButton text={e.ru} bucket={unit.level} voice={e.voice} />
            <div class={p.listItemMain}>
              <div class={p.vocabHead}>
                <strong lang="ru" style={{ fontSize: 'var(--fs-lg)' }}>
                  {e.ru}
                </strong>
                <span class={p.ipa}>[{e.ipa}]</span>
              </div>
              <span>{e.vi.join('; ')}</span>
              <details class={p.more}>
                <summary>Chi tiết, dạng từ và ví dụ</summary>
                <EntryDetails entry={asDict(unit, e)} />
              </details>
            </div>
          </li>
        ))}
      </ul>
      <DoneButton onDone={onDone} label="Xong — thêm các từ vào ôn tập" />
    </div>
  );
}

function Dialogue({ unit, onDone }: PartProps) {
  const settings = useSettings();
  const [showVi, setShowVi] = useState(settings.showTranslation);
  const [active, setActive] = useState(-1);
  const d = unit.dialogue;
  const speakers = new Map(d.speakers.map((s) => [s.id, s]));
  useEffect(() => () => stopAudio(), []);
  return (
    <div class="stack">
      <Card>
        <h3>{d.title}</h3>
        <p>{d.situation}</p>
        <ul class={p.list}>
          {d.speakers.map((s) => (
            <li key={s.id}>
              <strong lang="ru">{s.name}</strong> — {s.role}
            </li>
          ))}
        </ul>
      </Card>
      <div class="row">
        <Button
          variant="primary"
          onClick={() =>
            active >= 0
              ? stopAudio()
              : void playSequence(
                  d.lines.map((l) => ({
                    text: l.ru,
                    voice: speakers.get(l.speaker)?.voice,
                    bucket: unit.level,
                  })),
                  setActive,
                )
          }
        >
          {active >= 0 ? 'Dừng' : 'Nghe cả hội thoại'}
        </Button>
        <Button aria-pressed={showVi} onClick={() => setShowVi((x) => !x)}>
          {showVi ? 'Ẩn bản dịch' : 'Hiện bản dịch'}
        </Button>
      </div>
      <ol class={p.dialogue} aria-label="Lời thoại">
        {d.lines.map((l, i) => {
          const sp = speakers.get(l.speaker);
          return (
            <li key={i} class={i === active ? p.activeLine : undefined}>
              {l.sceneNote && <p class={p.scene}>{l.sceneNote}</p>}
              <div class={p.line}>
                <div class={p.lineAudio}>
                  <AudioButton text={l.ru} voice={sp?.voice} bucket={unit.level} />
                  <AudioButton text={l.ru} voice={sp?.voice} bucket={unit.level} slow />
                </div>
                <div class={p.lineBody}>
                  <div class={p.speaker} lang="ru">
                    {sp?.name}
                  </div>
                  <RuText as="div" text={l.ru} lang="ru" />
                  {showVi && (
                    <div class={p.lineVi}>
                      {l.vi}
                      {l.literal && <em> (nghĩa đen: {l.literal})</em>}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <DoneButton onDone={onDone} />
    </div>
  );
}

function Grammar({ unit, onDone }: PartProps) {
  return (
    <div class="stack">
      {unit.grammar.map((g) => (
        <Card key={g.id}>
          <section aria-labelledby={`g-${g.id}`}>
            <h3 id={`g-${g.id}`}>{g.title}</h3>
            <p>
              <strong>{g.summary}</strong>
            </p>
            <Blocks blocks={g.blocks} bucket={unit.level} />
            <Note tone="vi" title="So với tiếng Việt">
              <ul style={{ margin: 0, paddingLeft: 'var(--sp-5)' }}>
                {g.compareVi.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Note>
          </section>
        </Card>
      ))}
      <DoneButton onDone={onDone} />
    </div>
  );
}

function pickExercises(unit: Unit, ids: string[]): Exercise[] {
  const all = [...unit.practice, ...unit.listening.exercises, ...unit.summary.test];
  return ids.map((id) => all.find((e) => e.id === id)).filter((e): e is Exercise => !!e);
}

function Pronunciation({ unit, onDone }: PartProps) {
  const pr = unit.pronunciation;
  return (
    <div class="stack">
      <Card>
        <h3>{pr.title}</h3>
        <Blocks blocks={pr.blocks} bucket={unit.level} />
      </Card>
      <Card>
        <h4>Luyện nghe và đọc theo</h4>
        <ul class={p.list}>
          {pr.drill.map((x) => (
            <li key={x.ru} class={p.listItem}>
              <AudioButton text={x.ru} voice={x.voice} bucket={unit.level} />
              <div class={p.listItemMain}>
                <RuText text={x.ru} lang="ru" />
                {x.vi && <span class={p.sub}>{x.vi}</span>}
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <ExerciseRunner
        exercises={pickExercises(unit, pr.exercises)}
        bucket={unit.level}
        unitId={unit.id}
        label="Bài nghe phân biệt"
        onComplete={onDone}
      />
    </div>
  );
}

function Practice({ unit, onDone, progress }: PartProps) {
  return (
    <div class="stack">
      <ExerciseRunner
        exercises={unit.practice}
        bucket={unit.level}
        unitId={unit.id}
        label="Luyện tập"
        intro="Từ dễ đến khó. Mỗi câu đều có giải thích, kể cả khi bạn chọn sai. Câu sai được đưa vào Sổ lỗi sai để luyện lại."
        best={progress?.practiceBest}
        onComplete={(percent) => {
          void recordScore(unit, 'practice', percent).then(onDone);
        }}
      />
    </div>
  );
}

function Listening({ unit, onDone, progress }: PartProps) {
  const l = unit.listening;
  const [showText, setShowText] = useState(false);
  const [active, setActive] = useState(-1);
  useEffect(() => () => stopAudio(), []);
  return (
    <div class="stack">
      <Card>
        <h3>{l.title}</h3>
        <p>{l.intro}</p>
        <div class="row">
          <Button
            variant="primary"
            onClick={() =>
              active >= 0
                ? stopAudio()
                : void playSequence(
                    l.audio.map((a) => ({ text: a.ru, voice: a.voice, bucket: unit.level })),
                    setActive,
                  )
            }
          >
            {active >= 0 ? 'Dừng' : 'Nghe bài'}
          </Button>
          <Button aria-pressed={showText} onClick={() => setShowText((x) => !x)}>
            {showText ? 'Ẩn lời và bản dịch' : 'Hiện lời và bản dịch'}
          </Button>
        </div>
        {showText && (
          <div class="stack" style={{ marginTop: 'var(--sp-3)', gap: 'var(--sp-2)' }}>
            {l.audio.map((a, i) => (
              <RuText
                key={i}
                as="p"
                text={a.ru}
                lang="ru"
                class={i === active ? p.activeLine : undefined}
              />
            ))}
            <p class="muted">{l.translation}</p>
          </div>
        )}
      </Card>
      <ExerciseRunner
        exercises={l.exercises}
        bucket={unit.level}
        unitId={unit.id}
        label="Câu hỏi bài nghe"
        onComplete={onDone}
      />
      {unit.listening.natural && <NaturalListening unit={unit} progress={progress} />}
    </div>
  );
}

function Speaking({ unit, onDone }: PartProps) {
  const sp = unit.speaking;
  const { asr } = useSettings();
  return (
    <div class="stack">
      <Card>
        <h3>{sp.title}</h3>
        <p>{sp.intro}</p>
        <p class={p.sub}>
          Bản ghi âm chỉ nằm trên máy bạn trong lúc mở trang, không được lưu hay gửi đi đâu.
        </p>
        {!asr && (
          <p class={p.sub}>
            Thử nghiệm: máy có thể nghe bản ghi ngay trên máy bạn và gợi ý từ nào nói chưa rõ.{' '}
            <a href={href('/settings')}>Bật «Chấm phát âm» trong Cài đặt</a>.
          </p>
        )}
      </Card>
      {sp.lines.map((x) => (
        <Card key={x.ru}>
          <RuText as="p" text={x.ru} lang="ru" />
          <p class={p.sub}>{x.vi}</p>
          <Recorder reference={{ text: x.ru, voice: x.voice, bucket: unit.level }} />
        </Card>
      ))}
      <Card>
        <h4>Tự nói</h4>
        <ol>
          {sp.tasks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        <Recorder />
      </Card>
      <DoneButton onDone={onDone} />
    </div>
  );
}

function Writing({ unit, onDone }: PartProps) {
  return (
    <div class="stack">
      <ExerciseRunner
        exercises={unit.writing.exercises}
        bucket={unit.level}
        unitId={unit.id}
        label={unit.writing.title}
        onComplete={onDone}
      />
    </div>
  );
}

function Culture({ unit, onDone }: PartProps) {
  return (
    <div class="stack">
      <Card>
        <h3>{unit.culture.title}</h3>
        <Blocks blocks={unit.culture.blocks} bucket={unit.level} />
      </Card>
      <DoneButton onDone={onDone} />
    </div>
  );
}

function Summary({ unit, progress, locked }: PartProps) {
  const sm = unit.summary;
  // Màn hình ăn mừng: chỉ lần đầu đạt bài kiểm tra cuối Unit (UX2-4).
  const [celebrate, setCelebrate] = useState(false);
  return (
    <div class="stack">
      {locked && (
        <Note tone="info" title="Bài kiểm tra vượt cấp">
          Unit này đang khoá. Nếu bạn đã biết nội dung, hãy làm bài kiểm tra dưới đây: đạt từ{' '}
          {sm.passPercent}% trở lên thì Unit được tính là đã qua và Unit tiếp theo sẽ mở.
        </Note>
      )}
      {!locked && (
        <Card>
          <h3>{sm.title}</h3>
          <div class="table-wrap">
            <table class="data-table">
              <caption>Tóm tắt Unit</caption>
              <thead>
                <tr>
                  {sm.table.head.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sm.table.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <RuText key={j} as="td" text={c} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <ExerciseRunner
        exercises={sm.test}
        bucket={unit.level}
        unitId={unit.id}
        label="Bài kiểm tra cuối Unit"
        best={progress?.testBest}
        passPercent={sm.passPercent}
        onComplete={(percent) => {
          const was = !!progress?.passed;
          void recordScore(unit, 'test', percent, { skippedByTest: locked }).then((r) => {
            if (!was && r.passed) setCelebrate(true);
          });
        }}
      />
      {celebrate && <Celebration unit={unit} onClose={() => setCelebrate(false)} />}
      <Card>
        <Feedback unitId={unit.id} where={`Unit ${unit.id}, phần Tổng kết`} collapsed />
      </Card>
    </div>
  );
}

const PARTS: Record<UnitPart, (p: PartProps) => preact.JSX.Element> = {
  goals: Goals,
  vocab: Vocab,
  dialogue: Dialogue,
  grammar: Grammar,
  pronunciation: Pronunciation,
  practice: Practice,
  listening: Listening,
  speaking: Speaking,
  writing: Writing,
  culture: Culture,
  summary: Summary,
};

/**
 * Unit đang khoá: cho xem trước mục tiêu, thời lượng, chủ điểm và từ mới (chỉ chữ, nghĩa, nút nghe; không bài tập),
 * kèm đường tới bài kiểm tra vượt cấp và Unit đang mở.
 */
function LockedPreview({ unit, openUnit }: { unit: Unit; openUnit: { id: string } | null }) {
  return (
    <div class="stack" data-testid="locked-preview">
      <Card>
        <p>
          <Lock size={18} aria-hidden="true" /> Unit này đang khoá. Bạn có thể xem trước nội dung
          dưới đây. Để học, hãy đạt bài kiểm tra của Unit trước, hoặc làm bài kiểm tra vượt cấp của
          Unit này.
        </p>
        <div class="row">
          <LinkButton variant="primary" href={href(`/unit/${unit.id}/summary`)}>
            Làm bài kiểm tra vượt cấp
          </LinkButton>
          {openUnit && openUnit.id !== unit.id && (
            <LinkButton href={href(`/unit/${openUnit.id}`)}>Về bài đang học</LinkButton>
          )}
        </div>
      </Card>
      <section aria-labelledby="preview-goals" class="stack">
        <h2 id="preview-goals">Xem trước: bạn sẽ học được gì</h2>
        <Card>
          <ul>
            {unit.goals.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
          <p class={p.sub}>
            Thời lượng khoảng {unit.minutes} phút · Chủ điểm: {unit.topics.join(', ')}
          </p>
        </Card>
      </section>
      <section aria-labelledby="preview-vocab" class="stack">
        <h2 id="preview-vocab">Từ mới ({unit.vocab.length})</h2>
        <ul class={p.wordGrid} aria-label="Từ mới của bài">
          {unit.vocab.map((e) => (
            <li key={e.id} class={p.listItem}>
              <AudioButton text={e.ru} bucket={unit.level} voice={e.voice} />
              <div class={p.listItemMain}>
                <strong lang="ru">{e.ru}</strong>
                <span>{e.vi.join('; ')}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function UnitPage({ route }: PageProps) {
  const store = useStore();
  const v = useProgressVersion();
  const unitId = route.segments[1] ?? '';
  const partSeg = route.segments[2] as UnitPart | undefined;
  const part: UnitPart = partSeg && UNIT_PARTS.includes(partSeg) ? partSeg : 'goals';

  const st = useAsync(async () => {
    const level = levelOfUnit(unitId);
    const [unit, catalog, all] = await Promise.all([
      loadUnit(level, unitId),
      loadCatalog(),
      store.listUnits(),
    ]);
    const open = nextUnit(catalog, all);
    return {
      unit,
      status: unitStatuses(catalog, all).get(unitId) ?? 'locked',
      progress: all.find((x) => x.unitId === unitId),
      openUnit: open ? { id: open.id } : null,
    };
  }, [unitId, v]);

  // useAsync giữ dữ liệu cũ trong lúc tải lại; khi đổi sang Unit khác, dữ liệu đó thuộc Unit trước, không dùng.
  const fresh = st.status === 'ok' && st.data.unit.id === unitId;
  const titleVi = fresh ? st.data.unit.titleVi : null;
  useEffect(() => {
    if (titleVi) document.title = `${PART_LABELS[part]} · ${titleVi} · Học tiếng Nga`;
  }, [titleVi, part]);
  // Bộ đếm ẩn danh: bắt đầu / bỏ dở từng phần (rời phần chưa xong = bỏ dở).
  const openId =
    fresh && st.status === 'ok' && st.data.status !== 'locked' ? st.data.unit.id : null;
  useEffect(() => {
    if (openId) partOpened(openId, part);
  }, [openId, part]);
  useEffect(() => () => partClosed(), []);
  // Thanh 11 phần trên điện thoại là một hàng vuốt ngang: đưa phần đang học vào giữa tầm nhìn.
  const tocRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = tocRef.current;
    const cur = ol?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!ol || !cur || ol.scrollWidth <= ol.clientWidth) return;
    const li = cur.parentElement!;
    ol.scrollLeft = li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2 - ol.offsetLeft;
  }, [titleVi, part]);

  if (st.status === 'error')
    return <ErrorState onRetry={st.reload} message="Không tải được bài học này." />;
  if (st.status === 'loading' || !fresh) return <Loading />;
  const { unit, status, progress, openUnit } = st.data;
  const locked = status === 'locked';
  const idx = UNIT_PARTS.indexOf(part);
  const Part = PARTS[part];

  const done = async () => {
    await markPartDone(unit, part);
    partDone(unit.id, part);
    const nx = UNIT_PARTS[idx + 1];
    if (nx) navigate(`/unit/${unit.id}/${nx}`);
  };

  return (
    <article class={`stack ${p.narrow}`} data-level={unit.level}>
      <div class={`${p.pageHead} ${p.unitHead}`}>
        <Illustration name={unit.art} class={p.unitArt} />
        <p class={p.sub}>
          <a href={href('/path')}>Lộ trình</a> ›{' '}
          <span class={p.lvlPill}>{unit.level.toUpperCase()}</span> Unit {unit.order}
        </p>
        <h1 class={p.unitTitle}>
          <span lang="ru">{noBreakHyphens(unit.titleRu)}</span>
          <span class={p.unitTitleVi}>{unit.titleVi}</span>
        </h1>
        {!locked && <SpeedControl level={unit.level} />}
        {!locked && (
          <ProgressBar
            tone="ok"
            value={(progress?.done.length ?? 0) / UNIT_PARTS.length}
            label={`Đã xong ${progress?.done.length ?? 0}/${UNIT_PARTS.length} phần của bài`}
          />
        )}
      </div>
      {locked && part !== 'summary' ? (
        <LockedPreview unit={unit} openUnit={openUnit} />
      ) : (
        <>
          {!locked && (
            <nav aria-label="Các phần của bài">
              <ol class={p.toc} ref={tocRef}>
                {UNIT_PARTS.map((x) => (
                  <li key={x}>
                    <a
                      href={href(`/unit/${unit.id}/${x}`)}
                      aria-current={x === part ? 'step' : undefined}
                    >
                      {progress?.done.includes(x) && (
                        <Check size={16} class={p.tocDone} aria-label="đã xong" role="img" />
                      )}
                      {PART_LABELS[x]}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <section aria-label={PART_LABELS[part]} class="stack">
            <h2>
              <span class={p.partNo}>
                {idx + 1}/{UNIT_PARTS.length}
              </span>{' '}
              {PART_LABELS[part]}
            </h2>
            <Part
              key={`${unit.id}-${part}`}
              unit={unit}
              progress={progress}
              onDone={() => void done()}
              locked={locked}
            />
          </section>
          {!locked && (
            <div class="row" style={{ justifyContent: 'space-between' }}>
              {idx > 0 ? (
                <LinkButton href={href(`/unit/${unit.id}/${UNIT_PARTS[idx - 1]}`)}>
                  ‹ {PART_LABELS[UNIT_PARTS[idx - 1]!]}
                </LinkButton>
              ) : (
                <span />
              )}
              {idx < UNIT_PARTS.length - 1 && (
                <LinkButton href={href(`/unit/${unit.id}/${UNIT_PARTS[idx + 1]}`)}>
                  {PART_LABELS[UNIT_PARTS[idx + 1]!]} ›
                </LinkButton>
              )}
            </div>
          )}
          {!locked && <OfflineUnit level={unit.level} group={unit.id} />}
        </>
      )}
    </article>
  );
}
