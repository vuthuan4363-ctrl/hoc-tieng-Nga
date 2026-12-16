/** Tải trang theo yêu cầu (chia code theo route) mà không cần thư viện router. */
import type { ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { ErrorState, Loading } from '../components/ui';

export function lazyPage<P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
): ComponentType<P> {
  let cached: ComponentType<P> | null = null;
  return function LazyPage(props: P) {
    const [C, setC] = useState<ComponentType<P> | null>(() => cached);
    const [err, setErr] = useState(false);
    const [n, setN] = useState(0);
    useEffect(() => {
      if (cached) return;
      let alive = true;
      load().then(
        (m) => {
          cached = m.default;
          if (alive) setC(() => m.default);
        },
        () => alive && setErr(true),
      );
      return () => {
        alive = false;
      };
    }, [n]);
    if (C) return <C {...props} />;
    if (err)
      return (
        <ErrorState
          onRetry={() => {
            setErr(false);
            setN((x) => x + 1);
          }}
        />
      );
    return <Loading />;
  };
}
