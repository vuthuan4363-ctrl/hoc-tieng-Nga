import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, expectNoSeriousA11y, gotoApp, markUnitsPassed, test } from './fixtures';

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

const DIST = join(import.meta.dirname, '..', '..', 'dist');

/** Ghi lại tốc độ phát và đường dẫn của mỗi lần gọi HTMLMediaElement.play(). */
async function spyPlay(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __plays: { src: string; rate: number }[] };
    w.__plays = [];
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      w.__plays.push({ src: this.currentSrc || this.src, rate: this.playbackRate });
      setTimeout(() => this.dispatchEvent(new Event('ended')), 50);
      return Promise.resolve();
    };
  });
}
const plays = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { __plays: { src: string; rate: number }[] }).__plays);

test('hội thoại: mỗi câu có nút nghe chậm, chậm hơn một nấc so với tốc độ đang chọn', async ({
  page,
}) => {
  await spyPlay(page);
  await gotoApp(page, '/unit/a0-01/dialogue');
  const lines = page.getByRole('list', { name: 'Lời thoại' }).getByRole('listitem');
  const n = await lines.count();
  expect(n).toBeGreaterThan(2);
  await expect(page.getByRole('button', { name: /^Nghe chậm: / })).toHaveCount(n);
  const first = lines.first();
  // A0: mặc định 0.75×, nghe chậm 0.5×.
  await first.getByRole('button', { name: /^Nghe chậm: / }).click();
  await expect.poll(async () => (await plays(page)).length).toBe(1);
  expect((await plays(page))[0]!.rate).toBe(0.5);
  await first.getByRole('button', { name: /^Nghe: / }).click();
  await expect.poll(async () => (await plays(page)).length).toBe(2);
  expect((await plays(page))[1]!.rate).toBe(0.75);
  // Chọn 1×: nghe thường 1×, nghe chậm 0.75×.
  await page
    .getByRole('radiogroup', { name: 'Tốc độ audio' })
    .getByRole('radio', { name: '1×' })
    .click();
  await first.getByRole('button', { name: /^Nghe: / }).click();
  await expect.poll(async () => (await plays(page)).length).toBe(3);
  expect((await plays(page))[2]!.rate).toBe(1);
  await first.getByRole('button', { name: /^Nghe chậm: / }).click();
  await expect.poll(async () => (await plays(page)).length).toBe(4);
  expect((await plays(page))[3]!.rate).toBe(0.75);
});

test('tốc độ audio: lưu trên máy theo nhóm cấp, giữ cao độ giọng, mặc định 1× từ A2', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __plays: { rate: number; pitch: boolean }[] };
    w.__plays = [];
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      w.__plays.push({ rate: this.playbackRate, pitch: this.preservesPitch });
      setTimeout(() => this.dispatchEvent(new Event('ended')), 50);
      return Promise.resolve();
    };
  });
  const last = () =>
    page.evaluate(() => {
      const p = (window as unknown as { __plays: { rate: number; pitch: boolean }[] }).__plays;
      return p[p.length - 1];
    });
  await unlockAll(page);
  await gotoApp(page, '/unit/a1-01/vocab');
  const speed = page.getByRole('radiogroup', { name: 'Tốc độ audio' });
  await expect(speed.getByRole('radio', { name: '0.75×' })).toHaveAttribute('aria-checked', 'true');
  await speed.getByRole('radio', { name: '0.5×' }).click();
  await page.reload();
  await expect(
    page.getByRole('radiogroup', { name: 'Tốc độ audio' }).getByRole('radio', { name: '0.5×' }),
  ).toHaveAttribute('aria-checked', 'true');
  await page
    .getByRole('button', { name: /^Nghe: / })
    .first()
    .click();
  await expect.poll(last).toEqual({ rate: 0.5, pitch: true });

  // Nhóm từ A2 không bị ảnh hưởng: vẫn 1×.
  await gotoApp(page, '/unit/a2-01/vocab');
  await expect(
    page.getByRole('radiogroup', { name: 'Tốc độ audio' }).getByRole('radio', { name: '1×' }),
  ).toHaveAttribute('aria-checked', 'true');
  await page
    .getByRole('button', { name: /^Nghe: / })
    .first()
    .click();
  await expect.poll(last).toEqual({ rate: 1, pitch: true });

  // Cài đặt: hai bộ chọn, phím mũi tên đổi lựa chọn.
  await gotoApp(page, '/settings');
  const basic = page.getByRole('radiogroup', { name: 'Tốc độ audio A0–A1' });
  await expect(basic.getByRole('radio', { name: '0.5×' })).toHaveAttribute('aria-checked', 'true');
  await basic.getByRole('radio', { name: '0.5×' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(basic.getByRole('radio', { name: '0.75×' })).toHaveAttribute('aria-checked', 'true');
  await expect(basic.getByRole('radio', { name: '0.75×' })).toBeFocused();
  await expectNoSeriousA11y(page, 'settings-speed');
});

test('bản thu người thật cùng tên được ưu tiên hơn giọng máy', async ({ page }) => {
  await spyPlay(page);
  // Giả lập một bản build có đủ bản thu người thật: catalog liệt kê mọi khoá audio,
  // còn file /audio/human/<khoá>.mp3 trả về nội dung của file giọng máy cùng tên.
  const index = JSON.parse(
    readFileSync(join(DIST, 'data', 'common', 'audio-index.json'), 'utf8'),
  ) as { items: { key: string; bucket: string }[] }[];
  const bucketOf = new Map(index.flatMap((g) => g.items.map((i) => [i.key, i.bucket] as const)));
  await page.route(/\/data\/catalog\.json$/, async (route) => {
    const res = await route.fetch();
    const c = (await res.json()) as Record<string, unknown>;
    await route.fulfill({ response: res, json: { ...c, humanAudio: [...bucketOf.keys()] } });
  });
  const human: string[] = [];
  await page.route(/\/audio\/human\//, (route) => {
    const key = route.request().url().split('/').pop()!.replace('.mp3', '');
    human.push(key);
    return route.fulfill({
      contentType: 'audio/mpeg',
      body: readFileSync(join(DIST, 'audio', bucketOf.get(key)!, `${key}.mp3`)),
    });
  });
  await gotoApp(page, '/unit/a0-01/dialogue');
  await page
    .getByRole('list', { name: 'Lời thoại' })
    .getByRole('listitem')
    .first()
    .getByRole('button', { name: /^Nghe: / })
    .click();
  await expect.poll(async () => (await plays(page)).length).toBe(1);
  expect((await plays(page))[0]!.src).toMatch(/\/audio\/human\/[a-z0-9]+\.mp3$/);
});

test('#/admin/audio: nghe theo Unit, đánh dấu lỗi và xuất JSON', async ({ page }) => {
  await spyPlay(page);
  await gotoApp(page, '/admin/audio');
  await expect(page.locator('main h1')).toHaveText('Nghe duyệt audio');
  await page.getByLabel('Nhóm audio').selectOption('a1-01');
  await page.getByLabel('Tên người nghe duyệt').fill('Người duyệt thử');
  const first = page.locator('main ul li').first();
  const text = (await first.locator('[lang="ru"]').first().textContent())!;
  await first.getByRole('button', { name: /^Nghe chậm: / }).click();
  await expect.poll(async () => (await plays(page)).length).toBe(1);
  await first.getByRole('button', { name: 'Đánh dấu lỗi' }).click();
  await first.getByLabel('Sai trọng âm').check();
  await first.getByLabel(/^Ghi chú/).fill('nhấn sai âm tiết');
  await expectNoSeriousA11y(page, 'admin-audio-form');
  await first.getByRole('button', { name: 'Lưu lỗi' }).click();
  await expect(first.getByText('Sai trọng âm: nhấn sai âm tiết')).toBeVisible();

  // Dấu lỗi được lưu lại sau khi tải lại trang.
  await page.reload();
  await page.getByLabel('Nhóm audio').selectOption('a1-01');
  await page.getByLabel('Đã đánh dấu lỗi').check();
  await expect(page.getByRole('status')).toHaveText('1 đoạn');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Xuất danh sách lỗi (1)' }).click(),
  ]);
  const data = JSON.parse(readFileSync((await download.path())!, 'utf8')) as {
    format: string;
    issues: {
      text: string;
      kind: string;
      note: string;
      reviewer: string;
      group: string;
      humanFile: string;
    }[];
  };
  expect(data.format).toBe('hoc-tieng-nga-audio-issues');
  expect(data.issues).toHaveLength(1);
  expect(data.issues[0]).toMatchObject({
    text,
    kind: 'stress',
    note: 'nhấn sai âm tiết',
    reviewer: 'Người duyệt thử',
    group: 'a1-01',
  });
  expect(data.issues[0]!.humanFile).toMatch(/^public\/audio\/human\/[a-z0-9]+\.mp3$/);
});

test('#/admin/audio: hiện kết quả kiểm tự động (Whisper, ngữ điệu ИК) và lọc «Máy báo lệch»', async ({
  page,
}) => {
  await gotoApp(page, '/admin/audio');
  await page.getByLabel('Nhóm audio').selectOption('a0-06');
  // Câu luyện ngữ điệu được đo F0: «Э́то кни́га?» đạt mẫu ИК-3.
  const ok = page.locator('main ul li', { hasText: 'Э́то кни́га?' }).first();
  await expect(ok.getByText('Ngữ điệu đạt mẫu ИК')).toBeVisible();
  await expect(ok.getByText(/^Whisper nghe đúng · giống \d+%$/)).toBeVisible();
  // «А ру́чка?» (ИК-4) chỉnh không đạt: được báo và nằm trong bộ lọc «Máy báo lệch».
  // Người dùng chạm vào nhãn của lựa chọn (radio nằm trong nhãn).
  await page.locator('label', { hasText: 'Máy báo lệch' }).click();
  await expect(page.getByLabel('Máy báo lệch')).toBeChecked();
  await expect(page.locator('main ul li', { hasText: 'А ру́чка?' }).first()).toBeVisible();
  await expect(page.getByText('Ngữ điệu chưa đạt mẫu ИК').first()).toBeVisible();
  await expect(page.getByText(/^Ngữ điệu: ИК-4/).first()).toBeVisible();
  // Không tràn ngang ở khổ điện thoại dù lý do dài.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  await expectNoSeriousA11y(page, 'admin-audio-auto');
});

test('#/admin/review: đơn vị đạt kiểm tra lúc build không còn trong «Chờ duyệt»', async ({
  page,
}) => {
  await gotoApp(page, '/admin/review');
  // Người dùng chạm vào nhãn của lựa chọn (radio nằm trong nhãn).
  await page.locator('label', { hasText: 'Đạt kiểm tra lúc build' }).click();
  await expect(page.getByLabel('Đạt kiểm tra lúc build')).toBeChecked();
  const first = page.locator('main ul li').first();
  await expect(first.getByText('đạt kiểm tra lúc build', { exact: true })).toBeVisible();
  const id = (await first
    .locator('span')
    .filter({ hasText: ' · content/' })
    .first()
    .textContent())!.split(' · ')[0]!;
  // Người dùng chạm vào nhãn của lựa chọn (radio nằm trong nhãn).
  await page.locator('label', { hasText: 'Chờ duyệt' }).click();
  await expect(page.getByLabel('Chờ duyệt')).toBeChecked();
  await expect(page.getByText(`${id} · content/`, { exact: false })).toHaveCount(0);
  // Đơn vị chưa đạt ghi rõ lý do.
  await expect(
    page.getByRole('list', { name: 'Chưa đạt kiểm tra lúc build' }).first(),
  ).toBeVisible();
});
