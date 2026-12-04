# Motion

A shared motion layer for IVN pages: drawn lines, drifting dust, content that moves in, touch responses, and layers that shift on scroll. Two levels, calm and cinematic, with the same motion in Night and Marble.

Motion makes a page feel alive without losing the quiet. A line draws itself, a few specks of dust drift behind the page, a row of cards rises into place, and layers shift slightly as the reader scrolls. There are two levels: `calm`, the default, and `cinematic`, which is louder on purpose. Night and Marble get the same motion. The layer is an optional add-on. The core of the package does not load it.

## Motion in both themes

Motion needs a running page: a canvas for the dust, scroll position for the layers, and a script for the lines. Try it in a full page, such as one of the [recipes](recipes-explainer.md).

## When to use motion

- Use the dust once per page, on a marketing or editorial page, or on the recipes R-01 to R-03.
- Use the class `.ivn-motion-hero-lines` for the lines of a hero. Use plain lines in a closing band or in the corner of a plate under a row of cards.
- Use `data-motion-enter` for dense content: compact table rows, card grids, dashboard panels, KPIs.
- Use `data-motion-depth` and `data-motion-columns` for layers that shift on scroll: a sample dashboard, a card grid, a column of short cards.
- Use `data-motion-hover` on link cards and list links, and let buttons respond to a press.

Do not use it for these jobs:

- **A dense tool page** (a long form, a console). Use `stars` from [Celestial](celestial.md) in one band, or no layer.
- **Lines behind text.** A line must never run through text. See the accessibility section.
- **A long working table** (more than 12 rows), a form, navigation, or a header. Use [Reveal](reveal.md) for plain blocks of text without a script.
- **Paragraph text with parallax.** Text is never shifted by depth.
- **A sticky Split** or the inside of a dialog.
- **An element that is not interactive.** Hover is only for links and controls.

## Calm and cinematic

Motion has no `variant` and no `tone`. It has one attribute, `data-motion-level`, with two values.

| `data-motion-level` | Character | Use for |
| --- | --- | --- |
| `calm` | Slow and small. Close to Celestial, a little more alive. About 90 dust particles on a 1440 x 900 screen. | Every page by default |
| `cinematic` | Larger moves, more dust (about 180), a faster twinkle, columns that run by themselves, and a deeper scroll shift. | One page or one section that is a stage: a marketing hero, a sample dashboard |

Without the attribute, or with any other value, the level is `calm`.

Choose the level where it applies:

- On `<html>`: the whole page, including the dust.
- On one section: the content, lines, and layers inside that section. The dust always follows `<html>`.

Keep `calm` as the page default and set `cinematic` on the one section that needs it. Do not use `cinematic` on a dense tool page.

## The five kinds of motion

### 1. Lines that move

| Attribute | On | What it does |
| --- | --- | --- |
| `data-motion-draw` | An SVG `path` or a hairline element | The line draws itself once. Lines visible at load draw after a short delay. Others draw as they enter the screen. |
| `data-motion-flow` | An SVG `path` | A short glint travels along the line, only while the SVG is on screen. |

The base line is visible without a script. The glint and the focal dot are added by the script. The SVG is decorative: it has `aria-hidden="true"` and `focusable="false"`, and it is hidden in forced colors and print. Where the SVG sits on the page is the job of the recipe, not the package, except for the hero (next).

#### Hero lines

For a hero, add the class `.ivn-motion-hero-lines` to the SVG, next to `ivn-motion-lines`. The package places it for you, so a page needs no CSS of its own. The SVG must be a direct child of the hero `section.ivn-section`. It fills the end 40% of the hero, behind the content, with the meridian at 76% of the section width, the same place as the meridian of [Celestial](celestial.md). It is hidden below 960px (below that the hero text uses the full width, so the lines would run under it), in forced colors, and in print. On a right-to-left page the lines are mirrored: they sit at the start side. Always write `dir` together with `lang` for a right-to-left page, because `lang` alone does not change the direction. Put the drawing inside a `<g class="ivn-motion-hero-lines__art">` so the mirror also holds while the engine runs. At 960px and up the hero text keeps clear of it. Without a script the base lines show, still. With reduced motion they stay still.

The hero lines replace the Celestial meridian. Set `data-celestial="stars"` on the hero. If the section keeps `"meridian"`, the package turns the CSS meridian off, so there is only one. The dust replaces the stars while the script runs. The recipes R-01 and R-03 use this.

```html
<section class="ivn-section" data-spacing="hero" data-celestial="stars" aria-labelledby="page-title">
  <svg class="ivn-motion-lines ivn-motion-hero-lines" viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice"
       aria-hidden="true" focusable="false" data-motion-depth="0.15">
    <path class="ivn-motion-line-base" data-motion-draw d="M 160 0 L 160 800"></path>
    <path class="ivn-motion-line-base" data-motion-draw d="M -160 520 A 320 320 0 0 1 480 520"></path>
    <path class="ivn-motion-line-glint" data-motion-flow="meridian" d="M 160 0 L 160 800"></path>
    <path class="ivn-motion-line-glint" data-motion-flow="orbit" d="M -160 520 A 320 320 0 0 1 480 520"></path>
    <circle class="ivn-motion-focus-dot" cx="160" cy="200" r="3" data-motion-draw></circle>
  </svg>
  <div class="ivn-container">
    <div class="ivn-stack" data-gap="stack" data-motion-enter="load">…</div>
  </div>
</section>
```

| | calm | cinematic |
| --- | --- | --- |
| Draw time | 1.2 s | 1.8 s |
| Glint length (share of the path) | 0.7% | 1.4% |
| Glint travel, then rest | 3.6 s, then 6 s | 2.6 s, then 2.2 s |

### 2. Dust

One canvas of dust sits behind the page. Set `data-motion-dust` on `<body>`, or use `dust` on `MotionRoot`. The script creates a single `<canvas aria-hidden="true">` and fixes it to the screen. Opaque surfaces (a plate, a card, the header, a themed section) cover it, so the dust is only seen on the page background.

The dust is never drawn under text or controls. The script measures every text box and control on the page background, adds 20px, and keeps that area clear, with a 12px fade. The areas are measured again every 250 ms and on every scroll.

| | calm | cinematic |
| --- | --- | --- |
| Particles at 1440 x 900 | 90 | 180 |
| Layers | 2 | 3 |
| Twinkle (alpha drop, period) | up to 25%, 5 to 9 s | up to 55%, 2.5 to 6 s |
| Frame rate | 30 | 60 |
| Accent share (gold in Night, bronze in Marble) | 12% of the near layer | 20% of the near layer |

The count scales with the screen area. A phone gets about a third of the desktop count. In Night the near dust is Ivory and the far dust is Sand. In Marble the near dust is bronze.

### 3. Content that moves in

Set `data-motion-enter` on a container. Its children come in one after another.

| `data-motion-enter` | On | calm | cinematic |
| --- | --- | --- | --- |
| `load` | The hero, on load | 12px rise, 0.7 s | 24px rise, 0.9 s |
| `scroll` | A block of text, as it enters the screen | 12px rise, 0.7 s | 24px rise, 0.9 s |
| `rows` | A `tbody` of a compact table | 8px rise, 0.5 s | 16px rise, 0.6 s |
| `cards` | A grid of cards or panels | 16px rise, 0.8 s | 48px rise, 1.0 s |

Three more attributes work on single elements:

| Attribute | What it does |
| --- | --- |
| `data-motion-count` | A number counts up to the final value (0.9 s calm, 1.6 s cinematic). Write the final value in the HTML. |
| `data-motion-grow` | A bar grows from the start edge (0.9 s calm, 1.4 s cinematic). |
| `data-motion-tabs` | On the root of [Tabs](tabs.md). The panel that appears moves in. Tab selection stays with Tabs. |

Content already above the 92% line of the screen when motion starts is not animated again. This covers a page loaded mid-scroll, a level change, and a resume after pause.

Counting numbers keep the final value readable: the moving number is `aria-hidden`, and the final value sits in `.ivn-visually-hidden`. Without the script the final value shows.

### 4. Touch response

CSS only, no script. One effect per element.

| Attribute | On | Effect |
| --- | --- | --- |
| `data-motion-hover="lift"` | A link card | On hover, the card rises (2px calm, 4px cinematic) and its border turns to the ornament color. On press, it settles back and scales slightly. |
| `data-motion-hover="underline"` | A list link | On hover, an underline draws from the start edge. |
| `.ivn-button` | A button | On press, it scales down (0.98 calm, 0.97 cinematic). |

Hover applies only on devices that can hover. Cards, rows, and panels that are not interactive get no hover.

### 5. Layers that shift

| Attribute | What it does |
| --- | --- |
| `data-motion-depth="<number>"` | The element shifts as you scroll, in proportion to the number. The range is the number times 160px (calm) or 480px (cinematic). |
| `data-motion-columns` | A group of columns. Each `.ivn-motion-column` with a `data-motion-speed` holds a `.ivn-motion-track` of cards. Columns start lower and rise into place as you scroll. |

In `cinematic`, columns also run by themselves on screens wider than 640px. They stop on hover and on focus, and the repeated cards are `aria-hidden` and `inert`. In `calm` the columns only shift on scroll. Pinning is not used.

Never put `data-motion-depth` on text that sits on the page background: shifted text leaves the measured clear area.

## Plain HTML

Load the stylesheets (`@ivn/foundations/motion.css` goes after `celestial.css`), then one script tag: `motion.global.js` with `data-vendor` pointing to the folder of the GSAP files (`@ivn/foundations/vendor/gsap/`, shipped in `dist/vendor/gsap/`). The engine loads `gsap.min.js` and `ScrollTrigger.min.js` itself, and only when motion is on. With reduced motion, forced colors, or print, GSAP is never requested. The `defer` attribute runs the engine after the DOM is ready. The older markup with three script tags (`gsap.min.js`, `ScrollTrigger.min.js`, then `motion.global.js`) still works, but it always loads GSAP.

```html
<html data-theme="night" data-motion-level="calm">
<head>
  <!-- the CSS files of the parts you use (tokens.css, theme.css, ...), then: -->
  <link rel="stylesheet" href="celestial.css" />
  <link rel="stylesheet" href="motion.css" />
</head>
<body data-motion-dust>
  <main>…</main>

  <script src="motion.global.js" data-vendor="vendor/gsap/" defer></script>
</body>
</html>
```

Then add attributes to the markup:

```html
<section class="ivn-section" data-motion-level="cinematic">
  <div class="ivn-container">
    <div class="ivn-stack" data-motion-enter="load">
      <h2 class="ivn-heading" data-size="2">Sample heading</h2>
      <p class="ivn-text">Sample paragraph in one or two sentences.</p>
    </div>
    <p class="ivn-text">
      <span data-motion-count>1200</span> sample items
    </p>
  </div>
</section>
```

The script installs `window.IVNMotion`. See the pause section for its methods.

## React

Import `@ivn/foundations/motion` and load `@ivn/foundations/motion.css` once. Put `MotionRoot` once near the root of the app. It renders nothing.

```tsx
import '@ivn/foundations/motion.css';
import { MotionRoot } from '@ivn/foundations/motion';
import { Section, Container, Stack, Heading, Text } from '@ivn/foundations';

export function Page() {
  return (
    <>
      <MotionRoot level="calm" dust />
      <Section motionLevel="cinematic" aria-labelledby="h-hero">
        <Container>
          <Stack data-motion-enter="load">
            <Heading level={1} size={1} id="h-hero">
              Sample hero heading
            </Heading>
            <Text>Sample paragraph in one or two sentences.</Text>
          </Stack>
        </Container>
      </Section>
    </>
  );
}
```

`Stack` passes `data-motion-*` attributes to its element. `Table` has no motion prop: write the attribute on the body you pass in, for example `<tbody data-motion-enter="rows">`.

A link card that lifts is the clickable card from [Surface](surface.md): a `Surface` with a `SurfaceLink` on the heading, and `data-motion-hover="lift"` on the `Surface`. Do not wrap the card in your own `<a>`.

| Prop of `MotionRoot` | Type | Default | Meaning |
| --- | --- | --- | --- |
| `level` | `'calm' \| 'cinematic'` | `'calm'` | Writes `data-motion-level` on `<html>`. |
| `dust` | `boolean` | `false` | Writes `data-motion-dust` on `<body>` and starts the dust canvas. |
| `refreshKey` | `unknown` | None | When the value changes (for example the router pathname), motion is rebuilt. |

| Prop of `Section` | Type | Default | Meaning |
| --- | --- | --- | --- |
| `motionLevel` | `'calm' \| 'cinematic'` | None | Writes `data-motion-level` on that section. Without the prop there is no attribute. |

`MotionRoot` starts the engine on mount and removes everything on unmount: the canvas, the attributes, the tweens, and the observers. It is safe in React Strict Mode. It is a client component. The other motion attributes go on elements as plain `data-motion-*` attributes.

`useMotion()` returns the same programmatic methods as `IVNMotion`:

```tsx
import { useMotion } from '@ivn/foundations/motion';

function Example() {
  const { pause, resume, refresh, state } = useMotion();
  // state() returns { level, paused, animating, dust, particles }
  return null;
}
```

The exported types are `MotionLevel`, `MotionState`, `MotionEnter` (`'load' | 'scroll' | 'rows' | 'cards'`), `MotionHover` (`'lift' | 'underline'`), `MotionRootProps`, `UseMotion`, and `MotionApi`. `MotionTestApi` and `MotionLineHit` are for tests only, as are `useMotion().__test` and `IVNMotion.maxAlphaInZones()` / `checkLines()`. Do not use them in a page.

## Work with Celestial and Reveal

**Celestial** stays a CSS layer with no script, and it is the fallback. While the dust canvas exists, the script turns the CSS stars off on sections that sit on the page background, so the sky is not doubled. It sets `data-motion-active` on `<html>` and `data-motion-celestial="replaced"` on each such `[data-celestial]` section. Without JavaScript, the canvas never exists, so the CSS stars stay. If you use a motion line in a hero, set `data-celestial="stars"` there. With `.ivn-motion-hero-lines`, a `meridian` on the same section is turned off by the package. One meridian per page.

In a hero, use `data-motion-enter="load"` for the content, not Reveal. The recipe heroes do this. **Reveal** stays the choice for plain text without a script. `data-motion-enter` is the scripted version for dense content such as rows and cards. Do not set `data-motion-enter` on a Section that has its own surface, as with Reveal.

**Tabs** stays in charge of selection. Motion only animates the panel that appears.

## Reduced motion

Reduced motion is fully respected. If the reader asks for it, the script creates no tween. The dust is drawn once and stays still. Hover and press effects do not apply, and all content shows in full. The CSS stars stay off on page-background sections, because the still canvas replaces them. If the setting changes while the page is open, motion follows at once.

In forced colors and print, the canvas is not created, the SVG lines are hidden, and Celestial follows its own rules.

## Pause for developers

There is no pause button, no motion switch, and no setting in the page. This is a decision. For code, there is a programmatic API with no interface:

| Method | What it does |
| --- | --- |
| `pause()` | Stops all automatic motion and returns content to its base state. The dust is drawn once and stays still. Sets `data-motion-paused` on `<html>`, which also pauses the remaining Celestial drift. |
| `resume()` | Builds the motion again. |
| `refresh()` | Measures again, for example after content changes. |
| `state()` | Returns `{ level, paused, animating, dust, particles }`. |

Use `pause()` for a moment such as a modal dialog being open. The state is not stored anywhere, so a reload starts motion again. Hover and press stay on, because the reader triggers them.

## Without JavaScript

No CSS rule hides content to wait for the script. Without JavaScript, all content is visible, the base lines show, counters show the final value, layered columns are a plain grid, and the Celestial stars show. If GSAP fails to load but the script runs, the dust canvas is still made and stays still, Celestial is turned off, and content does not move.

## Performance

- **Dust.** At most 252 particles (180 at the largest scale of 1.4). One `arc` per particle per frame, with no blur, filter, or gradient. The device pixel ratio is capped at 2. The loop stops when the tab is hidden.
- **Off screen.** Glints and running columns pause when they leave the screen.
- **GSAP.** Only `transform`, `opacity`, `stroke-dashoffset`, and the text of a counter are animated. Margin and padding are never animated. The only plugin is ScrollTrigger.
- **Layout.** Motion uses the y axis only, so no sideways scroll appears. Counters reserve the width of the final value.
- **Loading.** GSAP lives in the separate motion entry point. The core package does not import it. Pages that do not use motion do not load it.

`motion.global.js` (without GSAP) is 17,091 B raw and 6,641 B gzipped, under the 7 KB target. Frame time on weak devices is not measured yet.

## GSAP license

Motion uses GSAP 3.15.1 under the GSAP Standard "no charge" license, which allows use in websites and web apps. Two points matter for you: the GSAP files are copied unchanged, and the license notice and GSAP mark in them must not be removed or altered. Do not use the package to build a visual animation tool, and do not take GSAP apart to build a competing product.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Set the dust once per page, and let the clear areas protect text. | Add a "Pause motion" button or a motion switch to a component, recipe, or site. |
| Put lines only where there is no text: the empty column of a hero, below a plate behind cards, a closing band. | Draw a line behind text, or use more than one meridian per page. |
| Use `data-motion-enter="rows"` for a compact table (at most 12 rows), and `cards` for a card grid. | Hide content with CSS (`opacity: 0` in a stylesheet) to wait for the script. |
| Write the final number in the HTML. The script counts up to it. | Leave a counter empty and fill it only with the script. |
| Use `cinematic` on one page or section that is a stage, and keep the rest `calm`. | Use `cinematic` on a dense tool page, or put running columns on a page that must be read in full. |
| Set depth on cards and panels. | Set `data-motion-depth` on text on the page background. |
| Give hover to link cards and list links. | Give hover to cards, rows, or panels that do nothing. |
| Keep the motion ease-out, on the y axis. | Add bounce, overshoot, sideways shift, or pinning. |
| Leave the dust and glint as solid points and a short line. | Add blur, glow, halo, or gradient to them. |

## Accessibility

- **Elements.** The canvas and the SVG lines are `aria-hidden`. Cloned cards in a running column are `aria-hidden` and `inert`, with no `id`. Motion never sets `visibility`, `display`, or `aria-hidden` on real content.
- **Keyboard.** Tab selection belongs to Tabs. Focus on content that is still moving in finishes the animation at once. A running column stops while focus is inside it.
- **Contrast over the dust.** Every text box and control on the page background is a dust-free area. The measured dust alpha inside those areas is 0 in Night and Marble, at calm and cinematic, at 1440 and 390 wide, including with reduced motion.
- **Contrast of lines.** The base line is decorative. The glint and the focal dot use the ornament color and target 3:1. A built-in line checker confirms that no line point falls on a text line of the surface it is drawn on. The measured result is empty at every scroll position tested.
- **Touch targets.** Unchanged. A card that rises 2 to 4px still covers its touch point.
- **Reduced motion.** Fully respected. See the reduced motion section.
- **Pause, stop, hide (WCAG 2.2.2).** The dust, glint, and running columns last longer than 5 seconds and there is no on-page control. The only mitigation is the reduced motion setting of the operating system. This is an accepted risk.
- **Flashing (WCAG 2.3.1).** The fastest twinkle has a period of 2.5 seconds and no flash. Not applicable.
- **Layout shift.** Motion changes only `transform`, `opacity`, `stroke-dash*`, and the text of counters with a reserved width.

Tested in Chrome so far. Firefox and Safari are not checked yet, including the canvas, ScrollTrigger, `:dir()`, and `inert`.
