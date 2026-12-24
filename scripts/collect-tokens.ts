/**
 * Gom mọi từ tiếng Nga trong nội dung và các mục từ điển có bảng dạng từ,
 * ghi ra content/_generated/tokens.json để scripts/build_lemmas.py phân tích bằng pymorphy3.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lookupKey, tokenize } from '../src/lib/russian';
import { GENERATED, NON_TEXT_KEYS, dictionaryItems, loadContent, walkStrings } from './lib/content';

export function collectTokens() {
  const c = loadContent();
  const tokens = new Set<string>();
  const visit = (obj: unknown) =>
    walkStrings(obj, (s, _p, key) => {
      if (NON_TEXT_KEYS.has(key)) return;
      for (const t of tokenize(s)) if (t.ru) tokens.add(lookupKey(t.text));
    });
  for (const u of c.units) visit(u.data);
  for (const l of c.lexicons) visit(l.data);
  for (const r of c.references) visit(r.data);
  for (const pf of c.placements) visit(pf.data);
  for (const e of c.exams) visit(e.data);
  for (const st of c.stories) visit(st.data);
  if (c.demo) visit(c.demo.data);
  for (const L of c.levels) visit({ exam: L.exam, canDo: L.canDo });
  const entries = dictionaryItems(c).map(({ entry }) => ({
    id: entry.id,
    ru: entry.ru,
    pos: entry.pos,
    forms: entry.forms ?? {},
    cases: entry.cases ?? {},
    gender: entry.gender,
    aspect: entry.aspect,
  }));
  mkdirSync(GENERATED, { recursive: true });
  const out = { tokens: [...tokens].sort(), entries };
  writeFileSync(join(GENERATED, 'tokens.json'), JSON.stringify(out, null, 1));
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = collectTokens();
  console.log(`Đã gom ${r.tokens.length} dạng từ, ${r.entries.length} mục từ điển.`);
}
