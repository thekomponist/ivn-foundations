// Shared helpers for the showcase site tests (Playwright Test).

/**
 * Collects console errors and page errors. Attach before openPage().
 * The favicon 404 is expected (the site has no favicon), so it is ignored.
 * @param {import('@playwright/test').Page} page
 * @returns {string[]}
 */
export function consoleErrors(page) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const url = msg.location()?.url ?? '';
    if (url.includes('favicon.ico') || msg.text().includes('favicon.ico')) return;
    errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  return errors;
}

/**
 * Opens a page of the site with a theme, a reduced-motion setting and a viewport.
 * @param {import('@playwright/test').Page} page
 * @param {string} path page file inside site/, for example 'index.html'
 */
export async function openPage(
  page,
  path,
  { theme = 'night', reducedMotion = false, width = 1280, height = 800 } = {},
) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
  await page.addInitScript((value) => {
    try {
      localStorage.setItem('ivn-theme', value);
    } catch {
      // storage can be blocked; the page then starts in Night
    }
  }, theme);
  await page.goto('/site/' + path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
}

/**
 * A short fingerprint of everything drawn on a canvas, to compare two moments.
 * Chrome moves a canvas from GPU to software drawing after its first pixel read, and the two draw dot edges a
 * little differently. So the canvas is read once, two frames are let by, and only then is the fingerprint taken:
 * every fingerprint then comes from the same kind of drawing.
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @returns {Promise<string>}
 */
export function canvasSignature(page, selector) {
  return page.evaluate(async (sel) => {
    const canvas = document.querySelector(sel);
    if (!(canvas instanceof HTMLCanvasElement) || !canvas.width || !canvas.height) return 'empty';
    canvas.getContext('2d').getImageData(0, 0, 1, 1);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    let painted = 0;
    for (let i = 0; i < data.length; i += 1) {
      hash = Math.imul(hash ^ data[i], 16777619) >>> 0;
      if (i % 4 === 3 && data[i] > 0) painted += 1;
    }
    return painted + ':' + hash.toString(16);
  }, selector);
}

/** Number of non-transparent pixels on a canvas. */
export async function paintedPixels(page, selector) {
  const sig = await canvasSignature(page, selector);
  return sig === 'empty' ? 0 : Number(sig.split(':')[0]);
}

export const PAGES = [
  'index.html',
  'principles.html',
  'tokens.html',
  'typography.html',
  'components.html',
  'atmosphere.html',
  'recipes.html',
  'use.html',
];
