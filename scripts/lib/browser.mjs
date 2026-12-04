// Launch a Chromium browser for checks without downloading one:
// 1) IVN_CHROME_PATH (an executable path), 2) the installed Google Chrome (channel "chrome"),
// 3) Microsoft Edge (channel "msedge"), 4) a Playwright-managed Chromium if one was installed.
// launchEngine() also opens the Playwright-managed Firefox and WebKit
// (install them once with `npx playwright install firefox webkit`).

import { chromium, firefox, webkit } from '@playwright/test';

export async function launchBrowser() {
  const attempts = [];
  if (process.env.IVN_CHROME_PATH) attempts.push({ executablePath: process.env.IVN_CHROME_PATH });
  attempts.push({ channel: 'chrome' }, { channel: 'msedge' }, {});
  const errors = [];
  for (const options of attempts) {
    try {
      return await chromium.launch({ headless: true, ...options });
    } catch (err) {
      errors.push(`${JSON.stringify(options)}: ${String(err.message).split('\n')[0]}`);
    }
  }
  throw new Error(
    'No Chromium browser found. Install Google Chrome, or set IVN_CHROME_PATH.\n  ' + errors.join('\n  '),
  );
}

/** @param {'chromium' | 'firefox' | 'webkit'} name */
export async function launchEngine(name) {
  if (name === 'chromium') return launchBrowser();
  const type = { firefox, webkit }[name];
  if (!type) throw new Error(`unknown browser engine "${name}" (chromium, firefox, webkit)`);
  try {
    return await type.launch({ headless: true });
  } catch (err) {
    throw new Error(
      `${name} did not start. Install the Playwright browsers once: npx playwright install firefox webkit\n  ${String(err.message).split('\n')[0]}`,
      { cause: err },
    );
  }
}

/** True when the browser is Chromium: Chrome DevTools Protocol and tracing exist only there. */
export const isChromium = (browser) => browser.browserType().name() === 'chromium';

/**
 * Waits until the page's fonts have loaded. Works with JavaScript off too: Firefox never settles a promise handed back
 * to page.evaluate in a page without JavaScript (document.fonts.ready hangs there), so the status is polled instead.
 */
export async function fontsLoaded(page, timeoutMs = 30_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if ((await page.evaluate(() => document.fonts.status)) === 'loaded') return true;
    await page.waitForTimeout(100);
  }
  return false;
}
