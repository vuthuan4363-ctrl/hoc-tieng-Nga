import { readFileSync } from 'node:fs';
import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('Cài đặt: tải file nhắc học .ics theo giờ và ngày đã chọn', async ({ page }) => {
  await gotoApp(page, '/settings');
  const sec = page.getByRole('region', { name: 'Nhắc học hằng ngày' });
  await sec.getByLabel('Giờ học').fill('07:15');
  await sec.getByLabel('Chủ nhật').uncheck();
  await sec.getByLabel('thứ Bảy').uncheck();
  await sec.getByLabel('30 phút').check();
  const [dl] = await Promise.all([
    page.waitForEvent('download'),
    sec.getByRole('button', { name: /Tải file nhắc học/ }).click(),
  ]);
  expect(dl.suggestedFilename()).toBe('hoc-tieng-nga.ics');
  const text = readFileSync((await dl.path())!, 'utf8');
  expect(text).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR');
  expect(text).toMatch(/DTSTART:\d{8}T071500/);
  expect(text).toContain('TRIGGER:-PT30M');
  await expect(sec.getByRole('status')).toContainText('nhắc lúc 07:15');
  await expectNoSeriousA11y(page, 'settings-reminder');
});
