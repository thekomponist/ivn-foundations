import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const SECTIONS = ['Surfaces and ink', 'Space', 'Corners', 'Motion', 'Contrast'];

test('tokens: the airy rhythm, and only the section headings blur in', async ({ page }) => {
  await openPage(page, 'tokens.html');
  await expect(page.locator('body')).toHaveAttribute('data-fx-airy', '');
  await expect(page.locator('main h2')).toHaveText(SECTIONS);
  await expect(page.locator('main h2[data-fx-blur]')).toHaveCount(SECTIONS.length);
  // Reference content stays sharp for scanning.
  await expect(page.locator('main table[data-fx-blur], main [data-fx-blur] table')).toHaveCount(0);
});

test('tokens: surfaces are compared on one Night | Marble split', async ({ page }) => {
  await openPage(page, 'tokens.html');
  const box = page.locator('#surfaces ~ * [data-fx-compare], section[aria-labelledby="surfaces"] [data-fx-compare]');
  await expect(box).toHaveCount(1);
  await expect(box.locator('[data-site-render="night"] .site-swatch')).toHaveCount(3);
  await expect(box.locator('[data-site-render="marble"] .site-swatch')).toHaveCount(3);
});

test('compare: the split says how much of each theme shows', async ({ page }) => {
  await openPage(page, 'tokens.html');
  const range = page.locator('section[aria-labelledby="surfaces"] .fx-compare__range');
  await expect(range).toHaveAttribute('aria-valuetext', 'Night 50%, Marble 50%');
  await range.focus();
  await page.keyboard.press('ArrowRight');
  await expect(range).toHaveAttribute('aria-valuetext', 'Night 51%, Marble 49%');
});

test('compare: the handle stays visible in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await openPage(page, 'index.html');
  const handle = page.locator('.fx-compare__handle').first();
  const color = await handle.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(color).not.toBe('rgba(0, 0, 0, 0)');
  const knob = await handle.evaluate((el) => getComputedStyle(el, '::after').borderTopStyle);
  expect(knob).toBe('solid');
});

test('tokens: exactly one glint, on the button that moves the dots', async ({ page }) => {
  await openPage(page, 'tokens.html');
  await expect(page.locator('[data-fx-glint]')).toHaveCount(1);
  await expect(page.locator('[data-fx-glint]')).toHaveText('Move the dots');
  await page.locator('[data-fx-glint]').click();
  await expect(page.locator('#motion-sample')).toHaveAttribute('data-played', '');
});

test('tokens: the contrast tabs still switch panels', async ({ page }) => {
  await openPage(page, 'tokens.html');
  await page.locator('#contrast-tab-plate').click();
  await expect(page.locator('#contrast-panel-plate')).toBeVisible();
  await expect(page.locator('#contrast-panel-page')).toBeHidden();
});

test('tokens: the prose is trimmed', async ({ page }) => {
  await openPage(page, 'tokens.html');
  const words = await page.locator('main p.ivn-text').evaluateAll(
    (ps) =>
      ps
        .filter((p) => !p.closest('[data-fx-compare], table, .site-motion'))
        .map((p) => p.innerText)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean).length,
  );
  expect(words).toBeLessThan(120);
});
