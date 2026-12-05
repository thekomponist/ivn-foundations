import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const HEADINGS = ['Celestial', 'A Night band', 'Reveal', 'A Marble plate band', 'Motion'];

test('atmosphere: the airy rhythm, and every section heading blurs in', async ({ page }) => {
  await openPage(page, 'atmosphere.html');
  await expect(page.locator('body')).toHaveAttribute('data-fx-airy', '');
  await expect(page.locator('body')).toHaveAttribute('data-motion-dust', '');
  await expect(page.locator('h1')).toHaveAttribute('data-size', 'display');
  await expect(page.locator('main h2')).toHaveText(HEADINGS);
  await expect(page.locator('main h2[data-fx-blur]')).toHaveCount(HEADINGS.length);
  await expect(page.locator('main table[data-fx-blur], main [data-fx-blur] table')).toHaveCount(0);
});

test('atmosphere: the two bands keep their own theme', async ({ page }) => {
  await openPage(page, 'atmosphere.html', { theme: 'marble' });
  await expect(page.locator('section[aria-labelledby="band-night"]')).toHaveAttribute('data-theme', 'night');
  await expect(page.locator('section[aria-labelledby="band-marble"]')).toHaveAttribute('data-theme', 'marble');
  await expect(page.locator('section[aria-labelledby="band-night"]')).toHaveAttribute('data-celestial', 'stars');
});

test('atmosphere: the counts are large numerals over a label, and count up to their value', async ({ page }) => {
  await openPage(page, 'atmosphere.html');
  const counts = page.locator('.fx-counts li');
  await expect(counts).toHaveCount(4);
  await expect(counts.locator('.ivn-label')).toHaveText(['themes', 'anchor colors', 'components', 'icons']);
  await page.locator('.fx-counts').scrollIntoViewIfNeeded();
  await expect(counts.locator('[data-motion-count]')).toHaveText(['2', '8', '12', '17'], { timeout: 5000 });
  const family = await counts
    .first()
    .locator('.site-numeral')
    .evaluate((el) => getComputedStyle(el).fontFamily);
  expect(family).toMatch(/^Cinzel/);
});

test('atmosphere: the HTML of each layer is folded, closed at first', async ({ page }) => {
  await openPage(page, 'atmosphere.html');
  await expect(page.locator('main details.fx-source')).toHaveCount(3);
  await expect(page.locator('main details.fx-source[open]')).toHaveCount(0);
  const first = page.locator('main details.fx-source').first();
  await first.locator('summary').click();
  await expect(first.locator('pre code')).toContainText('celestial.css');
});

test('atmosphere: the prose is trimmed', async ({ page }) => {
  await openPage(page, 'atmosphere.html');
  const words = await page.locator('main p.ivn-text').evaluateAll(
    (ps) =>
      ps
        .filter((p) => !p.closest('table, .ivn-code-block, .ivn-surface'))
        .map((p) => p.innerText)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean).length,
  );
  expect(words).toBeLessThan(150);
});

test('atmosphere: the counts sit two by two on a phone and in one row on desktop', async ({ page }) => {
  await openPage(page, 'atmosphere.html', { width: 375 });
  const tops = () =>
    page.locator('.fx-counts li').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
  let t = await tops();
  expect(t[0]).toBe(t[1]);
  expect(t[2]).toBe(t[3]);
  expect(t[2]).toBeGreaterThan(t[0]);
  await page.setViewportSize({ width: 1280, height: 800 });
  t = await tops();
  expect(new Set(t).size).toBe(1);
});
