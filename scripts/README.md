# Scripts

## `npm run doctor`

Checks the repository setup and, optionally, plain HTML pages that use the package.

```sh
npm install
npm run doctor -- path/to/page.html [more pages...]
```

For each page it checks:

- the load order of the package CSS and scripts, whether they are linked with `<link>` and `<script src>` or inlined into a single file;
- that the theme boot script comes first in `<head>` and is blocking;
- hex colors in the page's own CSS, scripts, and markup (package files are skipped);
- the Surface markup rules, in a real browser.

The browser check uses an installed Google Chrome or Microsoft Edge. Set `IVN_CHROME_PATH` to use another Chromium.

## Files

| File | What it does |
| --- | --- |
| [`doctor.mjs`](doctor.mjs) | The command. |
| [`lib/doctor-html.mjs`](lib/doctor-html.mjs) | The page checks, without a browser. |
| [`lib/surface-markup.mjs`](lib/surface-markup.mjs) | The Surface markup rules, run in the browser. |
| [`lib/browser.mjs`](lib/browser.mjs) | Starts the browser. |
