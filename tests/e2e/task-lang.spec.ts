/** Đề bài theo cấp (DECISIONS mục 76): A0–A1 Việt + dòng Nga, A2 song ngữ có nút, B1+ tiếng Nga. */
import {
  expect,
  expectNoSeriousA11y,
  gotoApp,
  gotoUnitPart,
  markUnitsPassed,
  test,
} from './fixtures';

/** Mở khoá mọi Unit A0–A2 (đánh dấu đã đạt) để vào thẳng một phần bất kỳ. */
async function unlockAll(page: import('@playwright/test').Page) {
  await gotoApp(page, '/');
  const units: { id: string; level: string }[] = [];
  for (const [level, n] of [
    ['a0', 6],
    ['a1', 24],
    ['a2', 24],
  ] as const)
    for (let i = 1; i <= n; i++)
      units.push({ id: `${level}-${String(i).padStart(2, '0')}`, level });
  await markUnitsPassed(page, units);
}

async function openListening(page: import('@playwright/test').Page, unit: string) {
  await gotoUnitPart(page, unit, 'listening');
  await page
    .getByRole('button', { name: /Bắt đầu|Làm lại|Tiếp tục/ })
    .first()
    .click();
  return page.locator('[data-exercise-id]');
}

test('A1: đề tiếng Việt, dưới có dòng tiếng Nga', async ({ page }) => {
  await unlockAll(page);
  const ex = await openListening(page, 'a1-05');
  await expect(ex.getByRole('heading', { name: 'Nghe và chọn đáp án đúng.' })).toBeVisible();
  await expect(ex.locator('.task-ru')).toContainText('Прослу́шайте');
  await expect(ex.getByRole('button', { name: 'Đề bằng tiếng Nga' })).toHaveCount(0);
});

test('A2: song ngữ; nút «Đề bằng tiếng Nga» chuyển sang tiếng Nga và được nhớ', async ({
  page,
}) => {
  await unlockAll(page);
  let ex = await openListening(page, 'a2-03');
  await expect(ex.getByRole('heading', { name: 'Nghe và chọn đáp án đúng.' })).toBeVisible();
  await expect(ex.locator('.task-ru')).toContainText('Прослу́шайте');
  const sw = ex.getByRole('button', { name: 'Đề bằng tiếng Nga' });
  await expect(sw).toHaveAttribute('aria-pressed', 'false');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-pressed', 'true');
  const head = ex.getByRole('heading', { name: /Прослу́шайте/ });
  await expect(head).toHaveAttribute('lang', 'ru');
  await expect(head).toContainText('Прослу́шайте');
  const show = ex.getByRole('button', { name: 'Xem nghĩa tiếng Việt' });
  await expect(show).toHaveAttribute('aria-expanded', 'false');
  await show.click();
  await expect(ex.getByText('Nghe và chọn đáp án đúng.')).toBeVisible();
  await expectNoSeriousA11y(page, 'task-lang-a2-ru');

  // Tải lại trang: lựa chọn vẫn còn.
  await page.reload();
  ex = await openListening(page, 'a2-03');
  await expect(ex.getByRole('button', { name: 'Đề bằng tiếng Nga' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await ex.getByRole('button', { name: 'Đề bằng tiếng Nga' }).click();
});

test('test xếp lớp: câu hỏi có dòng tiếng Nga theo cấp của câu', async ({ page }) => {
  await gotoApp(page, '/placement');
  await page.getByRole('button', { name: 'Bắt đầu test' }).click();
  const h1 = page.locator('#pq');
  await expect(h1).toBeVisible();
  // Câu đầu ở cấp A0–A1: đề tiếng Việt, có dòng tiếng Nga bên dưới.
  await expect(page.locator('.task-ru').first()).toBeVisible();
});
