/**
 * Hướng dẫn «Thêm vào Màn hình chính» (UX2-6), tách theo máy: iPhone/iPad (Safari), Android (Chrome), máy khác.
 * Mở sẵn phần đúng với máy đang dùng; người học đổi được. Nếu trình duyệt có hộp cài riêng
 * (`beforeinstallprompt`) thì có thêm nút «Cài đặt app». Hình minh hoạ tự vẽ bằng SVG.
 */
import { CheckCircle2, Download, EllipsisVertical, Share, SquarePlus } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import { Button, Note, Segmented } from '../../components/ui';
import {
  canPromptInstall,
  currentPlatform,
  isStandalone,
  justInstalled,
  onInstallChange,
  promptInstall,
  type Platform,
} from '../../lib/install';
import s from './Install.module.css';

/** Trạng thái hộp cài của trình duyệt, cập nhật khi sự kiện đến muộn. */
export function useInstallPrompt() {
  const [, force] = useState(0);
  useEffect(() => onInstallChange(() => force((n) => n + 1)), []);
  return { canPrompt: canPromptInstall(), installed: justInstalled() };
}

export function InstallButton({ onDone }: { onDone?: (ok: boolean) => void }) {
  const { canPrompt } = useInstallPrompt();
  if (!canPrompt) return null;
  return (
    <Button
      variant="primary"
      onClick={() => void promptInstall().then((r) => onDone?.(r === 'accepted'))}
    >
      <Download size={18} aria-hidden="true" /> Cài đặt app
    </Button>
  );
}

const Key = ({ children }: { children: preact.ComponentChildren }) => (
  <span class={s.key}>{children}</span>
);

function IosSteps() {
  return (
    <ol class={s.steps}>
      <li>
        <span>
          Mở trang này bằng <strong>Safari</strong>. Trên iPhone, Safari là trình duyệt chắc chắn có
          mục thêm vào Màn hình chính.
        </span>
      </li>
      <li>
        <span>
          Bấm nút <strong>Chia sẻ</strong>{' '}
          <Key>
            <Share size={16} aria-hidden="true" /> hình vuông có mũi tên lên
          </Key>
          . Nút này thường ở thanh dưới cùng (iPad: góc trên bên phải). Trên iOS mới, nút có thể nằm
          trong menu <Key>•••</Key> cạnh thanh địa chỉ.
        </span>
      </li>
      <li>
        <span>
          Kéo danh sách xuống, chọn{' '}
          <Key>
            <SquarePlus size={16} aria-hidden="true" /> Thêm vào MH chính
          </Key>{' '}
          (tiếng Anh: «Add to Home Screen»).
        </span>
      </li>
      <li>
        <span>
          Bấm <strong>Thêm</strong> ở góc trên bên phải. Biểu tượng chữ «Я» xuất hiện trên màn hình
          chính.
        </span>
      </li>
    </ol>
  );
}

function AndroidSteps() {
  return (
    <ol class={s.steps}>
      <li>
        <span>
          Mở trang này bằng <strong>Chrome</strong>.
        </span>
      </li>
      <li>
        <span>
          Bấm nút menu{' '}
          <Key>
            <EllipsisVertical size={16} aria-hidden="true" /> ba chấm
          </Key>{' '}
          ở góc trên bên phải.
        </span>
      </li>
      <li>
        <span>
          Chọn <Key>Cài đặt ứng dụng</Key> hoặc <Key>Thêm vào màn hình chính</Key> (tên mục khác
          nhau tuỳ phiên bản Chrome).
        </span>
      </li>
      <li>
        <span>
          Bấm <strong>Cài đặt</strong> (hoặc <strong>Thêm</strong>) để xác nhận.
        </span>
      </li>
    </ol>
  );
}

function OtherSteps() {
  return (
    <ol class={s.steps}>
      <li>
        <span>
          <strong>Chrome, Edge trên máy tính:</strong> bấm biểu tượng cài đặt{' '}
          <Key>
            <Download size={16} aria-hidden="true" />
          </Key>{' '}
          ở cuối thanh địa chỉ, hoặc mở menu rồi chọn mục «Cài đặt…» / «Ứng dụng».
        </span>
      </li>
      <li>
        <span>
          <strong>Safari trên máy Mac:</strong> menu <Key>Tệp</Key> → <Key>Thêm vào Dock</Key>.
        </span>
      </li>
      <li>
        <span>
          <strong>Trình duyệt khác</strong> (Samsung Internet, Firefox…): tìm trong menu mục «Thêm
          vào màn hình chính» hoặc «Cài đặt». Nếu không có, hãy lưu trang vào dấu trang: app vẫn học
          được offline sau lần mở đầu.
        </span>
      </li>
    </ol>
  );
}

/** Phác hoạ điện thoại, khoanh chỗ cần bấm (trang trí; các bước đã nói đủ bằng chữ). */
function Sketch({ platform }: { platform: Platform }) {
  return (
    <svg class={s.sketch} viewBox="0 0 120 220" aria-hidden="true" focusable="false">
      <rect class={s.frame} x="6" y="4" width="108" height="212" rx="18" />
      <rect class={s.bar} x="14" y="16" width="92" height="20" rx="8" />
      <rect class={s.line} x="22" y="48" width="76" height="8" rx="4" />
      <rect class={s.line} x="22" y="64" width="60" height="8" rx="4" />
      <rect class={s.line} x="22" y="80" width="68" height="8" rx="4" />
      <rect class={s.line} x="22" y="104" width="76" height="40" rx="8" />
      {platform === 'android' ? (
        <>
          <circle class={s.dot} cx="98" cy="21" r="2" />
          <circle class={s.dot} cx="98" cy="26" r="2" />
          <circle class={s.dot} cx="98" cy="31" r="2" />
          <circle class={s.target} cx="98" cy="26" r="11" />
        </>
      ) : platform === 'ios' ? (
        <>
          <rect class={s.bar} x="14" y="180" width="92" height="24" rx="8" />
          <path class={s.icon} d="M54 186h-3v13h18v-13h-3M60 194v-12M56 185l4-4 4 4" />
          <circle class={s.target} cx="60" cy="191" r="14" />
        </>
      ) : (
        <>
          <path class={s.icon} d="M92 21v8M88 26l4 4 4-4M87 32h10" />
          <circle class={s.target} cx="92" cy="26" r="11" />
        </>
      )}
    </svg>
  );
}

const OPTIONS: { value: Platform; label: string }[] = [
  { value: 'ios', label: 'iPhone, iPad' },
  { value: 'android', label: 'Android' },
  { value: 'other', label: 'Máy khác' },
];

export function InstallGuide() {
  const [platform, setPlatform] = useState<Platform>(currentPlatform);
  const { installed } = useInstallPrompt();
  const [accepted, setAccepted] = useState(false);

  if (isStandalone() || installed || accepted)
    return (
      <Note tone="ok" title="Đã cài app">
        <p>
          <CheckCircle2 size={18} aria-hidden="true" /> Bạn đang dùng (hoặc vừa cài) app trên máy
          này. Mở bằng biểu tượng chữ «Я» trên màn hình chính.
        </p>
      </Note>
    );

  return (
    <div class="stack">
      <InstallButton onDone={setAccepted} />
      <p id="install-os">Chọn loại máy của bạn:</p>
      <Segmented
        labelId="install-os"
        options={OPTIONS}
        value={platform}
        onChange={setPlatform}
        columns={3}
      />
      <div class={s.layout} data-testid={`install-${platform}`}>
        {platform === 'ios' ? (
          <IosSteps />
        ) : platform === 'android' ? (
          <AndroidSteps />
        ) : (
          <OtherSteps />
        )}
        <Sketch platform={platform} />
      </div>
    </div>
  );
}
