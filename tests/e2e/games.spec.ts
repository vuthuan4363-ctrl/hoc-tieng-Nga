import { expect, expectNoSeriousA11y, gotoApp, markUnitsPassed, test } from './fixtures';

test('chưa học bài nào: vẫn thấy đủ 6 trò, đang khoá, có cách mở', async ({ page }) => {
  await gotoApp(page, '/games');
  const cards = page.getByRole('list', { name: 'Các trò chơi' }).getByRole('listitem');
  await expect(cards).toHaveCount(6);
  for (const name of ['Ghép cặp', 'Nghe và gõ', 'Săn trọng âm', 'Chuỗi cách']) {
    const card = cards.filter({ hasText: name });
    await expect(card.getByText('Đang khoá')).toBeVisible();
    await expect(card.getByText(/Cách mở:.*Từ mới.*Unit «Chữ quen và chữ lạ»/)).toBeVisible();
    await expect(card.locator('svg[aria-hidden="true"]').first()).toBeVisible();
  }
  const motion = cards.filter({ hasText: 'Động từ chuyển động' });
  await expect(motion.getByText('Đang khoá')).toBeVisible();
  await expect(motion.getByText(/Cách mở:.*Unit A2-13/)).toBeVisible();
  const roleplay = cards.filter({ hasText: 'Hội thoại nhập vai' });
  await expect(roleplay.getByText('Đang khoá')).toBeVisible();
  await expect(roleplay.getByText(/Cách mở:.*Unit A2-07/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Chơi Ghép cặp' })).toHaveCount(0);
  await expectNoSeriousA11y(page, 'games-locked');
  await page.getByRole('link', { name: 'Học từ mới để mở Ghép cặp' }).click();
  await expect(page).toHaveURL(/#\/unit\/a0-01\/vocab$/);
});

test.describe('các trò chơi với từ đã học', () => {
  test.beforeEach(async ({ page }) => {
    await gotoApp(page, '/');
    await markUnitsPassed(page, [
      { id: 'a0-01', level: 'a0' },
      { id: 'a0-02', level: 'a0' },
      { id: 'a0-03', level: 'a0' },
    ]);
    await gotoApp(page, '/games');
    await expect(page.getByText(/Đang dùng \d+ từ/)).toBeVisible();
  });

  test('trang trò chơi không lỗi a11y', async ({ page }) => {
    await expectNoSeriousA11y(page, 'games');
  });

  test('Ghép cặp: ghép hết các vòng, có kỷ lục', async ({ page }) => {
    await page.getByRole('link', { name: 'Chơi Ghép cặp' }).click();
    const dlg = page.getByRole('dialog');
    await expect(dlg.getByText(/vòng 1\//)).toBeVisible();
    await expectNoSeriousA11y(page, 'match');
    for (let guard = 0; guard < 40; guard++) {
      if (await dlg.getByRole('heading', { name: /Kỷ lục mới|Rất tốt|Xong một lượt/ }).isVisible())
        break;
      const ru = dlg
        .getByRole('list', { name: 'Từ tiếng Nga' })
        .getByRole('button', { disabled: false });
      const vi = dlg
        .getByRole('list', { name: 'Nghĩa tiếng Việt' })
        .getByRole('button', { disabled: false });
      // Hết từ để ghép: lượt đã xong, chờ màn kết quả.
      if ((await ru.count()) === 0) break;
      const n = await vi.count();
      await ru.first().click();
      // Thử lần lượt các nghĩa cho tới khi ghép đúng (lần đầu có thể sai — kiểm tra luôn đường sai).
      const before = await ru.count();
      for (let j = 0; j < n; j++) {
        await vi.nth(j).click();
        if ((await ru.count()) < before) break;
        await ru.first().click();
      }
    }
    await expect(dlg.getByRole('heading', { name: 'Kỷ lục mới!' })).toBeVisible();
    await expect(dlg.getByText(/thời gian \d+:\d\d/)).toBeVisible();
    await expectNoSeriousA11y(page, 'match-result');
    await dlg.getByRole('button', { name: 'Xong' }).click();
    await expect(page.getByText(/Kỷ lục: \d+% · \d+:\d\d/)).toBeVisible();
  });

  test('Nghe và gõ: gõ đáp án, có phản hồi', async ({ page }) => {
    await page.getByRole('link', { name: 'Chơi Nghe và gõ' }).click();
    const dlg = page.getByRole('dialog');
    await expect(dlg.getByText(/Bắt đầu bằng/)).toBeVisible();
    await expectNoSeriousA11y(page, 'listen');
    for (let i = 0; i < 6; i++) {
      await dlg.getByLabel('Bạn nghe thấy gì?').fill('кот');
      await dlg.getByRole('button', { name: 'Kiểm tra' }).click();
      await dlg.getByRole('button', { name: /Tiếp tục|Xem kết quả/ }).click();
    }
    await expect(dlg.getByText(/Đúng \d+\/6/)).toBeVisible();
    await dlg.getByRole('button', { name: 'Thêm các từ này vào ôn tập' }).click();
    await expect(dlg.getByRole('button', { name: 'Đã thêm vào ôn tập' })).toBeDisabled();
  });

  test('Săn trọng âm: bấm nguyên âm, mức khó', async ({ page }) => {
    await page.getByRole('radio', { name: 'Vừa' }).click();
    await page.getByRole('link', { name: 'Chơi Săn trọng âm' }).click();
    await expect(page).toHaveURL(/g=stress&d=medium/);
    const dlg = page.getByRole('dialog');
    for (let i = 0; i < 10; i++) {
      await dlg.getByRole('button', { name: /nguyên âm .*, thứ 1$/ }).click();
      await expect(dlg.getByRole('status').first()).toBeVisible();
      if (i === 0) await expectNoSeriousA11y(page, 'stress');
      await dlg.getByRole('button', { name: /Tiếp tục|Xem kết quả/ }).click();
    }
    await expect(dlg.getByText(/Đúng \d+\/10/)).toBeVisible();
  });

  test('Chuỗi cách (dễ): chọn dạng cho đủ 5 cách số ít của 3 danh từ', async ({ page }) => {
    await page.getByRole('link', { name: 'Chơi Chuỗi cách' }).click();
    const dlg = page.getByRole('dialog');
    await expect(dlg.getByRole('list', { name: /Sáu cách số ít của/ })).toBeVisible();
    await expectNoSeriousA11y(page, 'cases');
    for (let i = 0; i < 15; i++) {
      await dlg
        .getByRole('group', { name: /chọn dạng đúng/ })
        .getByRole('button')
        .first()
        .click();
      await expect(dlg.getByRole('status').first()).toBeVisible();
      if (i === 0) await expectNoSeriousA11y(page, 'cases-feedback');
      await dlg.getByRole('button', { name: /Tiếp tục|Từ tiếp theo|Xem kết quả/ }).click();
    }
    await expect(dlg.getByText(/Đúng \d+\/15/)).toBeVisible();
  });

  test('Chuỗi cách (khó): gõ dạng số nhiều, có phản hồi cụ thể', async ({ page }) => {
    await page.getByRole('radio', { name: 'Khó' }).click();
    await page.getByRole('link', { name: 'Chơi Chuỗi cách' }).click();
    await expect(page).toHaveURL(/g=cases&d=hard/);
    const dlg = page.getByRole('dialog');
    await expect(dlg.getByRole('list', { name: /Sáu cách số nhiều của/ })).toBeVisible();
    await dlg.getByLabel('Cách 1 (кто? что?)').fill('кот');
    await dlg.getByRole('button', { name: 'Kiểm tra' }).click();
    await expect(dlg.getByText(/Cách 1 số nhiều của/)).toBeVisible();
    await dlg.getByRole('button', { name: 'Tiếp tục' }).click();
    await expect(dlg.getByLabel('Cách 2 (кого́? чего́?)')).toBeVisible();
  });

  // Hồi quy: các trò từng xoá câu trả lời trong effect sau lần vẽ đầu. Preact chạy effect ở khung hình kế tiếp (hoặc
  // sau tối đa 100 ms), nên trả lời ngay khi trò vừa mở có thể bị xoá — trên CI chậm, nút «Kiểm tra» bị khoá mãi.
  // Làm chậm requestAnimationFrame để cửa sổ đó luôn mở, rồi trả lời ngay (DECISIONS mục 42).
  for (const [g, d, answer] of [
    ['cases', 'hard', 'cases'],
    ['listen', 'easy', 'type'],
    ['stress', 'easy', 'pick'],
  ] as const) {
    test(`${g}: trả lời ngay khi vừa mở trò không bị mất`, async ({ page }) => {
      await page.addInitScript(() => {
        window.requestAnimationFrame = (cb) =>
          setTimeout(() => cb(performance.now()), 400) as unknown as number;
      });
      await page.goto(`./#/games?g=${g}&d=${d}`);
      await page.reload();
      const dlg = page.getByRole('dialog');
      if (answer === 'pick') {
        await dlg.getByRole('button', { name: /nguyên âm .*, thứ 1$/ }).click();
        await page.waitForTimeout(600);
        await expect(dlg.getByRole('status').first()).toBeVisible();
        return;
      }
      const input =
        answer === 'cases'
          ? dlg.getByLabel('Cách 1 (кто? что?)')
          : dlg.getByLabel('Bạn nghe thấy gì?');
      await input.fill('кот');
      await page.waitForTimeout(600);
      await expect(input).toHaveValue('кот');
      await dlg.getByRole('button', { name: 'Kiểm tra' }).click({ timeout: 5_000 });
      await expect(dlg.getByRole('status').first()).toBeVisible();
    });
  }
});

test.describe('Động từ chuyển động', () => {
  test.beforeEach(async ({ page }) => {
    await gotoApp(page, '/');
    await markUnitsPassed(page, [
      { id: 'a2-13', level: 'a2' },
      { id: 'a2-14', level: 'a2' },
      { id: 'a2-15', level: 'a2' },
    ]);
    await gotoApp(page, '/games');
    await expect(page.getByText(/Đang dùng \d+ từ/)).toBeVisible();
  });

  test('mức dễ: hình đường đi có chú thích, chọn động từ, có giải thích, thêm động từ vào ôn tập', async ({
    page,
  }) => {
    await page.getByRole('link', { name: 'Chơi Động từ chuyển động' }).click();
    await expect(page).toHaveURL(/g=motion&d=easy/);
    const dlg = page.getByRole('dialog');
    await expect(
      dlg.getByText(/Một lần, một hướng|Đi tới rồi quay về|Lặp lại nhiều lần|qua lại/),
    ).toBeVisible();
    await expect(dlg.locator('figure svg')).toBeVisible();
    await expectNoSeriousA11y(page, 'motion');
    for (let i = 0; i < 6; i++) {
      // Luôn chọn lựa chọn cuối: có lượt đúng, có lượt sai — đi qua cả hai nhánh phản hồi.
      await dlg.getByRole('group', { name: 'Chọn động từ' }).getByRole('button').last().click();
      await expect(dlg.getByRole('status').first()).toBeVisible();
      if (i === 0) await expectNoSeriousA11y(page, 'motion-feedback');
      await dlg.getByRole('button', { name: /Tiếp tục|Xem kết quả/ }).click();
    }
    await expect(dlg.getByText(/Đúng \d+\/6/)).toBeVisible();
    const add = dlg.getByRole('button', { name: 'Thêm các động từ này vào ôn tập' });
    if (await add.isVisible()) {
      await add.click();
      await expect(dlg.getByRole('button', { name: 'Đã thêm vào ôn tập' })).toBeDisabled();
    }
    await dlg.getByRole('button', { name: 'Xong' }).click();
    await expect(page.getByText(/Kỷ lục: \d+%/).first()).toBeVisible();
  });

  test('mức khó: 10 tình huống, bản dịch chỉ hiện sau khi trả lời', async ({ page }) => {
    await page.getByRole('radio', { name: 'Khó' }).click();
    await page.getByRole('link', { name: 'Chơi Động từ chuyển động' }).click();
    const dlg = page.getByRole('dialog');
    await expect(dlg.getByText('Câu 1/10')).toBeVisible();
    const before = await dlg.locator('p.muted').count();
    await dlg.getByRole('group', { name: 'Chọn động từ' }).getByRole('button').first().click();
    await expect(dlg.getByRole('status').first()).toBeVisible();
    expect(await dlg.locator('p.muted').count()).toBeGreaterThan(before);
  });
});

test('Động từ chuyển động có tiền tố: chỉ học A2-16, A2-17 thì hình là các đường đi mới', async ({
  page,
}) => {
  await gotoApp(page, '/');
  await markUnitsPassed(page, [
    { id: 'a2-16', level: 'a2' },
    { id: 'a2-17', level: 'a2' },
  ]);
  await gotoApp(page, '/games');
  await page.getByRole('radio', { name: 'Khó' }).click();
  await page.getByRole('link', { name: 'Chơi Động từ chuyển động' }).click();
  const dlg = page.getByRole('dialog');
  await expect(dlg.getByText('Câu 1/10')).toBeVisible();
  const prefixRoute =
    /Vừa rời nhà|Đã tới đích|Rời khỏi chỗ này|từ ngoài vào trong|từ trong toà nhà ra|ghé vào một chỗ|đến tận một điểm|qua đường|Lặp lại nhiều lần/;
  for (let i = 0; i < 3; i++) {
    await expect(dlg.locator('figure svg')).toBeVisible();
    await expect(dlg.locator('figure').getByText(prefixRoute)).toBeVisible();
    await dlg.getByRole('group', { name: 'Chọn động từ' }).getByRole('button').first().click();
    await expect(dlg.getByRole('status').first()).toBeVisible();
    if (i === 0) await expectNoSeriousA11y(page, 'motion-prefix');
    await dlg.getByRole('button', { name: /Tiếp tục|Xem kết quả/ }).click();
  }
});

test.describe('Hội thoại nhập vai', () => {
  test.beforeEach(async ({ page }) => {
    await gotoApp(page, '/');
    await markUnitsPassed(page, [{ id: 'a2-18', level: 'a2' }]);
    await gotoApp(page, '/games');
    await expect(page.getByText(/Đang dùng \d+ từ/)).toBeVisible();
  });

  test('mức dễ: có bản dịch, chọn sai thì chọn lại, đi hết hội thoại tới kết quả', async ({
    page,
  }) => {
    await page.getByRole('link', { name: 'Chơi Hội thoại nhập vai' }).click();
    await expect(page).toHaveURL(/g=roleplay&d=easy/);
    const dlg = page.getByRole('dialog');
    await expect(dlg.getByRole('heading', { name: /В кафе́|В кафе/ })).toBeVisible();
    await expect(dlg.getByText('Chào buổi tối! Chị uống gì ạ?')).toBeVisible();
    await expectNoSeriousA11y(page, 'roleplay');
    const opts = dlg.getByRole('group', { name: 'Chọn câu trả lời' });
    let retried = false;
    for (let guard = 0; guard < 20; guard++) {
      if (await dlg.getByRole('button', { name: 'Xem kết quả' }).isVisible()) break;
      // Chọn lựa chọn cuối còn bấm được: có lúc đúng, có lúc sai — đi qua cả nhánh chọn lại.
      await opts.getByRole('button', { disabled: false }).last().click();
      await expect(dlg.getByRole('status').first()).toBeVisible();
      const again = dlg.getByRole('button', { name: 'Chọn lại' });
      if (await again.isVisible()) {
        if (!retried) await expectNoSeriousA11y(page, 'roleplay-wrong');
        retried = true;
        await again.click();
        await expect(opts.getByRole('button', { disabled: true }).first()).toBeVisible();
      } else await dlg.getByRole('button', { name: 'Tiếp tục' }).click();
    }
    await dlg.getByRole('button', { name: 'Xem kết quả' }).click();
    await expect(dlg.getByText(/Đúng \d+\/\d+/)).toBeVisible();
    await expect(dlg.getByRole('button', { name: /vào ôn tập/ })).toHaveCount(0);
    await dlg.getByRole('button', { name: 'Xong' }).click();
    await expect(page.getByText(/Kỷ lục: \d+%/).first()).toBeVisible();
  });

  test('mức khó: ẩn chữ và bản dịch cho tới khi người học muốn xem', async ({ page }) => {
    await page.getByRole('radio', { name: 'Khó' }).click();
    await page.getByRole('link', { name: 'Chơi Hội thoại nhập vai' }).click();
    const dlg = page.getByRole('dialog');
    await expect(dlg.getByText('Chào buổi tối! Chị uống gì ạ?')).toHaveCount(0);
    await dlg.getByRole('button', { name: 'Hiện chữ' }).click();
    await expect(dlg.getByText('Что бу́дете пить?', { exact: false })).toBeVisible();
    await dlg.getByRole('button', { name: 'Xem nghĩa' }).first().click();
    await expect(dlg.getByText('Chào buổi tối! Chị uống gì ạ?')).toBeVisible();
    await expectNoSeriousA11y(page, 'roleplay-hard');
  });
});
