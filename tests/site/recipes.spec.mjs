import { expect, test } from '@playwright/test';
import { openPage } from './helpers.mjs';

const RECIPES = [
  { id: 'explainer', code: 'R-01', title: 'Explainer', name: 'explainer' },
  { id: 'tool', code: 'R-02', title: 'Tool', name: 'tool' },
  { id: 'case-study', code: 'R-03', title: 'Case study', name: 'case study' },
];

test('recipes: the airy rhythm, a display title, and every section heading blurs in', async ({ page }) => {
  await openPage(page, 'recipes.html');
  await expect(page.locator('body')).toHaveAttribute('data-fx-airy', '');
  await expect(page.locator('h1')).toHaveAttribute('data-size', 'display');
  await expect(page.locator('main h2')).toHaveText([...RECIPES.map((r) => r.title), 'Copy a recipe']);
  await expect(page.locator('main h2[data-fx-blur]')).toHaveCount(4);
});

for (const r of RECIPES) {
  test(`recipes: ${r.title} has its code, a short list, its links, and a wireframe`, async ({ page }) => {
    await openPage(page, 'recipes.html');
    const section = page.locator(`section[aria-labelledby="${r.id}"]`);
    await expect(section.locator('.site-numeral')).toHaveText(r.code);
    await expect(section.locator('.fx-recipe-list li')).toHaveCount(3);
    await expect(section.getByRole('link', { name: `Open the ${r.name} preview` })).toHaveAttribute(
      'href',
      `../preview/recipes/${r.id}.html`,
    );
    await expect(section.getByRole('link', { name: `Read the ${r.name} template source` })).toHaveAttribute(
      'href',
      `https://github.com/thekomponist/ivn-foundations/blob/main/packages/foundations/recipes/${r.id}.html`,
    );
    await expect(section.getByRole('link', { name: `Read the ${r.name} recipe page` })).toHaveAttribute(
      'href',
      `https://github.com/thekomponist/ivn-foundations/blob/main/docs/recipes-${r.id}.md`,
    );
    const wire = section.locator(`figure.fx-wire[data-recipe="${r.id}"]`);
    await expect(wire).toHaveAttribute('aria-hidden', 'true');
    await expect(wire).toBeVisible();
  });
}

test('recipes: the wireframes sit beside the text on desktop and below it on a phone', async ({ page }) => {
  await openPage(page, 'recipes.html');
  const section = page.locator('section[aria-labelledby="explainer"]');
  let text = await section.locator('h2').boundingBox();
  let wire = await section.locator('.fx-wire').boundingBox();
  expect(wire.x).toBeGreaterThan(text.x + text.width);
  await page.setViewportSize({ width: 375, height: 812 });
  text = await section.locator('h2').boundingBox();
  wire = await section.locator('.fx-wire').boundingBox();
  expect(wire.y).toBeGreaterThan(text.y);
  expect(wire.x + wire.width).toBeLessThanOrEqual(375);
});

test('recipes: the wireframes are hidden in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await openPage(page, 'recipes.html');
  await expect(page.locator('.fx-wire').first()).toBeHidden();
});

test('recipes: the orbit in the case study wireframe is round', async ({ page }) => {
  await openPage(page, 'recipes.html');
  const orbit = await page.locator('.fx-wire__orbit').boundingBox();
  expect(Math.abs(orbit.width - orbit.height)).toBeLessThan(2);
});

test('recipes: no glint on this page, and the prose is short', async ({ page }) => {
  await openPage(page, 'recipes.html');
  await expect(page.locator('[data-fx-glint]')).toHaveCount(0);
  const words = await page.locator('main p.ivn-text').evaluateAll(
    (ps) =>
      ps
        .map((p) => p.innerText)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean).length,
  );
  expect(words).toBeLessThan(80);
});
