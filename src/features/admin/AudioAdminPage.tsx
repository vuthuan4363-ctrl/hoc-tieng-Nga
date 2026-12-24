/**
 * Trang ẩn #/admin/audio: người bản ngữ / giáo viên nghe lần lượt mọi đoạn audio theo Unit,
 * đánh dấu đoạn đọc sai (sai trọng âm, sai âm, ngữ điệu lạ…) kèm ghi chú, rồi xuất danh sách lỗi
 * ra file JSON để commit vào content/audio/issues/ (xem docs/RECORDING-GUIDE.md).
 * Dấu đánh lưu trong IndexedDB của máy này (meta "audioIssues"), không gửi đi đâu.
 */
import { useEffect, useState } from 'preact/hooks';
import type { AudioIndexGroup, AudioIndexItem } from '../../../content/schema';
import { AudioButton } from '../../components/AudioButton';
import { Badge, Button, Card, ErrorState, Loading } from '../../components/ui';
import { playSequence, stopAudio } from '../../lib/audio';
import { loadAudioIndex } from '../../lib/data';
import { useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

export const AUDIO_ISSUES_FORMAT = 'hoc-tieng-nga-audio-issues';

export const ISSUE_KINDS = [
  ['stress', 'Sai trọng âm'],
  ['sound', 'Sai âm'],
  ['intonation', 'Ngữ điệu lạ'],
  ['other', 'Khác (nhiễu, bị cắt, quá nhanh…)'],
] as const;
export type IssueKind = (typeof ISSUE_KINDS)[number][0];

export interface AudioIssue {
  key: string;
  group: string;
  bucket: string;
  voice: string;
  text: string;
  where: string;
  kind: IssueKind;
  note: string;
  reviewer: string;
  at: number;
}

type Issues = Record<string, AudioIssue>;
type Filter = 'all' | 'flagged' | 'auto' | 'human';
const META = 'audioIssues';

const kindLabel = (k: IssueKind) => ISSUE_KINDS.find(([v]) => v === k)?.[1] ?? k;

function ItemRow({
  item,
  group,
  issue,
  reviewer,
  active,
  onSave,
}: {
  item: AudioIndexItem;
  group: string;
  issue: AudioIssue | undefined;
  reviewer: string;
  active: boolean;
  onSave: (i: AudioIssue | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<IssueKind>(issue?.kind ?? 'stress');
  const [note, setNote] = useState(issue?.note ?? '');
  const req = { text: item.text, voice: item.voice, bucket: item.bucket };
  const fid = `ai-${item.key}`;
  return (
    <li class={p.listItem} style={{ alignItems: 'flex-start' }} aria-current={active || undefined}>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 'none' }}>
        <AudioButton {...req} />
        <AudioButton {...req} slow />
      </div>
      <div class={p.listItemMain}>
        <span class={p.title} lang="ru">
          {item.text}
        </span>
        <span class={p.sub}>
          {item.where} · giọng {item.human ? 'người thật' : item.voice} · tên file{' '}
          <code>{item.key}.mp3</code>
        </span>
        {!item.human && item.asr && !item.asr.ok && (
          <span class={p.sub}>Whisper nghe thành «{item.asr.heard ?? ''}»</span>
        )}
        {item.ik && !item.ik.ok && <span class={p.sub}>Ngữ điệu: {item.ik.fails.join('; ')}</span>}
        {item.credit && (
          <span class={p.sub}>
            Bản thu: {item.credit.author} · {item.credit.license} · {item.credit.source}
          </span>
        )}
        <div class="row">
          {item.human && <Badge tone="ok">Người thật</Badge>}
          {!item.human && item.asr && (
            <Badge tone={item.asr.ok ? 'ok' : 'bad'}>
              Whisper {item.asr.ok ? 'nghe đúng' : 'nghe lệch'} · giống{' '}
              {Math.round(item.asr.score * 100)}%
            </Badge>
          )}
          {item.ik && (
            <Badge tone={item.ik.ok ? 'ok' : 'bad'}>
              {item.ik.ok ? 'Ngữ điệu đạt mẫu ИК' : 'Ngữ điệu chưa đạt mẫu ИК'}
            </Badge>
          )}
          {issue && (
            <Badge tone="bad">
              {kindLabel(issue.kind)}
              {issue.note ? `: ${issue.note}` : ''}
            </Badge>
          )}
        </div>
        {!open ? (
          <div class="row">
            <Button small onClick={() => setOpen(true)}>
              {issue ? 'Sửa ghi chú lỗi' : 'Đánh dấu lỗi'}
            </Button>
            {issue && (
              <Button small variant="ghost" onClick={() => onSave(null)}>
                Bỏ đánh dấu
              </Button>
            )}
          </div>
        ) : (
          <div class="stack" style={{ width: '100%' }}>
            <fieldset class={p.field}>
              <legend>Loại lỗi</legend>
              <div class={p.choiceRow}>
                {ISSUE_KINDS.map(([v, l]) => (
                  <label key={v} class={p.choice}>
                    <input
                      type="radio"
                      name={`${fid}-kind`}
                      checked={kind === v}
                      onChange={() => setKind(v)}
                    />
                    {l}
                  </label>
                ))}
              </div>
            </fieldset>
            <label class={p.fieldLabel} for={`${fid}-note`}>
              Ghi chú (ví dụ: «nhấn vào о đầu, đúng là молоко́»)
            </label>
            <textarea
              id={`${fid}-note`}
              class={p.input}
              style={{ minHeight: '60px' }}
              value={note}
              onInput={(e) => setNote((e.target as HTMLTextAreaElement).value)}
            />
            <div class="row">
              <Button
                small
                variant="primary"
                onClick={() => {
                  onSave({
                    key: item.key,
                    group,
                    bucket: item.bucket,
                    voice: item.voice,
                    text: item.text,
                    where: item.where,
                    kind,
                    note: note.trim(),
                    reviewer: reviewer.trim(),
                    at: Date.now(),
                  });
                  setOpen(false);
                }}
              >
                Lưu lỗi
              </Button>
              <Button small variant="ghost" onClick={() => setOpen(false)}>
                Huỷ
              </Button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

export default function AudioAdminPage() {
  const store = useStore();
  const st = useAsync(async () => {
    const [groups, issues, reviewer] = await Promise.all([
      loadAudioIndex(),
      store.getMeta<Issues>(META),
      store.getMeta<string>('reviewerName'),
    ]);
    return { groups, issues: issues ?? {}, reviewer: reviewer ?? '' };
  }, []);
  const [issues, setIssues] = useState<Issues | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [reviewer, setReviewer] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  useEffect(() => {
    document.title = 'Nghe duyệt audio · Học tiếng Nga';
    return () => stopAudio();
  }, []);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const groups: AudioIndexGroup[] = st.data.groups;
  const all = issues ?? st.data.issues;
  const name = reviewer ?? st.data.reviewer;
  const group = groups.find((g) => g.id === groupId) ?? groups[0];
  if (!group) return <p>Chưa có audio.</p>;
  const machineFlag = (it: AudioIndexItem) =>
    (!it.human && it.asr?.ok === false) || it.ik?.ok === false;
  const shown = group.items.filter((it) =>
    filter === 'flagged'
      ? !!all[it.key]
      : filter === 'auto'
        ? machineFlag(it)
        : filter === 'human'
          ? it.human
          : true,
  );
  const count = Object.keys(all).length;
  const flaggedIn = (g: AudioIndexGroup) => g.items.filter((it) => all[it.key]).length;

  const save = async (key: string, i: AudioIssue | null) => {
    const next: Issues = Object.fromEntries(Object.entries(all).filter(([k]) => k !== key));
    if (i) next[key] = i;
    setIssues(next);
    await store.setMeta(META, next);
  };

  const exportFile = () => {
    const payload = {
      format: AUDIO_ISSUES_FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      issues: Object.values(all)
        .sort((a, b) => a.group.localeCompare(b.group) || a.at - b.at)
        .map((i) => ({
          ...i,
          file: `public/audio/${i.bucket}/${i.key}.mp3`,
          humanFile: `public/audio/human/${i.key}.mp3`,
          at: new Date(i.at).toISOString(),
        })),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `audio-issues-${payload.exportedAt.slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Nghe duyệt audio</h1>
        <p class={p.lead}>
          Nghe từng đoạn, đánh dấu đoạn đọc sai kèm ghi chú, rồi bấm «Xuất danh sách lỗi» và gửi
          file JSON cho người quản lý mã nguồn (lưu vào <code>content/audio/issues/</code>). Muốn
          thay bằng giọng người thật: thu âm và đặt file vào <code>public/audio/human/</code> với
          đúng «tên file» ghi dưới mỗi đoạn — xem <code>docs/RECORDING-GUIDE.md</code>.
        </p>
      </div>
      <Card>
        <label class={p.fieldLabel} for="audio-reviewer">
          Tên người nghe duyệt
        </label>
        <input
          id="audio-reviewer"
          class={p.input}
          value={name}
          onInput={(e) => setReviewer((e.target as HTMLInputElement).value)}
          onBlur={() => void store.setMeta('reviewerName', name)}
        />
        <label class={p.fieldLabel} for="audio-group">
          Nhóm audio
        </label>
        <select
          id="audio-group"
          class={p.input}
          value={group.id}
          onChange={(e) => {
            stopAudio();
            setGroupId((e.target as HTMLSelectElement).value);
          }}
        >
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title} — {g.items.length} đoạn
              {flaggedIn(g) ? ` · ${flaggedIn(g)} lỗi` : ''}
              {g.items.some(machineFlag) ? ` · máy báo ${g.items.filter(machineFlag).length}` : ''}
            </option>
          ))}
        </select>
        <p class={p.sub}>
          {groups.reduce((n, g) => n + g.items.length, 0)} đoạn audio ·{' '}
          {groups.reduce((n, g) => n + g.items.filter((i) => i.human).length, 0)} bản thu người thật
          · {count} đoạn đã đánh dấu lỗi trên máy này
        </p>
        <div class="row">
          <Button
            onClick={() =>
              active >= 0
                ? stopAudio()
                : void playSequence(
                    shown.map((it) => ({ text: it.text, voice: it.voice, bucket: it.bucket })),
                    setActive,
                  )
            }
          >
            {active >= 0 ? 'Dừng' : 'Nghe lần lượt cả nhóm'}
          </Button>
          <Button variant="primary" disabled={count === 0} onClick={exportFile}>
            Xuất danh sách lỗi ({count})
          </Button>
        </div>
      </Card>
      <fieldset class={p.field}>
        <legend>Lọc</legend>
        <div class={p.choiceRow}>
          {(
            [
              ['all', 'Tất cả'],
              ['flagged', 'Đã đánh dấu lỗi'],
              ['auto', 'Máy báo lệch'],
              ['human', 'Người thật'],
            ] as const
          ).map(([v, l]) => (
            <label key={v} class={p.choice}>
              <input
                type="radio"
                name="audio-filter"
                checked={filter === v}
                onChange={() => setFilter(v)}
              />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" class={p.sub}>
        {shown.length} đoạn
      </p>
      <ul class={p.list}>
        {shown.map((it, i) => (
          <ItemRow
            key={`${group.id}|${it.key}`}
            item={it}
            group={group.id}
            issue={all[it.key]}
            reviewer={name}
            active={i === active}
            onSave={(x) => void save(it.key, x)}
          />
        ))}
      </ul>
    </section>
  );
}
