import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const SECTIONS = ['The two faces', 'The type ladder', 'Headings', 'Text, label, and link', 'Type contexts', 'Prose'];

test('typography: the airy rhythm, a display title, and only the section headings blur in', async ({ page }) => {
  await openPage(page, 'typography.html');
  await expect(page.locator('body')).toHaveAttribute('data-fx-airy', '');
  await expect(page.locator('h1')).toHaveAttribute('data-size', 'display');
  await expect(page.locator('main h2')).toHaveText(SECTIONS);
  await expect(page.locator('main h2[data-fx-blur]')).toHaveCount(SECTIONS.length);
  await expect(page.locator('main table[data-fx-blur], main [data-fx-blur] table')).toHaveCount(0);
});

test('typography: each face is shown in its own family', async ({ page }) => {
  await openPage(page, 'typography.html');
  const families = await page
    .locator('.fx-glyph')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).fontFamily));
  expect(families).toHaveLength(2);
  expect(families[0]).toMatch(/^Cinzel/);
  expect(families[1]).toMatch(/^"?AR One Sans/);
});

test('typography: the faces sit side by side on desktop and stack on a phone', async ({ page }) => {
  await openPage(page, 'typography.html');
  let [a, b] = await page.locator('.fx-face').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(Math.abs(a - b)).toBeLessThan(2);
  await page.setViewportSize({ width: 375, height: 812 });
  [a, b] = await page.locator('.fx-face').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(b).toBeGreaterThan(a + 50);
});

test('typography: only the ladder compares both themes; the other examples follow the page theme', async ({ page }) => {
  await openPage(page, 'typography.html');
  await expect(page.locator('main [data-fx-compare]')).toHaveCount(1);
  await expect(page.locator('section[aria-labelledby="ladder"] [data-fx-compare]')).toHaveCount(1);
  await expect(page.locator('main [data-theme]')).toHaveCount(2);
  for (const id of ['headings', 'text', 'contexts', 'prose']) {
    const panel = page.locator(`[data-site-render="${id}"]`);
    await expect(panel).toHaveCount(1);
    await expect(panel).not.toBeEmpty();
    await expect(page.locator(`section[aria-labelledby="${id}"] code[data-site-code]`)).toContainText('class=');
  }
});

test('typography: the sizes table is still there', async ({ page }) => {
  await openPage(page, 'typography.html');
  await expect(page.locator('#sizes-caption')).toHaveText('Sizes in px by type context');
  await expect(page.locator('section[aria-labelledby="contexts"] tbody tr')).toHaveCount(9);
});

test('typography: the prose is trimmed', async ({ page }) => {
  await openPage(page, 'typography.html');
  const words = await page.locator('main p.ivn-text').evaluateAll(
    (ps) =>
      ps
        .filter((p) => !p.closest('.site-example, table'))
        .map((p) => p.innerText)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean).length,
  );
  expect(words).toBeLessThan(130);
});

test('typography: each example folds its HTML into "Show the HTML", closed at first', async ({ page }) => {
  await openPage(page, 'typography.html');
  const folds = page.locator('main details.fx-source');
  await expect(folds).toHaveCount(5);
  await expect(page.locator('main details.fx-source[open]')).toHaveCount(0);
  await expect(page.locator('[data-site-render] .fx-source')).toHaveCount(0);
  const first = folds.first();
  await expect(first.locator('code[data-site-code]')).toBeHidden();
  await first.locator('summary').click();
  await expect(first.locator('code[data-site-code]')).toBeVisible();
  await expect(first.locator('code[data-site-code]')).toContainText('Sample heading');
});
