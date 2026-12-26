/**
 * «Khung» của màn hình bài tập (DESIGN.md mục 3): khi bài tập chạy toàn màn hình, nút chính
 * (Kiểm tra) và thẻ phản hồi được đưa xuống chân màn hình qua portal; khi bài tập nằm trong trang
 * (thư viện dạng bài tập), chúng hiện ngay dưới bài như bình thường.
 */
import { createContext, type ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext } from 'preact/hooks';
import { Button } from '../../components/ui';
import { t } from '../../lib/i18n';

export interface ExerciseChrome {
  /** Chân màn hình toàn màn hình (null = hiện tại chỗ). */
  footer: HTMLElement | null;
  /** Nút «Tiếp tục» trong thẻ phản hồi. */
  onContinue?: () => void;
  continueLabel?: string;
  /**
   * «Thi như thật»: không hiện đúng/sai sau mỗi câu. Nút chính chỉ lưu câu trả lời và sang câu
   * sau; thẻ phản hồi không hiện (đáp án xem ở trang kết quả sau khi nộp phần).
   */
  deferred?: boolean;
  /** Nhãn nút chính thay cho «Kiểm tra». */
  checkLabel?: string;
}

export const ChromeContext = createContext<ExerciseChrome>({ footer: null });

export function useChrome(): ExerciseChrome {
  return useContext(ChromeContext);
}

/** Đưa nội dung xuống chân màn hình bài tập nếu có, ngược lại hiện tại chỗ. */
export function ToFooter({ children }: { children: ComponentChildren }) {
  const { footer } = useChrome();
  return footer ? createPortal(<>{children}</>, footer) : <>{children}</>;
}

/** Nút «Kiểm tra» — nút chính, rộng hết bề ngang ở chân màn hình bài tập. */
export function CheckButton({
  disabled,
  onClick,
  label,
}: {
  disabled?: boolean;
  onClick: () => void;
  label?: string;
}) {
  const { footer, checkLabel } = useChrome();
  return (
    <ToFooter>
      <Button
        variant="primary"
        big={!!footer}
        block={!!footer}
        disabled={disabled}
        onClick={onClick}
        data-hotkey="enter"
      >
        {label ?? checkLabel ?? t('common.check')}
      </Button>
    </ToFooter>
  );
}
