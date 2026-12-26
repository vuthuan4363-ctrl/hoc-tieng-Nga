/** Hiển thị lại câu đã làm ở trang kết quả «thi như thật» (logic thuần, có unit test). */
import type { Exercise } from '../../../content/schema';
import type { Outcome } from '../exercises/shared';

const TF_LABEL: Record<string, string> = {
  true: 'Đúng',
  false: 'Sai',
  ni: 'Không có thông tin',
};

/** Nhãn đúng/sai/không có thông tin của một câu đọc hiểu. */
export const tfLabel = (v: string | undefined) => (v ? (TF_LABEL[v] ?? v) : '—');

/** Một dòng ngắn để nhận ra câu: đề trắc nghiệm, câu có chỗ trống, đầu văn bản đọc… */
export function itemLabel(ex: Exercise): string {
  switch (ex.type) {
    case 'mcq':
    case 'listen-choose':
    case 'writing':
      return ex.prompt;
    case 'gap':
    case 'inflect':
      return ex.text.replace(/\s*\[\[\d+\]\]\s*/g, (m) => (/^\s/.test(m) ? ' … ' : '… ')).trim();
    case 'reading-tf': {
      const first = ex.text.split(/(?<=[.!?])\s/)[0] ?? ex.text;
      return first.length > 70 ? `${first.slice(0, 70).trimEnd()}…` : first;
    }
    case 'dictation':
      return 'Nghe và chép lại';
    default:
      return ex.instruction;
  }
}

/** Đáp án đúng của câu (khi người học chưa trả lời thì không có Outcome để lấy). */
export function expectedOf(ex: Exercise): string {
  switch (ex.type) {
    case 'mcq':
    case 'listen-choose':
      return ex.options
        .filter((o) => o.correct)
        .map((o) => o.text)
        .join(' | ');
    case 'gap':
    case 'inflect':
      return ex.gaps.map((g) => g.answers[0]).join(' | ');
    case 'dictation':
      return ex.answers[0] ?? '';
    case 'reading-tf':
      return ex.statements.map((s) => s.answer).join(',');
    default:
      return '';
  }
}

/** Câu chưa trả lời: tính là sai, câu trả lời trống. */
export function unanswered(ex: Exercise): Outcome {
  return {
    score: 0,
    verdict: 'wrong',
    answer: '',
    expected: expectedOf(ex),
    explanation: 'Chưa trả lời.',
  };
}

/** Điểm phần trăm của một phần: câu chưa trả lời tính 0. */
export function sectionPercent(outcomes: (Outcome | null)[]): number {
  if (!outcomes.length) return 0;
  const sum = outcomes.reduce((a, o) => a + (o?.score ?? 0), 0);
  return Math.round((sum / outcomes.length) * 100);
}
