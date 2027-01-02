/**
 * «Nghe tốc độ tự nhiên» (DECISIONS mục 77): bài tập của phần này, dùng chung cho giao diện, tìm lại
 * bài tập từ Sổ lỗi sai, kiểm tra nội dung và sinh audio.
 */
import type { Exercise, NaturalListening, Unit, Voice } from '../../content/schema';
import { fastVoice } from '../../content/schema/constants';

export const NATURAL_DICTATION_SUFFIX = '.nat.d';

/** Bài chép chính tả dựng từ `dictation`: nghe bản «nói» bằng giọng đọc nhanh. */
export function naturalDictation(unitId: string, n: NaturalListening): Exercise {
  const voice: Voice = n.dictation.voice ?? n.speakers[0]!.voice;
  return {
    id: `${unitId}${NATURAL_DICTATION_SUFFIX}`,
    type: 'dictation',
    instruction: 'Nghe câu nói nhanh rồi viết lại bằng chữ chuẩn (viết đầy đủ từ bị nuốt âm).',
    instructionRu: 'Послу́шайте бы́струю речь и запиши́те фра́зу по прави́лам орфогра́фии.',
    skill: 'listening',
    explain: n.dictation.explain,
    difficulty: 3,
    reviewed: n.reviewed,
    reviewer: n.reviewer,
    // Khoá audio dùng giọng đọc nhanh (cùng giọng, tăng tốc lúc build).
    audio: { ru: n.dictation.say, voice: fastVoice(voice) as Voice },
    answers: n.dictation.answers,
  } as Exercise;
}

/** Mọi bài tập của phần «Nghe tốc độ tự nhiên»: câu hỏi hiểu rồi chép chính tả. */
export function naturalExercises(u: Pick<Unit, 'id' | 'listening'>): Exercise[] {
  const n = u.listening.natural;
  return n ? [...n.exercises, naturalDictation(u.id, n)] : [];
}
