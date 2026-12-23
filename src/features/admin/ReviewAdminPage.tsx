/**
 * Trang ẩn #/admin/review: người duyệt (giáo viên, người bản ngữ) đánh dấu từng đơn vị nội dung
 * là "đã duyệt" hoặc "cần sửa", ghi chú, rồi xuất file để commit
 * (áp dụng vào content/ bằng `npm run apply:review -- <file>`).
 */
import { useState } from 'preact/hooks';
import type { ReviewItem } from '../../../content/schema';
import { Badge, Button, Card, ErrorState, Loading, Note } from '../../components/ui';
import { loadReviewIndex } from '../../lib/data';
import type { ReviewDecision } from '../../lib/storage/types';
import { useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

export const REVIEW_EXPORT_FORMAT = 'hoc-tieng-nga-review';

type Filter = 'pending' | 'auto' | 'approved' | 'needs-fix' | 'all';

function ItemRow({
  item,
  decision,
  reviewer,
  onChange,
}: {
  item: ReviewItem;
  decision: ReviewDecision | undefined;
  reviewer: string;
  onChange: (d: ReviewDecision | null) => void;
}) {
  const [note, setNote] = useState(decision?.note ?? '');
  const set = (status: ReviewDecision['status']) =>
    onChange({ id: item.id, file: item.file, status, reviewer, note, at: Date.now() });
  const nid = `note-${item.id}`;
  return (
    <li class={p.listItem} style={{ alignItems: 'flex-start' }}>
      <div class={p.listItemMain}>
        <div class="row">
          <Badge>{item.kind}</Badge>
          {item.reviewed && (
            <Badge tone="ok">
              đã duyệt trong mã nguồn{item.reviewer ? ` (${item.reviewer})` : ''}
            </Badge>
          )}
          {item.auto?.ok && <Badge tone="ok">đã kiểm chứng tự động</Badge>}
          {decision && (
            <Badge tone={decision.status === 'approved' ? 'ok' : 'warn'}>
              {decision.status === 'approved' ? 'duyệt' : 'cần sửa'}
            </Badge>
          )}
        </div>
        <span class={p.title} lang={/[а-яё]/i.test(item.title) ? 'ru' : undefined}>
          {item.title}
        </span>
        <span class={p.sub}>
          {item.id} · {item.file}
          {item.path && ` › ${item.path}`}
        </span>
        {item.auto && !item.auto.ok && (
          <ul class={p.sub} aria-label="Máy chưa kiểm chứng được">
            {item.auto.notes.slice(0, 4).map((n) => (
              <li key={n}>{n}</li>
            ))}
            {item.auto.notes.length > 4 && <li>… và {item.auto.notes.length - 4} điểm nữa</li>}
          </ul>
        )}
        <label class={p.sub} for={nid}>
          Ghi chú
        </label>
        <textarea
          id={nid}
          class={p.input}
          style={{ minHeight: '60px' }}
          value={note}
          onInput={(e) => setNote((e.target as HTMLTextAreaElement).value)}
        />
        <div class="row">
          <Button
            small
            variant="primary"
            disabled={!reviewer.trim()}
            onClick={() => set('approved')}
          >
            Duyệt
          </Button>
          <Button
            small
            disabled={!reviewer.trim() || !note.trim()}
            onClick={() => set('needs-fix')}
          >
            Cần sửa
          </Button>
          {decision && (
            <Button small variant="ghost" onClick={() => onChange(null)}>
              Bỏ đánh dấu
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

const PAGE_SIZE = 50;

export default function ReviewAdminPage() {
  const store = useStore();
  const [n, setN] = useState(0);
  const st = useAsync(async () => {
    const [items, decisions, reviewer] = await Promise.all([
      loadReviewIndex(),
      store.listReviews(),
      store.getMeta<string>('reviewerName'),
    ]);
    return { items, decisions: new Map(decisions.map((d) => [d.id, d])), reviewer: reviewer ?? '' };
  }, [n]);
  const [filter, setFilter] = useState<Filter>('pending');
  // Vẽ theo trang: hơn 2 000 đơn vị cùng lúc làm trang đứng hình vài giây trên điện thoại.
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [reviewer, setReviewer] = useState<string | null>(null);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { items, decisions } = st.data;
  const name = reviewer ?? st.data.reviewer;
  const shown = items.filter((it) => {
    const d = decisions.get(it.id);
    if (filter === 'all') return true;
    // «Chờ duyệt» = máy chưa kiểm chứng được, chưa ai duyệt; «Đã kiểm tự động» = máy đã kiểm đủ.
    if (filter === 'pending') return !it.reviewed && !d && !it.auto?.ok;
    if (filter === 'auto') return !!it.auto?.ok;
    return d?.status === filter;
  });

  const exportFile = () => {
    const byId = new Map(items.map((i) => [i.id, i]));
    const payload = {
      format: REVIEW_EXPORT_FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      decisions: [...decisions.values()].map((d) => ({ ...d, path: byId.get(d.id)?.path ?? '' })),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `review-${payload.exportedAt.slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Duyệt nội dung</h1>
        <p class={p.lead}>
          Trang dành cho người duyệt. Đánh dấu xong, bấm «Xuất file duyệt» rồi gửi file cho người
          quản lý mã nguồn để chạy <code>npm run apply:review -- review-….json</code>.
        </p>
      </div>
      <Note tone="gold" title="Kiểm chứng tự động và duyệt bằng người">
        Mỗi đơn vị được máy kiểm lúc build: trọng âm đối chiếu hai từ điển mở (OpenRussian,
        Wiktionary), bảng 6 cách đối chiếu bảng biến cách, audio giọng máy được Whisper nghe lại,
        câu ngữ điệu được đo cao độ. Đơn vị đạt đủ được gắn «đã kiểm chứng tự động» và không còn
        tính là chờ duyệt. Máy không kiểm được độ tự nhiên của bản dịch và lời giải thích, nên người
        duyệt vẫn có thể duyệt mọi đơn vị ở đây (trường <code>reviewed</code>, <code>reviewer</code>
        ).
      </Note>
      <Card>
        <label class={p.fieldLabel} for="reviewer">
          Tên người duyệt (ghi vào trường reviewer)
        </label>
        <input
          id="reviewer"
          class={p.input}
          value={name}
          onInput={(e) => setReviewer((e.target as HTMLInputElement).value)}
          onBlur={() => void store.setMeta('reviewerName', name)}
        />
        <p class={p.sub}>
          {items.length} đơn vị · {items.filter((i) => i.auto?.ok).length} đã kiểm chứng tự động ·{' '}
          {items.filter((i) => i.reviewed).length} đã duyệt trong mã nguồn · {decisions.size} đánh
          dấu trên máy này
        </p>
        <div class="row">
          <Button variant="primary" disabled={decisions.size === 0} onClick={exportFile}>
            Xuất file duyệt ({decisions.size})
          </Button>
        </div>
      </Card>
      <fieldset class={p.field}>
        <legend>Lọc</legend>
        <div class={p.choiceRow}>
          {(
            [
              ['pending', 'Chờ duyệt'],
              ['auto', 'Đã kiểm tự động'],
              ['approved', 'Đã duyệt'],
              ['needs-fix', 'Cần sửa'],
              ['all', 'Tất cả'],
            ] as const
          ).map(([v, l]) => (
            <label key={v} class={p.choice}>
              <input
                type="radio"
                name="review-filter"
                checked={filter === v}
                onChange={() => {
                  setFilter(v);
                  setLimit(PAGE_SIZE);
                }}
              />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" class={p.sub}>
        {shown.length} mục
        {shown.length > limit && ` · đang hiện ${limit} mục đầu`}
      </p>
      <ul class={p.list}>
        {shown.slice(0, limit).map((it) => (
          <ItemRow
            key={it.id}
            item={it}
            decision={decisions.get(it.id)}
            reviewer={name}
            onChange={async (d) => {
              if (d) await store.putReview(d);
              else await store.deleteReview(it.id);
              setN((x) => x + 1);
            }}
          />
        ))}
      </ul>
      {shown.length > limit && (
        <div class="row">
          <Button onClick={() => setLimit((x) => x + PAGE_SIZE)}>
            Hiện thêm {Math.min(PAGE_SIZE, shown.length - limit)} mục (còn {shown.length - limit})
          </Button>
        </div>
      )}
    </section>
  );
}
