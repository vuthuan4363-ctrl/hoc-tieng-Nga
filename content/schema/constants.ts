/**
 * Hằng số dùng chung cho mã build và mã chạy trong trình duyệt. File này KHÔNG được import Zod
 * (hay bất kỳ thứ gì từ ./index), để mã chạy import giá trị từ đây mà Zod không vào bundle.
 * Kiểm tra: tests/unit/no-zod-runtime.test.ts.
 */

/**
 * Tên các minh hoạ SVG có trong app (src/components/illustrations/scenes.tsx). Mỗi Unit chọn một hình
 * qua trường `art`; validate kiểm tra không có hai Unit cùng cấp dùng chung một hình.
 */
export const ART_NAMES = [
  'dome',
  'alphabet',
  'family',
  'cafe',
  'station',
  'school',
  'winter',
  'food',
  'city',
  'market',
  'nature',
  'greeting',
  'desk',
  'home',
  'morning',
  'speech',
  'shop',
  'clock',
  'leisure',
  'dorm',
  'bus',
  'books',
  'hobby',
  'clinic',
  'weather',
  'birthday',
  'clothes',
  'room',
  'university',
  'work',
  'portrait',
  'suitcase',
  'gifts',
  'friends',
  'map',
  'phone',
  'stall',
  'neighbors',
  'newyear',
  'chores',
  'summer',
  'recipe',
  'skills',
  'commute',
  'voyage',
  'moving',
  'guests',
  'compare',
  'forecast',
  'message',
  'appointment',
  'space',
  'interview',
  'countries',
  'metro',
  'game-match',
  'game-listen',
  'game-stress',
  'game-cases',
  'game-motion',
  'game-roleplay',
] as const;

export const LEVELS = ['a0', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2'] as const;

export const EXAM_SECTIONS = ['lexgram', 'reading', 'listening', 'writing', 'speaking'] as const;

/**
 * Giọng đọc nhanh cho «Nghe tốc độ tự nhiên»: cùng giọng, audio tăng tốc NATURAL_TEMPO lần lúc build
 * (giữ cao độ). Chỉ dùng trong khoá audio, không viết trong dữ liệu.
 */
export const FAST_SUFFIX = '-fast';
export const NATURAL_TEMPO = 1.2;
type BaseVoice = 'kseniya' | 'xenia' | 'baya';
export type AudioVoice = BaseVoice | `${BaseVoice}-fast`;
export function fastVoice(v: BaseVoice): AudioVoice {
  return `${v}${FAST_SUFFIX}` as AudioVoice;
}
