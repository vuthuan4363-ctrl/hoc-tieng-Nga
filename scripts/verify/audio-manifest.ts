/**
 * In danh sách mọi đoạn audio giọng máy: file, giọng, văn bản (có trọng âm), nơi dùng.
 * Dùng cho scripts/verify/asr_check.py (Whisper) và intonation.py.
 *   npx tsx scripts/verify/audio-manifest.ts > .cache/verify/audio-manifest.json
 */
import { audioKey } from '../../src/lib/hash';
import { collectAudio, loadContent } from '../lib/content';

const c = loadContent();
const seen = new Map<string, { file: string; voice: string; text: string; sources: string[] }>();
for (const it of collectAudio(c, { dedupe: false })) {
  const key = audioKey(it.voice, it.text);
  const file = `public/audio/${it.bucket}/${key}.mp3`;
  const cur = seen.get(file);
  if (cur) {
    if (!cur.sources.includes(it.source)) cur.sources.push(it.source);
  } else seen.set(file, { file, voice: it.voice, text: it.text, sources: [it.source] });
}
process.stdout.write(JSON.stringify([...seen.values()], null, 1));
