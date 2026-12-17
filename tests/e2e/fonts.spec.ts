/**
 * Dấu trọng âm (U+0301) phải nằm đúng trên nguyên âm ở cả tiêu đề (Montserrat) và nội dung
 * (Manrope; chữ Kirin rơi xuống Montserrat vì Manrope không có U+0301). Xem DECISIONS mục 30.
 *
 * 1. Phân tích điểm ảnh của từng nguyên âm có dấu, chụp từ DOM với đúng font của trang: dấu phải nằm
 *    phía trên nguyên âm, tâm dấu nằm trong bề ngang của nó, và dấu không làm chữ rộng ra. Font không
 *    neo dấu thì dấu bị đẩy sang phải (lỗi cũ của Manrope). Canvas không dùng được: nó đặt dấu khác DOM.
 * 2. So ảnh chụp mẫu chữ (tiêu đề + nội dung) với ảnh chuẩn đã duyệt bằng mắt.
 */
import { expect, gotoApp, test } from './fixtures';

const VOWELS = 'аеиоуыэюяАЕИОУЫЭЮЯ';

/** Hộp bao phần mực (điểm ảnh tối) của ảnh PNG; `minus` = chỉ lấy điểm không có trong ảnh kia. */
interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  n: number;
}

test('dấu trọng âm nằm trên nguyên âm ở font tiêu đề và font nội dung', async ({ page }) => {
  await gotoApp(page, '/');
  await page.evaluate(() => {
    document.body.innerHTML = '<div id="probe"></div>';
  });
  const probe = page.locator('#probe');
  const fonts = [
    ['tiêu đề 700', 'var(--font-head)', 700],
    ['tiêu đề 800', 'var(--font-head)', 800],
    ['nội dung 400', 'var(--font-sans)', 400],
    ['nội dung 600', 'var(--font-sans)', 600],
  ] as const;
  const bad: string[] = [];
  for (const [label, family, weight] of fonts)
    for (const v of VOWELS) {
      const shot = async (text: string) => {
        await page.evaluate(
          ([t, f, w]) => {
            const el = document.getElementById('probe')!;
            el.setAttribute(
              'style',
              `display:inline-block;padding:24px;background:#fff;color:#000;` +
                `font-family:${f};font-weight:${w};font-size:64px;line-height:1.6`,
            );
            el.textContent = t;
            return document.fonts.ready;
          },
          [text, family, String(weight)] as const,
        );
        return (await probe.screenshot()).toString('base64');
      };
      const plain = await shot(v);
      const marked = await shot(`${v}\u0301`);
      // Giải mã PNG trong trình duyệt, lấy hộp bao của nguyên âm và của riêng dấu (điểm có ở ảnh
      // có dấu nhưng không có ở ảnh không dấu).
      const r = await page.evaluate(
        async ([a, b]) => {
          const pixels = async (s: string) => {
            const bm = await createImageBitmap(
              await (await fetch(`data:image/png;base64,${s}`)).blob(),
            );
            const c = new OffscreenCanvas(bm.width, bm.height);
            const ctx = c.getContext('2d')!;
            ctx.drawImage(bm, 0, 0);
            return {
              w: bm.width,
              h: bm.height,
              d: ctx.getImageData(0, 0, bm.width, bm.height).data,
            };
          };
          const A = await pixels(a);
          const B = await pixels(b);
          const ink = (img: typeof A, x: number, y: number) =>
            x < img.w && y < img.h && img.d[(y * img.w + x) * 4]! < 128;
          const box = (f: (x: number, y: number) => boolean) => {
            const o = { x0: 1e9, x1: -1, y0: 1e9, y1: -1, n: 0 };
            for (let y = 0; y < B.h; y++)
              for (let x = 0; x < B.w; x++)
                if (f(x, y)) {
                  o.n++;
                  o.x0 = Math.min(o.x0, x);
                  o.x1 = Math.max(o.x1, x);
                  o.y0 = Math.min(o.y0, y);
                  o.y1 = Math.max(o.y1, y);
                }
            return o;
          };
          return {
            widthChanged: A.w !== B.w,
            base: box((x, y) => ink(A, x, y)),
            mark: box((x, y) => ink(B, x, y) && !ink(A, x, y)),
          };
        },
        [plain, marked] as const,
      );
      const { base, mark } = r as { widthChanged: boolean; base: Box; mark: Box };
      const where = `${label} «${v}\u0301»`;
      if (r.widthChanged)
        bad.push(`${where}: dấu làm chữ rộng ra (dấu không được neo vào nguyên âm)`);
      else if (mark.n < 20) bad.push(`${where}: không thấy dấu`);
      else {
        const cx = (mark.x0 + mark.x1) / 2;
        if (mark.y1 > base.y0 + 2) bad.push(`${where}: dấu không nằm phía trên nguyên âm`);
        if (cx < base.x0 || cx > base.x1)
          bad.push(`${where}: dấu lệch ngang (chữ ${base.x0}…${base.x1}, tâm dấu ${cx})`);
      }
    }
  expect(bad).toEqual([]);
});

test('ảnh chụp mẫu chữ có dấu trọng âm (tiêu đề và nội dung)', async ({ page }) => {
  await gotoApp(page, '/');
  await page.evaluate(() => {
    const main = document.querySelector('main')!;
    main.innerHTML = `
      <section id="specimen" lang="ru" style="width:340px;padding:16px;background:var(--card);color:var(--ink)">
        <h1>Моя́ семья́</h1>
        <h2>А́нна и Ю́рий</h2>
        <p style="font-size:20px;margin:0">А́нна, моя́ семья́, твоя́ ю́бка.</p>
        <p style="font-size:20px;font-weight:600;margin:0">Э́то её брат. Ты́ сего́дня до́ма?</p>
        <p style="font-size:16px;margin:0">О́льга, И́ра, У́лица, Ы́, мы́ло, люби́ть.</p>
      </section>`;
  });
  // document.fonts.ready có thể xong trước khi font mới (do nội dung vừa chèn) bắt đầu tải: nạp tường minh.
  await page.evaluate(async () => {
    const sample = 'Моя́ семья́ А́нна Ю́рий её Ты́ люби́ть Aa';
    const loads = ['700 32px', '400 20px', '600 20px', '400 16px'].flatMap((f) => [
      document.fonts.load(`${f} Montserrat`, sample),
      document.fonts.load(`${f} Manrope`, sample),
    ]);
    await Promise.all(loads);
    await document.fonts.ready;
  });
  try {
    await expect(page.locator('#specimen')).toHaveScreenshot('stress-specimen.png', {
      maxDiffPixelRatio: 0.02,
    });
  } catch (e) {
    // TẠM: in ảnh thực tế trên CI ra log để so sánh (artifact không tải được từ môi trường phát triển).
    if (process.env.CI) {
      const buf = await page.locator('#specimen').screenshot();
      console.log(
        `SPECIMEN-${test.info().project.name}-BEGIN${buf.toString('base64')}SPECIMEN-END`,
      );
    }
    throw e;
  }
});
