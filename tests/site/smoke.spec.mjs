import { expect, test } from '@playwright/test';
import { PAGES, consoleErrors, openPage } from './helpers.mjs';

for (const file of PAGES) {
  test(`${file} loads without console errors`, async ({ page }) => {
    const errors = consoleErrors(page);
    await openPage(page, file);
    expect(await page.title()).toContain('IVN');
    expect(errors).toEqual([]);
  });
}
