/**
 * Chế độ «Duyệt mẫu» của #/admin/review: chỉ hiện các câu trong mẫu (scripts/verify/sample.ts), mỗi câu có 4 ô đánh
 * dấu lỗi và ô ghi chú. Kết quả lưu trên máy (meta của ProgressStore), xuất cùng file duyệt.
 */
import { useState } from 'preact/hooks';
import type { ReviewSampleFile, ReviewSampleItem } from '../../../content/schema';
import { Badge, Button, Card } from '../../components/ui';
import p from '../pages.module.css';
import { SAMPLE_CHECKS, blockStats, type SampleCheckKey, type SampleResult } from './review-sample';

const REASON: Record<ReviewSampleItem['reason'], string> = {
  'first-unit': 'Unit đầu khối',
  exam: 'đề thi thử',
  flag: 'kiểm tra lúc build báo',
  random: 'chọn ngẫu nhiên',
};
const VERDICT = {
  pending: 'đang đọc',
  pass: 'đạt',
  'full-review': 'vượt ngưỡng: duyệt toàn bộ khối',
} as const;

function SampleRow({
  item,
  result,
  reviewer,
  onSave,
}: {
  item: ReviewSampleItem;
  result: SampleResult | undefined;
  reviewer: string;
  onSave: (r: SampleResult | null) => void;
}) {
  const [errors, setErrors] = useState<SampleCheckKey[]>(result?.errors ?? []);
  const [note, setNote] = useState(result?.note ?? '');
  const nid = `sample-note-${item.id}`;
  const toggle = (k: SampleCheckKey) =>
    setErrors((xs) => (xs.includes(k) ? xs.filter((x) => x !== k) : [...xs, k]));
  return (
    <li class={p.listItem} style={{ alignItems: 'flex-start' }}>
      <div class={p.listItemMain}>
        <div class="row">
          <Badge>{REASON[item.reason]}</Badge>
          {result && (
            <Badge tone={result.errors.length ? 'warn' : 'ok'}>
              {result.errors.length ? `${result.errors.length} lỗi` : 'đúng'}
            </Badge>
          )}
        </div>
        <span class={p.title} lang="ru">
          {item.ru}
        </span>
        {item.vi && <span class={p.sub}>{item.vi}</span>}
        <span class={p.sub}>{item.source}</span>
        {item.flagNotes && (
          <ul class={p.sub} aria-label="Lời nhắc của bước kiểm">
            {item.flagNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
        <fieldset class={p.field} style={{ marginBottom: 0 }}>
          <legend class={p.sub}>Đánh dấu lỗi (để trống nếu câu đúng)</legend>
          <div class={p.choiceRow}>
            {SAMPLE_CHECKS.map((c) => (
              <label key={c.key} class={p.choice}>
                <input
                  type="checkbox"
                  checked={errors.includes(c.key)}
                  onChange={() => toggle(c.key)}
                />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>
        <label class={p.sub} for={nid}>
          Ghi chú (câu đúng nên viết thế nào)
        </label>
        <textarea
          id={nid}
          class={p.input}
          style={{ minHeight: '48px' }}
          value={note}
          onInput={(e) => setNote((e.target as HTMLTextAreaElement).value)}
        />
        <div class="row">
          <Button
            small
            variant="primary"
            disabled={!reviewer.trim() || (errors.length > 0 && !note.trim())}
            onClick={() =>
              onSave({
                id: item.id,
                block: item.block,
                ru: item.ru,
                source: item.source,
                errors,
                note,
                reviewer,
                at: Date.now(),
              })
            }
          >
            {errors.length ? 'Lưu lỗi' : 'Câu đúng'}
          </Button>
          {result && (
            <Button small variant="ghost" onClick={() => onSave(null)}>
              Bỏ kết quả
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

const PAGE = 30;

export function ReviewSamplePanel({
  sample,
  results,
  reviewer,
  onChange,
}: {
  sample: ReviewSampleFile;
  results: Record<string, SampleResult>;
  reviewer: string;
  onChange: (id: string, r: SampleResult | null) => void;
}) {
  const [blockId, setBlockId] = useState(sample.blocks[0]?.id ?? '');
  const [onlyTodo, setOnlyTodo] = useState(true);
  const [limit, setLimit] = useState(PAGE);
  const stats = blockStats(sample, results);
  const st = stats.find((b) => b.id === blockId);
  const items = sample.items.filter((i) => i.block === blockId && (!onlyTodo || !results[i.id]));
  return (
    <div class="stack">
      <Card>
        <p class={p.sub}>
          Mẫu chọn bằng hạt giống «{sample.seed}»: duyệt toàn bộ Unit đầu mỗi khối, đề thi thử và
          câu bị kiểm tra lúc build báo; còn lại lấy {Math.round(sample.rate * 100)}%. Khối đạt khi
          có dưới {sample.maxSeriousPer100} lỗi nặng trên 100 câu (lỗi nặng: ngữ pháp, trọng âm,
          dịch sai nghĩa).
        </p>
        <label class={p.fieldLabel} for="sample-block">
          Khối
        </label>
        <select
          id="sample-block"
          class={p.input}
          value={blockId}
          onChange={(e) => {
            setBlockId((e.target as HTMLSelectElement).value);
            setLimit(PAGE);
          }}
        >
          {stats.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title} — {b.done}/{b.sampled} câu
            </option>
          ))}
        </select>
        {st && (
          <p class={p.sub} role="status">
            Đã đọc {st.done}/{st.sampled} · lỗi nặng {st.serious} · lỗi nhẹ {st.minor}
            {st.per100 !== null && ` · ${st.per100.toFixed(1)} lỗi nặng/100 câu`} ·{' '}
            {VERDICT[st.verdict]}
          </p>
        )}
        <label class={p.choice}>
          <input
            type="checkbox"
            checked={onlyTodo}
            onChange={() => {
              setOnlyTodo((x) => !x);
              setLimit(PAGE);
            }}
          />
          Chỉ hiện câu chưa đọc
        </label>
      </Card>
      <ul class={p.list}>
        {items.slice(0, limit).map((it) => (
          <SampleRow
            key={it.id}
            item={it}
            result={results[it.id]}
            reviewer={reviewer}
            onSave={(r) => onChange(it.id, r)}
          />
        ))}
      </ul>
      {items.length === 0 && <p class={p.sub}>Đã đọc hết mẫu của khối này.</p>}
      {items.length > limit && (
        <div class="row">
          <Button onClick={() => setLimit((x) => x + PAGE)}>
            Hiện thêm (còn {items.length - limit} câu)
          </Button>
        </div>
      )}
    </div>
  );
}
