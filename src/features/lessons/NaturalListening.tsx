/** «Nghe tốc độ tự nhiên» (DECISIONS mục 77): hội thoại đọc nhanh, có nuốt âm, mở sau khi học xong từ. */
import { Lock } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import type { Unit } from '../../../content/schema';
import { fastVoice } from '../../../content/schema/constants';
import { href } from '../../app/router';
import { RuText } from '../../components/RuText';
import { Button, Card, LinkButton, Note } from '../../components/ui';
import { playSequence, stopAudio } from '../../lib/audio';
import { naturalExercises } from '../../lib/natural';
import { naturalLock } from '../../lib/naturalLock';
import type { UnitProgress } from '../../lib/storage/types';
import { useProgressVersion, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { ExerciseRunner } from '../exercises/ExerciseRunner';
import p from '../pages.module.css';

export function NaturalListening({
  unit,
  progress,
}: {
  unit: Unit;
  progress: UnitProgress | undefined;
}) {
  const n = unit.listening.natural;
  const store = useStore();
  const v = useProgressVersion();
  const lock = useAsync(
    async () => naturalLock(unit.id, progress, await store.listCards()),
    [unit.id, progress, v],
  );
  const [showText, setShowText] = useState(false);
  const [active, setActive] = useState(-1);
  useEffect(() => () => stopAudio(), []);
  if (!n || lock.status !== 'ok') return null;
  const voices = new Map(n.speakers.map((s) => [s.id, s.voice]));
  const names = new Map(n.speakers.map((s) => [s.id, s.name]));
  const L = lock.data;
  if (!L.open)
    return (
      <Card>
        <section aria-labelledby="nat-title" data-testid="natural-locked">
          <h3 id="nat-title">
            <Lock size={18} aria-hidden="true" /> {n.title}
          </h3>
          <p>
            Bài nghe này đọc nhanh như người Nga nói ngoài đời, có nuốt âm. Nó chỉ mở khi bạn đã
            quen từ của bài, để nghe nhanh mà vẫn hiểu.
          </p>
          <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
            <li>{L.vocabDone ? '✓' : '○'} Học xong phần «Từ mới».</li>
            <li>
              {L.vocabDone && L.reviewed === L.cards ? '✓' : '○'} Ôn mỗi thẻ từ mới ít nhất một lần
              {L.cards > 0 && ` (đã ôn ${L.reviewed}/${L.cards})`}.
            </li>
          </ul>
          <div class="row">
            {!L.vocabDone ? (
              <LinkButton href={href(`/unit/${unit.id}/vocab`)}>Học từ mới</LinkButton>
            ) : (
              <LinkButton href={href('/review')}>Ôn hôm nay</LinkButton>
            )}
          </div>
        </section>
      </Card>
    );
  return (
    <div class="stack" data-testid="natural-open">
      <Card>
        <section aria-labelledby="nat-title">
          <h3 id="nat-title">{n.title}</h3>
          <p>{n.intro}</p>
          <div class="row">
            <Button
              variant="primary"
              onClick={() =>
                active >= 0
                  ? stopAudio()
                  : void playSequence(
                      n.lines.map((l) => ({
                        text: l.say ?? l.ru,
                        voice: fastVoice(voices.get(l.speaker) ?? 'kseniya'),
                        bucket: unit.level,
                      })),
                      setActive,
                    )
              }
            >
              {active >= 0 ? 'Dừng' : 'Nghe tốc độ tự nhiên'}
            </Button>
            <Button aria-pressed={showText} onClick={() => setShowText((x) => !x)}>
              {showText ? 'Ẩn lời' : 'Hiện lời (chữ chuẩn) và chỗ nuốt âm'}
            </Button>
          </div>
          {showText && (
            <div class="stack" style={{ marginTop: 'var(--sp-3)', gap: 'var(--sp-2)' }}>
              {n.lines.map((l, i) => (
                <div key={i} class={i === active ? p.activeLine : undefined}>
                  <RuText as="p" text={`${names.get(l.speaker) ?? ''}: ${l.ru}`} lang="ru" />
                  <span class={p.sub}>{l.vi}</span>
                </div>
              ))}
              <Note tone="vi" title="Nghe thấy — viết chuẩn">
                <ul style={{ margin: 0, paddingLeft: 'var(--sp-5)' }}>
                  {n.reductions.map((r) => (
                    <li key={r.spoken}>
                      <span lang="ru">«{r.spoken}»</span> = <RuText text={r.standard} lang="ru" />
                      {r.note && <> — {r.note}</>}
                    </li>
                  ))}
                </ul>
              </Note>
            </div>
          )}
        </section>
      </Card>
      <ExerciseRunner
        exercises={naturalExercises(unit)}
        bucket={unit.level}
        unitId={unit.id}
        label="Câu hỏi bài nghe tốc độ tự nhiên"
      />
    </div>
  );
}
