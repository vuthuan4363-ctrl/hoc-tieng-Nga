/**
 * UX2-2 «Bài tập sống động hơn»: phím tắt, âm thanh / rung phản hồi, chế độ giảm chuyển động,
 * chạm chữ Nga để nghe.
 */
import type { Page } from '@playwright/test';
import { expect, gotoApp, markUnitsPassed, test } from './fixtures';

/** Thay AudioContext và navigator.vibrate bằng bản ghi lại, để kiểm tra mà không cần loa. */
async function stubFeedback(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { tones: number[]; vibes: unknown[] };
    w.tones = [];
    w.vibes = [];
    class FakeCtx {
      state = 'running';
      currentTime = 0;
      destination = {};
      createOscillator() {
        const o = {
          type: '',
          frequency: { value: 0 },
          connect: (g: unknown) => g,
          start: () => w.tones.push(o.frequency.value),
          stop: () => undefined,
        };
        return o;
      }
      createGain() {
        const noop = () => undefined;
        return {
          gain: {
            setValueAtTime: noop,
            linearRampToValueAtTime: noop,
            exponentialRampToValueAtTime: noop,
          },
          connect: (x: unknown) => x,
        };
      }
      resume() {
        return Promise.resolve();
      }
    }
    (window as unknown as { AudioContext: unknown }).AudioContext = FakeCtx;
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: (p: unknown) => {
        w.vibes.push(p);
        return true;
      },
    });
  });
}

const counts = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { tones: number[]; vibes: unknown[] };
    return { tones: w.tones.length, vibes: w.vibes.length };
  });

/** Ghi lại các file audio được tải. */
function recordAudio(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (r) => {
    if (/\/audio\/.+\.mp3$/.test(r.url())) urls.push(r.url());
  });
  return urls;
}

async function setToggle(page: Page, label: string, on: boolean) {
  await gotoApp(page, '/settings');
  const sw = page.getByRole('checkbox', { name: label, exact: true });
  if ((await sw.isChecked()) !== on) await sw.click();
  await expect(sw).toBeChecked({ checked: on });
}

test('phím tắt: số chọn đáp án, Space nghe lại, Enter kiểm tra rồi sang câu; có âm và rung phản hồi', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phím tắt dành cho máy tính có bàn phím');
  await stubFeedback(page);
  const audio = recordAudio(page);
  await gotoApp(page, '/unit/a0-01/listening');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText(/Câu 1\//)).toBeVisible();
  await expect(dialog.getByText('Phím tắt:')).toBeVisible();

  // Space (focus không ở nút nào): nghe lại câu.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const before = audio.length;
  await page.keyboard.press('Space');
  await expect.poll(() => audio.length).toBeGreaterThan(before);

  // 2: chọn đáp án thứ hai; Enter: kiểm tra.
  await page.keyboard.press('2');
  await expect(dialog.locator('input[data-choice]').nth(1)).toBeChecked();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('status')).toBeVisible();
  await expect.poll(async () => (await counts(page)).tones).toBeGreaterThan(0);
  expect((await counts(page)).vibes).toBeGreaterThan(0);

  // Enter (focus đang ở nút «Tiếp tục»): sang câu 2.
  await page.keyboard.press('Enter');
  await expect(dialog.getByText(/Câu 2\//)).toBeVisible();
});

test('tắt âm thanh và rung trong Cài đặt thì không kêu, không rung', async ({ page }) => {
  await stubFeedback(page);
  await setToggle(page, 'Âm thanh phản hồi', false);
  await setToggle(page, 'Rung nhẹ', false);
  await gotoApp(page, '/unit/a0-01/listening');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('label:has(input[data-choice])').first().click();
  await dialog.getByRole('button', { name: 'Kiểm tra' }).click();
  await expect(dialog.getByRole('status')).toBeVisible();
  expect(await counts(page)).toEqual({ tones: 0, vibes: 0 });
});

test('Giảm chuyển động: theo hệ thống, luôn giảm, luôn bật', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await gotoApp(page, '/settings');
  const html = page.locator('html');
  const motion = page.getByRole('group', { name: 'Chuyển động và hiệu ứng' });
  await expect(html).toHaveAttribute('data-motion', 'reduce');
  await motion.getByRole('radio', { name: 'Luôn bật' }).check();
  await expect(html).toHaveAttribute('data-motion', 'full');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await motion.getByRole('radio', { name: 'Giảm chuyển động' }).check();
  await expect(html).toHaveAttribute('data-motion', 'reduce');
  // Tải lại: áp dụng ngay từ đầu, trước khi app chạy.
  await page.reload();
  await expect(html).toHaveAttribute('data-motion', 'reduce');
  await motion.getByRole('radio', { name: 'Theo hệ thống' }).check();
  await expect(html).toHaveAttribute('data-motion', 'full');
});

/**
 * Ghi lại những file audio thật sự được phát (HTMLMediaElement.play). Không đếm lượt tải mp3: app tải trước
 * audio của Unit ở nền, nên số lượt tải không cho biết người học có nghe gì không.
 */
async function recordPlayed(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { played: string[] };
    w.played = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      w.played.push(this.currentSrc || this.src);
      return orig.call(this);
    };
  });
}
const played = (page: Page) =>
  page.evaluate(() => (window as unknown as { played: string[] }).played.slice());

test('chạm chữ Nga trong bài nối cặp thì phát audio có sẵn; tắt trong Cài đặt thì thôi', async ({
  page,
}) => {
  await recordPlayed(page);
  await gotoApp(page, '/');
  await markUnitsPassed(
    page,
    ['a0-01', 'a0-02', 'a0-03', 'a0-04', 'a0-05', 'a0-06'].map((id) => ({ id, level: 'a0' })),
  );
  await gotoApp(page, '/unit/a1-01/practice');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Здра́вствуйте!' }).click();
  await expect.poll(async () => (await played(page)).length).toBe(1);
  expect((await played(page))[0]).toMatch(/\/audio\/a1\/.+\.mp3$/);

  await setToggle(page, 'Chạm chữ Nga để nghe', false);
  await gotoApp(page, '/unit/a1-01/practice');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Здра́вствуйте!' }).click();
  await page.waitForTimeout(500);
  // Cùng một trang (chỉ đổi hash): vẫn chỉ có một lần phát, từ lần chạm đầu.
  expect(await played(page)).toHaveLength(1);
});

test('lựa chọn trắc nghiệm trước đây chưa có audio nay phát file đóng gói sẵn, không dùng giọng của trình duyệt', async ({
  page,
}) => {
  await recordPlayed(page);
  await page.addInitScript(() => {
    const w = window as unknown as { spoken: number };
    w.spoken = 0;
    if ('speechSynthesis' in window)
      speechSynthesis.speak = () => {
        w.spoken++;
      };
  });
  await gotoApp(page, '/unit/a1-03/summary');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('больши́е', { exact: true }).click();
  await expect.poll(async () => (await played(page)).length).toBe(1);
  expect((await played(page))[0]).toMatch(/\/audio\/a1\/.+\.mp3$/);
  expect(await page.evaluate(() => (window as unknown as { spoken: number }).spoken)).toBe(0);
});
