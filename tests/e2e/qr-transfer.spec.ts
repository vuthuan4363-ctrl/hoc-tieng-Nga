/**
 * Chuyển tiến độ bằng chuỗi nhiều mã QR và quét trong app.
 * Camera và BarcodeDetector được giả lập: camera là một canvas, bộ dò trả lần lượt nội dung các mã
 * (lộn thứ tự, có trùng) như khi người dùng hướng camera vào màn hình máy kia.
 */
import { splitTransfer } from '../../src/lib/storage/qrchunks';
import { expect, gotoApp, test } from './fixtures';

test('tiến độ lớn: tạo chuỗi nhiều mã QR, máy nhận quét trong app rồi khôi phục', async ({
  page,
}) => {
  await gotoApp(page, '/');
  // 400 thẻ ôn tập để mã chuyển máy vượt cỡ một QR.
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((res, rej) => {
      const r = indexedDB.open('hoc-tieng-nga');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const tx = db.transaction('cards', 'readwrite');
    const now = Date.now();
    for (let i = 0; i < 400; i++)
      tx.objectStore('cards').put({
        id: `w:test${i}:ru-vi`,
        kind: 'word',
        ref: `test${i}`,
        direction: 'ru-vi',
        unitId: 'a0-01',
        fsrs: {
          due: now + i * 3_600_000,
          stability: (i * 7919) % 97,
          difficulty: ((i * 104729) % 1000) / 100,
          elapsed_days: i % 13,
          scheduled_days: i % 29,
          learning_steps: 0,
          reps: i % 9,
          lapses: i % 3,
          state: 2,
          last_review: now - i * 60_000,
        },
        createdAt: now - i * 1000,
        suspended: false,
      });
    await new Promise((res) => (tx.oncomplete = res));
    db.close();
  });
  await gotoApp(page, '/settings');
  await page.getByRole('button', { name: 'Tạo mã chuyển máy' }).click();
  await expect(page.getByText(/Tiến độ cần \d+ mã QR/)).toBeVisible();
  await expect(page.getByRole('img', { name: /Mã QR số 1 trên \d+/ })).toBeVisible();
  // Tự chuyển sang mã 2.
  await expect(page.getByRole('img', { name: /Mã QR số 2 trên/ })).toBeVisible({ timeout: 5000 });
  const code = await page.locator('#transfer-out').inputValue();
  const parts = splitTransfer(code);
  expect(parts.length).toBeGreaterThan(1);

  // Máy nhận: xoá dữ liệu, giả lập camera và bộ dò QR.
  await page.getByRole('button', { name: 'Xoá toàn bộ dữ liệu…' }).click();
  await page.getByRole('button', { name: 'Có, xoá hết' }).click();
  const order = [...parts.slice(1), parts[1]!, parts[0]!]; // lộn thứ tự, có một mã trùng
  await page.addInitScript((seq: string[]) => {
    let k = 0;
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    navigator.mediaDevices.getUserMedia = async () => {
      const ctx = canvas.getContext('2d')!;
      ctx.fillRect(0, 0, 320, 240);
      return canvas.captureStream(5);
    };
    (window as unknown as Record<string, unknown>).BarcodeDetector = class {
      static async getSupportedFormats() {
        return ['qr_code'];
      }
      async detect() {
        return k < seq.length ? [{ rawValue: seq[k++] }] : [];
      }
    };
  }, order);
  await page.reload();
  await gotoApp(page, '/settings');
  await page.getByRole('button', { name: 'Quét mã QR từ máy kia' }).click();
  await expect(page.getByText('400 thẻ ôn')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Thay thế và khôi phục' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đã khôi phục' })).toBeVisible();
  const n = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((res) => {
      const r = indexedDB.open('hoc-tieng-nga');
      r.onsuccess = () => res(r.result);
    });
    const c = await new Promise<number>((res) => {
      const q = db.transaction('cards').objectStore('cards').count();
      q.onsuccess = () => res(q.result);
    });
    db.close();
    return c;
  });
  expect(n).toBe(400);
});
