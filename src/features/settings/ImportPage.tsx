/** Nhập tiến độ từ mã chuyển máy trong đường dẫn (#/import?c=HTN2.…), ví dụ khi quét QR. */
import { useState } from 'preact/hooks';
import type { PageProps } from '../../app/routes';
import { href } from '../../app/router';
import { Card, ErrorState, LinkButton, Loading } from '../../components/ui';
import { decodeTransfer } from '../../lib/storage/backup';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';
import { ConfirmRestore } from './backupUi';

export default function ImportPage({ route }: PageProps) {
  const code = route.query.get('c') ?? '';
  const st = useAsync(() => decodeTransfer(code), [code]);
  const [state, setState] = useState<'ask' | 'done' | 'cancel'>('ask');
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Nhập tiến độ từ máy khác</h1>
      </div>
      {st.status === 'loading' && <Loading />}
      {st.status === 'error' && <ErrorState message={st.error.message} />}
      {st.status === 'ok' && state === 'ask' && (
        <ConfirmRestore
          data={st.data}
          onDone={() => setState('done')}
          onCancel={() => setState('cancel')}
        />
      )}
      {state !== 'ask' && (
        <Card>
          <p role="status">
            {state === 'done'
              ? 'Đã khôi phục tiến độ trên máy này.'
              : 'Đã huỷ, tiến độ hiện tại giữ nguyên.'}
          </p>
          <LinkButton variant="primary" href={href('/')}>
            Về trang chủ
          </LinkButton>
        </Card>
      )}
    </section>
  );
}
