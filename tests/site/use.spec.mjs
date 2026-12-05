import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const STEPS = [
  'Copy the files',
  'Link the files in order',
  'Add the theme switch',
  'Build the page from components',
  'Check the page',
];

test('use: the airy rhythm, a display title, and the headings blur in', async ({ page }) => {
  await openPage(page, 'use.html');
  await expect(page.locator('body')).toHaveAttribute('data-fx-airy', '');
  await expect(page.locator('h1')).toHaveAttribute('data-size', 'display');
  await expect(page.locator('main h2[data-fx-blur]')).toHaveCount(STEPS.length + 1);
});

test('use: five numbered steps, each heading named with its number', async ({ page }) => {
  await openPage(page, 'use.html');
  const steps = page.locator('ol.fx-steps > li.fx-step');
  await expect(steps).toHaveCount(5);
  await expect(steps.locator('.fx-step__number')).toHaveText(['1', '2', '3', '4', '5']);
  for (let i = 0; i < STEPS.length; i += 1) {
    await expect(page.getByRole('heading', { level: 2, name: `Step ${i + 1}: ${STEPS[i]}` })).toHaveCount(1);
  }
});

test('use: a line runs from each numeral down to the next, but not past the last', async ({ page }) => {
  await openPage(page, 'use.html');
  const lines = await page.locator('li.fx-step').evaluateAll((els) =>
    els.map((el) => {
      const before = getComputedStyle(el, '::before');
      return before.content !== 'none' && before.borderInlineStartStyle === 'solid';
    }),
  );
  expect(lines).toEqual([true, true, true, true, false]);
});

test('use: the code to copy stays open, and four steps carry a code block', async ({ page }) => {
  await openPage(page, 'use.html');
  await expect(page.locator('main details')).toHaveCount(0);
  await expect(page.locator('li.fx-step .ivn-code-block')).toHaveCount(4);
  await expect(page.locator('li.fx-step').nth(1).locator('pre code')).toContainText('css/tokens.css');
});

test('use: exactly one glint, on the solid link to the code', async ({ page }) => {
  await openPage(page, 'use.html');
  const glint = page.locator('[data-fx-glint]');
  await expect(glint).toHaveCount(1);
  await expect(glint).toHaveText('Get the code on GitHub');
  await expect(glint).toHaveAttribute('data-variant', 'solid');
  await expect(glint).toHaveAttribute('href', 'https://github.com/thekomponist/ivn-foundations');
});

test('use: the steps fit a phone without sideways scrolling of the page', async ({ page }) => {
  await openPage(page, 'use.html', { width: 375, height: 812 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('use: the prose is trimmed', async ({ page }) => {
  await openPage(page, 'use.html');
  const words = await page.locator('main p.ivn-text').evaluateAll(
    (ps) =>
      ps
        .map((p) => p.innerText)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean).length,
  );
  expect(words).toBeLessThan(140);
});
