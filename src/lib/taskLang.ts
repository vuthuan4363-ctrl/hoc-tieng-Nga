/**
 * Ngôn ngữ đề bài tăng dần theo cấp (DECISIONS mục 76):
 * - A0–A1: đề tiếng Việt, dưới có một dòng tiếng Nga nhỏ (làm quen với lời đề ТРКИ);
 * - A2: song ngữ; người học bật được «Đề bằng tiếng Nga» (lưu trên máy);
 * - B1 trở lên: đề chỉ bằng tiếng Nga như ТРКИ, có nút xem nghĩa tiếng Việt khi cần.
 *
 * Đề tiếng Nga lấy từ trường `instructionRu` / `promptRu` của dữ liệu; không có thì dịch theo bảng đề chuẩn
 * dưới đây (lời đề quen thuộc của bài thi ТРКИ, tự soạn). Câu không khớp mẫu nào thì chỉ hiện tiếng Việt.
 */
import { useEffect, useState } from 'preact/hooks';

export type TaskMode = 'vi' | 'bi' | 'ru';

/** Kiểu hiển thị theo cấp, chưa tính nút bật «Đề bằng tiếng Nga» của A2. */
export function taskModeOf(level: string | undefined): TaskMode {
  if (level === 'a0' || level === 'a1') return 'vi';
  if (level === 'a2') return 'bi';
  if (level && /^[bc][12]$/.test(level)) return 'ru';
  return 'vi';
}

/* ---------------- Nút «Đề bằng tiếng Nga» của A2 (localStorage, không phải dữ liệu cá nhân) ---------------- */

const KEY = 'htn-ru-tasks';
let ruOnly: boolean | null = null;
const listeners = new Set<() => void>();

export function ruTasksOn(): boolean {
  if (ruOnly === null) {
    try {
      ruOnly = localStorage.getItem(KEY) === '1';
    } catch {
      ruOnly = false;
    }
  }
  return ruOnly;
}

export function setRuTasks(on: boolean): void {
  ruOnly = on;
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    /* chỉ nhớ trong phiên này */
  }
  listeners.forEach((l) => l());
}

/** Chỉ dùng trong test. */
export function resetRuTasksCache(): void {
  ruOnly = null;
}

export function useRuTasks(): boolean {
  const [v, setV] = useState(ruTasksOn);
  useEffect(() => {
    const l = () => setV(ruTasksOn());
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return v;
}

/** Kiểu hiển thị thực tế: A2 bật «Đề bằng tiếng Nga» thì như B1. */
export function effectiveMode(level: string | undefined, ruOn: boolean): TaskMode {
  const m = taskModeOf(level);
  return m === 'bi' && ruOn ? 'ru' : m;
}

/* ---------------- Bảng đề chuẩn Việt → Nga ---------------- */

const CHOOSE_ANSWER = 'Вы́берите пра́вильный отве́т.';
const CHOOSE_FORM = 'Вы́берите пра́вильную фо́рму.';
const WRITE_FORM = 'Напиши́те сло́во в ну́жной фо́рме.';
const WRITE_VERB = 'Напиши́те глаго́л в ну́жной фо́рме.';
const WRITE_PAST = 'Напиши́те глаго́л в проше́дшем вре́мени.';
const MATCH = 'Соедини́те па́ры.';
const MATCH_MEANING = 'Соедини́те слова́ с их значе́нием.';
const LISTEN_CHOOSE = 'Прослу́шайте и вы́берите пра́вильный отве́т.';
const LISTEN_WRITE = 'Прослу́шайте и запиши́те.';
const FIX = 'Найди́те оши́бку и испра́вьте её.';
const SENTENCE = 'Вы́берите пра́вильное предложе́ние.';
const TF = 'Прочита́йте текст. Вы́берите: ве́рно, неве́рно и́ли в те́ксте нет информа́ции.';

/** Thứ tự quan trọng: mẫu cụ thể trước, mẫu chung sau. So khớp với đề đã bỏ khoảng trắng thừa. */
export const INSTRUCTION_RU: readonly [RegExp, string][] = [
  [/Bấm vào (từ|từ dùng) sai rồi sửa lại\.$/, FIX],
  [/^Bấm vào nguyên âm được nhấn( trong mỗi từ)?\.$/, 'Отме́тьте уда́рный гла́сный в ка́ждом сло́ве.'],
  [/^Dịch sang tiếng Nga\./, 'Переведи́те на ру́сский язы́к.'],
  [/^Đọc (và|đoạn văn và) chọn Đúng, Sai hoặc Không có thông tin\.$/, TF],
  [/^Đọc lại .+ và chọn đáp án đúng\.$/, 'Прочита́йте текст ещё раз и вы́берите пра́вильный отве́т.'],
  [/^Nghe (lại câu )?và chọn đáp án đúng\.$/, LISTEN_CHOOSE],
  [/^Nghe và chọn câu trả lời phù hợp\.$/, 'Прослу́шайте и вы́берите подходя́щий отве́т.'],
  [/^Nghe và chọn từ (bạn nghe thấy|đúng)/, 'Прослу́шайте и вы́берите сло́во, кото́рое вы слы́шите.'],
  [/^Nghe và chọn nghĩa đúng\.$/, 'Прослу́шайте и вы́берите пра́вильное значе́ние.'],
  [/^Nghe và (viết|chép)/, LISTEN_WRITE],
  [/^Nối câu tiếng Nga với nghĩa tiếng Việt\.$/, 'Соедини́те фра́зы с их перево́дом.'],
  [/^Nối động từ НСВ với cặp СВ/, 'Соедини́те глаго́лы несоверше́нного и соверше́нного ви́да.'],
  [/^Nối (các )?(tính )?từ trái nghĩa\.$/, 'Соедини́те анто́нимы.'],
  [/^Nối .+ với nghĩa\.$/, MATCH_MEANING],
  [/^Nối /, MATCH],
  [/^Chọn từ trang trọng\./, 'Вы́берите сло́во официа́льного сти́ля.'],
  [
    /^Chọn câu phù hợp nhất cho thư trang trọng\./,
    'Вы́берите фра́зу, кото́рая лу́чше всего́ подхо́дит для официа́льного письма́.',
  ],
  [/^Chọn cách kết thư đúng\./, 'Вы́берите пра́вильную фо́рму оконча́ния письма́.'],
  [/^Viết lại cho trang trọng\./, 'Перепиши́те в официа́льном сти́ле.'],
  [/^Sắp xếp các phần của lá thư/, 'Расположи́те ча́сти письма́ в пра́вильном поря́дке.'],
  [/^Chọn câu kết đúng\./, 'Вы́берите пра́вильную заключи́тельную фра́зу.'],
  [/^Chọn câu trả lời tự nhiên\./, 'Вы́берите есте́ственный отве́т.'],
  [
    /^Sắp xếp thành câu mở đầu bản tin/,
    'Соста́вьте пе́рвое предложе́ние новостно́го сообще́ния (но́вое — в конце́).',
  ],
  [/^Sắp xếp thành câu báo tin mới\./, 'Соста́вьте предложе́ние, кото́рое сообща́ет но́вость.'],
  [/^Chọn trật tự đúng\./, 'Вы́берите пра́вильный поря́док слов.'],
  [/^Chọn từ nối (phù hợp|đúng)\./, 'Вы́берите подходя́щее свя́зующее сло́во.'],
  [
    /^Sắp xếp các câu thành một đoạn nêu ý kiến/,
    'Соста́вьте из предложе́ний текст, в кото́ром выска́зывается мне́ние.',
  ],
  [/^Sắp xếp các từ thành câu hỏi\.$/, 'Соста́вьте вопро́с из слов.'],
  [/^Sắp xếp các từ thành câu/, 'Соста́вьте предложе́ние из слов.'],
  [
    /^Sắp xếp các câu thành đoạn hội thoại|^Sắp xếp các câu theo đúng thứ tự trong hội thoại/,
    'Расположи́те ре́плики в пра́вильном поря́дке.',
  ],
  [/^Sắp xếp các câu thành đoạn văn/, 'Соста́вьте текст из предложе́ний.'],
  [/^Sắp xếp các chỉ dẫn/, 'Расположи́те указа́ния в пра́вильном поря́дке.'],
  [/^Sắp xếp các câu theo thứ tự/, 'Расположи́те предложе́ния в пра́вильном поря́дке.'],
  [/^Sắp xếp các sự việc theo đúng thứ tự/, 'Расположи́те собы́тия в том поря́дке, как в те́ксте.'],
  [/^Viết đoạn ngắn theo gợi ý|^Viết theo gợi ý\.$/, 'Напиши́те текст по пла́ну.'],
  [/^Chọn thể (động từ )?(phù hợp|đúng)/, 'Вы́берите глаго́л ну́жного ви́да.'],
  [/^Chọn TẤT CẢ các đáp án đúng\.$/, 'Вы́берите все пра́вильные отве́ты.'],
  [/^Chọn đáp án đúng theo truyện\.$/, 'Вы́берите пра́вильный отве́т по те́ксту.'],
  [/^Chọn (đáp án|câu trả lời) đúng\.$/, CHOOSE_ANSWER],
  [/^Chọn câu trả lời phù hợp\.$|^Chọn câu hỏi phù hợp\.$/, 'Вы́берите подходя́щую ре́плику.'],
  [/^Chọn câu phù hợp\.$/, 'Вы́берите подходя́щую фра́зу.'],
  [/^Chọn câu (đúng|dịch đúng|tự nhiên nhất)/, SENTENCE],
  [/^Chọn cách nói đúng\.$/, 'Вы́берите пра́вильный вариа́нт.'],
  [/^Chọn cách đọc đúng\.$/, 'Вы́берите пра́вильное произноше́ние.'],
  [/^Chọn cách viết đúng\.$/, 'Вы́берите пра́вильное написа́ние.'],
  [/^Chọn kiểu ngữ điệu đúng\.$/, 'Вы́берите тип интона́ции.'],
  [/^Chọn động từ đúng\.$/, 'Вы́берите пра́вильный глаго́л.'],
  [/^Chọn liên từ/, 'Вы́берите пра́вильный сою́з.'],
  [/^Chọn câu lịch sự nhất\.$/, 'Вы́берите са́мую ве́жливую фра́зу.'],
  [/^Chuyển lời nhờ sang gián tiếp\.$/, 'Переда́йте про́сьбу ко́свенной ре́чью.'],
  [/^Chọn giới từ/, 'Вы́берите пра́вильный предло́г.'],
  [/^Chọn (từ để hỏi|từ hỏi)/, 'Вы́берите вопроси́тельное сло́во.'],
  [/^Chọn đại từ/, 'Вы́берите пра́вильное местоиме́ние.'],
  [/^Chọn trạng từ/, 'Вы́берите подходя́щее наре́чие.'],
  [/^Chọn số/, 'Вы́берите пра́вильное число́.'],
  [/^Chọn dạng mệnh lệnh/, 'Вы́берите пра́вильную фо́рму повели́тельного наклоне́ния.'],
  [/^Chọn (từ đúng|từ phù hợp)/, 'Вы́берите подходя́щее сло́во.'],
  [/^(Ôn tập A1: )?[Cc]họn dạng đúng/, CHOOSE_FORM],
  [/^Một bạn NAM nói|^Hỏi một bạn NỮ/, CHOOSE_FORM],
  [/^Gõ từ còn thiếu\./, 'Впиши́те пропу́щенное сло́во.'],
  [/^Biến đổi câu/, 'Измени́те предложе́ние по зада́нию.'],
  [
    /^Viết mệnh lệnh phủ định \(вы\)/,
    'Напиши́те глаго́л в повели́тельном наклоне́нии с отрица́нием (вы).',
  ],
  [/^Viết mệnh lệnh phủ định/, 'Напиши́те глаго́л в повели́тельном наклоне́нии с отрица́нием.'],
  [/^Viết (dạng )?mệnh lệnh \(ты\)/, 'Напиши́те глаго́л в повели́тельном наклоне́нии (ты).'],
  [/^Viết (dạng )?mệnh lệnh \(вы\)/, 'Напиши́те глаго́л в повели́тельном наклоне́нии (вы).'],
  [/^Viết (dạng )?mệnh lệnh/, 'Напиши́те глаго́л в повели́тельном наклоне́нии.'],
  [/^Viết (đúng )?dạng cách 2/, 'Напиши́те сло́во в роди́тельном падеже́.'],
  [/^Viết (đúng )?dạng cách 4/, 'Напиши́те сло́во в вини́тельном падеже́.'],
  [/^Viết (đúng )?dạng cách 6/, 'Напиши́те сло́во в предло́жном падеже́.'],
  [/^Viết số trong ngoặc/, 'Напиши́те число́ в ну́жной фо́рме.'],
  [/^Viết danh từ ở dạng đúng/, 'Напиши́те существи́тельное в ну́жной фо́рме.'],
  [/^Viết động từ ở dạng đúng/, WRITE_VERB],
  [/^Viết dạng số nhiều/, 'Напиши́те фо́рму мно́жественного числа́.'],
  [/quá khứ/, WRITE_PAST],
  [
    /^Chia động từ ở thì hiện tại\.$|^Viết đúng dạng hiện tại/,
    'Напиши́те глаго́л в настоя́щем вре́мени.',
  ],
  [/^Chia động từ|của động từ trong ngoặc/, WRITE_VERB],
  [/^Viết đúng dạng tính từ/, 'Напиши́те прилага́тельное в ну́жной фо́рме.'],
  [/^(Ôn tập A1: )?[Vv]iết (đúng dạng|dạng đúng)|^Viết dạng/, WRITE_FORM],
];

export function instructionRu(vi: string): string | undefined {
  const t = vi.replace(/\s+/g, ' ').trim();
  return INSTRUCTION_RU.find(([re]) => re.test(t))?.[1];
}

/* ---------------- Câu hỏi test xếp lớp theo mẫu ---------------- */

/** Mẫu câu hỏi lặp lại trong ngân hàng xếp lớp. Câu khác có `promptRu` riêng trong dữ liệu. */
export function placementPromptRu(vi: string): string | undefined {
  let m = /^Từ «(.+)» nghĩa là gì\?$/.exec(vi);
  if (m) return `Что зна́чит сло́во «${m[1]}»?`;
  m = /^Chọn từ đúng: «(.+)»$/.exec(vi);
  if (m) return `Вы́берите пра́вильный вариа́нт: «${m[1]}»`;
  if (vi === 'Câu bạn vừa nghe có nghĩa là gì?') return 'Что зна́чит фра́за, кото́рую вы слы́шали?';
  if (vi === 'Bạn nghe thấy từ nào?') return 'Како́е сло́во вы слы́шали?';
  return undefined;
}

/* ---------------- Câu hỏi lặp lại trong bài tập ---------------- */

const PROMPT_RU: [RegExp, string][] = [
  [/^Câu nào đúng\?$/, 'Како́й вариа́нт пра́вильный?'],
  [/^Câu nào đúng chuẩn\?$/, 'Како́й вариа́нт соотве́тствует но́рме?'],
  [/^Đây là kiểu câu gì\?$/, 'Како́й э́то тип предложе́ния?'],
  [/^Bạn nghe thấy từ nào\?$/, 'Како́е сло́во вы слы́шали?'],
  [/^Bạn nghe thấy dạng nào\?$/, 'Каку́ю фо́рму вы слы́шали?'],
  [/^Câu này nghĩa là gì\?$/, 'Что зна́чит э́то предложе́ние?'],
];

/** Câu hỏi bằng tiếng Nga cho các câu hỏi lặp lại; câu khác dùng `promptRu` trong dữ liệu. */
export function promptRuOf(vi: string): string | undefined {
  const t = vi.replace(/\s+/g, ' ').trim();
  return PROMPT_RU.find(([re]) => re.test(t))?.[1];
}
