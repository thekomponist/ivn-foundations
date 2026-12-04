# Changelog

All notable changes to `@ivn/foundations`. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [semver](https://semver.org/) from `0.1.0`.

## Unreleased

Changes in the source that are not in a release tarball yet.

### Added

- `Callout`, with `CalloutProps` and `CalloutTone`, from `@ivn/foundations`, and `@ivn/foundations/callout.css` (load after `button.css` and `icon.css`). A status message that stays in the page flow, in the tones `neutral` (default), `success`, `warn` and `danger`, with an optional title, content, at most two actions, and an optional close button.
- `PageFrame` prop `hero`: a full-width band at the top of `<main>`, above the document body. Without `hero` the markup is unchanged.
- `PageTocList` and `PageTocListProps` from `@ivn/foundations`: the table of contents list with the active heading marker, for pages that write their own table of contents.
- Icon `minus` (`MinusIcon`), from `lucide-static@1.84.0`.
- `motion.global.js` reads `data-vendor="<folder of vendor/gsap/>"` and loads GSAP and ScrollTrigger itself, only when motion may run. The recipes use this one tag. The three-tag markup still works.

### Fixed

- Motion: an element with `data-motion-depth` inside a hidden tab panel or a closed `<details>` no longer jumps off screen.
- Motion: the hero lines are mirrored in right-to-left pages.
- Disclosure: in forced colors the summary label uses `CanvasText`, like the chevron.
- Recipes: the explainer table fits a 390px phone; the tool page has no placeholder in the URL field; the case study caps the 16:9 simulation slot at 60% of the screen height from 641px.

### Changed

- The repository was simplified for public use: documentation is plain Markdown in `docs/`, all text and code comments are in English, and the recipes use English sample text.
- **Breaking:** the IVN logo files, the favicon and the mark geometry are no longer in the source. `Logo` and `LogoLink` take your own mark (`viewBox` and the shapes as children), and `PageFrame` takes it through `home.viewBox` and `home.mark`. The recipes show a sample circle. Release tarballs are no longer published in the repository.

## 0.1.1 - 2026-12-04

Patch release.

### Fixed

- `llms.txt`, the skill and the docs describe installing from a release tarball.
- `npm run doctor` reads package CSS and scripts that are inlined into single-file pages, so those pages are no longer reported as missing the package.

## 0.1.0 - 2026-12-04

First release of the IVN brand system for the web.

- Tokens: the eight IVN anchor colors in two themes, Night (default) and Marble, as plain CSS custom properties (`tokens.css`, `theme.css`), with an optional Tailwind CSS v4 bridge and resolved values in `ivn-tokens.json`.
- Type: two OFL font families, Cinzel (display) and AR One Sans (text), bundled as woff2, used through the type primitives (`Heading`, `Text`, `Label`, `Link`, `Code`, `Prose`).
- Brand: the IVN logo (`Logo`, `LogoLink`), favicon set, and Lucide icons in `@ivn/foundations/icons`.
- Components: `Button`, `Surface`, layout (`Container`, `Section`, `Stack`, `Split`), `FormField`, `PageFrame`, `Disclosure`, `Tabs`, `Table`, `CodeBlock` and `Kbd`, `Dialog`, `Toast`, `Divider`. Each works as plain HTML with the package CSS and as React.
- Atmosphere: the Celestial backdrop, CSS reveal on load and scroll, and the optional GSAP motion layer (`@ivn/foundations/motion`, `motion.global.js`). `prefers-reduced-motion` turns all motion off.
- Recipes: three whole-page templates (explainer, tool, case study) in `@ivn/foundations/recipes/*`.
- Checks: `checkLegibility()` and `checkSignals()` in `@ivn/foundations/contrast` (WCAG 2.2 AA in both themes, from the real CSS cascade), and `npm run doctor` for plain HTML pages.
- Markers: `dist/css/tokens.css` starts with `/* @ivn/foundations v0.1.0 */`, and each recipe carries `data-ivn-recipe="<name>"` on `<html>`.

