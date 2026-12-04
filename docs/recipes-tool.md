# Tool page recipe

A page for one task: the reader fills in an input, runs it, and reads the result and its status.

The tool recipe is a complete page for one task. The reader fills in a form, runs it, and reads the result. It is a plain HTML template that uses only the package CSS.

## When to use it

Use it for a page built around input and output. If the page is a long read, use the [explainer recipe](recipes-explainer.md). If it centers on a canvas simulation, use the [case study recipe](recipes-case-study.md).

## Copy the template

From the repository, the template is `packages/foundations/recipes/tool.html`. From an installed package, use `@ivn/foundations/recipes/tool.html`, which is the file `node_modules/@ivn/foundations/dist/recipes/tool.html`. The template links `../theme.global.js` (the theme script) and the stylesheets in `../css/`, in order, one level above `dist/recipes/`, including `toast.css`, with `motion.css` last. Three `defer` scripts at the end of `<body>` load the motion. A small inline script at the end drives the Run button, the result states, and the toast list.

If you copy the template into your project, also copy `css/`, `fonts/`, and `theme.global.js`. Put the template in a subfolder one level below all three, or change its paths. See [Use it in plain HTML](start-plain-html.md). Replace the sample text with your own.

## Layout

The page uses the Page layout of the [page frame](page-frame.md), without a table of contents. `main` sets the `product` type context.

| Region | Parts |
|---|---|
| Skip link and header | `.ivn-skip-link` and `.ivn-page-header` with the logo and the theme switch |
| Intro | A compact `.ivn-section` with a label, an `h1`, and a lede |
| Work area | A [split](split.md) with a main column and a side column |
| Form | A card [surface](surface.md) with an `h2`, a [form field](form-field.md) textarea, a filled Run button, and an outline Clear button |
| Result | A section with an `h2`, a hidden status line, and one of the states below |
| Side column | An `aside` with an `h2`, short instructions, and shortcuts with `Kbd` |
| Toasts | A [toast](toast.md) list, the last child of `body` |
| Footer | `.ivn-page-footer` with a muted caption |

A hairline [divider](divider.md) separates the form from the result.

## Result states

| State | What the reader sees |
|---|---|
| Empty | A muted line that says the result appears here |
| Loading | The Run button shows its loading state with `aria-disabled`. The result has `aria-busy="true"` and a muted line |
| Input error | The textarea gets `aria-invalid` and an error message. Focus moves to the textarea |
| Failed run | A `danger` toast, and the result returns to empty |
| Success | An outlined surface with a lede summary, a small [table](table.md) of criteria, a [disclosure](disclosure.md) for each long note, and raw output in a [code block](code-block.md) |

The recipe writes each status as a word in a table cell, in the normal ink. A [Callout](callout.md) can summarize the result above the table; the recipe does not include one yet.

## Motion

The template is `calm` and has dust on the page background (`<body data-motion-dust>`), which keeps clear of every text and control, also of results added later. The three scripts are `../vendor/gsap/gsap.min.js`, `../vendor/gsap/ScrollTrigger.min.js`, and `../motion.global.js`, in this order, all with `defer`. Copy `vendor/gsap/` and `motion.global.js` with `css/`. See [Motion](motion.md).

Only two things move: the heading block of the intro enters on load (`data-motion-enter="load"`), and buttons respond to a press. The form and the result do not move. There are no hero lines. With reduced motion, nothing moves.

## Do and don't

- Do keep one filled button on the page. The Run button is it.
- Do keep the Run button focusable while loading. Use `aria-disabled`, not `disabled`.
- Do announce results through the one hidden `role="status"` line. Do not announce input errors there, because focus moving to the field already reads them out.
- Don't move focus when the result appears.
- Don't put the form in a Celestial section, and don't add Reveal or motion lines. The page is a dense interface, and the form and result stay still.
- Don't add global shortcuts in the template. List the shortcuts your product has in the side column.

## On a phone

- Below 960px, the split stacks and the side column moves below the result. The work comes first in the page order.
- At 640px and below, the action row wraps and the buttons keep the `md` size. The table scrolls inside its own region. Toasts follow the responsive rules on the Toast page.

## Accessibility

- Landmarks: banner, main, complementary, contentinfo, and a named toast region. There is one `h1`, and `h2` for the form, the result, and the instructions.
- The live area is one hidden status line in the result, plus the toast list.
- Pressing Enter in the textarea adds a line. The reader submits with the Run button.

## Live example

Open `packages/foundations/recipes/tool.html` in a browser to see the full page.

Tested in Chrome so far. Firefox and Safari are not checked yet.
