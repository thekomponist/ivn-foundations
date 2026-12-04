# Use it in plain HTML

Copy the package CSS and fonts into a folder, link them in order, and paint a themed page with no build step.

This path needs no Node, no bundler, and no framework. You copy files and link them. At the end you have a page in Night with a working Marble theme.

## Copy the files

The CSS needs no build. Copy these folders of this repository next to your HTML file, and keep the folder layout:

- `packages/foundations/src/css` as `css`
- `packages/foundations/src/fonts` as `fonts`

`css/fonts.css` finds the font files in `fonts`, so do not rename or move them.

The script `theme.global.js` (the theme boot and the theme switch) and `motion.global.js` come in a release build, in `dist/`. Release builds are not published in this repository at the moment. Without the script, set `data-theme` on `<html>` yourself and leave out the `<script>` line below.

## Link the files in order

Put the script first in `<head>`, then the stylesheets. The order matters: `tokens.css` defines the variables, and `theme.css` paints with them.

```html
<!doctype html>
<html lang="en" data-theme="night">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sample page</title>
  <script src="theme.global.js"></script>
  <link rel="stylesheet" href="css/fonts.css">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/theme.css">
  <link rel="stylesheet" href="css/typography.css">
</head>
<body>
  <main>
    <h1 class="ivn-heading">Sample heading</h1>
    <p class="ivn-text">Sample text.</p>
  </main>
</body>
</html>
```

Open the file in a browser. You see a Night page: a dark background with light text and the brand fonts.

## Choose the theme

`data-theme` on `<html>` sets the theme: `night` (the default) or `marble`. Change the value to `marble` and reload to see the light theme. The script `theme.global.js` follows the reader's system setting on the first visit, then remembers a choice. It runs before the first frame, so the page never flashes the wrong theme.

Keep the script blocking. Do not add `async`, `defer`, or `type="module"` to it.

## Add component CSS

Each component has its own file in `css`. Link only the ones you use, after `typography.css`, in the order given on the page of that component. [Reveal](reveal.md) is the exception: it loads last.

## Paint with variables

Colors come from CSS variables, never from hex values. A surface sets its background and its text color together.

```html
<style>
  .note {
    background-color: var(--color-surface-plate-bg);
    color: var(--color-surface-plate-fg);
    padding: var(--space-4);
  }
</style>
<div class="note">Sample note on a plate surface.</div>
```

[Tokens](tokens.md) lists every variable. [Theme](theme.md) adds the theme switch.

Tested in Chrome so far. Firefox and Safari are not checked yet.
