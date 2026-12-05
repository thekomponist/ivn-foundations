import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

// Adds a test canvas far below the content and starts IVNFx.canvasLoop on it.
async function addLoopCanvas(page) {
  await page.evaluate(() => {
    const spacer = document.createElement('div');
    spacer.style.height = '3000px';
    spacer.id = 'fx-test-spacer';
    const canvas = document.createElement('canvas');
    canvas.id = 'fx-test-canvas';
    canvas.style.cssText = 'display:block;width:200px;height:120px';
    document.body.append(canvas, spacer);
    window.__fx = { setup: 0, frame: 0, theme: 0 };
    window.IVNFx.canvasLoop(canvas, {
      setup: () => (window.__fx.setup += 1),
      frame: () => (window.__fx.frame += 1),
      theme: () => (window.__fx.theme += 1),
    });
  });
}

const running = (page) => page.locator('#fx-test-canvas').getAttribute('data-fx-running');

test('color() resolves a token to an rgb triple', async ({ page }) => {
  await openPage(page, 'index.html');
  const rgb = await page.evaluate(() => window.IVNFx.color(document.documentElement, '--color-gold'));
  expect(rgb).toHaveLength(3);
  for (const v of rgb) {
    expect(Number.isInteger(v)).toBe(true);
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThanOrEqual(255);
  }
});

test('canvasLoop runs only while the canvas is on screen', async ({ page }) => {
  await openPage(page, 'index.html');
  await addLoopCanvas(page);
  await page.locator('#fx-test-canvas').scrollIntoViewIfNeeded();
  await expect.poll(() => running(page)).toBe('true');
  await page.evaluate(() => document.getElementById('fx-test-spacer').scrollIntoView({ block: 'end' }));
  await page.evaluate(() => window.scrollBy(0, 5000));
  await expect.poll(() => running(page)).toBe('false');
  await page.locator('#fx-test-canvas').scrollIntoViewIfNeeded();
  await expect.poll(() => running(page)).toBe('true');
});

test('canvasLoop draws one still frame with reduced motion', async ({ page }) => {
  await openPage(page, 'index.html', { reducedMotion: true });
  await addLoopCanvas(page);
  await page.locator('#fx-test-canvas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  expect(await running(page)).toBe('false');
  expect(await page.evaluate(() => window.__fx.frame)).toBe(1);
});

test('canvasLoop calls theme() when the theme changes', async ({ page }) => {
  await openPage(page, 'index.html');
  await addLoopCanvas(page);
  await page.evaluate(() => (document.documentElement.dataset.theme = 'marble'));
  await expect.poll(() => page.evaluate(() => window.__fx.theme)).toBe(1);
});
