import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

/** Ghi hoạt động học của tuần trước (thứ Hai, thứ Ba) và một câu sai ngữ pháp vào IndexedDB. */
async function seedLastWeek(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const now = new Date();
    const monday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - ((now.getDay() + 6) % 7) - 7,
    );
    const tue = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 1, 12);
    const db = await new Promise<IDBDatabase>((res, rej) => {
      const r = indexedDB.open('hoc-tieng-nga');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const tx = db.transaction(['activity', 'mistakes'], 'readwrite');
    tx.objectStore('activity').put({
      day: key(monday),
      seconds: 1500,
      xp: 60,
      exercises: 10,
      reviews: 12,
      newWords: 8,
      skills: { grammar: [6, 8], listening: [1, 2] },
    });
    tx.objectStore('activity').put({
      day: key(tue),
      seconds: 600,
      xp: 20,
      exercises: 0,
      reviews: 5,
      newWords: 0,
    });
    tx.objectStore('mistakes').put({
      id: 'a1-03.p05',
      exerciseId: 'a1-03.p05',
      unitId: 'a1-03',
      source: 'unit',
      grammarPoint: 'a1-03.g.adj-agreement',
      lastAnswer: 'новая',
      expected: 'новый',
      explanation: '',
      count: 1,
      firstAt: tue.getTime(),
      lastAt: tue.getTime(),
      fixed: false,
    });
    await new Promise((res, rej) => {
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  });
}

test('báo cáo tuần trước: thẻ ở trang chủ, số liệu, lỗi ngữ pháp, gợi ý', async ({ page }) => {
  await gotoApp(page, '/');
  await expect(page.getByText('Báo cáo tuần trước')).toHaveCount(0);
  await seedLastWeek(page);
  await page.reload();
  const card = page.getByRole('region', { name: 'Báo cáo tuần trước' });
  await expect(card).toContainText('35 phút trong 2 ngày');
  await card.getByRole('link', { name: 'Xem báo cáo' }).click();
  await expect(page.getByRole('heading', { name: 'Báo cáo tuần', level: 1 })).toBeVisible();
  await expect(page.getByText('2/7')).toBeVisible();
  await expect(page.getByText('75% đúng · 8 câu')).toBeVisible();
  await expect(page.getByText('Tính từ', { exact: false }).first()).toBeVisible();
  await expect(page.getByText(/1 câu sai, 1 chưa sửa/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Gợi ý cho tuần tới' })).toContainText(
    '35/140 phút',
  );
  await expectNoSeriousA11y(page, 'report');
  // Đã xem thì thẻ ở trang chủ không hiện nữa.
  await gotoApp(page, '/');
  await expect(page.getByRole('region', { name: 'Báo cáo tuần trước' })).toHaveCount(0);
  // Xem tuần trước nữa: tuần trống.
  await gotoApp(page, '/report');
  await page.getByRole('link', { name: 'Tuần trước' }).click();
  await expect(page.getByText('chưa có buổi học nào')).toBeVisible();
});
