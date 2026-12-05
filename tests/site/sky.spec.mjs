import { expect, test } from '@playwright/test';
import { canvasSignature, consoleErrors, openPage, paintedPixels } from './helpers.mjs';

const SKY = 'canvas[data-fx-sky]';
const running = (page) => page.locator(SKY).getAttribute('data-fx-running');

test('the sky draws dots', async ({ page }) => {
  await openPage(page, 'index.html');
  await expect.poll(() => paintedPixels(page, SKY)).toBeGreaterThan(200);
});

test('the sky turns', async ({ page }) => {
  await openPage(page, 'index.html');
  await expect.poll(() => running(page)).toBe('true');
  const a = await canvasSignature(page, SKY);
  await page.waitForTimeout(600);
  expect(await canvasSignature(page, SKY)).not.toBe(a);
});

test('reduced motion: the sky is still', async ({ page }) => {
  await openPage(page, 'index.html', { reducedMotion: true });
  await expect.poll(() => paintedPixels(page, SKY)).toBeGreaterThan(200);
  const a = await canvasSignature(page, SKY);
  await page.waitForTimeout(600);
  expect(await canvasSignature(page, SKY)).toBe(a);
  expect(await running(page)).toBe('false');
});

test('the sky stops off screen', async ({ page }) => {
  await openPage(page, 'index.html');
  await expect.poll(() => running(page)).toBe('true');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => running(page)).toBe('false');
});

test('the sky recolors when the theme changes', async ({ page }) => {
  await openPage(page, 'index.html', { reducedMotion: true });
  await expect.poll(() => paintedPixels(page, SKY)).toBeGreaterThan(200);
  const a = await canvasSignature(page, SKY);
  await page.locator('.ivn-page-header [data-fx-theme-toggle]').click();
  await expect.poll(() => canvasSignature(page, SKY), { timeout: 1000 }).not.toBe(a);
});

test('the sky redraws sharp after a resize', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.setViewportSize({ width: 900, height: 700 });
  await expect
    .poll(() =>
      page
        .locator(SKY)
        .evaluate(
          (c) => c.width === Math.round(c.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2)),
        ),
    )
    .toBe(true);
});

test('no console errors with the sky', async ({ page }) => {
  const errors = consoleErrors(page);
  await openPage(page, 'index.html');
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
});

test('the sky measures itself once per scroll or resize, not on every pointer move', async ({ page }) => {
  await page.addInitScript(() => {
    window.__skyRects = 0;
    const own = HTMLCanvasElement.prototype.getBoundingClientRect;
    HTMLCanvasElement.prototype.getBoundingClientRect = function () {
      if (this.matches('canvas[data-fx-sky]') && window.__skyCounting) window.__skyRects += 1;
      return own.call(this);
    };
  });
  await openPage(page, 'index.html');
  await page.evaluate(() => (window.__skyCounting = true));
  for (let i = 0; i < 20; i += 1) await page.mouse.move(200 + i * 20, 300);
  expect(await page.evaluate(() => window.__skyRects)).toBeLessThanOrEqual(1);
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(200);
  await page.evaluate(() => (window.__skyRects = 0));
  for (let i = 0; i < 10; i += 1) await page.mouse.move(300 + i * 20, 250);
  expect(await page.evaluate(() => window.__skyRects)).toBe(1);
});
