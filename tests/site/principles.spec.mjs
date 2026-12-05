import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const PRINCIPLES = [
  'Restraint is the luxury',
  'Eight anchors, two themes',
  'Gold is the only accent',
  'Every surface owns its ink',
  'Two faces, set by primitives',
  'The floor never moves',
  'A small atmosphere budget',
  'Calm, plain words',
];
const ANCHORS = ['Void', 'Abyss', 'Deep', 'Stone', 'Sand', 'Bronze', 'Gold', 'Ivory'];

test('principles: the airy rhythm and one idea per section', async ({ page }) => {
  await openPage(page, 'principles.html');
  await expect(page.locator('body')).toHaveAttribute('data-fx-airy', '');
  await expect(page.locator('main h2')).toHaveText(PRINCIPLES);
  await expect(page.locator('main h2[data-fx-blur]')).toHaveCount(PRINCIPLES.length);
});

test('principles: each section is numbered in roman numerals', async ({ page }) => {
  await openPage(page, 'principles.html');
  await expect(page.locator('main .site-numeral')).toHaveText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']);
});

test('principles: the eight anchors are shown in order, with their names', async ({ page }) => {
  await openPage(page, 'principles.html');
  await expect(page.locator('.site-anchors li')).toHaveText(ANCHORS);
  const colors = await page
    .locator('.site-anchors .site-anchor-mark')
    .evaluateAll((marks) => marks.map((m) => getComputedStyle(m).backgroundColor));
  expect(new Set(colors).size).toBe(8);
});

test('principles: exactly one glint, on the one filled button', async ({ page }) => {
  await openPage(page, 'principles.html');
  await expect(page.locator('[data-fx-glint]')).toHaveCount(1);
  await expect(page.locator('[data-fx-glint]')).toHaveAttribute('data-variant', 'solid');
  await expect(page.locator('main .ivn-button[data-variant="solid"]')).toHaveCount(1);
});

test('principles: three surfaces, each with its own ink', async ({ page }) => {
  await openPage(page, 'principles.html');
  const inks = await page
    .locator('.site-surfaces > li')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor + '|' + getComputedStyle(el).color));
  expect(inks).toHaveLength(3);
  expect(new Set(inks).size).toBe(3);
});

test('principles: the text is trimmed', async ({ page }) => {
  await openPage(page, 'principles.html');
  const words = await page.locator('main').evaluate((m) => m.innerText.split(/\s+/).filter(Boolean).length);
  expect(words).toBeLessThan(380);
});
