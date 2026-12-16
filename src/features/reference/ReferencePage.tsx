import { Blocks } from '../../components/Blocks';
import { Badge, Card, ErrorState, Loading } from '../../components/ui';
import { loadReference } from '../../lib/data';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

export default function ReferencePage() {
  const st = useAsync(() => loadReference('a1'), []);
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Bảng tra nhanh</h1>
        <p class={p.lead}>
          Đuôi 6 cách, chia động từ, động từ chuyển động, giới từ và cách đi kèm, số đếm.
        </p>
      </div>
      {st.status === 'loading' && <Loading />}
      {st.status === 'error' && <ErrorState onRetry={st.reload} />}
      {st.status === 'ok' && (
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
                {!s.reviewed && <Badge tone="warn">chờ duyệt</Badge>}
                <p>{s.intro}</p>
                <Blocks blocks={s.blocks} bucket="a1" />
              </section>
            </Card>
          ))}
        </>
      )}
    </section>
  );
}
