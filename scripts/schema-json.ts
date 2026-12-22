/** Xuất JSON Schema từ lược đồ Zod để trình soạn thảo gợi ý và kiểm tra khi viết nội dung. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import {
  demoFileSchema,
  examFileSchema,
  lexiconFileSchema,
  placementFileSchema,
  referenceFileSchema,
  storyFileSchema,
  unitSchema,
} from '../content/schema';
import { CONTENT } from './lib/content';

const dir = join(CONTENT, 'schema', 'json');
mkdirSync(dir, { recursive: true });
const all = {
  unit: unitSchema,
  lexicon: lexiconFileSchema,
  reference: referenceFileSchema,
  demo: demoFileSchema,
  placement: placementFileSchema,
  exam: examFileSchema,
  story: storyFileSchema,
};
for (const [name, schema] of Object.entries(all)) {
  const json = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any', reused: 'ref' });
  writeFileSync(join(dir, `${name}.schema.json`), JSON.stringify(json, null, 2) + '\n');
}
console.log(`Đã xuất ${Object.keys(all).length} JSON Schema vào content/schema/json/`);
