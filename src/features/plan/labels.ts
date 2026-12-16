/** Nhãn tiếng Việt dùng chung cho onboarding, mục tiêu và lộ trình. */
import type { Level } from '../../../content/schema';
import type {
  LearningPurpose,
  PlacementSkill,
  SelfAssessment,
  SkillPriority,
  TorflExam,
} from '../../lib/planner/types';

export const LV = (l: Level) => l.toUpperCase();

export const PURPOSES: [LearningPurpose, string, string][] = [
  ['study-abroad', 'Du học Nga', 'Học dự bị, đại học, sau đại học ở Nga'],
  ['torfl', 'Thi chứng chỉ ТРКИ', 'Элемента́рный, Ба́зовый, ТРКИ-1…4'],
  ['travel', 'Giao tiếp, du lịch', 'Chào hỏi, mua sắm, hỏi đường'],
  ['work', 'Công việc', 'Làm việc với đối tác, đồng nghiệp người Nga'],
  ['hobby', 'Sở thích', 'Văn hoá, văn học, phim ảnh, âm nhạc'],
];

export const SELF: [SelfAssessment, string, string][] = [
  ['no-cyrillic', 'Tôi chưa biết chữ Kirin', 'Bắt đầu từ bảng chữ cái — không cần làm test.'],
  ['can-read', 'Tôi biết đọc chữ', 'Đọc được chữ Kirin nhưng chưa học ngữ pháp.'],
  ['some', 'Tôi đã học một ít', 'Biết chào hỏi, giới thiệu, vài trăm từ.'],
  ['long', 'Tôi đã học lâu', 'Học hơn một năm hoặc đã thi ТРКИ.'],
];

export const SKILL_VI: Record<PlacementSkill, string> = {
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  reading: 'Đọc',
  listening: 'Nghe',
};

export const EXAMS: [TorflExam, string][] = [
  ['tea', 'ТЭУ (A1)'],
  ['tba', 'ТБУ (A2)'],
  ['torfl-1', 'ТРКИ-1 (B1)'],
  ['torfl-2', 'ТРКИ-2 (B2)'],
  ['torfl-3', 'ТРКИ-3 (C1)'],
  ['torfl-4', 'ТРКИ-4 (C2)'],
];

export const PRIORITIES: [SkillPriority, string][] = [
  ['balanced', 'Cân bằng'],
  ['speaking-listening', 'Nghe nói'],
  ['reading-writing', 'Đọc viết'],
  ['exam', 'Luyện thi'],
];
