import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const HOST = '[data-fx-glint]';

test('a glint host holds one hidden comet svg with five rects', async ({ page }) => {
  await openPage(page, 'index.html');
  const svg = page.locator(`${HOST} > svg.fx-glint`);
  await expect(svg).toHaveCount(1);
  await expect(svg).toHaveAttribute('aria-hidden', 'true');
  await expect(svg.locator('rect')).toHaveCount(5);
});

test('the comet moves', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator(`${HOST} > svg.fx-glint`).waitFor({ state: 'attached' });
  const runningAnimations = await page.evaluate(
    () =>
      document.getAnimations().filter((a) => a.effect?.target?.closest?.('.fx-glint') && a.playState === 'running')
        .length,
  );
  expect(runningAnimations).toBeGreaterThan(0);
});

test('the comet pauses off screen', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator(`${HOST} > svg.fx-glint`).waitFor({ state: 'attached' });
  await page.evaluate(() => {
    const spacer = document.createElement('div');
    spacer.style.height = '5000px';
    document.body.append(spacer);
    window.scrollTo(0, document.body.scrollHeight);
  });
  await expect(page.locator(HOST)).toHaveAttribute('data-fx-paused', '');
});

test('reduced motion shows a still thin border', async ({ page }) => {
  await openPage(page, 'index.html', { reducedMotion: true });
  await page.locator(`${HOST} > svg.fx-glint`).waitFor({ state: 'attached' });
  const result = await page.evaluate(() => {
    const rects = [...document.querySelectorAll('.fx-glint rect')];
    const running = document
      .getAnimations()
      .filter((a) => a.effect?.target?.closest?.('.fx-glint') && a.playState === 'running').length;
    const visible = rects.filter((r) => getComputedStyle(r).display !== 'none');
    return { running, visible: visible.length, opacity: visible.map((r) => getComputedStyle(r).strokeOpacity) };
  });
  expect(result.running).toBe(0);
  expect(result.visible).toBe(1);
  expect(result.opacity).toEqual(['0.5']);
});

test('forced colors hide the comet', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/site/index.html');
  await page.locator(`${HOST} > svg.fx-glint`).waitFor({ state: 'attached' });
  expect(await page.locator(`${HOST} > svg.fx-glint`).evaluate((el) => getComputedStyle(el).display)).toBe('none');
});

test('the button stays clickable through the comet', async ({ page }) => {
  await openPage(page, 'index.html');
  await page.locator(`${HOST} > svg.fx-glint`).waitFor({ state: 'attached' });
  const hit = await page.locator(HOST).evaluate((host) => {
    const r = host.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return host.contains(el) && !el.closest('.fx-glint');
  });
  expect(hit).toBe(true);
});
