import { SpeedControls } from '../../components/SpeedControl';
import type { ComponentType } from 'preact';
import { useRef, useState } from 'preact/hooks';
import type { PageProps } from '../../app/routes';
import { href } from '../../app/router';
import { Button, Card, LinkButton, Note } from '../../components/ui';
import { accessNote } from '../../lib/access/access';
import {
  BackupError,
  decodeTransfer,
  encodeTransfer,
  makeBackup,
  parseBackup,
  slimForTransfer,
} from '../../lib/storage/backup';
import { splitTransfer } from '../../lib/storage/qrchunks';
import type { BackupData, Settings } from '../../lib/storage/types';
import {
  loadSettings,
  notifyProgress,
  storageIsPersistent,
  updateSettings,
  useSettings,
  useStore,
} from '../../lib/store';
import p from '../pages.module.css';
import { ConfirmRestore } from './backupUi';
import { QrSequence, qrSvg } from './QrSequence';
import { ReminderSection } from './ReminderSection';
import { AsrSettings } from '../asr/AsrSettings';
import { CounterStatus } from '../about/CounterStatus';

/**
 * Đường dẫn ngắn hơn ngưỡng này thì dùng một mã QR (quét được bằng app camera thường). Dài hơn thì chia
 * thành chuỗi nhiều mã, quét bằng nút «Quét mã QR» trong app (QR quá dày rất khó quét từ màn hình).
 */
const SINGLE_QR_MAX_BYTES = 1200;

function Radio<T extends string | number>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset class={p.field}>
      <legend>{legend}</legend>
      <div class={p.choiceRow}>
        {options.map(([v, l]) => (
          <label key={String(v)} class={p.choice}>
            <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />
            {l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <div class={p.field}>
      <label class={p.choice}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange((e.target as HTMLInputElement).checked)}
        />
        {label}
      </label>
      {hint && <span class={p.sub}>{hint}</span>}
    </div>
  );
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function BackupSection() {
  const store = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<BackupData | null>(null);
  const [transfer, setTransfer] = useState<{
    code: string;
    url: string;
    svg: string | null;
    parts: string[] | null;
  } | null>(null);
  type ScannerProps = { onCode: (code: string) => void; onClose: () => void };
  const [Scanner, setScanner] = useState<ComponentType<ScannerProps> | null>(null);
  const [pasted, setPasted] = useState('');

  const exportFile = async () => {
    const data = await store.exportAll();
    const file = makeBackup(data, __APP_VERSION__);
    download(`hoc-tieng-nga-${file.exportedAt.slice(0, 10)}.json`, JSON.stringify(file, null, 1));
    await store.setMeta('lastBackupAt', Date.now());
    notifyProgress();
    setMsg('Đã xuất file sao lưu. Hãy giữ file ở nơi an toàn (Drive, email cho chính mình…).');
  };

  const makeTransfer = async () => {
    const data = slimForTransfer(await store.exportAll());
    const code = await encodeTransfer(makeBackup(data, __APP_VERSION__));
    const url = `${location.origin}${location.pathname}#/import?c=${code}`;
    const single = new TextEncoder().encode(url).length <= SINGLE_QR_MAX_BYTES;
    setTransfer({
      code,
      url,
      svg: single ? qrSvg(url) : null,
      parts: single ? null : splitTransfer(code),
    });
    await store.setMeta('lastBackupAt', Date.now());
    notifyProgress();
  };

  const importFile = async (f: File) => {
    setMsg(null);
    try {
      setPending(parseBackup(JSON.parse(await f.text())));
    } catch (e) {
      setMsg(
        e instanceof BackupError
          ? e.message
          : 'File không đọc được — có thể không phải file JSON sao lưu.',
      );
    }
  };

  return (
    <Card>
      <section aria-labelledby="backup-h" class="stack">
        <h2 id="backup-h">Sao lưu và chuyển máy</h2>
        <p>
          Tiến độ chỉ lưu trong trình duyệt này (IndexedDB), không gửi lên máy chủ nào.
          {!storageIsPersistent &&
            ' Trình duyệt đang không cho lưu lâu dài — hãy sao lưu thường xuyên.'}
        </p>
        <div class="row">
          <Button variant="primary" onClick={() => void exportFile()}>
            Xuất file sao lưu (.json)
          </Button>
          <Button onClick={() => fileRef.current?.click()}>Nhập file sao lưu…</Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            class="visually-hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const f = (e.target as HTMLInputElement).files?.[0];
              if (f) void importFile(f);
              (e.target as HTMLInputElement).value = '';
            }}
          />
        </div>
        {msg && <p role="status">{msg}</p>}
        {pending && (
          <ConfirmRestore
            data={pending}
            onCancel={() => setPending(null)}
            onDone={() => {
              setPending(null);
              setMsg('Đã khôi phục tiến độ.');
            }}
          />
        )}
        <h3>Chuyển sang điện thoại khác</h3>
        <p>
          Tạo mã chứa tiến độ (đã nén). Quét QR bằng máy kia, hoặc chép mã chữ rồi dán vào ô bên
          dưới trên máy kia.
        </p>
        <Button onClick={() => void makeTransfer()}>Tạo mã chuyển máy</Button>
        {transfer && (
          <div class="stack">
            {transfer.svg ? (
              <div
                class={p.qr}
                role="img"
                aria-label="Mã QR chứa đường dẫn nhập tiến độ"
                dangerouslySetInnerHTML={{ __html: transfer.svg }}
              />
            ) : (
              transfer.parts && (
                <>
                  <Note tone="info" title={`Tiến độ cần ${transfer.parts.length} mã QR`}>
                    Máy kia phải quét bằng nút «Quét mã QR từ máy kia» ngay trong app này (app
                    camera thường không ghép được nhiều mã).
                  </Note>
                  <QrSequence parts={transfer.parts} />
                </>
              )
            )}
            <label class={p.fieldLabel} for="transfer-out">
              Mã chữ ({transfer.code.length.toLocaleString('vi-VN')} ký tự)
            </label>
            <textarea
              id="transfer-out"
              class={p.input}
              readOnly
              value={transfer.code}
              onFocus={(e) => (e.target as HTMLTextAreaElement).select()}
            />
            <Button
              small
              onClick={() =>
                void navigator.clipboard?.writeText(transfer.code).then(
                  () => setMsg('Đã chép mã vào bộ nhớ tạm.'),
                  () => setMsg('Không chép được — hãy chọn ô mã và chép thủ công.'),
                )
              }
            >
              Chép mã
            </Button>
          </div>
        )}
        <h3>Nhận tiến độ từ máy khác</h3>
        {Scanner ? (
          <Scanner
            onClose={() => setScanner(null)}
            onCode={(code) => {
              setScanner(null);
              setMsg(null);
              decodeTransfer(code).then(setPending, (err: unknown) =>
                setMsg(err instanceof BackupError ? err.message : 'Mã không hợp lệ.'),
              );
            }}
          />
        ) : (
          <div class="row">
            <Button
              onClick={() =>
                void import('./QrScanner').then(
                  (m) => setScanner(() => m.QrScanner),
                  () => setMsg('Không tải được phần quét QR. Kiểm tra kết nối rồi thử lại.'),
                )
              }
            >
              Quét mã QR từ máy kia
            </Button>
          </div>
        )}
        <form
          class="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setMsg(null);
            try {
              setPending(await decodeTransfer(pasted));
            } catch (err) {
              setMsg(err instanceof BackupError ? err.message : 'Mã không hợp lệ.');
            }
          }}
        >
          <label class={p.fieldLabel} for="transfer-in">
            Dán mã chuyển máy (bắt đầu bằng HTN2. hoặc HTN1.)
          </label>
          <textarea
            id="transfer-in"
            class={p.input}
            value={pasted}
            onInput={(e) => setPasted((e.target as HTMLTextAreaElement).value)}
          />
          <Button type="submit" disabled={!pasted.trim()}>
            Nhập mã
          </Button>
        </form>
      </section>
    </Card>
  );
}

function DangerSection() {
  const store = useStore();
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <Card>
      <section aria-labelledby="danger-h" class="stack">
        <h2 id="danger-h">Xoá dữ liệu</h2>
        <p>
          Xoá toàn bộ tiến độ, thẻ ôn, sổ lỗi sai và cài đặt trên trình duyệt này. Không thể hoàn
          tác.
        </p>
        {done && <p role="status">Đã xoá toàn bộ dữ liệu.</p>}
        {!ask ? (
          <Button variant="danger" onClick={() => setAsk(true)}>
            Xoá toàn bộ dữ liệu…
          </Button>
        ) : (
          <div class="row" role="group" aria-label="Xác nhận xoá">
            <Button
              variant="danger"
              onClick={async () => {
                await store.clearAll();
                await loadSettings();
                notifyProgress();
                setAsk(false);
                setDone(true);
              }}
            >
              Có, xoá hết
            </Button>
            <Button onClick={() => setAsk(false)}>Huỷ</Button>
          </div>
        )}
      </section>
    </Card>
  );
}

export default function SettingsPage(_: PageProps) {
  const s = useSettings();
  const set = (patch: Partial<Settings>) => void updateSettings(patch);
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Cài đặt</h1>
        <p class={p.lead}>Mọi cài đặt chỉ lưu trên thiết bị này.</p>
      </div>
      <Card>
        <section aria-labelledby="me-h">
          <h2 id="me-h">Bạn</h2>
          <div class={p.field}>
            <label class={p.fieldLabel} for="display-name">
              Tên hiển thị (tuỳ chọn)
            </label>
            <input
              id="display-name"
              class={p.input}
              type="text"
              maxLength={30}
              autoComplete="nickname"
              value={s.displayName}
              onChange={(e) => set({ displayName: e.currentTarget.value.trim() })}
            />
            <span class={p.sub}>
              Chỉ dùng để chào bạn ở trang Hôm nay. Không gửi đi đâu, không cần tên thật.
            </span>
          </div>
          {accessNote() && (
            <p class={p.sub}>
              Bản dành cho: <strong>{accessNote()}</strong> (ghi chú của người quản lý trong mã mời
              bạn đã nhập).
            </p>
          )}
        </section>
      </Card>
      <Card>
        <section aria-labelledby="speed-h" class="stack" style={{ gap: 'var(--sp-2)' }}>
          <h2 id="speed-h">Tốc độ audio</h2>
          <p class={p.sub}>
            Áp dụng cho mọi chỗ phát audio: bài học, bài nghe, test xếp lớp, từ điển, trò chơi.
            Giọng vẫn giữ nguyên cao độ khi nghe chậm. Mặc định 0.75× cho A0–A1, 1× từ A2.
          </p>
          <SpeedControls />
        </section>
      </Card>
      <Card>
        <section aria-labelledby="look-h">
          <h2 id="look-h">Giao diện</h2>
          <Radio
            legend="Chế độ màu"
            name="theme"
            value={s.theme}
            options={[
              ['system', 'Theo hệ thống'],
              ['light', 'Sáng'],
              ['dark', 'Tối'],
            ]}
            onChange={(theme) => set({ theme })}
          />
          <Radio
            legend="Cỡ chữ"
            name="font-scale"
            value={s.fontScale}
            options={[
              [1, 'Vừa'],
              [1.15, 'Lớn'],
              [1.3, 'Rất lớn'],
            ]}
            onChange={(fontScale) => set({ fontScale })}
          />
          <Toggle
            label="Chế độ font dễ đọc"
            hint="Chữ lớn hơn, giãn dòng và giãn chữ — hữu ích khi mỏi mắt hoặc khó đọc."
            checked={s.readableFont}
            onChange={(readableFont) => set({ readableFont })}
          />
          <Radio
            legend="Chuyển động và hiệu ứng"
            name="motion"
            value={s.motion}
            options={[
              ['system', 'Theo hệ thống'],
              ['reduce', 'Giảm chuyển động'],
              ['full', 'Luôn bật'],
            ]}
            onChange={(motion) => set({ motion })}
          />
        </section>
      </Card>
      <Card>
        <section aria-labelledby="fb-h">
          <h2 id="fb-h">Âm thanh và rung trong bài tập</h2>
          <Toggle
            label="Âm thanh phản hồi"
            hint="Một tiếng ngắn, nhỏ khi trả lời đúng hoặc sai."
            checked={s.feedbackSound}
            onChange={(feedbackSound) => set({ feedbackSound })}
          />
          <Toggle
            label="Rung nhẹ"
            hint="Chỉ trên điện thoại hỗ trợ rung (Safari trên iPhone không hỗ trợ)."
            checked={s.haptics}
            onChange={(haptics) => set({ haptics })}
          />
          <Toggle
            label="Chạm chữ Nga để nghe"
            hint="Chạm vào lựa chọn, ô chữ hoặc từ tiếng Nga trong bài tập để nghe phát âm. Tự tắt ở bài nghe, bài đánh trọng âm và bài thi thử."
            checked={s.tapToHear}
            onChange={(tapToHear) => set({ tapToHear })}
          />
        </section>
      </Card>
      <Card>
        <section aria-labelledby="study-h">
          <h2 id="study-h">Học tập</h2>
          <Radio
            legend="Mục tiêu mỗi ngày"
            name="goal"
            value={s.dailyGoalMin}
            options={[
              [10, '10 phút'],
              [20, '20 phút'],
              [30, '30 phút'],
              [60, '60 phút'],
            ]}
            onChange={(dailyGoalMin) => set({ dailyGoalMin })}
          />
          <Radio
            legend="Số thẻ từ mới mỗi ngày"
            name="new-per-day"
            value={s.newPerDay}
            options={[
              [10, '10'],
              [15, '15'],
              [25, '25'],
              [40, '40'],
            ]}
            onChange={(newPerDay) => set({ newPerDay })}
          />
          <Toggle
            label="Gõ chuyển tự Latin → Kirin"
            hint="Gõ zh ra ж, sh ra ш, shch ra щ, ch ra ч, ya ra я, y ra ы, ' ra ь… dùng khi chưa cài bàn phím Nga."
            checked={s.translit}
            onChange={(translit) => set({ translit })}
          />
          <Radio
            legend="Bàn phím chữ Nga trên màn hình"
            name="ru-keyboard"
            value={s.ruKeyboard}
            options={[
              ['auto', 'Tự động'],
              ['always', 'Luôn hiện khi gõ'],
              ['button', 'Chỉ khi bấm nút'],
            ]}
            onChange={(ruKeyboard) => set({ ruKeyboard })}
          />
          <p class={p.sub} id="ru-kb-status">
            {s.ruLayoutDetected
              ? 'Đã nhận ra máy bạn có bàn phím tiếng Nga, nên ở chế độ «Tự động» bàn phím trên màn hình chỉ mở khi bấm nút.'
              : '«Tự động»: bàn phím trên màn hình mở khi bạn bấm vào ô gõ tiếng Nga, và tự ẩn khi app thấy bạn gõ chữ Kirin bằng bàn phím của máy.'}
          </p>
          {s.ruLayoutDetected && (
            <div>
              <Button small onClick={() => set({ ruLayoutDetected: false })}>
                Đặt lại: máy chưa có bàn phím Nga
              </Button>
            </div>
          )}
          <Toggle
            label="Hiện bản dịch hội thoại ngay từ đầu"
            checked={s.showTranslation}
            onChange={(showTranslation) => set({ showTranslation })}
          />
        </section>
      </Card>
      <AsrSettings />
      <Card>
        <section aria-labelledby="install-h" class="stack">
          <h2 id="install-h">Cài app lên màn hình chính</h2>
          <p class={p.sub}>
            Mở nhanh bằng một chạm, chạy toàn màn hình, học được cả khi không có mạng. Không qua kho
            ứng dụng, không cần tài khoản.
          </p>
          <div>
            <LinkButton href={href('/install')}>Xem cách cài</LinkButton>
          </div>
        </section>
      </Card>
      <Card>
        <section aria-labelledby="privacy-h" class="stack">
          <h2 id="privacy-h">Quyền riêng tư</h2>
          <CounterStatus withLink />
        </section>
      </Card>
      <ReminderSection />
      <BackupSection />
      <DangerSection />
    </section>
  );
}
