import { expect, test } from '@playwright/test';
import { consoleErrors, openPage } from './helpers.mjs';

test('home has five sections, one glint, no meridian', async ({ page }) => {
  await openPage(page, 'index.html');
  await expect(page.locator('main > section')).toHaveCount(5);
  await expect(page.locator('[data-fx-glint]')).toHaveCount(1);
  await expect(page.locator('[data-celestial="meridian"]')).toHaveCount(0);
  await expect(page.locator('body')).toHaveAttribute('data-fx-airy', '');
  await expect(page.locator('.ivn-surface[data-fx-tint]')).toHaveCount(3);
});

test('phone: no sideways scroll, the sky stays behind the title', async ({ page }) => {
  await openPage(page, 'index.html', { width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  const onTop = await page.locator('h1').evaluate((h1) => {
    const r = h1.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return h1.contains(el);
  });
  expect(onTop).toBe(true);
});

for (const theme of ['night', 'marble']) {
  test(`no console errors in ${theme}`, async ({ page }) => {
    const errors = consoleErrors(page);
    await openPage(page, 'index.html', { theme });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });
}

test('keyboard order follows the page', async ({ page }) => {
  await openPage(page, 'index.html');
  const names = [];
  for (let i = 0; i < 40; i += 1) {
    await page.keyboard.press('Tab');
    const name = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      if (el.matches('.fx-compare__range')) return 'range';
      if (el.closest('footer')) return 'footer:' + el.textContent.trim();
      return el.getAttribute('aria-label') || el.textContent.trim().replace(/\s+/g, ' ');
    });
    if (!name || names.includes(name)) break;
    names.push(name);
  }
  const at = (n) => names.findIndex((x) => x.startsWith(n));
  expect(at('Skip to content')).toBe(0);
  expect(at('Browse the components')).toBeGreaterThan(at('Marble'));
  expect(at('range')).toBeGreaterThan(at('Read the docs'));
  expect(at('footer:Home')).toBeGreaterThan(at('range'));
  expect(at('footer:GitHub')).toBeGreaterThan(at('footer:Home'));
});
