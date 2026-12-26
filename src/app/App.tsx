import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { WordPopup } from '../components/WordPopup';
import { loadHumanAudio } from '../lib/audio';
import { ErrorState, Loading } from '../components/ui';
import { t } from '../lib/i18n';
import { listenInstallPrompt } from '../lib/install';
import { addStudySeconds } from '../lib/progress';
import { pageview } from '../lib/analytics';
import type { ProgressStore } from '../lib/storage/types';
import { StoreContext, initStore, loadSettings, storageIsPersistent } from '../lib/store';
import { Layout } from './Layout';
import { ROUTE_TITLES, renderRoute } from './routes';
import { useRoute } from './router';

/** Đếm thời gian học thật: chỉ khi tab đang hiển thị và có thao tác trong 2 phút gần nhất. */
function useStudyTimer(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let lastInput = Date.now();
    let pending = 0;
    const mark = () => (lastInput = Date.now());
    const evs = ['pointerdown', 'keydown', 'scroll', 'input'] as const;
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true, capture: true }));
    const tick = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastInput < 120_000) pending += 5;
      if (pending >= 30) {
        void addStudySeconds(pending);
        pending = 0;
      }
    }, 5000);
    const flush = () => {
      if (document.visibilityState === 'hidden' && pending > 0) {
        void addStudySeconds(pending);
        pending = 0;
      }
    };
    document.addEventListener('visibilitychange', flush);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, mark, { capture: true }));
      window.clearInterval(tick);
      document.removeEventListener('visibilitychange', flush);
    };
  }, [enabled]);
}

export function App() {
  const route = useRoute();
  const [store, setStore] = useState<ProgressStore | null>(null);
  const [failed, setFailed] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    // Sự kiện cài app của trình duyệt có thể đến rất sớm: bắt ngay, chỉ dùng khi người học bấm «Cài đặt app».
    listenInstallPrompt();
    initStore()
      .then(async (s) => {
        await loadSettings({ startup: true });
        setStore(s);
      })
      .catch(() => setFailed(true));
    // Danh sách bản thu người thật (ưu tiên hơn giọng máy) — đọc sớm để nút nghe phát ngay.
    void loadHumanAudio();
  }, []);

  useStudyTimer(!!store);

  // Đổi trang: cập nhật tiêu đề, cuộn lên đầu và chuyển focus tới nội dung chính (cho trình đọc màn hình).
  const section = route.segments[0] ?? '';
  // Lượt xem trang cho bộ đếm ẩn danh (chỉ gửi khi người học đã đồng ý; đường dẫn đã bỏ query).
  const viewKey = route.segments.join('/');
  useEffect(() => pageview({ segments: viewKey.split('/') }), [viewKey]);
  // useLayoutEffect chạy trước useEffect của trang con, nên trang con có thể đặt tiêu đề chi tiết hơn.
  useLayoutEffect(() => {
    document.title = `${ROUTE_TITLES[section] ?? t('appName')} · ${t('appName')}`;
  }, [section, route.path]);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [route.path]);

  const body = failed ? (
    <ErrorState message="Không khởi tạo được bộ nhớ của trình duyệt." />
  ) : !store ? (
    <Loading />
  ) : (
    <>
      {!storageIsPersistent && (
        <p role="alert" class="muted">
          Trình duyệt đang chặn lưu trữ (có thể do chế độ ẩn danh). Tiến độ sẽ mất khi đóng tab —
          hãy xuất file sao lưu trong Cài đặt.
        </p>
      )}
      {renderRoute(route)}
      <WordPopup />
    </>
  );

  return (
    <StoreContext.Provider value={store}>
      <Layout route={route} mainRef={mainRef} ready={!!store}>
        {body}
      </Layout>
    </StoreContext.Provider>
  );
}
