/** Hiện lần lượt từng mã QR của một chuỗi (tự chuyển, có nút dừng và chuyển tay). */
import qrcode from 'qrcode-generator';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { Button } from '../../components/ui';
import p from '../pages.module.css';

export function qrSvg(text: string): string {
  const qr = qrcode(0, 'L');
  qr.addData(text, 'Byte');
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
}

export function QrSequence({ parts }: { parts: string[] }) {
  const svgs = useMemo(() => parts.map(qrSvg), [parts]);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || svgs.length < 2) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % svgs.length), 1500);
    return () => window.clearInterval(t);
  }, [auto, svgs.length]);
  return (
    <div class="stack">
      <div
        class={p.qr}
        role="img"
        aria-label={`Mã QR số ${i + 1} trên ${svgs.length}`}
        data-part={i + 1}
        dangerouslySetInnerHTML={{ __html: svgs[i]! }}
      />
      <p class={p.sub}>
        Mã {i + 1}/{svgs.length}. Trên máy kia, vào Cài đặt → «Quét mã QR» và giữ camera hướng vào
        đây cho tới khi nhận đủ {svgs.length} mã (thứ tự nào cũng được).
      </p>
      <div class="row">
        <Button small onClick={() => setI((x) => (x - 1 + svgs.length) % svgs.length)}>
          ‹ Mã trước
        </Button>
        <Button small aria-pressed={!auto} onClick={() => setAuto((a) => !a)}>
          {auto ? 'Dừng tự chuyển' : 'Tự chuyển'}
        </Button>
        <Button small onClick={() => setI((x) => (x + 1) % svgs.length)}>
          Mã sau ›
        </Button>
      </div>
    </div>
  );
}
