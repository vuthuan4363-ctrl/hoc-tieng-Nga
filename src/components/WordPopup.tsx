/** Thẻ tra nhanh khi bấm vào một từ tiếng Nga: nghĩa, từ gốc, dạng ngữ pháp, nghe, thêm vào ôn tập. */
import { BookOpen, Check, Plus, X } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { DictEntry } from '../../content/schema';
import { loadLexicon, lookupWord, type WordLookup } from '../lib/data';
import { CASE_INFO, GENDER_VI, POS_VI, describeTags } from '../lib/morph-labels';
import { addWordCards } from '../lib/progress';
import { wordCardId } from '../lib/srs';
import { getStore } from '../lib/store';
import { href } from '../app/router';
import { AudioButton } from './AudioButton';
import { closeLookup, onLookup, type LookupState } from './lookup';
import { Badge, Button, LinkButton } from './ui';
import s from './WordPopup.module.css';

const FORM_LABELS: Record<string, string> = {
  genSg: 'Cách 2 số ít',
  nomPl: 'Số nhiều',
  genPl: 'Cách 2 số nhiều',
  pres1sg: 'я',
  pres2sg: 'ты',
  pres3pl: 'они́',
  pastM: 'Quá khứ (đực)',
  pastF: 'Quá khứ (cái)',
  pastPl: 'Quá khứ (số nhiều)',
  fem: 'Giống cái',
  neut: 'Giống trung',
  plural: 'Số nhiều',
  comp: 'So sánh hơn',
};

export function EntryDetails({ entry, headingId }: { entry: DictEntry; headingId?: string }) {
  const forms = Object.entries(entry.forms ?? {}).filter(([, v]) => v);
  return (
    <>
      <div class={s.head}>
        <div>
          <p class={s.lemma} lang="ru" id={headingId}>
            {entry.ru}
          </p>
          <span class={s.ipa}>[{entry.ipa}]</span>
        </div>
        <AudioButton text={entry.ru} bucket={entry.level} voice={entry.voice} round />
      </div>
      <div class={s.meta}>
        <Badge>{POS_VI[entry.pos] ?? entry.pos}</Badge>
        {entry.gender && <Badge>{GENDER_VI[entry.gender]}</Badge>}
        {entry.aspect && (
          <Badge>{entry.aspect === 'pf' ? 'thể hoàn thành' : 'thể chưa hoàn thành'}</Badge>
        )}
        <Badge>{entry.level.toUpperCase()}</Badge>
      </div>
      <ul class={s.meanings}>
        {entry.vi.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      {forms.length > 0 && (
        <dl class={s.forms}>
          {forms.map(([k, v]) => (
            <div key={k}>
              <dt>{FORM_LABELS[k] ?? k}</dt>
              <dd lang="ru">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {entry.cases && <CasesTable entry={entry} />}
      {entry.note && <p>{entry.note}</p>}
      {entry.viNote && (
        <p>
          <strong>Người Việt lưu ý: </strong>
          {entry.viNote}
        </p>
      )}
      {entry.examples.map((ex) => (
        <div key={ex.ru} class="row">
          <AudioButton text={ex.ru} bucket={entry.level} voice={entry.voice} small />
          <span>
            <span lang="ru">{ex.ru}</span> — {ex.vi}
          </span>
        </div>
      ))}
    </>
  );
}

/** Bảng 6 cách của danh từ (thu gọn mặc định để thẻ tra từ gọn). */
function CasesTable({ entry }: { entry: DictEntry }) {
  const { sg, pl } = entry.cases!;
  return (
    <details class={s.cases}>
      <summary>Bảng 6 cách</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">Cách</th>
            {sg && <th scope="col">Số ít</th>}
            {pl && <th scope="col">Số nhiều</th>}
          </tr>
        </thead>
        <tbody>
          {CASE_INFO.map((c, i) => (
            <tr key={c.n}>
              <th scope="row">
                {c.n} <span lang="ru">{c.q}</span>
              </th>
              {sg && <td lang="ru">{sg[i]}</td>}
              {pl && <td lang="ru">{pl[i]}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export function WordPopup() {
  const [st, setSt] = useState<LookupState | null>(null);
  const [info, setInfo] = useState<WordLookup | null | 'loading' | 'error'>(null);
  const [inReview, setInReview] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => onLookup(setSt), []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (st && !d.open) d.showModal();
    if (!st && d.open) d.close();
    if (!st) return;
    let alive = true;
    setInfo('loading');
    loadLexicon()
      .then(async (lex) => {
        const r = lookupWord(lex, st.word);
        if (!alive) return;
        setInfo(r);
        setInReview(r.main ? !!(await getStore().getCard(wordCardId(r.main.id, 'ru-vi'))) : false);
      })
      .catch(() => alive && setInfo('error'));
    return () => {
      alive = false;
    };
  }, [st]);

  const main = info && typeof info === 'object' ? info.main : null;
  const parse =
    info && typeof info === 'object'
      ? info.parses.find((p) => p.entry?.id === main?.id)
      : undefined;

  return (
    <dialog
      ref={ref}
      class={s.dialog}
      aria-labelledby="lookup-title"
      onCancel={(e) => {
        e.preventDefault();
        closeLookup();
      }}
      onClick={(e) => {
        if (e.target === ref.current) closeLookup();
      }}
    >
      {st && (
        <div class={s.inner}>
          <div class={s.head}>
            <h2 class="visually-hidden" id="lookup-title">
              Tra từ «{st.word}»
            </h2>
            <span class="muted">Tra nhanh</span>
            <Button variant="ghost" iconOnly aria-label="Đóng thẻ tra từ" onClick={closeLookup}>
              <X size={20} aria-hidden="true" />
            </Button>
          </div>
          {info === 'loading' && <p role="status">Đang tra…</p>}
          {info === 'error' && <p role="alert">Không tải được từ điển.</p>}
          {info && typeof info === 'object' && !main && (
            <p>
              Từ <strong lang="ru">{st.word}</strong> chưa có trong từ điển của ứng dụng.
            </p>
          )}
          {main && (
            <>
              {parse && parse.parse.tags.length > 0 && (
                <div class={s.form}>
                  Dạng trong câu: <strong lang="ru">{st.word}</strong> —{' '}
                  {describeTags(parse.parse.tags)}
                </div>
              )}
              <EntryDetails entry={main} />
              {info && typeof info === 'object' && info.phrases.length > 0 && (
                <p>
                  Cụm từ:{' '}
                  {info.phrases.map((p, i) => (
                    <span key={p.id}>
                      {i > 0 && ', '}
                      <span lang="ru">{p.ru}</span> ({p.vi[0]})
                    </span>
                  ))}
                </p>
              )}
              <div class={s.actions}>
                <Button
                  variant="primary"
                  disabled={inReview}
                  onClick={async () => {
                    await addWordCards([main.id], main.unit);
                    setInReview(true);
                  }}
                >
                  {inReview ? (
                    <Check size={18} aria-hidden="true" />
                  ) : (
                    <Plus size={18} aria-hidden="true" />
                  )}
                  {inReview ? 'Đã có trong ôn tập' : 'Thêm vào ôn tập'}
                </Button>
                <LinkButton
                  href={href('/dictionary', { q: main.ru })}
                  onClick={() => closeLookup()}
                >
                  <BookOpen size={18} aria-hidden="true" /> Từ điển
                </LinkButton>
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
