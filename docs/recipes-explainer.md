# Long explainer recipe

A page for reading in order: a hero, sections with a table of contents, tables, code, and diagrams.

The explainer recipe is a complete page for a long read: a title, several sections, tables, code, and a diagram. It is a plain HTML template that uses only the package CSS.

## When to use it

Use it for a page the reader follows from top to bottom. If the page waits for input from the reader, use the [tool recipe](recipes-tool.md). If the page centers on a simulation, use the [case study recipe](recipes-case-study.md).

## Copy the template

From the repository, the template is `packages/foundations/recipes/explainer.html`. From an installed package, use `@ivn/foundations/recipes/explainer.html`, which is the file `node_modules/@ivn/foundations/dist/recipes/explainer.html`. The template links `../theme.global.js` (the theme script) and the stylesheets in `../css/`, in order, one level above `dist/recipes/`. It needs no toast script and does not load `reveal.css`. It loads `motion.css` last, and three `defer` scripts at the end of `<body>`.

If you copy the template into your project, also copy `css/`, `fonts/`, and `theme.global.js`. Put the template in a subfolder one level below all three, or change its paths. See [Use it in plain HTML](start-plain-html.md). Replace the sample text with your own.

## Layout

The page uses the hybrid [page frame](page-frame.md) layout: a full-width hero inside `main`, then a document body with a table of contents.

| Region | Parts |
|---|---|
| Skip link | `.ivn-skip-link`, pointing at `#main` |
| Header | `.ivn-page-header` with the logo, an optional main nav, the theme switch, and the menu button below 960px |
| Hero | A `.ivn-section` with `data-spacing="hero"`, `data-celestial="stars"`, an SVG `.ivn-motion-hero-lines`, and content with `data-motion-enter="load"`. A label, a `display` heading, and a lede. No button |
| Document body | `.ivn-page-body` with an `article` and a table of contents |
| Sections | `.ivn-prose` with one `section` per `h2`, and `h3` inside |
| Tables | A [table](table.md) in its scroll region, with a caption |
| Code | A [code block](code-block.md), and `.ivn-code` in a sentence |
| Diagram | A `figure` with an outlined [surface](surface.md), an SVG, and a caption |
| Long notes | An optional [disclosure](disclosure.md), a few per page at most |
| Dividers | A hairline between groups. One star divider before the closing section |
| Footer | `.ivn-page-footer` with a muted caption |

The page uses the `editorial` type context, which is the default. It has no filled button. If you add one, add only one.

## Motion

The template is `calm` (`data-motion-level="calm"` on `<html>`), with dust on the page background (`<body data-motion-dust>`). It loads `motion.css` last. The three scripts are `../vendor/gsap/gsap.min.js`, `../vendor/gsap/ScrollTrigger.min.js`, and `../motion.global.js`, in this order, all with `defer`. Copy `vendor/gsap/` and `motion.global.js` with `css/`. See [Motion](motion.md).

The hero content enters on load with `data-motion-enter="load"`, not with Reveal. The hero has an SVG with the class `.ivn-motion-hero-lines`, the first child of the hero section: meridian and orbit lines that move in the end 40% of the hero. They are hidden below 960px, in forced colors, and in print. Without the scripts the base lines show, still. The hero sets `data-celestial="stars"`, because the SVG is its meridian. The dust replaces the CSS stars while the script runs. The table body has `data-motion-enter="rows"`, so its rows enter in turn. With reduced motion, nothing moves.

## Do and don't

- Do keep one `h1` in the hero, `h2` for each section, and `h3` inside sections. Do not skip a level.
- Do link each table of contents entry to a heading that has an `id`.
- Do give each scrolling table and code block an accessible name.
- Do color diagrams with token variables only. A line that carries meaning needs at least 3:1 contrast.
- Don't add a second meridian. The hero lines are the only one, so keep `data-celestial="stars"` on the hero.
- Don't draw the hero lines behind text, and don't use Reveal on the hero. Use `data-motion-enter="load"`.
- Don't use motion on the table of contents or code.
- Don't use more than one star divider.

## On a phone

- Below 960px, the main nav moves into the menu panel.
- Below 1280px, the table of contents column is hidden. A collapsed `details` list with the same links opens at the start of the article. In the template the page column is `div.ivn-page-main`, holding the `details` and then the `article`.
- Below 960px, the hero lines are hidden and only the stars remain. Tables scroll sideways inside their own region, and the page does not. Code scrolls inside its block.
- An SVG diagram scales to the width of the column from its `viewBox`.

## Accessibility

- The template has the landmarks banner, navigation (main and contents), main, and contentinfo.
- The skip link goes to `#main`. The hero sits inside `main`, so a screen reader reads it after the jump.
- There are no live regions. The table and code scroll regions take focus and have names.
- Give an SVG `role="img"` and point `aria-labelledby` at its title and description.

## Live example

Open `packages/foundations/recipes/explainer.html` in a browser to see the full page.

Tested in Chrome so far. Firefox and Safari are not checked yet.
