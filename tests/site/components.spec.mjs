import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const SECTIONS = [
  'Button',
  'Surface',
  'Form field',
  'Page frame',
  'Disclosure',
  'Tabs',
  'Table',
  'Code block',
  'Dialog',
  'Toast',
  'Callout',
  'Divider',
];
const SINGLE = [
  'surface',
  'form-field',
  'disclosure',
  'tabs',
  'table',
  'code-block',
  'dialog',
  'toast',
  'callout',
  'divider',
];

test('components: the airy rhythm, a display title, and the twelve headings blur in', async ({ page }) => {
  await openPage(page, 'components.html');
  await expect(page.locator('body')).toHaveAttribute('data-fx-airy', '');
  await expect(page.locator('h1')).toHaveAttribute('data-size', 'display');
  await expect(page.locator('main h2[data-fx-blur]')).toHaveText(SECTIONS);
  await expect(page.locator('main h2[data-fx-blur]')).toHaveCount(SECTIONS.length);
  await expect(page.locator('main nav .ivn-navlist__link')).toHaveCount(SECTIONS.length);
});

test('components: the buttons compare both themes; every other example renders once', async ({ page }) => {
  await openPage(page, 'components.html');
  await expect(page.locator('main [data-fx-compare]')).toHaveCount(1);
  const box = page.locator('section[aria-labelledby="button"] [data-fx-compare]');
  await expect(box.locator('[data-site-render="night"] .ivn-button')).toHaveCount(5);
  await expect(box.locator('[data-site-render="marble"] .ivn-button')).toHaveCount(5);
  for (const id of SINGLE) {
    const panel = page.locator(`section[aria-labelledby="${id}"] [data-site-render]`);
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAttribute('data-site-render', id);
    await expect(panel).not.toBeEmpty();
  }
});

test('components: exactly one glint, on the button that sends a toast', async ({ page }) => {
  await openPage(page, 'components.html');
  const glint = page.locator('[data-fx-glint]');
  await expect(glint).toHaveCount(1);
  await expect(glint).toHaveText('Show a sample toast');
  await glint.click();
  await expect(page.locator('.ivn-toaster .ivn-toast')).toHaveCount(1);
});

test('components: the sample dialog still opens and closes', async ({ page }) => {
  await openPage(page, 'components.html');
  const panel = page.locator('section[aria-labelledby="dialog"] [data-site-render]');
  await panel.getByRole('button', { name: 'Delete sample project' }).click();
  const dialog = panel.locator('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('components: the tabs example still switches panels', async ({ page }) => {
  await openPage(page, 'components.html');
  const panel = page.locator('section[aria-labelledby="tabs"] [data-site-render]');
  const tabs = panel.getByRole('tab');
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
});

test('components: the prose is trimmed', async ({ page }) => {
  await openPage(page, 'components.html');
  const words = await page.locator('main p.ivn-text').evaluateAll(
    (ps) =>
      ps
        .filter((p) => !p.closest('.site-example, table, .ivn-code-block'))
        .map((p) => p.innerText)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean).length,
  );
  expect(words).toBeLessThan(200);
});

test('components: each example folds its HTML into "Show the HTML", closed at first', async ({ page }) => {
  await openPage(page, 'components.html');
  const folds = page.locator('main details.fx-source');
  await expect(folds).toHaveCount(SECTIONS.length);
  await expect(page.locator('main details.fx-source[open]')).toHaveCount(0);
  const first = folds.first();
  await expect(first.locator('code[data-site-code]')).toBeHidden();
  await first.locator('summary').click();
  await expect(first.locator('code[data-site-code]')).toBeVisible();
  await expect(first.locator('code[data-site-code]')).toContainText('ivn-button');
});

test('components: the button row sits in the middle of the split', async ({ page }) => {
  await openPage(page, 'components.html');
  const box = page.locator('section[aria-labelledby="button"] [data-fx-compare]');
  const frame = await box.boundingBox();
  const row = await box.locator('[data-site-render="night"] [data-direction="row"] .ivn-button').evaluateAll((els) => {
    const r = els.map((el) => el.getBoundingClientRect());
    return { left: Math.min(...r.map((x) => x.left)), right: Math.max(...r.map((x) => x.right)) };
  });
  const middle = (row.left + row.right) / 2;
  expect(Math.abs(middle - (frame.x + frame.width / 2))).toBeLessThan(24);
});

test('components: the examples themselves are not folded', async ({ page }) => {
  await openPage(page, 'components.html');
  await expect(
    page.locator('[data-site-render] .fx-source, script[data-site-source]').filter({ hasText: 'Show the HTML' }),
  ).toHaveCount(0);
  await expect(page.locator('section[aria-labelledby="code-block"] [data-site-render] .ivn-code-block')).toBeVisible();
});
