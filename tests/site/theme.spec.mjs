import { expect, test } from '@playwright/test';
import { PAGES, openPage } from './helpers.mjs';

const TOGGLE = '.ivn-page-header [data-fx-theme-toggle]';

for (const file of PAGES) {
  test(`${file}: one icon button switches the theme`, async ({ page }) => {
    await openPage(page, file);
    await expect(page.locator('.ivn-theme-switch')).toHaveCount(0);
    await expect(page.locator(TOGGLE)).toHaveCount(1);
  });
}

test('Night shows the moon, Marble shows the sun, and the label names the next theme', async ({ page }) => {
  await openPage(page, 'index.html');
  const toggle = page.locator(TOGGLE);
  await expect(toggle.locator('[data-icon="moon"]')).toBeVisible();
  await expect(toggle.locator('[data-icon="sun"]')).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-label', 'Switch to Marble');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'marble');
  await expect(toggle.locator('[data-icon="sun"]')).toBeVisible();
  await expect(toggle.locator('[data-icon="moon"]')).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-label', 'Switch to Night');
  expect(await page.evaluate(() => localStorage.getItem('ivn-theme'))).toBe('marble');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
});

test('a saved Marble theme starts with the sun and the right label', async ({ page }) => {
  await openPage(page, 'tokens.html', { theme: 'marble' });
  await expect(page.locator(TOGGLE).locator('[data-icon="sun"]')).toBeVisible();
  await expect(page.locator(TOGGLE)).toHaveAttribute('aria-label', 'Switch to Night');
});

test('the keyboard switches the theme', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator(TOGGLE).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'marble');
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
});

test('a click sparkles around the icon, then the sparks are gone', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator(TOGGLE).click();
  await expect(page.locator(TOGGLE + ' .fx-spark').first()).toBeAttached();
  await expect(page.locator(TOGGLE + ' .fx-spark')).toHaveCount(0, { timeout: 3000 });
});

test('the switch runs as a view transition that grows from the button', async ({ page }) => {
  await page.addInitScript(() => {
    window.__fxTransitions = 0;
    const start = document.startViewTransition?.bind(document);
    if (start)
      document.startViewTransition = (cb) => {
        window.__fxTransitions += 1;
        return start(cb);
      };
  });
  await openPage(page, 'index.html');
  await page.locator(TOGGLE).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'marble');
  expect(await page.evaluate(() => window.__fxTransitions)).toBe(1);
});

test('reduced motion: the theme switches at once, with no sparkle and no transition', async ({ page }) => {
  await page.addInitScript(() => {
    window.__fxTransitions = 0;
    const start = document.startViewTransition?.bind(document);
    if (start)
      document.startViewTransition = (cb) => {
        window.__fxTransitions += 1;
        return start(cb);
      };
  });
  await openPage(page, 'index.html', { reducedMotion: true });
  await page.locator(TOGGLE).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'marble');
  await expect(page.locator(TOGGLE + ' .fx-spark')).toHaveCount(0);
  expect(await page.evaluate(() => window.__fxTransitions)).toBe(0);
});

test('a quick double click lands on the theme the reader expects, without overlapping transitions', async ({
  page,
}) => {
  let crashed = false;
  page.on('crash', () => (crashed = true));
  await openPage(page, 'index.html');
  await page.locator(TOGGLE).dblclick();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'marble');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
  await page.locator(TOGGLE).click();
  await page.locator(TOGGLE).click();
  await page.locator(TOGGLE).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'marble');
  await page.waitForTimeout(4000);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'marble');
  expect(crashed).toBe(false);
});

test('footer: the GitHub link is a small box that says "Make it real"', async ({ page }) => {
  await openPage(page, 'index.html');
  const link = page.locator('footer .fx-footer__github');
  await expect(link).toHaveText('Make it real');
  await expect(link).toHaveAttribute('href', 'https://github.com/thekomponist/ivn-foundations');
  await expect(link).toHaveAccessibleName(/^Make it real.*GitHub/);
  const box = await link.boundingBox();
  expect(box.height).toBeLessThanOrEqual(32);
  expect(box.height).toBeGreaterThanOrEqual(24);
  expect(box.width).toBeLessThan(140);
});
