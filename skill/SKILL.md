---
name: ivn-foundations
description: IVN brand system for the web (package @ivn/foundations). Use when the user mentions IVN, the IVN brand, or asks to build or style a web page, tool page, explainer, or case study with the IVN look. Gives the identity (Night and Marble themes, gold accent, celestial classic quiet-luxury mood), install steps, and the order to work in with the package's llms.txt. Web only: not for slides, A4 documents, video, or native apps.
---

# IVN Foundations

`@ivn/foundations` is the IVN brand system for the web. It is CSS first: it works in one HTML file with no build step. React and Tailwind CSS v4 are optional layers. This file is short on purpose. The package holds the details.

## Identity in brief

- **Mood:** celestial, classic, quiet luxury. A night sky over old stone: deep navy, one warm gold, ivory. Luxury comes from restraint: few elements, much empty room, one focal point. No gods, statues, temples, stock photos, glass, or glow.
- **Eight anchor colors:** Void, Abyss, Deep (navy family), Stone, Sand, Bronze, Gold, Ivory. Gold is the only accent. Never write their hex values: use the tokens (`--color-surface-*`, `--color-status-*`, and the flat roles) from `tokens.css`.
- **Two themes** cut from the same anchors: **Night** (dark navy with gold, the default) and **Marble** (warm ivory with navy). Set `data-theme="marble"` on `<html>` or on one section. Never swap colors with `dark:` or a media query.
- **Logo:** the IVN mark only. No wordmark, no tagline. Use it exactly as the `llms.txt` of the installed package says. Never redraw it.
- **Fonts:** Cinzel for headings of 18px and up (capitals only, never uppercased by CSS), AR One Sans for everything else. Set text through the type primitives (`Heading`, `Text`, `Label`, `Link`, `Code`, `Prose`), never with your own `font-size` or `font-family`.

## Install

The package is installed from a local release tarball, not from the npm registry. Release tarballs are not published in the public repository. Do not guess a registry or Git address.

1. If the project already depends on `@ivn/foundations`, use that install. Otherwise ask the user for the path to the newest release tarball, for example `ivn-foundations-0.1.1.tgz`.
2. Put it in the project, for example in `vendor/`, and add the dependency with a path to that file in `package.json`: `"@ivn/foundations": "file:vendor/ivn-foundations-0.1.1.tgz"`. Then run `npm install`.
3. Check the result. Line 1 of `tokens.css` says `/* @ivn/foundations v0.1.1 */`, so you can confirm the version. To check a page, clone the repository, run `npm install`, then `npm run doctor -- page.html` (the page can be a single HTML file with the package CSS inlined).

Use it in one of two ways. The entry points and the full load order are in `llms.txt` (section "Entry points").

**Plain HTML, no build.** Copy `dist/css` and `dist/fonts` from the package, keep the folder layout, and link in this order inside `<head>`: the boot script first (`theme.global.js`, blocking, no `async` or `defer`), then `css/fonts.css`, `css/tokens.css`, `css/theme.css`, then the component files the page needs (`typography.css`, `layout.css`, `logo.css`, `button.css`, and so on, in the order `llms.txt` gives).

**React.** Import components from `@ivn/foundations` (type primitives, layout, logo, buttons, surface, dialog, toast), icons from `@ivn/foundations/icons`, and the motion engine from `@ivn/foundations/motion`. Import the same CSS files as above. Put `themeBootScript` as the first element of `<head>`.

Tailwind CSS v4 is optional: `@ivn/foundations/tailwind.css`. The default Tailwind palette stays off.

## How to work

1. **Read `llms.txt` first, all of it, before you write markup or CSS.** It is in the package (`packages/foundations/llms.txt`, installed as `@ivn/foundations/llms.txt`). It lists the numbered rules, which component to use, entry points, props, and common mistakes. It says what is not shipped yet: do not invent components. If you need one, build it from tokens and say so.
2. **Pick a recipe.** Start from a complete page template in `@ivn/foundations/recipes/`:
   - `R-01` `explainer.html`: a long explainer read in order (hero, table of contents, tables, code, diagram).
   - `R-02` `tool.html`: a tool page (form, run, result, status in words, toasts).
   - `R-03` `case-study.html`: a case study with a simulation slot, tabs for results and method.
   Keep the `data-ivn-recipe` attribute on `<html>` of the template (`explainer`, `tool`, or `case-study`).
3. **Then components.** Use the shipped components for the parts of the page (`Section > Container > Stack`, `Heading`, `Button`, `Surface`, `Table`, and so on). Check "Which component" in `llms.txt`.
4. **Then tokens.** Only for what no component covers. Use role variables, not palette names. Set each surface's own ink (background and text from the same surface).

## Floor (never break)

- Contrast WCAG 2.2 AA in **both** themes: 4.5:1 for text, 3:1 for large text and UI marks.
- Focus is always visible.
- Everything works with the keyboard.
- Touch targets at least 24px.
- `prefers-reduced-motion` is respected; motion never carries meaning.
- No made-up data: no invented numbers, clients, quotes, or contacts. Use clearly marked sample text or `[needs confirmation]`.

Also: one filled (`solid`) button per view, status never by color alone, no hex in components or examples.

## Documentation

- Pages: `docs/` in the repository (https://github.com/thekomponist/ivn-foundations/tree/main/docs), and `packages/foundations/llms.txt`.
- Writing rules for text you add to the docs: `docs/writing-style.md`.
