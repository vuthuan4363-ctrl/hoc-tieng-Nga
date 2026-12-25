import { expect, expectNoSeriousA11y, gotoApp, markUnitsPassed, test } from './fixtures';

test('thanh 11 phần: ẩn thanh cuộn, phần đang học trong tầm nhìn; màn rộng xuống dòng', async ({
  page,
}, info) => {
  await gotoApp(page, '/');
  await markUnitsPassed(page, [{ id: 'a0-01', level: 'a0' }]);
  await gotoApp(page, '/unit/a0-02/culture');
  const toc = page.getByRole('navigation', { name: 'Các phần của bài' }).locator('ol');
  await expect(toc).toBeVisible();
  const st = await toc.evaluate((el: HTMLElement) => {
    const cs = getComputedStyle(el);
    return { sw: cs.scrollbarWidth, wrap: cs.flexWrap, h: el.offsetHeight - el.clientHeight };
  });
  // Không còn thanh cuộn hệ thống (không chiếm chiều cao).
  expect(st.sw).toBe('none');
  expect(st.h).toBe(0);
  await expect(toc.locator('[aria-current="step"]')).toBeInViewport();
  if (info.project.name.startsWith('desktop')) {
    expect(st.wrap).toBe('wrap');
    // Đủ 11 phần đều nhìn thấy, không phải cuộn ngang.
    for (const a of await toc.locator('a').all()) await expect(a).toBeInViewport();
  }
});

test('không còn nhãn «chờ duyệt» ở đầu Unit, bài tập, thẻ tra từ; trang Giới thiệu ghi kết quả kiểm chứng', async ({
  page,
}) => {
  for (const p of [
    '/unit/a0-01/goals',
    '/unit/a0-01/practice',
    '/demo',
    '/reference',
    '/exam/a1',
  ]) {
    await gotoApp(page, p);
    await page.waitForLoadState('networkidle');
    await expect(page.getByText(/chờ (giáo viên )?duyệt/)).toHaveCount(0);
  }
  await gotoApp(page, '/about');
  await expect(page.getByText('Kiểm chứng nội dung')).toBeVisible();
  // Số đơn vị đã kiểm chứng tự động lấy từ catalog (sinh lúc build).
  await expect(page.getByText(/Hiện có \d+ \/ \d+ đơn vị nội dung \(\d+%\) đạt đủ/)).toBeVisible();
});

test('tiêu đề tab không giữ tên bài cũ khi chuyển sang Unit khác', async ({ page }) => {
  await gotoApp(page, '/unit/a0-01/goals');
  await expect(page).toHaveTitle(/Chữ quen và chữ lạ/);
  const oldTitle = (await page.title()).split(' · ')[1]!;
  // Ghi lại mọi giá trị tiêu đề từ lúc bấm chuyển trang.
  await page.evaluate(() => {
    const w = window as unknown as { titles: string[] };
    w.titles = [];
    new MutationObserver(() => w.titles.push(document.title)).observe(
      document.querySelector('title')!,
      { childList: true, characterData: true, subtree: true },
    );
  });
  await page.evaluate(() => (location.hash = '#/unit/a0-02/vocab'));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Nguyên âm cứng và mềm');
  await expect(page).toHaveTitle(/Từ mới · Nguyên âm cứng và mềm/);
  const titles = await page.evaluate(() => (window as unknown as { titles: string[] }).titles);
  expect(titles.length).toBeGreaterThan(0);
  for (const t of titles) expect(t).not.toContain(oldTitle);
});

test('Unit đang khoá: xem trước mục tiêu, thời lượng, từ mới; có lối tới kiểm tra vượt cấp và bài đang học', async ({
  page,
}) => {
  await gotoApp(page, '/unit/a1-05/vocab');
  const pv = page.getByTestId('locked-preview');
  await expect(pv).toBeVisible();
  await expect(pv.getByText('Unit này đang khoá')).toBeVisible();
  await expect(pv.getByRole('heading', { name: /bạn sẽ học được gì/ })).toBeVisible();
  await expect(pv.getByText(/Thời lượng khoảng \d+ phút/)).toBeVisible();
  const words = pv.getByRole('list', { name: 'Từ mới của bài' }).getByRole('listitem');
  expect(await words.count()).toBeGreaterThanOrEqual(10);
  await expect(words.first().getByRole('button')).toBeVisible();
  // Không lộ bài tập, không có thanh 11 phần.
  await expect(page.getByRole('navigation', { name: 'Các phần của bài' })).toHaveCount(0);
  await expect(pv.getByRole('link', { name: 'Làm bài kiểm tra vượt cấp' })).toHaveAttribute(
    'href',
    /unit\/a1-05\/summary/,
  );
  await expect(pv.getByRole('link', { name: /Về bài đang học/ })).toHaveAttribute(
    'href',
    /unit\/a0-01/,
  );
  await expectNoSeriousA11y(page, 'unit-locked-preview');
});
