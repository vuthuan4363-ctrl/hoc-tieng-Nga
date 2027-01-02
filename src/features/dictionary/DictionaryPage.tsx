/**
 * Từ điển (CLAUDE.md mục 8). Chưa gõ gì: duyệt theo cấp rồi theo Unit / chủ điểm; đã gõ: kết quả tìm.
 * Máy tính: thẻ xếp lưới 2–3 cột, thẻ đang mở chi tiết chiếm trọn một hàng.
 */
import { RuInput } from '../../components/RuInput';
import { ChevronLeft, ChevronRight } from 'lucide-preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SpeedControls } from '../../components/SpeedControl';
import type { CatalogUnit, DictEntry, Level } from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { EntryDetails } from '../../components/WordPopup';
import { Button, Card, ErrorState, Loading, Segmented } from '../../components/ui';
import { loadCatalog, loadDictionaryOnly, loadLexicon, type Lexicon } from '../../lib/data';
import { searchDictionary, type SearchHit } from '../../lib/search';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

const VIA: Record<SearchHit['via'], string> = {
  exact: '',
  form: 'dạng biến đổi',
  prefix: '',
  contains: '',
  vi: '',
  translit: 'theo chuyển tự Latin',
};

/** Nhóm duyệt: một Unit, hoặc các từ bổ sung của cấp (không thuộc Unit nào). */
interface Group {
  id: string;
  title: string;
  sub: string;
  entries: DictEntry[];
}

export function browseGroups(all: DictEntry[], units: CatalogUnit[], level: Level): Group[] {
  const inLevel = all.filter((e) => e.level === level);
  const groups: Group[] = units
    .filter((u) => u.level === level)
    .map((u) => ({
      id: u.id,
      title: `Unit ${u.order} · ${u.titleVi}`,
      sub: u.topics.join(', '),
      entries: inLevel.filter((e) => e.unit === u.id),
    }))
    .filter((g) => g.entries.length > 0);
  const extra = inLevel.filter((e) => e.unit === null);
  if (extra.length)
    groups.push({
      id: `${level}-extra`,
      title: `Từ bổ sung ${level.toUpperCase()}`,
      sub: 'Từ thuộc danh mục cấp độ, xuất hiện trong bài đọc, bài nghe và thi thử',
      entries: extra,
    });
  return groups;
}

function EntryCard({
  entry,
  meta,
  open,
  onToggle,
}: {
  entry: DictEntry;
  meta?: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <li data-open={open || undefined}>
      <Card>
        <button type="button" class={p.entryBtn} aria-expanded={open} onClick={onToggle}>
          <span class={p.vocabHead}>
            <strong lang="ru" style={{ fontSize: 'var(--fs-lg)' }}>
              {entry.ru}
            </strong>
            <span class={p.sub}>{meta ?? entry.level.toUpperCase()}</span>
          </span>
          <span style={{ display: 'block' }}>{entry.vi.join('; ')}</span>
        </button>
        {open && (
          <div style={{ marginTop: 'var(--sp-3)' }}>
            <EntryDetails entry={entry} />
          </div>
        )}
      </Card>
    </li>
  );
}

export default function DictionaryPage({ route }: PageProps) {
  const [q, setQ] = useState(route.query.get('q') ?? '');
  const [open, setOpen] = useState<string | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [group, setGroup] = useState<string | null>(null);
  // Vẽ ngay với từ điển; bảng dạng từ (tìm theo dạng biến đổi) tải sau khi trang đã hiện.
  const lex = useAsync(async () => {
    const [l, c] = await Promise.all([loadDictionaryOnly(), loadCatalog()]);
    return { ...l, units: c.levels.flatMap((x) => x.units) };
  }, []);
  const [morph, setMorph] = useState<Lexicon['morph'] | null>(null);
  const ready = lex.status === 'ok';
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    const go = () =>
      void loadLexicon()
        .then((l) => alive && setMorph(l.morph))
        .catch(() => {});
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: object) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 1500 });
    else window.setTimeout(go, 200);
    return () => {
      alive = false;
    };
  }, [ready]);
  const qParam = route.query.get('q') ?? '';
  // Chỉ đồng bộ khi ?q= trên URL thật sự đổi (bấm liên kết «Tra từ điển»). Nếu chạy cả lần đầu, effect
  // này đến sau khi người dùng đã kịp gõ và xoá mất chữ vừa gõ (máy chậm hay gặp).
  const lastParam = useRef(qParam);
  useEffect(() => {
    if (qParam === lastParam.current) return;
    lastParam.current = qParam;
    setQ(qParam);
  }, [qParam]);

  const data = useMemo(
    () => (lex.status === 'ok' ? (morph ? { ...lex.data, morph } : lex.data) : null),
    [lex, morph],
  );
  const hits = useMemo(() => (data ? searchDictionary(q, data) : []), [q, data]);
  // Chỉ đặt lại mục đang mở khi danh sách kết quả thật sự đổi (không phải khi bảng dạng từ vừa tải xong).
  const hitKey = hits.map((h) => h.entry.id).join('|');
  const onlyHit = hits.length === 1 ? hits[0]!.entry.id : null;
  useEffect(() => setOpen(onlyHit), [hitKey, onlyHit]);

  const levels = useMemo(
    () => (data ? ([...new Set(data.all.map((e) => e.level))] as Level[]).sort() : []),
    [data],
  );
  const lv = level ?? levels[levels.length - 1] ?? null;
  const groups = useMemo(
    () => (data && lv ? browseGroups(data.all, data.units, lv) : []),
    [data, lv],
  );
  const current = groups.find((g) => g.id === group) ?? null;
  const toggle = (id: string) => setOpen(open === id ? null : id);

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Từ điển</h1>
        <p class={p.lead}>
          Tìm bằng tiếng Việt (có hoặc không dấu), tiếng Nga (có hoặc không trọng âm), dạng biến đổi
          (студе́нта), hoặc gõ Latin (privet).
        </p>
        <SpeedControls />
      </div>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <RuInput id="dict-q" type="search" mixed label="Từ cần tìm" value={q} onInput={setQ} />
      </form>
      {lex.status === 'loading' && <Loading />}
      {lex.status === 'error' && <ErrorState onRetry={lex.reload} />}
      {lex.status === 'ok' && q.trim() && (
        <>
          <p role="status" class={p.sub}>
            {hits.length
              ? `${hits.length} kết quả`
              : 'Không tìm thấy. Thử gõ không dấu hoặc dạng từ điển.'}
          </p>
          <ul class={`${p.wordGrid} ${p.wordGrid3}`} aria-label="Kết quả tìm">
            {hits.map((h) => (
              <EntryCard
                key={h.entry.id}
                entry={h.entry}
                meta={[
                  h.entry.level.toUpperCase(),
                  VIA[h.via],
                  h.form && h.via === 'form' ? `«${h.form}»` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
                open={open === h.entry.id}
                onToggle={() => toggle(h.entry.id)}
              />
            ))}
          </ul>
        </>
      )}
      {lex.status === 'ok' && !q.trim() && lv && (
        <>
          <p role="status" class={p.sub}>
            Từ điển hiện có {lex.data.all.length} mục. Chưa biết tìm gì? Duyệt theo cấp và chủ điểm.
          </p>
          <h2>Duyệt theo cấp và chủ điểm</h2>
          {levels.length > 1 && (
            <Segmented
              label="Cấp độ"
              options={levels.map((x) => ({ value: x, label: x.toUpperCase() }))}
              value={lv}
              onChange={(x) => {
                setLevel(x);
                setGroup(null);
              }}
              columns={Math.min(levels.length, 4)}
            />
          )}
          {current ? (
            <>
              <div class="row">
                <Button variant="ghost" onClick={() => setGroup(null)}>
                  <ChevronLeft size={18} aria-hidden="true" />
                  Tất cả chủ điểm {lv.toUpperCase()}
                </Button>
              </div>
              <h3>{current.title}</h3>
              {current.sub && <p class={p.sub}>{current.sub}</p>}
              <ul class={`${p.wordGrid} ${p.wordGrid3}`} aria-label={current.title}>
                {current.entries.map((e) => (
                  <EntryCard
                    key={e.id}
                    entry={e}
                    open={open === e.id}
                    onToggle={() => toggle(e.id)}
                  />
                ))}
              </ul>
            </>
          ) : (
            <ul
              class={`${p.wordGrid} ${p.wordGrid3}`}
              aria-label={`Chủ điểm cấp ${lv.toUpperCase()}`}
            >
              {groups.map((g) => (
                <li key={g.id}>
                  <Card>
                    <button
                      type="button"
                      class={p.entryBtn}
                      onClick={() => {
                        setGroup(g.id);
                        setOpen(null);
                      }}
                    >
                      <span class={p.vocabHead}>
                        <strong>{g.title}</strong>
                        <ChevronRight size={18} aria-hidden="true" />
                      </span>
                      <span class={p.sub} style={{ display: 'block' }}>
                        {g.entries.length} từ{g.sub ? ` · ${g.sub}` : ''}
                      </span>
                    </button>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
