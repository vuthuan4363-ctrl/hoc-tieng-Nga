/**
 * Chọn mẫu câu cho chế độ «Duyệt mẫu» ở #/admin/review (PLAN-B1 mục 8.3).
 *   npx tsx scripts/verify/sample.ts      → in thống kê mẫu
 * build-content gọi `buildSample()` và ghi data/common/review-sample.json cho trang duyệt.
 *
 * Cấu hình: content/verify/review-blocks.json (khối, hạt giống, tỉ lệ, ngưỡng). Một câu vào mẫu khi:
 *   - thuộc Unit đầu của khối, hoặc thuộc đề thi thử (duyệt toàn bộ);
 *   - bị một bước kiểm máy đánh dấu (LanguageTool, kho câu, dịch ngược), kể cả chỗ đã ghi lý do bỏ qua nhưng còn
 *     `needsReview`;
 *   - còn lại: băm SHA-256 của «hạt giống:câu» rơi dưới tỉ lệ. Cách này chọn lại được, và thêm câu mới không làm
 *     đổi mẫu của các câu cũ.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReviewSampleFile, ReviewSampleItem } from '../../content/schema';
import { collectSentences } from './sentences';

interface BlockConf {
  id: string;
  level: string;
  title: string;
  units?: string[];
  library?: boolean;
  exam?: boolean;
}
interface Conf {
  seed: string;
  rate: number;
  maxSeriousPer100: number;
  blocks: BlockConf[];
}

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const readJson = <T>(p: string): T | null =>
  existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T) : null;

/** Câu bị máy đánh dấu → lời nhắc, gom từ các báo cáo trong content/_generated. */
export function machineFlags(root = '.'): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const add = (plain: string, note: string) => out.set(plain, [...(out.get(plain) ?? []), note]);
  const gen = join(root, 'content', '_generated');
  const lt = readJson<{
    flags: { plain: string; rule: string; message: string }[];
    needsReview?: { plain: string; rule: string; reason: string }[];
  }>(join(gen, 'lt.json'));
  for (const f of lt?.flags ?? []) add(f.plain, `LanguageTool ${f.rule}: ${f.message}`);
  for (const f of lt?.needsReview ?? [])
    add(f.plain, `LanguageTool ${f.rule} (đã bỏ qua, chờ xác nhận): ${f.reason}`);
  const colloc = readJson<{
    flags: { verb: string; prep: string; case: string; examples: { ru: string }[] }[];
  }>(join(gen, 'colloc.json'));
  for (const f of colloc?.flags ?? [])
    for (const e of f.examples)
      add(
        e.ru
          .normalize('NFD')
          .replace(/\u0301/g, '')
          .normalize('NFC'),
        `Kho câu: không gặp «${f.verb} ${f.prep} + ${f.case}»`,
      );
  const bt = readJson<{
    flags: { ru: string; mtVi: string; chrfVi: number; chrfRu: number }[];
    needsReview?: { plain: string; reason: string }[];
  }>(join(gen, 'backtranslate.json'));
  for (const f of bt?.needsReview ?? [])
    add(f.plain, `Dịch ngược (đã giữ nguyên, chờ xác nhận): ${f.reason}`);
  for (const f of bt?.flags ?? [])
    add(
      f.ru
        .normalize('NFD')
        .replace(/\u0301/g, '')
        .normalize('NFC'),
      `Dịch ngược lệch nhiều (chrF ${f.chrfVi} / ${f.chrfRu}); dịch ngược ra «${f.mtVi}»`,
    );
  return out;
}

export function buildSample(root = '.'): ReviewSampleFile | null {
  const conf = readJson<Conf>(join(root, 'content', 'verify', 'review-blocks.json'));
  if (!conf) return null;
  const unitOfFile = new Map<string, string>();
  const blockOfUnit = new Map<string, BlockConf>();
  const firstUnit = new Set<string>();
  for (const b of conf.blocks) {
    b.units?.forEach((u, i) => {
      blockOfUnit.set(u, b);
      if (i === 0) firstUnit.add(u);
    });
  }
  const flags = machineFlags(root);
  const items: ReviewSampleItem[] = [];
  const total = new Map<string, number>();
  for (const s of collectSentences(root)) {
    const source = s.sources[0]!;
    const file = source.split('#')[0]!;
    let block: BlockConf | undefined;
    let unit: string | undefined;
    if (file.endsWith('unit.json')) {
      if (!unitOfFile.has(file))
        unitOfFile.set(
          file,
          (JSON.parse(readFileSync(join(root, file), 'utf8')) as { id: string }).id,
        );
      unit = unitOfFile.get(file);
      block = unit ? blockOfUnit.get(unit) : undefined;
    } else if (file.startsWith(`content/library/`))
      block = conf.blocks.find((b) => b.library && file.startsWith(`content/library/${b.level}/`));
    else if (file.startsWith('content/exam/'))
      block = conf.blocks.find((b) => b.exam && file === `content/exam/${b.level}.json`);
    if (!block) continue;
    total.set(block.id, (total.get(block.id) ?? 0) + 1);
    const notes = flags.get(s.plain);
    const reason: ReviewSampleItem['reason'] | null = block.exam
      ? 'exam'
      : unit && firstUnit.has(unit)
        ? 'first-unit'
        : notes
          ? 'flag'
          : parseInt(hash(`${conf.seed}:${s.plain}`).slice(0, 8), 16) / 0x100000000 < conf.rate
            ? 'random'
            : null;
    if (!reason) continue;
    items.push({
      id: hash(s.plain).slice(0, 12),
      block: block.id,
      ru: s.ru,
      ...(s.vi ? { vi: s.vi } : {}),
      reason,
      ...(notes ? { flagNotes: notes } : {}),
      source,
    });
  }
  return {
    seed: conf.seed,
    rate: conf.rate,
    maxSeriousPer100: conf.maxSeriousPer100,
    blocks: conf.blocks.map((b) => ({
      id: b.id,
      level: b.level,
      title: b.title,
      total: total.get(b.id) ?? 0,
      sampled: items.filter((i) => i.block === b.id).length,
    })),
    items,
  };
}

if (process.argv[1]?.endsWith('sample.ts')) {
  const s = buildSample();
  if (!s) throw new Error('thiếu content/verify/review-blocks.json');
  for (const b of s.blocks) console.log(`${b.title}: ${b.sampled}/${b.total} câu`);
  const by = (r: string) => s.items.filter((i) => i.reason === r).length;
  console.log(
    `Tổng ${s.items.length} câu: Unit đầu khối ${by('first-unit')}, thi thử ${by('exam')}, máy đánh dấu ${by('flag')}, ngẫu nhiên ${by('random')}.`,
  );
}
