<p align="center">
  <img src="assets/logo/ivn-mark-gold.svg" alt="IVN mark" width="72">
</p>

# IVN Foundations

The IVN brand system for the web: two themes, a gold accent, and a celestial, classic, quiet-luxury mood. It ships as the package `@ivn/foundations`.

It is CSS first. Every component works in one plain HTML file with no build step. React components and a Tailwind CSS v4 layer are optional.

## What you get

- **Two themes** from the same eight anchor colors: **Night** (deep navy with gold, the default) and **Marble** (warm ivory with navy).
- **Tokens** as plain CSS custom properties: color, space, corners, type, and motion.
- **Two fonts**, bundled: Cinzel for headings and AR One Sans for text (both SIL OFL 1.1).
- **Components** as CSS classes and as React: type primitives, layout, logo slot, button, surface, form fields, page frame, disclosure, tabs, table, code block, dialog, toast, callout, divider, and icons.
- **Atmosphere**: a Celestial star backdrop, reveal on scroll, and an optional motion layer. `prefers-reduced-motion` turns all motion off.
- **Recipes**: three complete page templates (explainer, tool, case study) to copy.
- **Accessibility floor**: WCAG 2.2 AA contrast in both themes, visible focus, full keyboard use, and 24px touch targets.
- **Rules for coding agents** in `llms.txt`, and a Claude Code skill.

## Install

The package is installed from a release tarball, not from the npm registry. Release tarballs are not published in this repository at the moment. The CSS needs no build, so you can use it straight from [`packages/foundations/src/css`](packages/foundations/src/css) with the fonts in [`packages/foundations/src/fonts`](packages/foundations/src/fonts).

If you have a release tarball, put it in your project, for example in `vendor/`, add it to `package.json`, and run `npm install`:

```json
{
  "dependencies": {
    "@ivn/foundations": "file:vendor/ivn-foundations-0.1.1.tgz"
  }
}
```

## Quick start

### Plain HTML

Copy `packages/foundations/src/css` as `css` and `packages/foundations/src/fonts` as `fonts` next to your page, then link them in this order:

```html
<!doctype html>
<html lang="en" data-theme="night">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sample page</title>
  <link rel="stylesheet" href="css/fonts.css">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/theme.css">
  <link rel="stylesheet" href="css/typography.css">
</head>
<body>
  <h1 class="ivn-heading" data-size="display">Sample heading</h1>
  <p class="ivn-text">Sample text.</p>
</body>
</html>
```

See [Use it in plain HTML](docs/start-plain-html.md) for the full steps.

### React

```tsx
import '@ivn/foundations/fonts.css';
import '@ivn/foundations/tokens.css';
import '@ivn/foundations/theme.css';
import '@ivn/foundations/typography.css';
import { Heading, Text } from '@ivn/foundations';

export function Sample() {
  return (
    <>
      <Heading level={1} size="display">Sample heading</Heading>
      <Text>Sample text.</Text>
    </>
  );
}
```

See [Use it in a project with a build](docs/start-with-a-build.md) for the theme boot script and the full load order.

## Documentation

- [Start here](docs/start.md), then one page per component in [`docs/`](docs).
- [`llms.txt`](packages/foundations/llms.txt): every rule in one file, written for coding agents.
- [Recipes](packages/foundations/recipes): complete pages to copy.

## Repository layout

| Folder | What it holds |
| --- | --- |
| [`packages/foundations`](packages/foundations) | The package source: CSS, React components, icons, motion, `llms.txt`, and recipes. |
| [`docs`](docs) | Documentation, one Markdown page per topic or component. |
| [`skill`](skill) | The `/ivn-foundations` skill for Claude Code. |
| [`scripts`](scripts) | `npm run doctor`, a checker for pages that use the package. |

## Check a page

Clone this repository, then:

```sh
npm install
npm run doctor -- path/to/page.html
```

It checks the load order of the package files and flags hex colors in your own CSS and markup.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The code is MIT. The fonts stay under the SIL Open Font License 1.1, the icons under the Lucide ISC license, and GSAP under its own license. The IVN name and the IVN mark (including the image at the top of this file) are trademarks of IVN, are **not** covered by the MIT license, and may not be used. See [LICENSE](LICENSE) and [THIRD_PARTY.md](THIRD_PARTY.md).
