/** Góp ý (DECISIONS mục 61): chỉ tạo link mailto:/GitHub, không gửi request nào (fixture chặn request ngoài). */
import { expect, test } from './fixtures';

const params = (href: string) => new URLSearchParams(href.slice(href.indexOf('?') + 1));

test('trang Thêm: form góp ý tạo link Issue GitHub điền sẵn; có email thì thêm mailto', async ({
  page,
  context,
}) => {
  await page.goto('./#/more');
  const form = page.locator('section[id="fb-app"]');
  await expect(form.getByRole('heading', { name: 'Góp ý' })).toBeVisible();
  // Email để trống (cấu hình thật): chỉ có nút GitHub.
  await expect(form.getByRole('link', { name: 'Gửi qua email' })).toHaveCount(0);
  const gh = form.getByRole('link', { name: 'Gửi qua GitHub' });
  // Chưa viết gì: báo nhẹ, không mở trang.
  await gh.click();
  await expect(form.getByRole('alert')).toHaveText('Bạn viết vài dòng góp ý trước nhé.');
  expect(context.pages()).toHaveLength(1);

  await form.getByText('Đề xuất', { exact: true }).click();
  await form.getByLabel('Nội dung góp ý').fill('Thêm bài về số đếm.');
  const href = (await gh.getAttribute('href'))!;
  expect(href.startsWith('https://github.com/vuthuan4363-ctrl/hoc-tieng-Nga/issues/new?')).toBe(
    true,
  );
  const q = params(href);
  expect(q.get('title')).toBe('[Góp ý] Đề xuất');
  expect(q.get('body')).toContain('Nơi góp ý: trang Thêm');
  expect(q.get('body')).toMatch(/Phiên bản app: \d+\.\d+\.\d+/);
  expect(q.get('body')).toContain('Thêm bài về số đếm.');
  await expect(gh).toHaveAttribute('target', '_blank');
  await expect(gh).toHaveAttribute('rel', 'noopener noreferrer');

  await context.route('**/config/site.json', (route) =>
    route.fulfill({ json: { feedbackEmail: 'gopy@example.org', githubRepo: '' } }),
  );
  await page.reload();
  await expect(form.getByRole('link', { name: 'Gửi qua GitHub' })).toHaveCount(0);
  await form.getByLabel('Nội dung góp ý').fill('Ví dụ');
  const mail = (await form.getByRole('link', { name: 'Gửi qua email' }).getAttribute('href'))!;
  expect(mail.startsWith('mailto:gopy@example.org?')).toBe(true);
  expect(params(mail).get('subject')).toBe('[Góp ý] Lỗi nội dung');
});

test('cuối Unit: nút «Góp ý về bài này» mở form, tự kèm mã Unit', async ({ page }) => {
  await page.goto('./#/unit/a0-01/summary');
  await page.getByRole('button', { name: 'Góp ý về bài này' }).click();
  const form = page.locator('section[id="fb-a0-01"]');
  await form.getByText('Lỗi phát âm', { exact: true }).click();
  await form.getByLabel('Nội dung góp ý').fill('Âm «ы» nghe chưa rõ.');
  const q = params(
    (await form.getByRole('link', { name: 'Gửi qua GitHub' }).getAttribute('href'))!,
  );
  expect(q.get('title')).toBe('[Góp ý] Lỗi phát âm · a0-01');
  expect(q.get('body')).toContain('Unit: a0-01');
  // Không kèm dữ liệu cá nhân hay tiến độ.
  expect(q.get('body')!.split('\n')).toHaveLength(6);
});
