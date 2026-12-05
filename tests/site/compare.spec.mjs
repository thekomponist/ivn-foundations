import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const BOX = '[data-fx-compare]';
const RANGE = `${BOX} .fx-compare__range`;

// Which pane shows at a point x (0..1 of the box width). Hit testing skips inert elements and the range covers
// the box, so both are lifted for the moment of the check.
const paneAt = (page, fraction) =>
  page.locator(BOX).evaluate((box, f) => {
    const range = box.querySelector('.fx-compare__range');
    const panes = [...box.querySelectorAll('.fx-compare__pane')];
    range.style.pointerEvents = 'none';
    panes.forEach((p) => (p.inert = false));
    const r = box.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2);
    range.style.pointerEvents = '';
    panes.forEach((p) => (p.inert = true));
    return el?.closest('.fx-compare__pane')?.getAttribute('data-theme') ?? null;
  }, fraction);

test('the split has a name', async ({ page }) => {
  await openPage(page, 'index.html');
  await expect(page.getByRole('slider', { name: 'Split between Night and Marble' })).toHaveCount(1);
});

test('arrow keys move the split', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator(RANGE).focus();
  for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
  await expect(page.locator(RANGE)).toHaveValue('60');
  expect(await page.locator(BOX).evaluate((el) => el.style.getPropertyValue('--fx-split'))).toBe('60%');
});

test('dragging moves the split', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator(BOX).scrollIntoViewIfNeeded();
  const b = await page.locator(BOX).boundingBox();
  await page.mouse.move(b.x + b.width * 0.5, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  const value = Number(await page.locator(RANGE).inputValue());
  expect(Math.abs(value - 20)).toBeLessThanOrEqual(2);
});

test('the split decides which theme shows', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator(BOX).scrollIntoViewIfNeeded();
  await page.locator(RANGE).fill('0');
  await page.locator(RANGE).dispatchEvent('input');
  expect(await paneAt(page, 0.1)).toBe('marble');
  expect(await paneAt(page, 0.9)).toBe('marble');
  await page.locator(RANGE).fill('100');
  await page.locator(RANGE).dispatchEvent('input');
  expect(await paneAt(page, 0.1)).toBe('night');
  expect(await paneAt(page, 0.9)).toBe('night');
});

test('both panes hold the same sample', async ({ page }) => {
  await openPage(page, 'index.html');
  const texts = await page
    .locator(`${BOX} .fx-compare__pane [data-site-render]`)
    .evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  expect(texts).toHaveLength(2);
  expect(texts[0]).toBe(texts[1]);
  expect(texts[0].length).toBeGreaterThan(10);
});
