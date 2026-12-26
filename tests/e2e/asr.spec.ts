/**
 * UX2-5b «Chấm phát âm (thử nghiệm)»: tải mô hình tự host khi bấm bật, ghi âm bằng micro giả của
 * Chromium (phát câu «Э́то банк.»), máy nghe ngay trong trình duyệt và đưa gợi ý; xoá được mô hình.
 * Mọi request ra ngoài origin vẫn bị chặn (fixture chung).
 */
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

const wav = fileURLToPath(new URL('./assets/asr-eto-bank.wav', import.meta.url));
test.use({
  launchOptions: {
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      `--use-file-for-fake-audio-capture=${wav}`,
    ],
  },
  permissions: ['microphone'],
});
// Tải ≈ 42 MB từ máy chủ thử và chạy mô hình: cho thêm thời gian.
test.setTimeout(120_000);

async function record(page: Page, line: string) {
  const card = page.locator('article [class*="card"]').filter({ hasText: line }).first();
  await card.getByRole('button', { name: /Ghi âm|Ghi lại/ }).click();
  await page.waitForTimeout(3000);
  await card.getByRole('button', { name: /Dừng/ }).click();
  const hint = card.getByRole('status').filter({ hasText: 'Gợi ý của máy' });
  await expect(hint.getByText('Máy nghe được')).toBeVisible({ timeout: 60_000 });
  return hint;
}

test('chưa bật thì phần Nói chỉ có lời mời bật, ghi âm không hiện gợi ý', async ({ page }) => {
  await gotoApp(page, '/unit/a0-01/speaking');
  await expect(page.getByRole('link', { name: 'Bật «Chấm phát âm» trong Cài đặt' })).toBeVisible();
  const card = page.locator('article [class*="card"]').filter({ hasText: 'Э́то банк.' }).first();
  await card.getByRole('button', { name: 'Ghi âm' }).click();
  await page.waitForTimeout(1500);
  await card.getByRole('button', { name: /Dừng/ }).click();
  await expect(card.getByRole('button', { name: 'Nghe lại giọng tôi' })).toBeVisible();
  await expect(page.getByText('Gợi ý của máy')).toHaveCount(0);
});

test('bật trong Cài đặt: tải mô hình, gợi ý sau khi ghi âm, xoá mô hình', async ({ page }) => {
  await gotoApp(page, '/settings');
  const sec = page.getByRole('region', { name: /Chấm phát âm/ });
  await expect(sec.getByText('Thử nghiệm')).toBeVisible();
  await sec.getByRole('button', { name: /Bật và tải mô hình \(≈ 42 MB\)/ }).click();
  await expect(sec.getByLabel('Hiện gợi ý phát âm sau khi ghi âm')).toBeChecked({
    timeout: 90_000,
  });
  await expect(sec.getByRole('button', { name: /Xoá mô hình/ })).toBeVisible();
  // Về đầu trang trước khi quét: ô nằm dưới thanh trên cùng dính (sticky) bị axe tính là bị che.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expectNoSeriousA11y(page, 'cài đặt chấm phát âm');

  await gotoApp(page, '/unit/a0-01/speaking');
  await expect(page.getByRole('link', { name: 'Bật «Chấm phát âm» trong Cài đặt' })).toHaveCount(0);
  // Câu mẫu đúng với âm thanh micro giả: khớp hết.
  const ok = await record(page, 'Э́то банк.');
  await expect(ok.getByText('Thử nghiệm')).toBeVisible();
  await expect(ok).toContainText('«это банк»');
  await expect(ok).toContainText('Máy nghe khớp tất cả các từ');
  await expect(ok.getByText('(nghe chưa rõ)')).toHaveCount(0);
  await expect(ok).toContainText('không tính vào kết quả bài học');
  await expectNoSeriousA11y(page, 'gợi ý phát âm');
  // Câu mẫu khác với âm thanh: máy báo «chưa rõ», không chấm sai.
  const off = await record(page, 'Вот метро́.');
  await expect(off.getByText('(nghe chưa rõ)').first()).toBeAttached();
  await expect(off).not.toContainText('khớp tất cả');

  await gotoApp(page, '/settings');
  await sec.getByRole('button', { name: /Xoá mô hình/ }).click();
  await expect(sec.getByRole('button', { name: /Bật và tải mô hình/ })).toBeVisible();
  expect(await page.evaluate(() => caches.has('htn-asr-v1'))).toBe(false);
});
