/** Giao diện xác nhận khôi phục dữ liệu, dùng chung cho nhập file và nhập mã chuyển máy. */
import { useState } from 'preact/hooks';
import { Button, Card } from '../../components/ui';
import { loadSettings, notifyProgress, useStore } from '../../lib/store';
import type { BackupData } from '../../lib/storage/types';

export function summarize(d: BackupData): string {
  return `${d.units.length} Unit, ${d.cards.length} thẻ ôn, ${d.mistakes.length} lỗi sai, ${d.activity.length} ngày học`;
}

export function ConfirmRestore({
  data,
  onDone,
  onCancel,
}: {
  data: BackupData;
  onDone: () => void;
  onCancel: () => void;
}) {
  const store = useStore();
  const [busy, setBusy] = useState(false);
  return (
    <Card>
      <p role="alert">
        Dữ liệu sao lưu gồm: <strong>{summarize(data)}</strong>. Khôi phục sẽ{' '}
        <strong>thay thế toàn bộ</strong> tiến độ hiện tại trên máy này.
      </p>
      <div class="row">
        <Button
          variant="danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await store.replaceAll(data);
            await loadSettings();
            notifyProgress();
            onDone();
          }}
        >
          Thay thế và khôi phục
        </Button>
        <Button onClick={onCancel} disabled={busy}>
          Huỷ
        </Button>
      </div>
    </Card>
  );
}
