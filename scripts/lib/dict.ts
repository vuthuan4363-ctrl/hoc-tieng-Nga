/** Tra từ lúc build: dạng từ → mục từ điển, dựa trên morph.json do pymorphy3 sinh ra. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LEVELS, type Level } from '../../content/schema';
import { lookupKey } from '../../src/lib/russian';
import { GENERATED, type DictItem } from './content';

export interface MorphFile {
  generator: string;
  tokens: Record<string, { lemma: string; lemmaYo: string; tags: string[]; score: number }[]>;
  yo: Record<string, string>;
  formChecks: Record<
    string,
    {
      known: boolean;
      forms: Record<string, { given: string; pymorphy: string | null; ok: boolean | null }>;
    }
  >;
}

export function loadMorph(): MorphFile | null {
  const p = join(GENERATED, 'morph.json');
  if (!existsSync(p)) return null;
  return JSON.parse(readFileSync(p, 'utf8')) as MorphFile;
}

export class DictIndex {
  readonly byKey = new Map<string, DictItem[]>();
  /**
   * Dạng khai báo trong `forms` của mục từ (де́нег → де́ньги, овоще́й → о́вощи). pymorphy3 quy các dạng này về
   * từ gốc khác (деньга́, о́вощ), nên phải tra thêm ở đây.
   */
  readonly byForm = new Map<string, DictItem[]>();
  constructor(readonly items: DictItem[]) {
    for (const it of items) {
      const k = lookupKey(it.entry.ru);
      const arr = this.byKey.get(k) ?? [];
      arr.push(it);
      this.byKey.set(k, arr);
      for (const f of new Set(Object.values(it.entry.forms ?? {}).map((v) => lookupKey(v)))) {
        if (f === k) continue;
        const a = this.byForm.get(f) ?? [];
        a.push(it);
        this.byForm.set(f, a);
      }
    }
  }

  /** Các mục từ điển khớp với một dạng từ (khớp trực tiếp hoặc qua từ gốc). */
  resolve(word: string, morph: MorphFile | null): DictItem[] {
    const k = lookupKey(word);
    const found = new Map<string, DictItem>();
    for (const it of this.byKey.get(k) ?? []) found.set(it.entry.id, it);
    for (const p of morph?.tokens[k] ?? [])
      for (const it of this.byKey.get(p.lemma) ?? []) found.set(it.entry.id, it);
    for (const it of this.byForm.get(k) ?? []) found.set(it.entry.id, it);
    return [...found.values()];
  }

  /** Cấp thấp nhất có mục từ điển khớp. */
  lowestLevel(word: string, morph: MorphFile | null): Level | null {
    let best: Level | null = null;
    for (const it of this.resolve(word, morph))
      if (best === null || LEVELS.indexOf(it.level) < LEVELS.indexOf(best)) best = it.level;
    return best;
  }
}
