/** Hiển thị một bài tập bất kỳ theo `type` — mọi dạng bài tập được cấu hình bằng dữ liệu. */
import type { Exercise } from '../../../content/schema';
import { SpeedControl } from '../../components/SpeedControl';
import { RuTasksToggle, TaskText } from '../../components/TaskText';
import { instructionRu } from '../../lib/taskLang';
import {
  AspectExercise,
  McqExercise,
  MinimalPairExercise,
  ReadingTfExercise,
} from './ChoiceExercises';
import {
  MatchExercise,
  OrderParagraphExercise,
  OrderWordsExercise,
  StressExercise,
} from './ArrangeExercises';
import { FixErrorExercise, FreeTextExercise, GapExercise, WritingExercise } from './TextExercises';
import type { Outcome } from './shared';
import s from './Exercise.module.css';

export const TYPE_LABELS: Record<Exercise['type'], string> = {
  mcq: 'Trắc nghiệm',
  gap: 'Điền vào chỗ trống',
  inflect: 'Chia đúng dạng',
  match: 'Nối cặp',
  'order-words': 'Sắp xếp từ thành câu',
  'order-paragraph': 'Sắp xếp đoạn văn',
  dictation: 'Nghe và chép chính tả',
  'listen-choose': 'Nghe rồi chọn',
  stress: 'Đánh trọng âm',
  'minimal-pair': 'Phân biệt cặp âm',
  translate: 'Dịch Việt → Nga',
  'fix-error': 'Sửa lỗi sai',
  aspect: 'Chọn thể động từ',
  transform: 'Biến đổi câu',
  'reading-tf': 'Đọc hiểu: Đúng / Sai / Không có thông tin',
  writing: 'Viết theo gợi ý',
};

/** Bài có audio chính (nghe rồi chọn, chính tả…): hiện bộ chọn tốc độ ngay trong bài. */
function hasAudio(ex: Exercise): boolean {
  return 'audio' in ex && !!ex.audio;
}

interface Props {
  ex: Exercise;
  bucket: string;
  onDone: (o: Outcome) => void;
  headingLevel?: 2 | 3;
}

export function ExerciseView({ ex, bucket, onDone, headingLevel = 3 }: Props) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const p = { bucket, onDone };
  let body;
  switch (ex.type) {
    case 'mcq':
    case 'listen-choose':
      body = <McqExercise ex={ex} {...p} />;
      break;
    case 'gap':
    case 'inflect':
      body = <GapExercise ex={ex} {...p} />;
      break;
    case 'match':
      body = <MatchExercise ex={ex} {...p} />;
      break;
    case 'order-words':
      body = <OrderWordsExercise ex={ex} {...p} />;
      break;
    case 'order-paragraph':
      body = <OrderParagraphExercise ex={ex} {...p} />;
      break;
    case 'dictation':
    case 'translate':
    case 'transform':
      body = <FreeTextExercise ex={ex} {...p} />;
      break;
    case 'stress':
      body = <StressExercise ex={ex} {...p} />;
      break;
    case 'minimal-pair':
      body = <MinimalPairExercise ex={ex} {...p} />;
      break;
    case 'fix-error':
      body = <FixErrorExercise ex={ex} {...p} />;
      break;
    case 'aspect':
      body = <AspectExercise ex={ex} {...p} />;
      break;
    case 'reading-tf':
      body = <ReadingTfExercise ex={ex} {...p} />;
      break;
    case 'writing':
      body = <WritingExercise ex={ex} {...p} />;
      break;
  }
  return (
    <article class={s.ex} data-exercise-id={ex.id} data-exercise-type={ex.type}>
      <div class={s.typeRow}>
        <span class={s.typeLabel}>{TYPE_LABELS[ex.type]}</span>
        <RuTasksToggle level={bucket} />
        {hasAudio(ex) && <SpeedControl level={bucket} />}
      </div>
      <TaskText
        vi={ex.instruction}
        ru={ex.instructionRu ?? instructionRu(ex.instruction)}
        level={bucket}
        render={(main, lang) => (
          <H class={s.instruction} lang={lang === 'ru' ? 'ru' : undefined}>
            {main}
          </H>
        )}
      />
      {body}
    </article>
  );
}
