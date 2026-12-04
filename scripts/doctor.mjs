#!/usr/bin/env node
// npm run doctor [-- page.html ...]
// Checks the repo setup, and optionally plain HTML pages that use the package
// (doctor reads plain HTML, not only package.json).
// Page checks (load order by <link> or inlined package CSS, no hex in the product's own text): lib/doctor-html.mjs.

import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './lib/browser.mjs';
import { pageChecks } from './lib/doctor-html.mjs';
import { surfaceMarkupProblems } from './lib/surface-markup.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
const report = (ok, msg, hint) => results.push({ ok, msg, hint });

async function has(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function repo() {
  const major = Number(process.versions.node.split('.')[0]);
  report(major >= 22, `Node ${process.versions.node} (needs 22 or newer)`);
  report(await has(path.join(ROOT, 'node_modules')), 'dependencies installed', 'run: npm install');
  for (const f of ['Cinzel-Variable.woff2', 'AROneSans-Variable.woff2', 'OFL-Cinzel.txt', 'OFL-AROneSans.txt']) {
    report(await has(path.join(ROOT, 'packages/foundations/src/fonts', f)), `font file: ${f}`);
  }
  try {
    const browser = await launchBrowser();
    report(true, `browser for checks: ${browser.version()}`);
    await browser.close();
  } catch {
    report(false, 'browser for checks', 'install Google Chrome or set IVN_CHROME_PATH');
  }
}

/** Package scripts a single-file page may inline without the file marker (builds from before 0.1.0 markers). */
async function vendorScripts() {
  const dist = path.join(ROOT, 'packages/foundations/dist');
  const out = {};
  for (const f of [
    'theme.global.js',
    'motion.global.js',
    'vendor/gsap/gsap.min.js',
    'vendor/gsap/ScrollTrigger.min.js',
  ]) {
    if (await has(path.join(dist, f))) out[path.posix.basename(f)] = await readFile(path.join(dist, f), 'utf8');
  }
  return out;
}

async function htmlPage(file, vendor) {
  const html = await readFile(file, 'utf8');
  for (const r of pageChecks(html, file, vendor)) results.push(r);
  // Surface and clickable card markup, read from the DOM.
  if (/ivn-surface/.test(html)) {
    const browser = await launchBrowser();
    try {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.setContent(html, { waitUntil: 'domcontentloaded' });
      const problems = await page.evaluate(`(${surfaceMarkupProblems.toString()})(document)`);
      report(!problems.length, `${file}: Surface markup follows the Surface rules`, problems.join('; '));
    } finally {
      await browser.close();
    }
  }
}

const pages = process.argv.slice(2);
await repo();
const vendor = pages.length ? await vendorScripts() : {};
for (const p of pages) await htmlPage(path.resolve(p), vendor);

let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.msg}${!r.ok && r.hint ? `  (${r.hint})` : ''}`);
}
console.log(failed ? `\ndoctor: ${failed} problem(s)` : '\ndoctor: all good');
process.exit(failed ? 1 : 0);
