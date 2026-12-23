import { expect, expectNoSeriousA11y, gotoApp, markUnitsPassed, test } from './fixtures';

const PAGES: [string, RegExp][] = [
  ['/', /^Chào buổi (sáng|trưa|chiều|tối)/],
  ['/learn', /Lộ trình học/],
  ['/review', /Ôn hôm nay/],
  ['/mistakes', /Sổ lỗi sai/],
  ['/dictionary', /Từ điển/],
  ['/reference', /Bảng tra nhanh/],
  ['/progress', /Tiến độ/],
  ['/settings', /Cài đặt/],
  ['/demo', /Thư viện dạng bài tập/],
  ['/about', /Giới thiệu/],
  ['/more', /Thêm/],
  ['/library', /Thư viện đọc/],
  ['/admin/review', /Duyệt nội dung/],
  ['/admin/audio', /Nghe duyệt audio/],
  ['/khong-co-trang-nay', /404/],
];

for (const [path, title] of PAGES) {
  test(`trang ${path} mở được, không lỗi a11y nghiêm trọng`, async ({ page }) => {
    await gotoApp(page, path);
    await expect(page.locator('main h1').first()).toHaveText(title);
    await page.waitForLoadState('networkidle');
    await expectNoSeriousA11y(page, path);
  });
}

test('đủ 11 phần của Unit mẫu đều mở được và không lỗi a11y nghiêm trọng', async ({ page }) => {
  const parts = [
    'goals',
    'vocab',
    'dialogue',
    'grammar',
    'pronunciation',
    'practice',
    'listening',
    'speaking',
    'writing',
    'culture',
    'summary',
  ];
  for (const part of parts) {
    await gotoApp(page, `/unit/a0-01/${part}`);
    await expect(page.locator('main h2').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expectNoSeriousA11y(page, part);
  }
});

const ORDER = [
  'a0-01',
  'a0-02',
  'a0-03',
  'a0-04',
  'a0-05',
  'a0-06',
  'a1-01',
  'a1-02',
  'a1-03',
  'a1-04',
  'a1-05',
  'a1-06',
  'a1-07',
  'a1-08',
  'a1-09',
  'a1-10',
  'a1-11',
  'a1-12',
  'a1-13',
  'a1-14',
  'a1-15',
  'a1-16',
  'a1-17',
  'a1-18',
  'a1-19',
  'a1-20',
  'a1-21',
  'a1-22',
  'a1-23',
  'a1-24',
  'a2-01',
  'a2-02',
  'a2-03',
  'a2-04',
  'a2-05',
  'a2-06',
  'a2-07',
  'a2-08',
];
for (const unit of ORDER.slice(1)) {
  test(`Unit ${unit}: các phần chính mở được, không lỗi a11y nghiêm trọng`, async ({ page }) => {
    await gotoApp(page, '/');
    const before = ORDER.slice(0, ORDER.indexOf(unit));
    await markUnitsPassed(
      page,
      before.map((id) => ({ id, level: id.slice(0, 2) })),
    );
    for (const part of ['vocab', 'dialogue', 'grammar', 'practice', 'summary']) {
      await gotoApp(page, `/unit/${unit}/${part}`);
      await expect(page.locator('main h2').first()).toBeVisible();
      await page.waitForLoadState('networkidle');
      await expectNoSeriousA11y(page, `${unit}/${part}`);
    }
  });
}

test('không có thanh cuộn ngang ở khổ hiện tại', async ({ page }) => {
  for (const path of [
    '/',
    '/learn',
    '/unit/a0-01/vocab',
    '/unit/a0-01/summary',
    '/reference',
    '/settings',
  ]) {
    await gotoApp(page, path);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});

test('phóng chữ 200% không vỡ bố cục', async ({ page }) => {
  await gotoApp(page, '/unit/a0-01/dialogue');
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await page.waitForTimeout(100);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  // Bảng rộng được cuộn trong khung riêng (.table-wrap), trang không được tràn ngang.
  expect(overflow).toBeLessThanOrEqual(1);
});
