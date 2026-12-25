/**
 * «Chạm chữ Nga để nghe» trong bài tập (UX 2.0): chạm vào lựa chọn, ô chữ hoặc từ tiếng Nga thì phát âm.
 *
 * - Có file audio đóng gói sẵn cho đúng chữ đó (thường là từ mới, câu ví dụ) thì phát file.
 * - Không có file thì đọc bằng Web Speech API, nhưng CHỈ với giọng cài sẵn trên máy (`localService`),
 *   để văn bản không bị trình duyệt gửi tới dịch vụ đọc trực tuyến. Máy không có giọng Nga thì im lặng.
 * - Tắt ở bài nghe, bài đánh trọng âm và bài thi thử (phát âm sẽ lộ đáp án hoặc khác điều kiện phòng thi),
 *   và khi người học tắt trong Cài đặt.
 */
import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Exercise, Level } from '../../../content/schema';
import { keyOf, play, stopAudio } from '../../lib/audio';
import { loadAudioManifest, loadCatalog } from '../../lib/data';
import { stripStress } from '../../lib/russian';
import { useSettings } from '../../lib/store';

/** Runner bật (true) hay tắt (false, ví dụ bài thi thử). Ngoài màn hình bài tập mặc định tắt. */
export const TapAudioContext = createContext(false);

/** Dạng bài mà phát âm lựa chọn sẽ lộ đáp án hoặc làm mất ý nghĩa bài. */
const NO_TAP: ReadonlySet<Exercise['type']> = new Set([
  'listen-choose',
  'dictation',
  'minimal-pair',
  'stress',
]);

export function tapAllowed(ex: Exercise): boolean {
  if (NO_TAP.has(ex.type)) return false;
  // Trắc nghiệm có audio là bài nghe.
  if ('audio' in ex && ex.audio) return false;
  return true;
}

/**
 * Chữ có nên đọc không: phải là tiếng Nga (ít nhất 90% chữ cái là Kirin), không phải phiên âm trong ngoặc vuông
 * hay câu có chỗ trống.
 */
export function speakable(text: string): boolean {
  const t = text.trim();
  if (!t || /[[\]_…]/.test(t)) return false;
  const letters = t.match(/\p{L}/gu) ?? [];
  const cyr = t.match(/[а-яё]/giu) ?? [];
  return cyr.length > 0 && cyr.length / letters.length >= 0.9;
}

/** Khoá audio (giọng mặc định) → nhóm audio (cấp) có file đó. Tải một lần, từ danh mục audio từng cấp. */
let index: Promise<Map<string, string>> | null = null;

function audioIndex(): Promise<Map<string, string>> {
  index ??= (async () => {
    const out = new Map<string, string>();
    const c = await loadCatalog();
    const levels = c.levels.filter((l) => l.units.length > 0).map((l) => l.id as Level);
    const manifests = await Promise.all(levels.map((l) => loadAudioManifest(l).catch(() => null)));
    manifests.forEach((m, i) => {
      if (!m) return;
      for (const g of Object.values(m))
        for (const f of g.files) {
          const key = /([^/]+)\.mp3$/.exec(f)?.[1];
          if (key && !out.has(key)) out.set(key, levels[i]!);
        }
    });
    return out;
  })().catch(() => {
    index = null;
    return new Map<string, string>();
  });
  return index;
}

function localRussianVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  return (
    speechSynthesis
      .getVoices()
      .find((v) => v.localService && v.lang.toLowerCase().startsWith('ru')) ?? null
  );
}

/** Đọc một chữ hoặc câu tiếng Nga. Trả về cách đã phát: 'file', 'speech' hoặc null (không phát được). */
export async function hearRu(text: string): Promise<'file' | 'speech' | null> {
  // Tìm file cho đúng chữ; không có thì thử bỏ dấu câu dính ở đầu / cuối (ô chữ «Москве́.» trong bài xếp câu).
  const exact = text.trim();
  const t = exact.replace(/^[«"(—–-]+|[.,!?;:»")—–-]+$/gu, '');
  if (!speakable(t)) return null;
  const idx = await audioIndex();
  for (const cand of [exact, t]) {
    const bucket = idx.get(keyOf({ text: cand }));
    if (bucket) {
      void play({ text: cand, bucket });
      return 'file';
    }
  }
  const voice = localRussianVoice();
  if (!voice) return null;
  stopAudio();
  const u = new SpeechSynthesisUtterance(stripStress(t));
  u.lang = 'ru-RU';
  u.voice = voice;
  u.rate = 0.9;
  speechSynthesis.speak(u);
  return 'speech';
}

/** Hàm phát khi chạm, hoặc null nếu đang tắt cho bài này. */
export function useTapAudio(ex: Exercise): ((text: string) => void) | null {
  const enabled = useContext(TapAudioContext);
  const { tapToHear } = useSettings();
  if (!enabled || !tapToHear || !tapAllowed(ex)) return null;
  return (text) => void hearRu(text);
}
