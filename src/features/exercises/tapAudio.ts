/**
 * «Chạm chữ Nga để nghe» trong bài tập (UX 2.0): chạm vào lựa chọn, ô chữ hoặc từ tiếng Nga thì phát âm.
 *
 * - Chỉ phát file audio đóng gói sẵn (giọng nữ Silero như mọi audio khác). Lúc build, mọi chữ chạm được
 *   (src/lib/tapText.ts) đều được sinh audio, nên không dùng giọng đọc của trình duyệt hay của máy.
 * - Tắt ở bài nghe, bài đánh trọng âm và bài thi thử (phát âm sẽ lộ đáp án hoặc khác điều kiện phòng thi),
 *   và khi người học tắt trong Cài đặt.
 */
import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Exercise, Level } from '../../../content/schema';
import { keyOf, play } from '../../lib/audio';
import { loadAudioManifest, loadCatalog } from '../../lib/data';
import { speakable, tapAllowed, tapForm } from '../../lib/tapText';
import { useSettings } from '../../lib/store';

/** Runner bật (true) hay tắt (false, ví dụ bài thi thử). Ngoài màn hình bài tập mặc định tắt. */
export const TapAudioContext = createContext(false);

export { speakable, tapAllowed } from '../../lib/tapText';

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

/** Đọc một chữ hoặc câu tiếng Nga bằng file đóng gói sẵn. Trả về 'file', hoặc null nếu không có file. */
export async function hearRu(text: string): Promise<'file' | null> {
  // Tìm file cho đúng chữ; không có thì thử dạng đã bỏ dấu câu dính ở đầu / cuối (ô chữ «Москве́.» trong
  // bài xếp câu): lúc build, audio được sinh cho dạng này.
  const exact = text.trim();
  const t = tapForm(exact);
  if (!speakable(t)) return null;
  const idx = await audioIndex();
  for (const cand of [exact, t]) {
    const bucket = idx.get(keyOf({ text: cand }));
    if (bucket) {
      void play({ text: cand, bucket });
      return 'file';
    }
  }
  return null;
}

/** Hàm phát khi chạm, hoặc null nếu đang tắt cho bài này. */
export function useTapAudio(ex: Exercise): ((text: string) => void) | null {
  const enabled = useContext(TapAudioContext);
  const { tapToHear } = useSettings();
  if (!enabled || !tapToHear || !tapAllowed(ex)) return null;
  return (text) => void hearRu(text);
}
