import { expect, test } from '@playwright/test';
import { canvasSignature, openPage, paintedPixels } from './helpers.mjs';

const DUST = 'canvas[data-fx-stardust]';
const LICENSE = 'Code under the MIT license. The IVN name and mark are not licensed.';
const COPYRIGHT = '© 2026 · IVN Foundations 0.1.1';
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
  test(`${file}: footer lists every page, then GitHub`, async ({ page }) => {
    await openPage(page, file);
    const links = page.locator('footer .fx-footer__nav a');
    await expect(links).toHaveCount(9);
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs.slice(0, 8).map((h) => (h === './' ? 'index.html' : h))).toEqual(ORDER);
    expect(hrefs[8]).toBe('https://github.com/thekomponist/ivn-foundations');
    const current = await page.locator('footer .fx-footer__nav a[aria-current="page"]').getAttribute('href');
    expect(current === './' ? 'index.html' : current).toBe(file);
  });

  test(`${file}: footer legal line`, async ({ page }) => {
    await openPage(page, file);
    await expect(page.locator('footer .fx-footer__license')).toHaveText(LICENSE);
    await expect(page.locator('footer .fx-footer__copyright')).toHaveText(COPYRIGHT);
  });

  test(`${file}: footer is balanced: links centered under the word, © on the right`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 }); // the phone layout centers both legal lines
    await openPage(page, file);
    const word = await page.locator(DUST).boundingBox();
    const list = await page.locator('footer .fx-footer__nav ul').evaluate((ul) => {
      const items = [...ul.children].map((li) => li.getBoundingClientRect());
      return { left: Math.min(...items.map((r) => r.left)), right: Math.max(...items.map((r) => r.right)) };
    });
    const wordMid = word.x + word.width / 2;
    expect(Math.abs((list.left + list.right) / 2 - wordMid)).toBeLessThan(4);
    const license = await page.locator('footer .fx-footer__license').boundingBox();
    const copyright = await page.locator('footer .fx-footer__copyright').boundingBox();
    expect(Math.abs(license.x - word.x)).toBeLessThan(2);
    expect(Math.abs(copyright.x + copyright.width - (word.x + word.width))).toBeLessThan(2);
    expect(Math.abs(license.y - copyright.y)).toBeLessThan(4);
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
