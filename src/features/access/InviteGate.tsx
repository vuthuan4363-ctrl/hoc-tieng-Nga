/**
 * Màn hình «Nhập mã mời»: hiện trước MỌI trang (kể cả #/admin/*) khi trình duyệt chưa có mã hợp lệ.
 * Trước khi qua màn hình này, app không tải bài học, audio hay service worker (Root.tsx).
 * Rào nhẹ: web là trang tĩnh, người rành kỹ thuật vẫn vượt qua được (DECISIONS mục 59).
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { getTries, loadInvites, setAccess, setTries } from '../../lib/access/access';
import {
  CODE_LENGTH,
  formatCode,
  matchCode,
  nextTries,
  normalizeCode,
  type InviteStatus,
} from '../../lib/access/invite';
import { activate, markChecked, type ServerError } from '../../lib/access/activation';
import { extractToken, isExpired, looksLikeToken, verifyInvite } from '../../lib/access/token';
import { loadSiteConfig } from '../../lib/siteConfig';
import { track } from '../../lib/analytics';
import s from './Access.module.css';

const REASON: Record<Exclude<InviteStatus, 'ok'>, string> = {
  expired:
    'Mã đã hết hạn, liên hệ người quản lý. Tiến độ học vẫn còn nguyên: có mã mới thì nhập vào đây để học tiếp.',
  revoked:
    'Mã đã bị thu hồi, liên hệ người quản lý. Tiến độ học vẫn còn nguyên: có mã mới thì nhập vào đây để học tiếp.',
  unknown:
    'Mã mời trên máy này không còn hiệu lực. Tiến độ học vẫn còn nguyên: nhập mã mới để học tiếp.',
  moved:
    'Mã của bạn đã được dùng trên thiết bị khác, hoặc người quản lý đã gỡ khoá máy này. Tiến độ học vẫn còn nguyên. Liên hệ người quản lý nếu bạn cần học tiếp trên máy này.',
};

const ACTIVATION_ERROR: Record<ServerError | 'network', string> = {
  network:
    'Không kết nối được máy chủ kích hoạt. Lần đầu nhập mã cần Internet: bạn kiểm tra mạng rồi bấm «Vào học» lại nhé.',
  'other-device':
    'Mã đã được dùng trên thiết bị khác. Mỗi mã chỉ dùng được trên một máy. Nếu đây là máy mới của bạn, nhờ người quản lý «gỡ khoá thiết bị» rồi nhập lại.',
  released:
    'Mã đã được dùng trên thiết bị khác. Mỗi mã chỉ dùng được trên một máy. Nếu đây là máy mới của bạn, nhờ người quản lý «gỡ khoá thiết bị» rồi nhập lại.',
  revoked: 'Mã đã bị thu hồi, liên hệ người quản lý.',
  expired: 'Mã đã hết hạn, liên hệ người quản lý.',
  'bad-signature': 'Mã không hợp lệ: không phải do người quản lý của web này tạo, hoặc đã bị sửa.',
  'bad-request': 'Máy chủ kích hoạt không nhận yêu cầu. Bạn thử lại sau ít phút nhé.',
};

/** Đang mở trong trình duyệt gắn sẵn của Zalo, Facebook…: bộ nhớ riêng, mở sang trình duyệt khác là «máy khác». */
const inApp = () => /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\//i.test(navigator.userAgent);
const iosBrowser = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) &&
  !(navigator as Navigator & { standalone?: boolean }).standalone &&
  !matchMedia('(display-mode: standalone)').matches;

/** Hiện mã cũ theo nhóm NGA-XXXX-XXXX khi đã đủ ký tự; mã ký số và link thì giữ nguyên. */
function pretty(v: string) {
  if (looksLikeToken(extractToken(v))) return v.trim();
  const b = normalizeCode(v);
  return b ? formatCode(b) : v;
}

function contactLink(c: string) {
  if (/^https:\/\//.test(c))
    return (
      <a href={c} target="_blank" rel="noopener noreferrer">
        {c.replace(/^https:\/\//, '')}
      </a>
    );
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return <a href={`mailto:${c}`}>{c}</a>;
  return <span>{c}</span>;
}

export function InviteGate({
  reason,
  prefill,
  onUnlock,
}: {
  reason?: Exclude<InviteStatus, 'ok'>;
  prefill?: string;
  onUnlock: () => void;
}) {
  const [code, setCode] = useState(() => (prefill ? pretty(prefill) : ''));
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [contact, setContact] = useState('');
  const [oneDevice, setOneDevice] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const tries = getTries();
  const waitSec = tries && tries.until > now ? Math.ceil((tries.until - now) / 1000) : 0;

  useEffect(() => {
    document.title = 'Nhập mã mời · Học tiếng Nga';
    void loadSiteConfig().then((c) => {
      setContact(c.contact);
      setOneDevice(!!c.activation.url);
    });
    input.current?.focus();
  }, []);
  // Đếm ngược thời gian chờ sau nhiều lần sai (chỉ cập nhật chữ, không chặn gì khác).
  useEffect(() => {
    if (!waitSec) return;
    const t = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(t);
  }, [waitSec, now]);

  const submit = async (e: Event) => {
    e.preventDefault();
    if (busy || waitSec) return;
    const token = extractToken(code);
    if (looksLikeToken(token)) {
      await submitSigned(token);
      return;
    }
    const body = normalizeCode(code);
    if (!body) {
      setMsg(
        `Dán cả link mời bạn nhận được, hoặc gõ mã dạng NGA-XXXX-XXXX (${CODE_LENGTH} chữ và số sau «NGA-»). Bạn kiểm tra lại giúp nhé.`,
      );
      input.current?.focus();
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const file = await loadInvites();
      const { status, entry } = await matchCode(body, file);
      if (status === 'ok' && entry) {
        setTries(null);
        setAccess({ id: entry.id, expires: entry.expires, at: Date.now() });
        // Chỉ được gửi nếu người học đồng ý ở bước sau; không kèm mã.
        track('Nhập mã mời');
        onUnlock();
        return;
      }
      setTries(nextTries(getTries()));
      setNow(Date.now());
      setMsg(
        status === 'expired'
          ? 'Mã đã hết hạn, liên hệ người quản lý.'
          : status === 'revoked'
            ? 'Mã này đã bị thu hồi. Bạn xin người quản lý mã mới nhé.'
            : 'Mã chưa đúng. Bạn kiểm tra lại từng chữ (không có chữ O, I, L và số 0, 1).',
      );
    } catch {
      setMsg('Chưa kiểm tra được mã vì không có mạng. Lần đầu nhập mã cần kết nối Internet.');
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  };

  /** Mã ký số (DECISIONS mục 63): kiểm tra chữ ký bằng khoá công khai trong cấu hình web. */
  const submitSigned = async (token: string) => {
    setBusy(true);
    setMsg(null);
    try {
      const c = await loadSiteConfig();
      const v = c.invitePublicKey
        ? await verifyInvite(token, c.invitePublicKey)
        : ({ ok: false, problem: 'bad-signature' } as const);
      if (!v.ok) {
        setTries(nextTries(getTries()));
        setNow(Date.now());
        setMsg(
          v.problem === 'malformed'
            ? 'Mã bị thiếu hoặc thừa ký tự. Bạn dán lại cả link mời giúp nhé.'
            : 'Mã không hợp lệ: không phải do người quản lý của web này tạo, hoặc đã bị sửa.',
        );
        return;
      }
      if (isExpired(v.claims.expires)) {
        setMsg('Mã đã hết hạn, liên hệ người quản lý.');
        return;
      }
      // Có máy chủ kích hoạt: gắn mã với trình duyệt này (lần đầu cần mạng).
      const bind = !!c.activation.url && !v.claims.noActivation;
      if (bind) {
        const ans = await activate(c.activation.url, v.fields);
        if (!ans.ok) {
          setMsg(ACTIVATION_ERROR[ans.error]);
          return;
        }
        markChecked();
      }
      setTries(null);
      setAccess({
        id: v.claims.id,
        expires: v.claims.expires ?? undefined,
        at: Date.now(),
        signed: {
          token,
          note: v.claims.note,
          noActivation: v.claims.noActivation,
          activated: bind,
        },
      });
      track('Nhập mã mời');
      onUnlock();
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  };

  return (
    <main class={s.wrap} id="main">
      <form class={s.card} onSubmit={(e) => void submit(e)} noValidate>
        <span class={s.mark} aria-hidden="true">
          Я
        </span>
        <h1 class={s.title}>Nhập mã mời</h1>
        <p class={s.lead}>
          Học tiếng Nga đang mở cho nhóm học viên được mời. Mở link mời bạn nhận được, hoặc dán link
          hay mã vào ô dưới đây. Chỉ cần nhập một lần trên mỗi máy.
        </p>
        {oneDevice && inApp() && (
          <p class={s.notice} role="note">
            Bạn đang mở trong Zalo hoặc ứng dụng nhắn tin. Mỗi mã chỉ dùng được ở một nơi, nên hãy
            bấm nút «…» và chọn «Mở bằng trình duyệt» trước, rồi mới bấm «Vào học».
          </p>
        )}
        {oneDevice && !inApp() && iosBrowser() && (
          <p class={s.notice} role="note">
            Trên iPhone, iPad: nếu định cài app lên màn hình chính, hãy cài trước (nút Chia sẻ →
            «Thêm vào MH chính»), rồi mở app và nhập mã trong đó. Mỗi mã chỉ dùng được ở một nơi.
          </p>
        )}
        {reason && (
          <p class={s.notice} role="status">
            {REASON[reason]}
          </p>
        )}
        <label class={s.label} for="invite-code">
          Mã mời
        </label>
        <input
          ref={input}
          id="invite-code"
          class={
            /[a-z/:]/.test(code) || looksLikeToken(extractToken(code))
              ? `${s.input} ${s.inputLong}`
              : s.input
          }
          value={code}
          onInput={(e) => setCode((e.target as HTMLInputElement).value)}
          onBlur={() => setCode(pretty(code))}
          placeholder="Dán link hoặc mã mời"
          autocomplete="off"
          autocapitalize="none"
          spellcheck={false}
          inputMode="text"
          aria-invalid={msg ? 'true' : undefined}
          aria-describedby={msg ? 'invite-msg' : undefined}
          maxLength={2000}
        />
        {msg && (
          <p id="invite-msg" class={s.error} role="alert">
            {msg}
          </p>
        )}
        {waitSec > 0 && (
          <p class={s.wait} role="status">
            Bạn đã thử sai nhiều lần. Thử lại sau {waitSec} giây.
          </p>
        )}
        <button class={s.submit} type="submit" disabled={busy || waitSec > 0}>
          {busy ? 'Đang kiểm tra…' : 'Vào học'}
        </button>
        {contact && (
          <p class={s.contact}>Chưa có mã? Liên hệ người quản lý: {contactLink(contact)}</p>
        )}
      </form>
    </main>
  );
}
