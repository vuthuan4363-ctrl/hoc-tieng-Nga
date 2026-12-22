import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { PageProps } from '../../app/routes';
import { EntryDetails } from '../../components/WordPopup';
import { Card, ErrorState, Loading } from '../../components/ui';
import { loadLexicon } from '../../lib/data';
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

export default function DictionaryPage({ route }: PageProps) {
  const [q, setQ] = useState(route.query.get('q') ?? '');
  const [open, setOpen] = useState<string | null>(null);
  const lex = useAsync(() => loadLexicon(), []);
  const qParam = route.query.get('q') ?? '';
  // Chỉ đồng bộ khi ?q= trên URL thật sự đổi (bấm liên kết «Tra từ điển»). Nếu chạy cả lần đầu, effect
  // này đến sau khi người dùng đã kịp gõ và xoá mất chữ vừa gõ (máy chậm hay gặp).
  const lastParam = useRef(qParam);
  useEffect(() => {
    if (qParam === lastParam.current) return;
    lastParam.current = qParam;
    setQ(qParam);
  }, [qParam]);

  const data = lex.status === 'ok' ? lex.data : null;
  const hits = useMemo(() => (data ? searchDictionary(q, data) : []), [q, data]);
  useEffect(() => setOpen(hits.length === 1 ? hits[0]!.entry.id : null), [hits]);

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Từ điển</h1>
        <p class={p.lead}>
          Tìm bằng tiếng Việt (có hoặc không dấu), tiếng Nga (có hoặc không trọng âm), dạng biến đổi
          (студе́нта), hoặc gõ Latin (privet).
        </p>
      </div>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label class={p.fieldLabel} for="dict-q">
          Từ cần tìm
        </label>
        <input
          id="dict-q"
          class={p.input}
          type="search"
          value={q}
          autoComplete="off"
          autoCapitalize="off"
          spellcheck={false}
          onInput={(e) => setQ((e.target as HTMLInputElement).value)}
        />
      </form>
      {lex.status === 'loading' && <Loading />}
      {lex.status === 'error' && <ErrorState onRetry={lex.reload} />}
      {lex.status === 'ok' && (
        <>
          <p role="status" class={p.sub}>
            {q.trim()
              ? hits.length
                ? `${hits.length} kết quả`
                : 'Không tìm thấy. Thử gõ không dấu hoặc dạng từ điển.'
              : `Từ điển hiện có ${lex.data.all.length} mục.`}
          </p>
          <ul class={p.list}>
            {hits.map((h) => (
              <li key={h.entry.id}>
                <Card>
                  <button
                    type="button"
                    class={p.entryBtn}
                    aria-expanded={open === h.entry.id}
                    onClick={() => setOpen(open === h.entry.id ? null : h.entry.id)}
                  >
                    <span class={p.vocabHead}>
                      <strong lang="ru" style={{ fontSize: 'var(--fs-lg)' }}>
                        {h.entry.ru}
                      </strong>
                      <span class={p.sub}>
                        {h.entry.level.toUpperCase()}
                        {VIA[h.via] && ` · ${VIA[h.via]}`}
                        {h.form && h.via === 'form' && ` «${h.form}»`}
                      </span>
                    </span>
                    <span style={{ display: 'block' }}>{h.entry.vi.join('; ')}</span>
                  </button>
                  {open === h.entry.id && (
                    <div style={{ marginTop: 'var(--sp-3)' }}>
                      <EntryDetails entry={h.entry} />
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
