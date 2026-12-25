import { describe, expect, it } from 'vitest';
import {
  explainGap,
  explainMatch,
  MATCH_LABELS,
  matchKind,
  explainParagraphOrder,
  explainSpelling,
  explainStress,
  explainWordOrder,
  sameRight,
} from '../../src/lib/explain';
import { gradeText } from '../../src/lib/grading';

const pairs = [
  { left: 'ма́ма', right: 'mẹ' },
  { left: 'па́па', right: 'bố' },
  { left: 'дом', right: 'nhà' },
];

describe('giải thích khi trả lời sai', () => {
  it('nối cặp: nói nghĩa đúng và mục bị chọn nhầm thuộc về đâu', () => {
    expect(explainMatch(pairs, 0, 1)).toBe('«мама» là «mẹ», không phải «bố». «bố» đi với «папа».');
    expect(sameRight([...pairs, { left: 'жильё', right: 'nhà' }], 2, 3)).toBe(true);
    expect(sameRight(pairs, 0, 1)).toBe(false);
  });

  it('sắp xếp đoạn: chỉ ra câu đặt sai và câu nó nối tiếp', () => {
    const items = ['Утром я встаю.', 'Потом я завтракаю.', 'Вечером я читаю.'];
    const m = explainParagraphOrder(items, [1, 0, 2]);
    expect(m).toHaveLength(2);
    expect(m[0]).toBe(
      'Câu «Потом я завтракаю.» bạn xếp đầu tiên, đúng ra là câu thứ hai — nó nối tiếp câu «Утром я встаю.».',
    );
    expect(m[1]).toContain('đây là câu mở đầu');
    expect(explainParagraphOrder(items, [0, 1, 2])).toEqual([]);
  });

  it('sắp xếp từ: chỉ ra vị trí lệch đầu tiên', () => {
    expect(explainWordOrder(['я', 'студент', 'тоже'], ['я', 'тоже', 'студент'])).toBe(
      'Sau «я» nên là «тоже», bạn đặt «студент».',
    );
    expect(explainWordOrder(['студент', 'я'], ['я', 'студент'])).toBe(
      'Câu nên bắt đầu bằng «я», bạn đặt «студент».',
    );
    const g = gradeText('я студент тоже', ['Я то́же студе́нт.']);
    expect(g.feedback[0]!.message).toContain('Sau «я» nên là «тоже»');
  });

  it('trọng âm: âm tiết đã bấm, âm tiết đúng, lưu ý о đọc [а]', () => {
    const m = explainStress('молоко́', 0);
    expect(m).toContain('bạn nhấn «о» (âm tiết thứ 1)');
    expect(m).toContain('trọng âm đúng ở «о» (âm tiết thứ 3)');
    expect(m).toContain('đọc nhẹ thành [а]');
  });

  it('chính tả: chỉ ra chữ sai và cặp chữ người Việt hay lẫn', () => {
    expect(explainSpelling('мишка', 'мышка')).toBe(
      'Bạn viết «мишка», cần «мышка»: «и» → «ы» ở chữ thứ 2. Lưu ý: ы đọc sâu trong họng, и đọc như «i».',
    );
    expect(explainSpelling('дом', 'кошка')).toBeNull();
    const g = gradeText('мишка', ['мы́шка']);
    expect(g.feedback[0]!.message).toContain('«и» → «ы»');
  });

  it('chỗ trống: nhắc lại dạng cần chia', () => {
    expect(explainGap({ answers: ['кни́гу'], base: 'кни́га', form: 'cách 4' })).toBe(
      'Cần «книга» ở dạng «cách 4»: «книгу».',
    );
    expect(explainGap({ answers: ['да'] })).toBeNull();
  });
});

describe('matchKind: loại bài nối cặp', () => {
  const pairs = (r: string[]) => r.map((right, i) => ({ left: `l${i}`, right }));
  it('dùng trường kind nếu có', () => {
    expect(matchKind({ kind: 'sound', pairs: pairs(['a', 'b', 'c']) })).toBe('sound');
  });
  it('cột phải toàn chữ Nga → pair', () => {
    expect(matchKind({ pairs: pairs(['я', 'ё', 'ю']) })).toBe('pair');
  });
  it('lời hướng dẫn nói âm hoặc cách đọc → sound', () => {
    expect(
      matchKind({ instruction: 'Nối chữ với cách đọc.', pairs: pairs(['s cứng', 'x', 'y']) }),
    ).toBe('sound');
  });
  it('mặc định → meaning, có nhãn cột «Nghĩa»', () => {
    const k = matchKind({ instruction: 'Nối từ với nghĩa.', pairs: pairs(['nhà', 'mẹ', 'bố']) });
    expect(k).toBe('meaning');
    expect(MATCH_LABELS[k].right).toBe('Nghĩa');
    expect(MATCH_LABELS.sound.hint).not.toContain('nghĩa');
    expect(MATCH_LABELS.pair.hint).not.toContain('nghĩa');
  });
});
