import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const look = (locator) =>
  locator.evaluate((el) => {
    const s = getComputedStyle(el);
    return { filter: s.filter, opacity: Number(s.opacity) };
  });
const isClear = ({ filter, opacity }) => (filter === 'none' || filter === 'blur(0px)') && opacity > 0.99;

test('a block below the fold starts blurred', async ({ page }) => {
  await openPage(page, 'index.html');
  const last = page.locator('[data-fx-blur]').last();
  await expect.poll(async () => (await look(last)).filter).toMatch(/blur\((?!0px)/);
});

test('a block in the middle of the screen is clear', async ({ page }) => {
  await openPage(page, 'index.html');
  const last = page.locator('[data-fx-blur]').last();
  await last.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(400);
  await expect.poll(async () => isClear(await look(last))).toBe(true);
});

test('reduced motion: every block is clear without scrolling', async ({ page }) => {
  await openPage(page, 'index.html', { reducedMotion: true });
  for (const el of await page.locator('[data-fx-blur]').all()) {
    expect(isClear(await look(el))).toBe(true);
  }
});

test('without GSAP every heading and paragraph is clear', async ({ page }) => {
  await page.route('**/vendor/gsap/**', (route) => route.abort());
  await openPage(page, 'index.html');
  // let the package's own enter reveal (700ms plus stagger) finish first
  await page.waitForTimeout(1200);
  const blurred = await page.evaluate(
    () =>
      [...document.querySelectorAll('h1, h2, p')].filter((el) => {
        const s = getComputedStyle(el);
        return (s.filter !== 'none' && s.filter !== 'blur(0px)') || Number(s.opacity) < 0.99;
      }).length,
  );
  expect(blurred).toBe(0);
});

test('a focused link inside a blurred block is clear', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.evaluate(() => {
    const block = document.createElement('div');
    block.setAttribute('data-fx-blur', '');
    block.id = 'fx-focus-block';
    block.style.filter = 'blur(12px)';
    block.style.opacity = '0.2';
    block.innerHTML = '<a href="#main" id="fx-focus-link">A link</a>';
    document.querySelector('main').prepend(block);
  });
  await page.locator('#fx-focus-link').focus();
  expect(isClear(await look(page.locator('#fx-focus-block')))).toBe(true);
});
