/**
 * Gợi ý phát âm sau khi ghi âm (thử nghiệm): máy nghe được gì, từ nào khớp câu mẫu, từ nào nghe
 * chưa rõ. Chỉ là gợi ý: không chấm điểm, không tính vào kết quả bài học.
 */
import type { SpeechHint as Hint } from '../../lib/asr/score';
import s from './Asr.module.css';

export type HintState =
  | { status: 'working' }
  | { status: 'done'; hint: Hint | null; heard: string }
  | { status: 'error'; message: string };

const VERDICT: Record<Hint['verdict'], string> = {
  match: 'Máy nghe khớp tất cả các từ trong câu mẫu.',
  partial:
    'Những từ gạch sóng là chỗ máy nghe chưa rõ: hãy nghe lại mẫu, chú ý các từ đó rồi thử lại.',
  unsure: 'Máy chưa nghe rõ. Hãy nói to, rõ, để micro gần hơn rồi thử lại.',
};

export function SpeechHint({ state }: { state: HintState }) {
  return (
    <div class={s.hint} role="status" aria-live="polite">
      <p class={s.head}>
        <span class={s.badge}>Thử nghiệm</span> Gợi ý của máy
      </p>
      {state.status === 'working' && <p class={s.heard}>Máy đang nghe bản ghi âm của bạn…</p>}
      {state.status === 'error' && <p class={s.heard}>{state.message}</p>}
      {state.status === 'done' && (
        <>
          <p class={s.heard}>
            Máy nghe được:{' '}
            {state.heard ? (
              <span lang="ru">«{state.heard}»</span>
            ) : (
              <span>(không nghe ra từ nào)</span>
            )}
          </p>
          {state.hint && (
            <>
              <p class={s.words} lang="ru" aria-label="So với câu mẫu">
                {state.hint.words.map((w, i) => (
                  <span key={i} class={w.mark === 'ok' ? s.ok : s.unclear}>
                    {w.text}
                    <span class="visually-hidden" lang="vi">
                      {w.mark === 'ok' ? ' (khớp)' : ' (nghe chưa rõ)'}
                    </span>
                  </span>
                ))}
              </p>
              <p class={s.heard}>{VERDICT[state.hint.verdict]}</p>
            </>
          )}
        </>
      )}
      <p class={s.note}>
        Máy có thể nghe nhầm, nhất là với giọng chưa quen. Đây chỉ là gợi ý, không phải điểm, và
        không tính vào kết quả bài học. Âm thanh được xử lý ngay trên máy bạn.
      </p>
    </div>
  );
}
