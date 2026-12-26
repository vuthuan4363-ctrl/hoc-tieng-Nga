/**
 * Trang ẩn #/admin/invites: người quản lý tự tạo mã mời ký số (DECISIONS mục 63).
 * - Chỉ dùng được sau khi nhập «khoá quản lý» (khoá bí mật Ed25519). Khoá chỉ lưu trên trình duyệt này.
 * - Không gọi máy chủ nào: ký mã ngay trong trình duyệt.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { Button, Card, Note } from '../../components/ui';
import {
  exportFile,
  getAdminKey,
  getCodes,
  mergeCodes,
  parseAdminFile,
  setAdminKey,
  setCodes,
  type AdminCode,
} from '../../lib/access/adminStore';
import {
  NOTE_MAX_BYTES,
  addMonths,
  generateAdminKey,
  isExpired,
  noteBytes,
  publicKeyOf,
  signInvite,
  todayVN,
  type AdminKey,
} from '../../lib/access/token';
import { adminCall, serverHealth, type RemoteState } from '../../lib/access/activation';
import { loadSiteConfig } from '../../lib/siteConfig';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';
import s from './InviteAdminPage.module.css';

type Term = 'forever' | '1' | '2' | '3' | '4' | '5' | 'date';
const TERMS: [Term, string][] = [
  ['1', '1 tháng'],
  ['2', '2 tháng'],
  ['3', '3 tháng'],
  ['4', '4 tháng'],
  ['5', '5 tháng'],
  ['date', 'Tự chọn ngày'],
  ['forever', 'Vĩnh viễn'],
];

export const inviteLink = (token: string) =>
  `${location.origin}${location.pathname}#/invite/${token}`;

export function fmtDate(d: string | null) {
  if (!d) return 'Vĩnh viễn';
  const [y, m, dd] = d.split('-');
  return `${dd}/${m}/${y}`;
}

function download(name: string, text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export default function InviteAdminPage() {
  const cfg = useAsync(loadSiteConfig, []);
  const [key, setKey] = useState<AdminKey | null>(getAdminKey);
  if (cfg.status !== 'ok') return null;
  const sitePk = cfg.data.invitePublicKey;
  // Khoá lưu trên máy không khớp khoá công khai của web (khoá đã được thay): coi như chưa mở.
  const unlocked = key && (!sitePk || key.publicKey === sitePk) ? key : null;
  return (
    <div class="stack">
      <h1 class={p.title}>Quản lý mã mời</h1>
      {unlocked ? (
        <Unlocked
          adminKey={unlocked}
          sitePk={sitePk}
          server={cfg.data.activation.url}
          onLock={() => {
            setAdminKey(null);
            setKey(null);
          }}
        />
      ) : (
        <KeyEntry sitePk={sitePk} onKey={setKey} />
      )}
    </div>
  );
}

/* ---------------- Nhập khoá ---------------- */

function KeyEntry({ sitePk, onKey }: { sitePk: string; onKey: (k: AdminKey) => void }) {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [fresh, setFresh] = useState<AdminKey | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const accept = async (secret: string, codes: AdminCode[] = []) => {
    const pk = await publicKeyOf(secret);
    if (!pk) {
      setMsg('Đây không phải khoá quản lý (khoá dài 43 ký tự, hoặc chọn file khoá đã xuất).');
      return;
    }
    if (sitePk && pk !== sitePk) {
      setMsg('Khoá này không phải khoá quản lý của web này.');
      return;
    }
    const k = { secret: secret.trim(), publicKey: pk };
    setAdminKey(k);
    if (codes.length) setCodes(mergeCodes(getCodes(), codes));
    onKey(k);
  };

  const fromFile = async (f: File) => {
    let parsed = null;
    try {
      parsed = parseAdminFile(JSON.parse(await f.text()));
    } catch {
      /* không phải JSON */
    }
    if (!parsed) {
      setMsg('File này không phải file khoá quản lý đã xuất từ trang này.');
      return;
    }
    await accept(parsed.key.secret, parsed.codes);
  };

  return (
    <>
      <Card>
        <h2>Nhập khoá quản lý</h2>
        <p>
          Trang này chỉ mở được bằng khoá quản lý của chủ dự án. Khoá chỉ lưu trên trình duyệt này,
          không gửi đi đâu.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void accept(text);
          }}
        >
          <div class={p.field}>
            <label class={p.fieldLabel} for="admin-key">
              Khoá quản lý
            </label>
            <input
              id="admin-key"
              class={p.input}
              type="password"
              autocomplete="off"
              spellcheck={false}
              value={text}
              onInput={(e) => setText(e.currentTarget.value)}
              aria-invalid={msg ? 'true' : undefined}
              aria-describedby={msg ? 'admin-key-msg' : undefined}
            />
          </div>
          {msg && (
            <p id="admin-key-msg" class={s.error} role="alert">
              {msg}
            </p>
          )}
          <div class={s.row}>
            <Button variant="primary" type="submit">
              Mở khoá
            </Button>
            <Button onClick={() => file.current?.click()}>Mở file khoá…</Button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              hidden
              aria-label="Chọn file khoá quản lý"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                if (f) void fromFile(f);
                e.currentTarget.value = '';
              }}
            />
          </div>
        </form>
      </Card>
      <Card>
        <details open={!sitePk}>
          <summary>
            <strong>
              {sitePk ? 'Tạo khoá mới (khi lộ khoá cũ)' : 'Lần đầu: tạo khoá quản lý'}
            </strong>
          </summary>
          {sitePk && (
            <Note tone="warn" title="Tạo khoá mới làm mọi mã đã phát mất hiệu lực">
              Chỉ làm khi khoá cũ bị lộ hoặc mất. Sau khi thay khoá công khai trên web, mọi mã ký
              bằng khoá cũ không dùng được nữa; bạn phải tạo và gửi lại mã cho từng người.
            </Note>
          )}
          {fresh ? (
            <NewKey k={fresh} onUse={() => onKey(fresh)} />
          ) : (
            <p>
              <Button
                onClick={() =>
                  void generateAdminKey().then((k) => {
                    setAdminKey(k);
                    setFresh(k);
                  })
                }
              >
                Tạo khoá quản lý
              </Button>
            </p>
          )}
        </details>
      </Card>
    </>
  );
}

function NewKey({ k, onUse }: { k: AdminKey; onUse: () => void }) {
  return (
    <div class="stack">
      <p>
        Đã tạo khoá và lưu trên trình duyệt này. Làm tiếp hai việc (hướng dẫn chi tiết:
        docs/ADMIN.md, mục «Mã mời»):
      </p>
      <ol>
        <li>
          Bấm «Xuất file khoá» ở bước sau và cất file vào nơi an toàn (ổ USB, kho mật khẩu). Mất
          khoá thì không tạo thêm mã được.
        </li>
        <li>
          Đưa <strong>khoá công khai</strong> dưới đây vào <code>public/config/site.json</code>, mục{' '}
          <code>invitePublicKey</code>. Khoá công khai không phải bí mật.
        </li>
      </ol>
      <PublicKeyBox pk={k.publicKey} />
      <p>
        <Button variant="primary" onClick={onUse}>
          Tiếp tục
        </Button>
      </p>
    </div>
  );
}

function PublicKeyBox({ pk }: { pk: string }) {
  const [done, setDone] = useState(false);
  return (
    <div class={s.row}>
      <code class={s.mono} aria-label="Khoá công khai">
        {pk}
      </code>
      <Button small onClick={() => void copy(pk).then(setDone)}>
        {done ? 'Đã sao chép' : 'Sao chép khoá công khai'}
      </Button>
    </div>
  );
}

/* ---------------- Đã mở khoá ---------------- */

type Remote = Map<string, RemoteState> | 'loading' | 'error' | null;

const ACT_ERROR: Record<string, string> = {
  network: 'Không kết nối được máy chủ kích hoạt.',
  stale: 'Đồng hồ máy này lệch quá 5 phút so với máy chủ: chỉnh lại giờ của máy rồi thử lại.',
  'bad-signature':
    'Máy chủ không nhận khoá quản lý này (khoá công khai trên máy chủ khác khoá của bạn).',
};

function Unlocked({
  adminKey,
  sitePk,
  server,
  onLock,
}: {
  adminKey: AdminKey;
  sitePk: string;
  server: string;
  onLock: () => void;
}) {
  const [codes, setList] = useState<AdminCode[]>(getCodes);
  const [made, setMade] = useState<AdminCode | null>(null);
  const [remote, setRemote] = useState<Remote>(null);
  const [actMsg, setActMsg] = useState('');
  const save = (c: AdminCode[]) => {
    setCodes(c);
    setList(c);
  };
  const merge = (rows: RemoteState[], base?: Map<string, RemoteState>) => {
    const m = new Map(base);
    for (const r of rows) m.set(r.id, r);
    return m;
  };
  const refresh = async (list = codes) => {
    if (!server || !list.length) return;
    setRemote('loading');
    try {
      setRemote(
        merge(
          await adminCall(
            server,
            adminKey.secret,
            'status',
            list.map((c) => c.id),
          ),
        ),
      );
      setActMsg('');
    } catch (e) {
      setRemote('error');
      setActMsg(ACT_ERROR[(e as Error).message] ?? 'Máy chủ kích hoạt báo lỗi.');
    }
  };
  useEffect(() => {
    void refresh();
    // Chỉ tải trạng thái một lần khi mở trang; có nút «Tải lại trạng thái».
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const act = async (op: 'unbind' | 'revoke', c: AdminCode) => {
    const who = c.note ? `«${c.note}»` : 'này';
    const ok = window.confirm(
      op === 'revoke'
        ? `Thu hồi ngay mã ${who}? Máy đang dùng mã sẽ bị khoá ở lần mở web tiếp theo có mạng. Không hoàn tác được.`
        : `Gỡ khoá thiết bị cho mã ${who}? Máy đang dùng mã sẽ bị khoá ở lần kiểm tra tiếp theo; người học nhập lại mã trên máy mới là vào được.`,
    );
    if (!ok) return;
    try {
      const rows = await adminCall(server, adminKey.secret, op, [c.id]);
      setRemote((r) => merge(rows, r instanceof Map ? r : undefined));
      setActMsg(
        op === 'revoke'
          ? `Đã thu hồi mã ${who}.`
          : `Đã gỡ khoá thiết bị của mã ${who}. Người học nhập lại mã trên máy mới là vào được.`,
      );
    } catch (e) {
      setActMsg(ACT_ERROR[(e as Error).message] ?? 'Máy chủ kích hoạt báo lỗi.');
    }
  };
  return (
    <>
      <Note tone="warn" title="Giữ kín khoá quản lý">
        Ai có khoá này đều tạo được mã mời. Không gửi khoá qua Zalo hay email, không dùng trang này
        trên máy của người khác. Xong việc trên máy lạ thì bấm «Khoá trang».
      </Note>
      {!sitePk && (
        <Note tone="gold" title="Web chưa có khoá công khai">
          Mã tạo ra lúc này chưa dùng được cho tới khi khoá công khai dưới đây được đưa vào{' '}
          <code>public/config/site.json</code> (docs/ADMIN.md, mục «Mã mời»).
          <PublicKeyBox pk={adminKey.publicKey} />
        </Note>
      )}
      <CreateForm
        secret={adminKey.secret}
        server={server}
        onMade={(c) => {
          save([c, ...codes]);
          setMade(c);
          // Mã mới chắc chắn chưa kích hoạt: không cần hỏi máy chủ.
          if (server)
            setRemote((r) =>
              r === 'error'
                ? r
                : merge(
                    [{ id: c.id, activatedAt: null, revokedAt: null }],
                    r instanceof Map ? r : undefined,
                  ),
            );
        }}
      />
      {made && <Made code={made} />}
      <CodeList
        codes={codes}
        server={server}
        remote={remote}
        onAct={(op, c) => void act(op, c)}
        onRefresh={() => void refresh()}
        msg={actMsg}
      />
      <ServerCard server={server} />
      <Card>
        <h2>Khoá quản lý</h2>
        <p>
          File xuất chứa khoá bí mật và danh sách mã. Cất kỹ như cất mật khẩu; dùng nó để mở trang
          này trên máy khác.
        </p>
        <div class={s.row}>
          <Button
            onClick={() =>
              download(
                `khoa-quan-ly-${todayVN()}.json`,
                JSON.stringify(exportFile(adminKey, codes), null, 2),
              )
            }
          >
            Xuất file khoá và danh sách mã
          </Button>
          <Button onClick={onLock}>Khoá trang</Button>
        </div>
        <p class={p.sub}>
          «Khoá trang» xoá khoá khỏi trình duyệt này; danh sách mã vẫn giữ để lần sau mở lại bằng
          khoá.
        </p>
      </Card>
    </>
  );
}

function CreateForm({
  secret,
  server,
  onMade,
}: {
  secret: string;
  server: string;
  onMade: (c: AdminCode) => void;
}) {
  const today = todayVN();
  const [noActivation, setNoActivation] = useState(false);
  const [term, setTerm] = useState<Term>('3');
  const [date, setDate] = useState(addMonths(today, 3));
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const bytes = noteBytes(note);

  const expires = term === 'forever' ? null : term === 'date' ? date : addMonths(today, +term);

  const submit = async (e: Event) => {
    e.preventDefault();
    if (bytes > NOTE_MAX_BYTES) {
      setMsg('Ghi chú dài quá. Viết ngắn lại (ví dụ «chị Lan»).');
      return;
    }
    if (expires !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(expires) || expires < today)) {
      setMsg('Chọn ngày hết hạn từ hôm nay trở đi.');
      return;
    }
    setMsg(null);
    const { token, id } = await signInvite(secret, { expires, note: note.trim(), noActivation });
    onMade({ id, token, note: note.trim(), created: today, expires, noActivation });
    setNote('');
    setNoActivation(false);
  };

  return (
    <Card>
      <form onSubmit={(e) => void submit(e)}>
        <h2>Tạo mã</h2>
        <fieldset class={p.field}>
          <legend>Hạn dùng</legend>
          <div class={p.choiceRow}>
            {TERMS.map(([v, label]) => (
              <label class={p.choice} key={v}>
                <input
                  type="radio"
                  name="term"
                  value={v}
                  checked={term === v}
                  onChange={() => setTerm(v)}
                />
                {label}
              </label>
            ))}
          </div>
          {term === 'date' && (
            <label class={s.inline}>
              Hết hạn sau ngày{' '}
              <input
                class={p.input}
                type="date"
                min={today}
                value={date}
                onInput={(e) => setDate(e.currentTarget.value)}
              />
            </label>
          )}
          {term === 'forever' && (
            <p class={s.warnText} role="note">
              Mã vĩnh viễn chỉ dùng cho chủ dự án. Người học nên có mã có hạn.
            </p>
          )}
          <p class={p.sub}>
            {expires
              ? `Mã dùng được tới hết ngày ${fmtDate(expires)} (giờ Việt Nam). Hết hạn thì người học thấy «Mã đã hết hạn, liên hệ người quản lý»; tiến độ học vẫn giữ nguyên.`
              : 'Mã không bao giờ hết hạn.'}
          </p>
        </fieldset>
        <div class={p.field}>
          <label class={p.fieldLabel} for="invite-note">
            Ghi chú (tuỳ chọn)
          </label>
          <input
            id="invite-note"
            class={p.input}
            value={note}
            placeholder="ví dụ: chị Lan"
            onInput={(e) => setNote(e.currentTarget.value)}
            aria-describedby="invite-note-help"
          />
          <span id="invite-note-help" class={p.sub}>
            Hiện ở máy người học dòng «Bản dành cho: …» và nằm trong link mời. Chỉ ghi tên gọi,
            không ghi số điện thoại hay email. Còn {Math.max(0, NOTE_MAX_BYTES - bytes)} byte (chữ
            có dấu chiếm 2–3 byte).
          </span>
        </div>
        {server && (
          <div class={p.field}>
            <label class={s.check}>
              <input
                type="checkbox"
                checked={noActivation}
                onChange={(e) => setNoActivation(e.currentTarget.checked)}
              />
              Không cần kích hoạt qua máy chủ
            </label>
            <span class={p.sub}>
              Chỉ dành cho người ở nơi không kết nối được máy chủ kích hoạt (xem docs/ADMIN.md mục
              6.5). Mã này dùng được trên nhiều máy, nên không chặn được chia sẻ; vẫn thu hồi được
              khi máy có mạng.
            </span>
          </div>
        )}
        {msg && (
          <p class={s.error} role="alert">
            {msg}
          </p>
        )}
        <Button variant="primary" type="submit">
          Tạo mã
        </Button>
      </form>
    </Card>
  );
}

function Made({ code }: { code: AdminCode }) {
  const link = inviteLink(code.token);
  const [copied, setCopied] = useState<'' | 'link' | 'code'>('');
  const [shareMsg, setShareMsg] = useState('');
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    box.current?.focus();
    setCopied('');
    setShareMsg('');
  }, [code.id]);
  const text = `Mời bạn học tiếng Nga. Mở link này trên máy bạn sẽ dùng để học (chỉ dùng được trên một máy): ${link}`;
  return (
    <Card>
      <section aria-labelledby="made-h" tabIndex={-1} ref={box} class={s.made}>
        <h2 id="made-h">Đã tạo mã{code.note ? ` cho ${code.note}` : ''}</h2>
        <p>
          Hạn: <strong>{fmtDate(code.expires)}</strong>. Gửi link mời cho người học; họ chỉ cần mở
          link rồi bấm «Vào học».
        </p>
        <label class={p.fieldLabel} for="made-link">
          Link mời
        </label>
        <textarea id="made-link" class={s.out} readOnly rows={3} value={link} />
        <label class={p.fieldLabel} for="made-code">
          Mã
        </label>
        <textarea id="made-code" class={s.out} readOnly rows={2} value={code.token} />
        <div class={s.row}>
          <Button
            variant="primary"
            onClick={() => void copy(link).then((ok) => ok && setCopied('link'))}
          >
            {copied === 'link' ? 'Đã sao chép link' : 'Sao chép'}
          </Button>
          <Button onClick={() => void copy(code.token).then((ok) => ok && setCopied('code'))}>
            {copied === 'code' ? 'Đã sao chép mã' : 'Sao chép mã'}
          </Button>
          <Button
            onClick={() => {
              if (navigator.share)
                void navigator.share({ title: 'Mời học tiếng Nga', text }).catch(() => undefined);
              else
                void copy(text).then((ok) =>
                  setShareMsg(
                    ok
                      ? 'Máy này không có nút chia sẻ. Đã sao chép lời mời kèm link: mở Zalo và dán vào tin nhắn.'
                      : 'Máy này không có nút chia sẻ. Hãy chọn link ở trên, sao chép rồi dán vào Zalo.',
                  ),
                );
            }}
          >
            Chia sẻ (Zalo…)
          </Button>
        </div>
        {shareMsg && (
          <p role="status" class={p.sub}>
            {shareMsg}
          </p>
        )}
      </section>
    </Card>
  );
}

export function codeState(
  c: AdminCode,
  r: RemoteState | undefined,
  server: boolean,
  now = Date.now(),
): { label: string; tone: string } {
  if (r?.revokedAt) return { label: 'Đã thu hồi', tone: s.stOff! };
  if (isExpired(c.expires, now)) return { label: 'Hết hạn', tone: s.stOff! };
  if (c.noActivation) return { label: 'Còn hạn · không gắn máy', tone: s.stIdle! };
  if (!server || !r) return { label: 'Còn hạn', tone: s.stOk! };
  if (r.activatedAt)
    return {
      label: `Đã kích hoạt ${new Date(r.activatedAt).toLocaleDateString('vi-VN')}`,
      tone: s.stOk!,
    };
  return { label: 'Chưa kích hoạt', tone: s.stIdle! };
}

function CodeList({
  codes,
  server,
  remote,
  onAct,
  onRefresh,
  msg,
}: {
  codes: AdminCode[];
  server: string;
  remote: Remote;
  onAct: (op: 'unbind' | 'revoke', c: AdminCode) => void;
  onRefresh: () => void;
  msg: string;
}) {
  const [copied, setCopied] = useState('');
  const map = remote instanceof Map ? remote : null;
  return (
    <Card>
      <h2>Danh sách mã ({codes.length})</h2>
      {server && codes.length > 0 && (
        <div class={s.row}>
          <Button small onClick={onRefresh} disabled={remote === 'loading'}>
            {remote === 'loading' ? 'Đang tải trạng thái…' : 'Tải lại trạng thái'}
          </Button>
        </div>
      )}
      <p role="status" class={msg ? s.status : s.statusEmpty}>
        {msg}
      </p>
      {codes.length === 0 ? (
        <p>Chưa có mã nào được tạo trên trình duyệt này.</p>
      ) : (
        <div class="table-wrap" tabIndex={0} role="region" aria-label="Danh sách mã mời">
          <table class={s.table}>
            <thead>
              <tr>
                <th scope="col">Ghi chú</th>
                <th scope="col">Ngày tạo</th>
                <th scope="col">Hạn</th>
                <th scope="col">Trạng thái</th>
                <th scope="col">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {codes.map((c) => {
                // Máy chủ chưa có dòng nào cho mã này: chưa từng kích hoạt.
                const r = map
                  ? (map.get(c.id) ?? { id: c.id, activatedAt: null, revokedAt: null })
                  : undefined;
                const st = codeState(c, r, !!server);
                const of = c.note ? ` của ${c.note}` : '';
                return (
                  <tr key={c.id}>
                    <td>{c.note || <span class={p.sub}>(không ghi chú)</span>}</td>
                    <td data-label="Ngày tạo">{fmtDate(c.created)}</td>
                    <td data-label="Hạn">{fmtDate(c.expires)}</td>
                    <td>
                      <span class={`${s.state} ${st.tone}`}>{st.label}</span>
                    </td>
                    <td>
                      <div class={s.actions}>
                        <Button
                          small
                          aria-label={`Sao chép link mời${of}`}
                          onClick={() =>
                            void copy(inviteLink(c.token)).then((ok) => ok && setCopied(c.id))
                          }
                        >
                          {copied === c.id ? 'Đã sao chép' : 'Sao chép link'}
                        </Button>
                        {server && !c.noActivation && (
                          <Button
                            small
                            aria-label={`Gỡ khoá thiết bị${of}`}
                            disabled={!map || !r?.activatedAt || !!r.revokedAt}
                            onClick={() => onAct('unbind', c)}
                          >
                            Gỡ khoá thiết bị
                          </Button>
                        )}
                        {server && (
                          <Button
                            small
                            aria-label={`Thu hồi ngay${of}`}
                            disabled={!map || !!r?.revokedAt}
                            onClick={() => onAct('revoke', c)}
                          >
                            Thu hồi ngay
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function ServerCard({ server }: { server: string }) {
  const [health, setHealth] = useState<'' | 'checking' | 'ok' | 'fail'>('');
  return (
    <Card>
      <h2>Máy chủ kích hoạt</h2>
      {server ? (
        <>
          <p>
            Đang dùng <code class={s.mono}>{server}</code>. Mỗi mã chỉ kích hoạt được trên một máy.
            «Gỡ khoá thiết bị» và «Thu hồi ngay» có tác dụng ở lần máy người học kiểm tra tiếp theo
            khi có mạng (lúc mở web, tối đa 6 giờ một lần).
          </p>
          <div class={s.row}>
            <Button
              small
              onClick={() => {
                setHealth('checking');
                void serverHealth(server).then((ok) => setHealth(ok ? 'ok' : 'fail'));
              }}
            >
              Kiểm tra máy chủ
            </Button>
          </div>
          <p role="status" class={health && health !== 'checking' ? s.status : s.statusEmpty}>
            {health === 'ok'
              ? 'Máy chủ kích hoạt đang chạy.'
              : health === 'fail'
                ? 'Không kết nối được máy chủ kích hoạt từ máy này.'
                : ''}
          </p>
        </>
      ) : (
        <p>
          Chưa bật: mã chỉ được kiểm tra chữ ký và hạn dùng trên máy người học, chưa chặn được việc
          dùng chung một mã trên nhiều máy. Cách bật: docs/ADMIN.md mục 6.
        </p>
      )}
    </Card>
  );
}
