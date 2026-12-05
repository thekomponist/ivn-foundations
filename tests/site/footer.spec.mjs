import { expect, test } from '@playwright/test';
import { canvasSignature, openPage, paintedPixels } from './helpers.mjs';

const DUST = 'canvas[data-fx-stardust]';
const LICENSE = 'Code under the MIT license. The IVN name and mark are not licensed.';
const COPYRIGHT = '© 2026 · IVN Foundations 0.1.1';
const GITHUB = 'Make it real';
const ORDER = [
  'index.html',
  'principles.html',
  'tokens.html',
  'typography.html',
  'components.html',
  'atmosphere.html',
  'recipes.html',
  'use.html',
];
const PAGES_TO_CHECK = ORDER;

for (const file of PAGES_TO_CHECK) {
  test(`${file}: the header lists every page but Home, and marks the current one`, async ({ page }) => {
    await openPage(page, file);
    const links = page.locator('header .ivn-page-nav a');
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(ORDER.slice(1));
    const current = page.locator('header .ivn-page-nav a[aria-current="page"]');
    if (file === 'index.html') await expect(current).toHaveCount(0);
    else await expect(current).toHaveAttribute('href', file);
  });

  test(`${file}: the footer has no link row, only the GitHub box`, async ({ page }) => {
    await openPage(page, file);
    await expect(page.locator('footer nav')).toHaveCount(0);
    const links = page.locator('footer a');
    await expect(links).toHaveCount(1);
    await expect(links).toHaveAttribute('href', 'https://github.com/thekomponist/ivn-foundations');
    await expect(links).toHaveText(GITHUB);
  });

  test(`${file}: footer legal line`, async ({ page }) => {
    await openPage(page, file);
    await expect(page.locator('footer .fx-footer__license')).toHaveText(LICENSE);
    await expect(page.locator('footer .fx-footer__copyright')).toHaveText(COPYRIGHT);
  });

  test(`${file}: footer is balanced: license on the left, GitHub box then © on the right`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 }); // the phone layout centers the legal row
    await openPage(page, file);
    const word = await page.locator(DUST).boundingBox();
    const license = await page.locator('footer .fx-footer__license').boundingBox();
    const box = await page.locator('footer .fx-footer__github').boundingBox();
    const copyright = await page.locator('footer .fx-footer__copyright').boundingBox();
    expect(Math.abs(license.x - word.x)).toBeLessThan(2);
    expect(Math.abs(copyright.x + copyright.width - (word.x + word.width))).toBeLessThan(2);
    expect(box.x + box.width).toBeLessThan(copyright.x);
    expect(box.x).toBeGreaterThan(license.x + license.width);
    const mid = (r) => r.y + r.height / 2;
    expect(Math.abs(mid(box) - mid(copyright))).toBeLessThan(4);
    expect(Math.abs(mid(license) - mid(copyright))).toBeLessThan(4);
  });

  test(`${file}: the stardust word is drawn`, async ({ page }) => {
    await openPage(page, file);
    await page.locator(DUST).scrollIntoViewIfNeeded();
    await expect.poll(() => paintedPixels(page, DUST)).toBeGreaterThan(500);
  });
}

test('the dust scatters under the pointer and settles back', async ({ page }) => {
  await openPage(page, 'index.html');
  const canvas = page.locator(DUST);
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => paintedPixels(page, DUST)).toBeGreaterThan(500);
  const box = await canvas.boundingBox();
  // Stir once and let it settle, so the resting picture is drawn the same way as the one compared later
  // (a canvas at rest is not redrawn, see canvasSignature).
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
  await page.waitForTimeout(300);
  await page.mouse.move(5, 5);
  await page.waitForTimeout(3000);
  const rest = await canvasSignature(page, DUST);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
  await page.waitForTimeout(400);
  expect(await canvasSignature(page, DUST)).not.toBe(rest);
  await page.mouse.move(5, 5);
  await page.waitForTimeout(3000);
  expect(await canvasSignature(page, DUST)).toBe(rest);
});

test('reduced motion: the dust is still', async ({ page }) => {
  await openPage(page, 'index.html', { reducedMotion: true });
  await page.locator(DUST).scrollIntoViewIfNeeded();
  await expect.poll(() => paintedPixels(page, DUST)).toBeGreaterThan(500);
  expect(await page.locator(DUST).getAttribute('data-fx-running')).toBe('false');
});

test('the dust recolors when the theme changes', async ({ page }) => {
  await openPage(page, 'index.html', { reducedMotion: true });
  await page.locator(DUST).scrollIntoViewIfNeeded();
  await expect.poll(() => paintedPixels(page, DUST)).toBeGreaterThan(500);
  const a = await canvasSignature(page, DUST);
  await page.evaluate(() => (document.documentElement.dataset.theme = 'marble'));
  await expect.poll(() => canvasSignature(page, DUST), { timeout: 1000 }).not.toBe(a);
});

test('print and forced colors hide the dust', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.emulateMedia({ media: 'print' });
  expect(await page.locator(DUST).evaluate((c) => getComputedStyle(c).display)).toBe('none');
  await page.emulateMedia({ media: 'screen', forcedColors: 'active' });
  expect(await page.locator(DUST).evaluate((c) => getComputedStyle(c).display)).toBe('none');
});

for (const width of [960, 1000, 1060, 1100, 1120, 1280, 1440]) {
  test(`the header fits at ${width}px: seven links or the menu button, never cut off`, async ({ page }) => {
    await openPage(page, 'principles.html', { width });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const actions = await page.locator('.ivn-page-header__actions').boundingBox();
    expect(actions.x + actions.width).toBeLessThanOrEqual(width);
    const nav = page.locator('.ivn-page-nav');
    const button = page.locator('.ivn-page-menu-button');
    if (await nav.isVisible()) {
      const box = await nav.boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(actions.x);
      await expect(button).toBeHidden();
    } else {
      await expect(button).toBeVisible();
      await button.click();
      await expect(page.locator('.ivn-page-menu')).toBeVisible();
    }
  });
}
