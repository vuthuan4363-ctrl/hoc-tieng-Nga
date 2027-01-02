import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Page } from '@playwright/test';
import { placementPromptRu } from '../../src/lib/taskLang';
import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

/** Đáp án đúng theo câu hỏi, đọc từ ngân hàng câu hỏi (để mô phỏng người học giỏi). */
const correctByPrompt = new Map<string, Set<string>>();
for (const lv of ['a0', 'a1', 'a2', 'b1', 'b2']) {
  const items = JSON.parse(
    readFileSync(resolve(import.meta.dirname, `../../content/placement/${lv}.json`), 'utf8'),
  ) as {
    questions: {
      prompt: string;
      promptRu?: string;
      options: { text: string; correct: boolean }[];
    }[];
  };
  for (const q of items.questions) {
    // Câu B1 trở lên hiện đề tiếng Nga (DECISIONS mục 76): tra theo cả hai.
    const ru = q.promptRu ?? placementPromptRu(q.prompt);
    for (const key of ru ? [q.prompt, ru] : [q.prompt]) {
      const set = correctByPrompt.get(key) ?? new Set<string>();
      q.options.filter((o) => o.correct).forEach((o) => set.add(o.text));
      correctByPrompt.set(key, set);
    }
  }
}

async function pick(page: Page, right: boolean) {
  const prompt = (await page.locator('main h1').innerText()).trim();
  const ok = correctByPrompt.get(prompt) ?? new Set<string>();
  const labels = page.locator('form label');
  const n = await labels.count();
  for (let i = 0; i < n; i++) {
    const t = (await labels.nth(i).innerText()).trim();
    if (ok.has(t) === right) {
      await labels.nth(i).click();
      return;
    }
  }
  await labels.first().click();
}

test('dừng sớm: dưới 8 câu không đưa ra cấp; câu đang chọn vẫn được tính', async ({ page }) => {
  await gotoApp(page, '/placement');
  await page.getByRole('button', { name: 'Bắt đầu test' }).click();
  for (let i = 0; i < 6; i++) {
    await pick(page, true);
    await page.getByRole('button', { name: 'Câu tiếp theo' }).click();
  }
  // Câu 7 đã chọn đáp án nhưng chưa bấm «Câu tiếp theo».
  await pick(page, true);
  await page.getByRole('button', { name: 'Dừng và xem kết quả' }).click();
  await expect(page.getByRole('heading', { name: 'Bạn mới làm 7 câu' })).toBeVisible();
  await expect(page.getByText('Kết quả xếp lớp')).toHaveCount(0);
  await expectNoSeriousA11y(page, 'placement-too-few');
  await page.getByRole('button', { name: 'Làm tiếp' }).click();
  await expect(page.getByText(/^Câu 8 ·/)).toBeVisible();
  await pick(page, true);
  await page.getByRole('button', { name: 'Dừng và xem kết quả' }).click();
  await expect(page.getByRole('heading', { name: 'Kết quả xếp lớp' })).toBeVisible();
  await expect(page.getByText(/đúng 8\/8 câu/)).toBeVisible();
});

test('làm đúng hết: không gợi ý cấp chưa có nội dung', async ({ page }) => {
  await gotoApp(page, '/placement');
  await page.getByRole('button', { name: 'Bắt đầu test' }).click();
  for (let i = 0; i < 31; i++) {
    const next = page.getByRole('button', { name: 'Câu tiếp theo' });
    if (!(await next.isVisible())) break;
    await pick(page, true);
    await next.click();
  }
  await expect(page.getByRole('heading', { name: 'Kết quả xếp lớp' })).toBeVisible();
  // Ngân hàng có câu B2 nhưng nội dung mới tới B1: gợi ý B1 và nói rõ lý do.
  await expect(page.locator('main [class*="bigLevel"]')).toHaveText('B1');
  await expect(page.getByText('Nội dung cấp cao hơn đang được bổ sung')).toBeVisible();
  await expect(page.getByText(/nên bắt đầu ở cấp B2|nên bắt đầu ở cấp C1/)).toHaveCount(0);
  await expectNoSeriousA11y(page, 'placement-capped');
});
