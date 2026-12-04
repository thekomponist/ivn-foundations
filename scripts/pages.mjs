#!/usr/bin/env node
// npm run pages [-- out-folder]
// Puts the showcase site together for GitHub Pages, in _site/ by default. It only copies files: the pages in
// site/ stay exactly as written and keep their relative paths.
//
// _site/
//   index.html                      sends the reader on to site/
//   site/                           the showcase pages, unchanged
//   packages/foundations/src/css    the package CSS the pages link with ../packages/...
//   packages/foundations/src/fonts
//   preview/                        the three recipes, in the folder layout they expect:
//     css/ fonts/ theme.global.js motion.global.js vendor/gsap/ recipes/*.html

import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(ROOT, process.argv[2] ?? '_site');
const from = (...p) => path.join(ROOT, ...p);
const to = (...p) => path.join(OUT, ...p);

const redirect = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>IVN Foundations</title>
    <meta http-equiv="refresh" content="0; url=site/">
    <link rel="canonical" href="site/">
  </head>
  <body>
    <p><a href="site/">Open the IVN Foundations site</a></p>
  </body>
</html>
`;

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await writeFile(to('index.html'), redirect);
await writeFile(to('.nojekyll'), '');
await cp(from('site'), to('site'), { recursive: true });
for (const dir of ['css', 'fonts']) {
  await cp(from('packages/foundations/src', dir), to('packages/foundations/src', dir), { recursive: true });
  await cp(from('packages/foundations/src', dir), to('preview', dir), { recursive: true });
}
for (const file of ['theme.global.js', 'motion.global.js']) await cp(from('site', file), to('preview', file));
await cp(from('site/vendor'), to('preview/vendor'), { recursive: true });
// The recipes load the engine with data-vendor, which the 0.1.1 engine in site/ does not read yet. The preview
// copies load GSAP with their own tags instead, the form 0.1.1 supports. The source files stay as they are.
const ONE_TAG = '<script src="../motion.global.js" data-vendor="../vendor/gsap/" defer></script>';
const THREE_TAGS = [
  '<script src="../vendor/gsap/gsap.min.js" defer></script>',
  '<script src="../vendor/gsap/ScrollTrigger.min.js" defer></script>',
  '<script src="../motion.global.js" defer></script>',
];
await mkdir(to('preview/recipes'), { recursive: true });
for (const name of await readdir(from('packages/foundations/recipes'))) {
  if (!name.endsWith('.html')) continue;
  const html = await readFile(from('packages/foundations/recipes', name), 'utf8');
  const at = html.indexOf(ONE_TAG);
  if (at === -1 && html.includes('data-vendor=')) throw new Error(`pages: could not adapt ${name}`);
  const pad = at === -1 ? '' : html.slice(html.lastIndexOf('\n', at) + 1, at);
  const fixed = html.replace(ONE_TAG, THREE_TAGS.join(`\n${pad}`));
  await writeFile(to('preview/recipes', name), fixed);
}
console.log(`pages: site put together in ${path.relative(ROOT, OUT) || '.'}`);
