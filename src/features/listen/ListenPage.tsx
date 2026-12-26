/**
 * Nghe liên tục («podcast»): phát nối tiếp hội thoại, từ mới và câu ví dụ của các Unit đã học.
 * Một phần tử <audio> duy nhất phát lần lượt từng file, để trình duyệt điện thoại có thể phát tiếp
 * khi tắt màn hình. Điều khiển được từ màn hình khoá và tai nghe qua Media Session API.
 * Chỉ phát file audio đóng gói sẵn; câu thiếu file (chưa tải khi offline) thì bỏ qua.
 */
import { Pause, Play, Repeat, SkipBack, SkipForward } from 'lucide-preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Level, Unit } from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { href } from '../../app/router';
import { Button, Card, ErrorState, LinkButton, Loading, Note } from '../../components/ui';
import { audioUrl, loadHumanAudio, SLOW_RATE, stopAudio } from '../../lib/audio';
import { downloadUnit, levelOfUnit, loadUnit } from '../../lib/data';
import {
  buildPlaylist,
  gapAfter,
  nextIndex,
  type PodcastMode,
  type Track,
} from '../../lib/podcast';
import { useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';
import x from './Listen.module.css';
import { track as count } from '../../lib/analytics';

const MODES: [PodcastMode, string][] = [
  ['dialogue', 'Hội thoại'],
  ['vocab', 'Từ mới'],
  ['mixed', 'Từ mới rồi hội thoại'],
];

const BASE = import.meta.env.BASE_URL;

function setMediaSession(t: Track | undefined, playing: boolean) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.playbackState = t ? (playing ? 'playing' : 'paused') : 'none';
  if (!t || typeof MediaMetadata === 'undefined') return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: t.ru.normalize('NFC'),
    artist: 'Học tiếng Nga',
    album: t.unitTitle,
    artwork: [{ src: `${BASE}icons/icon-512.png`, sizes: '512x512', type: 'image/png' }],
  });
}

export default function ListenPage(_: PageProps) {
  const store = useStore();
  const st = useAsync(async () => {
    const progress = await store.listUnits();
    const learned = progress.filter((u) => u.passed || u.done.length > 0).map((u) => u.unitId);
    const units = await Promise.all(learned.map((id) => loadUnit(levelOfUnit(id), id)));
    await loadHumanAudio();
    return units.sort((a, b) => a.level.localeCompare(b.level) || a.order - b.order);
  }, []);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Nghe liên tục</h1>
        <p class={p.lead}>
          Phát nối tiếp những gì bạn đã học: nghe khi đi đường, nấu ăn, trước khi ngủ.
        </p>
      </div>
      {st.data.length === 0 ? (
        <Card>
          <p>Chưa có bài nào để nghe. Học ít nhất một Unit (từ mới hoặc hội thoại) rồi quay lại.</p>
          <LinkButton variant="primary" href={href('/path')}>
            Mở lộ trình
          </LinkButton>
        </Card>
      ) : (
        <Player units={st.data} />
      )}
    </section>
  );
}

function Player({ units }: { units: Unit[] }) {
  const [selected, setSelected] = useState<string[]>(() => units.map((u) => u.id));
  const [mode, setMode] = useState<PodcastMode>('dialogue');
  const [examples, setExamples] = useState(true);
  const [shadow, setShadow] = useState(false);
  const [slow, setSlow] = useState(false);
  const [loop, setLoop] = useState(false);
  const [showVi, setShowVi] = useState(true);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Bộ đếm ẩn danh: một lần mỗi lần mở trang, khi bắt đầu nghe liên tục (chế độ nghe).
  const counted = useRef(false);
  useEffect(() => {
    if (playing && !counted.current) {
      counted.current = true;
      count('Nghe liên tục', { che_do: mode });
    }
  }, [playing, mode]);
  const [skipped, setSkipped] = useState(0);
  const [dl, setDl] = useState<string | null>(null);

  const list = useMemo(
    () =>
      buildPlaylist(
        units.filter((u) => selected.includes(u.id)),
        mode,
        { examples },
      ),
    [units, selected, mode, examples],
  );
  const track = list[idx];
  const rate = slow ? SLOW_RATE : 1;

  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  // Giá trị mới nhất cho các trình xử lý sự kiện (tránh closure cũ).
  const live = useRef({ list, idx, loop, shadow, rate, playing });
  live.current = { list, idx, loop, shadow, rate, playing };

  const clearTimer = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  };

  const goTo = (i: number | null) => {
    clearTimer();
    if (i === null) {
      setPlaying(false);
      setIdx(0);
      return;
    }
    setIdx(i);
  };

  // Tạo phần tử audio một lần; dừng khi rời trang.
  useEffect(() => {
    const el = new Audio();
    el.preload = 'auto';
    el.preservesPitch = true;
    audio.current = el;
    el.onended = () => {
      const s = live.current;
      timer.current = window.setTimeout(
        () => goTo(nextIndex(s.idx, s.list.length, s.loop)),
        gapAfter(el.duration, s.shadow, s.rate),
      );
    };
    el.onerror = () => {
      const s = live.current;
      if (!s.playing) return;
      setSkipped((n) => n + 1);
      goTo(nextIndex(s.idx, s.list.length, s.loop));
    };
    return () => {
      clearTimer();
      el.pause();
      el.removeAttribute('src');
      setMediaSession(undefined, false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ tạo một lần
  }, []);

  // Phát câu hiện tại khi đang ở trạng thái phát.
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    clearTimer();
    if (!playing || !track) {
      el.pause();
      setMediaSession(track, false);
      return;
    }
    stopAudio(); // dừng audio khác của app (nút loa…)
    const url = audioUrl({ text: track.ru, voice: track.voice, bucket: track.bucket });
    if (!el.src.endsWith(url)) el.src = url;
    else el.currentTime = 0;
    el.playbackRate = rate;
    el.play().catch(() => {
      /* lỗi tải file được xử lý ở onerror; trình duyệt chặn tự phát thì dừng */
      if (el.error === null) setPlaying(false);
    });
    setMediaSession(track, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- phát lại khi đổi câu hoặc bấm phát
  }, [idx, playing, track?.id]);

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate;
  }, [rate]);

  // Điều khiển từ màn hình khoá / tai nghe.
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const set = (a: MediaSessionAction, h: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(a, h);
      } catch {
        /* trình duyệt không hỗ trợ hành động này */
      }
    };
    set('play', () => setPlaying(true));
    set('pause', () => setPlaying(false));
    set('previoustrack', () => goTo(Math.max(0, live.current.idx - 1)));
    set('nexttrack', () => {
      const s = live.current;
      goTo(nextIndex(s.idx, s.list.length, true));
    });
    return () => {
      for (const a of ['play', 'pause', 'previoustrack', 'nexttrack'] as const) set(a, null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- trình xử lý đọc live.current
  }, []);

  // Đổi danh sách thì về đầu.
  useEffect(() => {
    setIdx(0);
    setSkipped(0);
  }, [list]);

  const toggleUnit = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const download = async () => {
    const chosen = units.filter((u) => selected.includes(u.id));
    try {
      for (let i = 0; i < chosen.length; i++) {
        setDl(`Đang tải ${i + 1}/${chosen.length}: ${chosen[i]!.titleVi}…`);
        await downloadUnit(chosen[i]!.level as Level, chosen[i]!.id);
      }
      setDl(`Đã tải ${chosen.length} bài. Có thể nghe khi không có mạng.`);
    } catch {
      setDl('Tải chưa xong. Kiểm tra kết nối rồi thử lại.');
    }
  };

  return (
    <>
      <Card aria-labelledby="player-h">
        <h2 id="player-h" class="visually-hidden">
          Trình phát
        </h2>
        {track ? (
          <div class={x.now} aria-live="polite">
            <p class={p.sub}>
              {idx + 1}/{list.length} · {track.unitId.toUpperCase()} · {track.unitTitle}
            </p>
            <p class={x.ru} lang="ru">
              {track.ru}
            </p>
            {showVi && <p class={x.vi}>{track.vi}</p>}
          </div>
        ) : (
          <p>Chưa chọn bài nào.</p>
        )}
        <div class={x.controls}>
          <Button
            iconOnly
            aria-label="Câu trước"
            disabled={!track}
            onClick={() => goTo(Math.max(0, idx - 1))}
          >
            <SkipBack size={22} aria-hidden="true" />
          </Button>
          <Button
            variant="primary"
            big
            disabled={!track}
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? 'Tạm dừng' : 'Phát'}
          >
            {playing ? (
              <Pause size={26} aria-hidden="true" />
            ) : (
              <Play size={26} aria-hidden="true" />
            )}
          </Button>
          <Button
            iconOnly
            aria-label="Câu sau"
            disabled={!track}
            onClick={() => goTo(nextIndex(idx, list.length, true))}
          >
            <SkipForward size={22} aria-hidden="true" />
          </Button>
          <Button
            iconOnly
            aria-label="Lặp lại danh sách"
            aria-pressed={loop}
            onClick={() => setLoop((v) => !v)}
          >
            <Repeat size={22} aria-hidden="true" />
          </Button>
        </div>
        {skipped > 0 && (
          <p class={p.sub} role="status">
            Đã bỏ qua {skipped} câu chưa có file audio trên máy (chưa tải để nghe offline).
          </p>
        )}
      </Card>

      <Card aria-labelledby="listen-opt-h">
        <h2 id="listen-opt-h">Nghe gì</h2>
        <fieldset class={p.field}>
          <legend>Nội dung</legend>
          <div class={p.choiceRow}>
            {MODES.map(([m, l]) => (
              <label key={m} class={p.choice}>
                <input
                  type="radio"
                  name="listen-mode"
                  checked={mode === m}
                  onChange={() => setMode(m)}
                />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset class={p.field}>
          <legend>Cách nghe</legend>
          <div class={p.choiceRow}>
            {mode !== 'dialogue' && (
              <label class={p.choice}>
                <input type="checkbox" checked={examples} onChange={() => setExamples((v) => !v)} />
                Kèm câu ví dụ
              </label>
            )}
            <label class={p.choice}>
              <input type="checkbox" checked={shadow} onChange={() => setShadow((v) => !v)} />
              Chừa khoảng lặng để nhại theo
            </label>
            <label class={p.choice}>
              <input type="checkbox" checked={slow} onChange={() => setSlow((v) => !v)} />
              Nghe chậm 0,75×
            </label>
            <label class={p.choice}>
              <input type="checkbox" checked={showVi} onChange={() => setShowVi((v) => !v)} />
              Hiện nghĩa tiếng Việt
            </label>
          </div>
        </fieldset>
        <fieldset class={p.field}>
          <legend>
            Các bài đã học ({selected.length}/{units.length})
          </legend>
          <div class={p.choiceRow}>
            {units.map((u) => (
              <label key={u.id} class={p.choice}>
                <input
                  type="checkbox"
                  checked={selected.includes(u.id)}
                  onChange={() => toggleUnit(u.id)}
                />
                {u.id.toUpperCase()} · {u.titleVi}
              </label>
            ))}
          </div>
        </fieldset>
        <div class="row">
          <Button small disabled={!selected.length} onClick={() => void download()}>
            Tải các bài đã chọn để nghe offline
          </Button>
        </div>
        {dl && (
          <p class={p.sub} role="status">
            {dl}
          </p>
        )}
      </Card>
      <Note tone="info" title="Nghe khi tắt màn hình">
        Đa số trình duyệt điện thoại vẫn phát tiếp khi khoá màn hình, và cho điều khiển bằng nút tai
        nghe. Riêng Safari trên iPhone có thể dừng sau một lúc; khi đó hãy mở lại app và bấm phát.
        Nghĩa tiếng Việt chỉ hiện bằng chữ, không đọc thành tiếng.
      </Note>
    </>
  );
}
