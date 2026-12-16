/**
 * Tìm trong từ điển: tiếng Việt có hoặc không dấu; tiếng Nga có hoặc không trọng âm, е/ё như nhau;
 * dạng biến đổi (студе́нта → студе́нт); gõ Latin chuyển tự (privet → приве́т).
 */
import type { DictEntry, MorphParse } from '../../content/schema';
import { stripVietnamese } from './normalize';
import { lookupKey } from './russian';
import { translit } from './translit';

export interface SearchHit {
  entry: DictEntry;
  /** Lý do khớp, để hiện cho người học (ví dụ: "dạng của …"). */
  via: 'exact' | 'form' | 'prefix' | 'contains' | 'vi' | 'translit';
  form?: string;
}

const CYR = /[а-яё]/i;

function ruSearch(
  q: string,
  all: DictEntry[],
  morph: Map<string, MorphParse[]>,
  entries: Map<string, DictEntry>,
  via: SearchHit['via'] | null,
): SearchHit[] {
  const k = lookupKey(q)
    .replace(/[^а-яё\s-]/g, '')
    .trim();
  if (!k) return [];
  const out: SearchHit[] = [];
  const seen = new Set<string>();
  const push = (e: DictEntry, v: SearchHit['via'], form?: string) => {
    if (seen.has(e.id)) return;
    seen.add(e.id);
    out.push({ entry: e, via: via ?? v, form });
  };
  for (const e of all) if (lookupKey(e.ru) === k) push(e, 'exact');
  for (const p of morph.get(k) ?? []) {
    const e = p.entry ? entries.get(p.entry) : undefined;
    if (e) push(e, 'form', q);
  }
  for (const e of all) if (e.keys.includes(k)) push(e, 'form', q);
  for (const e of all) if (lookupKey(e.ru).startsWith(k)) push(e, 'prefix');
  if (k.length >= 3) for (const e of all) if (lookupKey(e.ru).includes(k)) push(e, 'contains');
  return out;
}

function viSearch(q: string, all: DictEntry[]): SearchHit[] {
  const k = stripVietnamese(q).toLowerCase().trim();
  if (!k) return [];
  const re = new RegExp(`(^|[^a-z])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z])`);
  const whole = all.filter((e) => re.test(e.viKey));
  const part = all.filter((e) => !whole.includes(e) && e.viKey.includes(k));
  return [...whole, ...part].map((entry) => ({ entry, via: 'vi' as const }));
}

export function searchDictionary(
  q: string,
  lex: { all: DictEntry[]; morph: Map<string, MorphParse[]>; entries: Map<string, DictEntry> },
  limit = 50,
): SearchHit[] {
  const query = q.normalize('NFC').trim();
  if (!query) return [];
  if (CYR.test(query))
    return ruSearch(query, lex.all, lex.morph, lex.entries, null).slice(0, limit);
  const vi = viSearch(query, lex.all);
  // Gõ Latin: thử thêm chuyển tự sang Kirin (privet → привет).
  const tr = /^[a-z'\s-]+$/i.test(query)
    ? ruSearch(translit(query.toLowerCase()), lex.all, lex.morph, lex.entries, 'translit')
    : [];
  const ids = new Set(vi.map((h) => h.entry.id));
  return [...vi, ...tr.filter((h) => !ids.has(h.entry.id))].slice(0, limit);
}
