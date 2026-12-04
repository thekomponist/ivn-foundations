# Case study recipe

A page that tells one case, with a slot where your product draws its own simulation canvas.

The case study recipe tells one case: the problem, a simulation, the results, and the method. The package does not draw the simulation. The template has a slot for a canvas that your product fills. It is a plain HTML template that uses the package CSS.

## When to use it

Use it for a page that shows a simulation next to its story. If the reader fills in an input and runs it, use the [tool recipe](recipes-tool.md). If the page is a long read, use the [explainer recipe](recipes-explainer.md).

## Copy the template

From the repository, the template is `packages/foundations/recipes/case-study.html`. From an installed package, use `@ivn/foundations/recipes/case-study.html`, which is the file `node_modules/@ivn/foundations/dist/recipes/case-study.html`. The template links `../theme.global.js` (the theme script) and the stylesheets in `../css/`, in order, one level above `dist/recipes/`. The last stylesheet is `motion.css`, and three `defer` scripts at the end of `<body>` load the motion. A small inline script at the end draws the sample shape and handles Pause, Reset, and the scenario select.

If you copy the template into your project, also copy `css/`, `fonts/`, and `theme.global.js`. Put the template in a subfolder one level below all three, or change its paths. See [Use it in plain HTML](start-plain-html.md). Replace the sample text with your own.

The template draws a still sample shape in the slot, using token colors read with `getComputedStyle`. Replace the drawing code with your own.

The template has one small `<style>` block for the slot. It sets only `aspect-ratio` and the canvas width, and it has no colors. This is the single place where the recipe adds CSS beyond the package.

## Layout

The page uses the Page layout of the [page frame](page-frame.md), without a table of contents.

| Region | Parts |
|---|---|
| Skip link and header | `.ivn-skip-link` and `.ivn-page-header` with the logo and the theme switch |
| Hero | A `.ivn-section` with `data-spacing="hero"`, `data-celestial="stars"`, an SVG `.ivn-motion-hero-lines`, and content with `data-motion-enter="load"`. A label, a `display` heading, a lede, a filled link-button to `#simulation`, and a standalone link to `#method` |
| Problem | A section with `.ivn-prose` and scroll Reveal (`reveal.css` stays loaded for it) |
| Simulation | A plate [section](layout.md) in the `product` type context, with an `h2`, a note, the slot, the controls, and a status line |
| Slot | A `figure` with a card [surface](surface.md), a `div` marked `data-recipe-slot`, a `canvas`, and a caption |
| Controls | An outline Pause or Resume button, a ghost Reset button, and a scenario [form field](form-field.md) select |
| Results and method | [Tabs](tabs.md). The Results panel holds a [table](table.md). The Method panel holds prose, a [disclosure](disclosure.md), and an optional [code block](code-block.md) |
| Closing | A section with a `stars` sky, one star [divider](divider.md), a heading, a paragraph, and a link |
| Footer | `.ivn-page-footer` with a muted caption |

The hero link-button is the one filled button on the page.

## Fill the slot

The slot keeps a 4:3 ratio at 640px and below, and 16:9 above. The canvas fills the width of the slot. Your product handles `devicePixelRatio`, three.js, or 2D drawing.

Give the canvas `role="img"`, an `aria-label`, and an `aria-describedby` that points at the caption. Put fallback text inside the `canvas`. If the canvas takes drag or rotate input, set `touch-action: none` on it only if the page keeps room outside the canvas to scroll. Keep the slot at most 70% of a phone screen tall.

## Motion

The template is `calm`, with dust on the page background. It loads `motion.css` last. The three scripts are `../vendor/gsap/gsap.min.js`, `../vendor/gsap/ScrollTrigger.min.js`, and `../motion.global.js`, in this order, all with `defer`. Copy `vendor/gsap/` and `motion.global.js` with `css/`. See [Motion](motion.md).

The hero has an SVG with the class `.ivn-motion-hero-lines`, the first child of the hero section: meridian and orbit lines that move in the end 40% of the hero. They are hidden below 960px, in forced colors, and in print. Without the scripts the base lines show, still. The hero sets `data-celestial="stars"`, because the SVG is its meridian. The dust replaces the CSS stars while the script runs. The simulation card is a layer with a small `data-motion-depth`, so it shifts slightly with the scroll. The result rows (`data-motion-enter="rows"`) and a new tab panel (`data-motion-tabs`) enter in turn. With reduced motion, nothing moves.

## Motion contract

The template repeats this contract in a comment, for your product.

- The Pause button is always present, so a reader can stop movement (WCAG 2.2.2).
- When `prefers-reduced-motion: reduce` is set, the simulation starts paused and runs only after the reader presses Resume.
- Every action on the canvas is also available through the controls below it, by keyboard. The canvas does not need to take focus.
- The status line starts neutral ("Sample simulation: sample scenario A.") and does not change on load, even when the simulation runs by itself. It changes when the reader pauses, resumes, or switches scenario. It does not change per frame.

## Do and don't

- Do keep the one filled button in the hero.
- Do keep the simulation section free of Celestial and Reveal, because it holds a form control. Its card may carry a small `data-motion-depth`.
- Do read canvas colors from token variables with `getComputedStyle`. Do not write colors into the drawing code.
- Don't use Reveal on the simulation, the table, or the tabs. Rows and tabs use `data-motion-enter` and `data-motion-tabs`.
- Don't add a second meridian. The hero lines are the only one.
- Don't use more than one star divider. The closing section has it.
- Don't add client names, figures, or quotes that you have not confirmed.

## On a phone

Below 960px, the hero lines are hidden and only the stars remain. At 640px and below, the hero actions wrap, the simulation controls wrap onto two rows, the tabs scroll sideways, and the table scrolls inside its own region. The page itself does not scroll sideways. The links `#simulation` and `#method` land below the sticky header.

## Accessibility

- Landmarks: banner, main, and contentinfo. The simulation section has a name through `aria-labelledby`. There is one `h1` and an `h2` for each section.
- The one live area is the simulation status line.

## Live example

Open `packages/foundations/recipes/case-study.html` in a browser to see the full page.

Tested in Chrome so far. Firefox and Safari are not checked yet.
