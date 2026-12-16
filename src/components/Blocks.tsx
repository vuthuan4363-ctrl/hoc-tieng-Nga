/** Hiển thị các khối nội dung (đoạn văn, bảng, ví dụ, ghi chú, sơ đồ). */
import { Fragment } from 'preact';
import type { Block } from '../../content/schema';
import { AudioButton } from './AudioButton';
import { RuText } from './RuText';
import { Note } from './ui';
import s from './Blocks.module.css';

export function Blocks({ blocks, bucket }: { blocks: Block[]; bucket: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'p':
            return <RuText key={i} as="p" text={b.text} />;
          case 'h':
            return (
              <h3 key={i}>
                <RuText text={b.text} />
              </h3>
            );
          case 'list':
            return (
              <ul key={i}>
                {b.items.map((x) => (
                  <RuText key={x} as="li" text={x} />
                ))}
              </ul>
            );
          case 'note':
            return (
              <Note key={i} tone={b.tone} title={b.title}>
                <RuText as="p" text={b.text} />
              </Note>
            );
          case 'table':
            return (
              <div key={i} class="table-wrap">
                <table class="data-table">
                  <caption>{b.caption}</caption>
                  {b.head.length > 0 && (
                    <thead>
                      <tr>
                        {b.head.map((h, j) => (
                          <th key={j} scope="col">
                            <RuText text={h} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>
                        {r.map((cell, k) => (
                          <RuText key={k} as="td" text={cell} />
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'examples':
            return <Examples key={i} items={b.items} bucket={bucket} />;
          case 'diagram':
            return (
              <figure key={i} style={{ margin: '0 0 var(--sp-4)' }}>
                <figcaption class={s.figcaption}>{b.caption}</figcaption>
                <ol class={s.diagram}>
                  {b.steps.map((st, j) => (
                    <Fragment key={j}>
                      {j > 0 && (
                        <li class={s.arrow} aria-hidden="true">
                          →
                        </li>
                      )}
                      <RuText as="li" class={s.step} text={st} />
                    </Fragment>
                  ))}
                </ol>
              </figure>
            );
        }
      })}
    </>
  );
}

export function Examples({
  items,
  bucket,
  voice,
}: {
  items: { ru: string; vi: string; literal?: string }[];
  bucket: string;
  voice?: string;
}) {
  return (
    <ul class={s.examples}>
      {items.map((x) => (
        <li key={x.ru} class={s.example}>
          <AudioButton text={x.ru} bucket={bucket} voice={voice} />
          <div class={s.exText}>
            <RuText as="div" text={x.ru} lang="ru" />
            <div>{x.vi}</div>
            {x.literal && <div class={s.literal}>Nghĩa đen: {x.literal}</div>}
          </div>
        </li>
      ))}
    </ul>
  );
}
