/**
 * Thư viện đọc theo cấp (#/library) và trang đọc một truyện (#/library/<id>).
 * Truyện tự soạn hoặc tác phẩm hết bản quyền; đọc song ngữ, bấm từ để tra, nghe từng đoạn hoặc cả bài,
 * câu hỏi đọc hiểu cuối truyện.
 */
import { SpeedControl } from '../../components/SpeedControl';
import { CheckCircle2, Lock } from 'lucide-preact';
import { Fragment } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { CatalogStory, StoryFile } from '../../../content/schema';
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
import { playSequence, stopAudio } from '../../lib/audio';
import { allUnits } from '../../lib/course';
import { findStory, loadCatalog } from '../../lib/data';
import {
  loadLibraryProgress,
  recordStory,
  storyStatuses,
  type StoryStatus,
} from '../../lib/library';
import { useProgressVersion, useSettings, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { ExerciseRunner } from '../exercises/ExerciseRunner';
import { OfflineUnit } from '../lessons/OfflineUnit';
import x from './Library.module.css';

export default function LibraryPage({ route }: PageProps) {
  const id = route.segments[1];
  return id ? <StoryPage id={id} /> : <LibraryList />;
}

const SOURCE_LABEL = { self: 'Truyện tự soạn', 'public-domain': 'Tác phẩm hết bản quyền' } as const;

function StatusBadge({ status }: { status: StoryStatus }) {
  if (status === 'read')
    return (
      <Badge tone="ok">
        <CheckCircle2 size={14} aria-hidden="true" /> Đã đọc
      </Badge>
    );
  if (status === 'open') return <Badge tone="pri">Đọc được</Badge>;
  return null;
}

function LibraryList() {
  const store = useStore();
  const v = useProgressVersion();
  const st = useAsync(async () => {
    const [catalog, units, read] = await Promise.all([
      loadCatalog(),
      store.listUnits(),
      loadLibraryProgress(store),
    ]);
    return { catalog, status: storyStatuses(catalog, units, read) };
  }, [v]);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { catalog, status } = st.data;
  const unitTitle = new Map(allUnits(catalog).map((u) => [u.id, u]));
  const levels = catalog.levels.filter((l) => l.stories?.length);
  return (
    <section class={`stack ${x.page}`}>
      <PageHead
        title="Thư viện đọc"
        lead="Truyện ngắn theo cấp, đọc song ngữ Nga — Việt. Bấm vào từ bất kỳ để tra, bấm loa để nghe."
      />
      {levels.length === 0 && (
        <Card>
          <p>Thư viện chưa có truyện nào.</p>
        </Card>
      )}
      {levels.map((l) => (
        <section key={l.id} aria-labelledby={`lib-${l.id}`}>
          <h2 id={`lib-${l.id}`} class={x.levelHead}>
            {l.title}
          </h2>
          <ul class={x.stories}>
            {(l.stories ?? []).map((s) => {
              const stt = status.get(s.id) ?? 'locked';
              const after = unitTitle.get(s.after);
              return (
                <li key={s.id}>
                  <Card class={x.story}>
                    <h3 class={x.storyTitle}>
                      <a href={href(`/library/${s.id}`)} lang="ru">
                        {s.titleRu}
                      </a>
                    </h3>
                    <p style={{ margin: 0 }}>
                      <strong>{/[.!?…]$/.test(s.titleVi) ? s.titleVi : `${s.titleVi}.`}</strong>{' '}
                      {s.summary}
                    </p>
                    <p class={x.meta}>
                      <span>{s.minutes} phút</span>
                      <span>{s.words} từ</span>
                      <span>{SOURCE_LABEL[s.source]}</span>
                      <StatusBadge status={stt} />
                    </p>
                    {stt === 'locked' && (
                      <p class={x.locked}>
                        <Lock size={16} aria-hidden="true" />
                        <span>
                          Nên đọc sau khi học xong Unit {s.after.toUpperCase()}
                          {after && (
                            <>
                              {' '}
                              «<span lang="ru">{after.titleRu}</span>»
                            </>
                          )}
                          : truyện dùng từ của các bài tới đó. Vẫn có thể đọc trước.
                        </span>
                      </p>
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </section>
  );
}

function StoryPage({ id }: { id: string }) {
  const store = useStore();
  const st = useAsync(async () => {
    const [found, read] = await Promise.all([findStory(id), loadLibraryProgress(store)]);
    return found ? { ...found, best: read[id]?.best ?? null } : null;
  }, [id]);
  // Dữ liệu cũ (truyện trước) còn giữ trong lúc tải truyện mới: không dùng cho tiêu đề và nội dung.
  const stale = st.status === 'ok' && !!st.data && st.data.info.id !== id;
  useEffect(() => {
    if (st.status === 'ok' && st.data && !stale)
      document.title = `${st.data.info.titleVi} · Thư viện đọc`;
  }, [st, stale]);

  if (st.status === 'loading' || stale) return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  if (!st.data)
    return (
      <section class={`stack ${x.page}`}>
        <PageHead title="Không tìm thấy truyện" />
        <LinkButton href={href('/library')}>Về thư viện đọc</LinkButton>
      </section>
    );
  return <Story story={st.data.story} info={st.data.info} best={st.data.best} onRead={st.reload} />;
}

function Story({
  story,
  info,
  best,
  onRead,
}: {
  story: StoryFile;
  info: CatalogStory;
  best: number | null;
  onRead: () => void;
}) {
  const store = useStore();
  const settings = useSettings();
  const [showVi, setShowVi] = useState(settings.showTranslation);
  const [active, setActive] = useState(-1);
  useEffect(() => () => stopAudio(), []);
  const voiceOf = (i: number) => story.paragraphs[i]?.voice ?? story.voice;
  const src = story.source;
  return (
    <section class={`stack ${x.page}`}>
      <p class={x.crumb}>
        <a href={href('/library')}>Thư viện đọc</a> › {story.level.toUpperCase()}
      </p>
      <PageHead title={<RuText text={story.titleRu} lang="ru" />} lead={story.titleVi} />
      <p class={x.meta}>
        <span>{info.minutes} phút</span>
        <span>{info.words} từ</span>
        <span>{SOURCE_LABEL[src.kind]}</span>
      </p>
      <OfflineUnit level={story.level} group={story.id} />
      <SpeedControl level={story.level} />
      <div class="row">
        <Button
          variant="primary"
          onClick={() =>
            active >= 0
              ? stopAudio()
              : void playSequence(
                  story.paragraphs.map((pg, i) => ({
                    text: pg.ru,
                    voice: voiceOf(i),
                    bucket: story.level,
                  })),
                  setActive,
                )
          }
        >
          {active >= 0 ? 'Dừng' : 'Nghe cả truyện'}
        </Button>
        <Button aria-pressed={showVi} onClick={() => setShowVi((v) => !v)}>
          {showVi ? 'Ẩn bản dịch' : 'Hiện bản dịch'}
        </Button>
      </div>
      <h2 class="visually-hidden">Nội dung truyện</h2>
      <ol class={x.paragraphs} aria-label="Nội dung truyện">
        {story.paragraphs.map((pg, i) => (
          <li key={i} class={`${x.paragraph} ${i === active ? x.active : ''}`}>
            <div class={x.audio}>
              <AudioButton text={pg.ru} voice={voiceOf(i)} bucket={story.level} />
              <AudioButton text={pg.ru} voice={voiceOf(i)} bucket={story.level} slow />
            </div>
            <div>
              <RuText as="p" text={pg.ru} lang="ru" class={x.ru} />
              {showVi && (
                <>
                  <p class={x.vi}>{pg.vi}</p>
                  {pg.note && <p class={x.note}>{pg.note}</p>}
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      {story.glossary.length > 0 && (
        <Card>
          <h2 class={x.levelHead} style={{ marginTop: 0 }}>
            Chú giải
          </h2>
          <dl class={x.glossary}>
            {story.glossary.map((g) => (
              <Fragment key={g.ru}>
                <dt lang="ru">{g.ru}</dt>
                <dd>{g.vi}</dd>
              </Fragment>
            ))}
          </dl>
        </Card>
      )}
      <ExerciseRunner
        exercises={story.questions}
        bucket={story.level}
        unitId={null}
        label="Câu hỏi đọc hiểu"
        intro="Trả lời theo nội dung truyện. Câu sai được đưa vào Sổ lỗi sai để luyện lại."
        best={best}
        onComplete={(percent) => {
          void recordStory(store, story.id, percent).then(onRead);
        }}
      />
      {src.kind === 'public-domain' ? (
        <Note tone="info" title="Nguồn">
          <span lang="ru">{src.author}</span>, «<span lang="ru">{src.work}</span>», in lần đầu năm{' '}
          {src.year}; tác phẩm đã hết bản quyền. Văn bản lấy từ {src.edition}.
          {src.url ? (
            <>
              {' '}
              Địa chỉ: <span class={x.url}>{src.url}</span>.
            </>
          ) : null}{' '}
          {src.note}
        </Note>
      ) : (
        <Note tone="info" title="Nguồn">
          Truyện tự soạn cho dự án; bản dịch tiếng Việt cũng tự soạn.
        </Note>
      )}
    </section>
  );
}
