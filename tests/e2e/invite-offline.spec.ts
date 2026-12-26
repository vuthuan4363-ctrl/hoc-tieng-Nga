import { test as base, expect } from '@playwright/test';
import { TEST_CODES, setupAccess } from './access';

/** Sau khi nhập mã, học offline được (service worker thật, như offline.spec.ts). */
const test = base.extend({});
test.use({ serviceWorkers: 'allow' });

test('nhập mã một lần rồi vào học được khi offline; service worker chỉ cài sau khi nhập mã', async ({
  page,
  context,
}) => {
  await setupAccess(context, { unlocked: false });
  await page.goto('./#/');
  await expect(page.getByRole('heading', { name: 'Nhập mã mời' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistrations())).toHaveLength(0);

  await page.getByLabel('Mã mời').fill(TEST_CODES.ok);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.evaluate(async () => {
    if (!navigator.serviceWorker.controller)
      await new Promise((r) =>
        navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }),
      );
  });
  await expect(page.getByRole('navigation').first()).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nhập mã mời' })).toHaveCount(0);
});
