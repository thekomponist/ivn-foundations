// Regression tests for the findings of the Stage 1 review.
import { expect, test } from '@playwright/test';
import { openPage, paintedPixels } from './helpers.mjs';

test('canvases redraw sharp when only the pixel ratio changes', async ({ page }) => {
  await openPage(page, 'index.html', { width: 1440, height: 900 });
  await expect.poll(() => paintedPixels(page, 'canvas[data-fx-sky]')).toBeGreaterThan(200);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });
  for (const sel of ['canvas[data-fx-sky]', 'canvas[data-fx-stardust]']) {
    await page.locator(sel).scrollIntoViewIfNeeded();
    await expect
      .poll(() => page.locator(sel).evaluate((c) => c.width === Math.round(c.getBoundingClientRect().width * 2)))
      .toBe(true);
  }
});

test('print shows blurred blocks clear', async ({ page }) => {
  await openPage(page, 'index.html');
  await expect
    .poll(() =>
      page
        .locator('[data-fx-blur]')
        .last()
        .evaluate((el) => getComputedStyle(el).filter),
    )
    .toMatch(/blur\((?!0px)/);
  await page.emulateMedia({ media: 'print' });
  for (const el of await page.locator('[data-fx-blur]').all()) {
    const look = await el.evaluate((n) => [getComputedStyle(n).opacity, getComputedStyle(n).filter]);
    expect(look).toEqual(['1', 'none']);
  }
});

test('the stardust stops drawing when it is at rest', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator('canvas[data-fx-stardust]').scrollIntoViewIfNeeded();
  await page.mouse.move(5, 5);
  await expect.poll(() => paintedPixels(page, 'canvas[data-fx-stardust]')).toBeGreaterThan(500);
  await page.waitForTimeout(2500);
  const arcs = await page.evaluate(async () => {
    const canvas = document.querySelector('canvas[data-fx-stardust]');
    const ctx = canvas.getContext('2d');
    let count = 0;
    const arc = ctx.arc;
    ctx.arc = function (...args) {
      count += 1;
      return arc.apply(this, args);
    };
    await new Promise((done) => setTimeout(done, 500));
    ctx.arc = arc;
    return count;
  });
  expect(arcs).toBe(0);
});

test('a vertical swipe over the compare box scrolls the page', async ({ page }) => {
  await openPage(page, 'index.html');
  expect(await page.locator('.fx-compare__range').evaluate((el) => getComputedStyle(el).touchAction)).toBe('pan-y');
});
