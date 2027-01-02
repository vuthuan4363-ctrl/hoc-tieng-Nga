import { useState } from 'preact/hooks';
import type { Level } from '../../../content/schema';
import { Blocks } from '../../components/Blocks';
import { Card, ErrorState, Loading, Segmented } from '../../components/ui';
import { loadReference, referenceLevels } from '../../lib/data';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

const LEAD: Partial<Record<Level, string>> = {
  a1: 'Đuôi 6 cách, chia động từ, động từ chuyển động, giới từ và cách đi kèm, số đếm.',
  a2: 'Đuôi tính từ và đại từ theo cách, đại từ nhân xưng, các nhóm danh từ đặc biệt, giới từ và động từ theo cách, thể động từ, động từ chuyển động có và không có tiền tố.',
  b1: 'Tiền tố chuyển động và giới từ đi kèm, кото́рый ở 6 cách, bốn loại động từ -ся, động từ vị trí, số đếm ở mọi cách, liên từ, -то và -нибудь, бы và что́бы.',
};

export default function ReferencePage() {
  const levels = useAsync(referenceLevels, []);
  const [picked, setPicked] = useState<Level | null>(null);
  const list = levels.status === 'ok' ? levels.data : [];
  const lv: Level | null = picked ?? list[0] ?? null;
  const st = useAsync(() => (lv ? loadReference(lv) : Promise.reject(new Error('no level'))), [lv]);
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Bảng tra nhanh</h1>
        <p class={p.lead}>{(lv && LEAD[lv]) ?? LEAD.a1}</p>
      </div>
      {list.length > 1 && lv && (
        <Segmented
          label="Cấp độ"
          options={list.map((x) => ({ value: x, label: x.toUpperCase() }))}
          value={lv}
          onChange={setPicked}
          columns={Math.min(list.length, 4)}
        />
      )}
      {(levels.status === 'loading' || (lv && st.status === 'loading')) && <Loading />}
      {(levels.status === 'error' || (lv && st.status === 'error')) && (
        <ErrorState onRetry={levels.status === 'error' ? levels.reload : st.reload} />
      )}
      {lv && st.status === 'ok' && (
        <>
          <nav aria-label="Mục lục bảng tra">
            <ul class={p.toc}>
              {st.data.sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#/reference`}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(`ref-${s.id}`);
                      el?.scrollIntoView();
                      el?.focus();
                    }}
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {st.data.sections.map((s) => (
            <Card key={s.id}>
              <section aria-labelledby={`ref-${s.id}`}>
                <h2 id={`ref-${s.id}`} tabIndex={-1}>
                  {s.title}
                </h2>
                <p>{s.intro}</p>
                <Blocks blocks={s.blocks} bucket={lv} />
              </section>
            </Card>
          ))}
        </>
      )}
    </section>
  );
}
