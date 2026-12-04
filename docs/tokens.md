# Tokens

Colors, space, corners, type, motion, and layers for IVN pages, as CSS variables for two themes.

Tokens are the named values behind every IVN page: colors, space, corners, type, motion, and layers. Each token becomes a CSS variable that you read with `var()`, and the color variables change by themselves when you switch between the Night and Marble themes.

## Page, plate, and card in both themes

Every example below renders twice, once in Night and once in Marble, from the real package CSS. Each surface sets its own ink: text, muted text, and links all come from the same surface as the background.

**Example: Three surfaces**

```html
<div class="page">
  <p>Page: body text</p>
</div>
<div class="plate">
  <p>Plate: body text</p>
  <a href="#">Sample link</a>
</div>
<div class="card">
  <p>Card: body text</p>
  <a href="#">Sample link</a>
</div>

<style>
  .page {
    background-color: var(--color-surface-page-bg);
    color: var(--color-surface-page-fg);
  }
  .plate {
    background-color: var(--color-surface-plate-bg);
    color: var(--color-surface-plate-fg);
  }
  .plate a { color: var(--color-surface-plate-link); }
  .card {
    background-color: var(--color-surface-card-bg);
    color: var(--color-surface-card-fg);
    border-radius: var(--radius-surface);
  }
  .card a { color: var(--color-surface-card-link); }
</style>
```

Notice that the card is the inverse of the page: light Sand on Night, dark Stone on Marble. Its ink inverts with it.

The same status tone changes by theme and by surface. Each one needs an icon and a label as well as color.

**Example: Status tones on the page surface**

```html
<p class="status" data-tone="success">
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="6" fill="currentColor" />
  </svg>
  <span>Saved</span>
</p>

<style>
  .status { display: flex; gap: var(--space-2); align-items: center; }
  .status[data-tone="success"] { color: var(--color-status-success-ink); }
  .status[data-tone="warn"] { color: var(--color-status-warn-ink); }
  .status[data-tone="info"] { color: var(--color-status-info-ink); }
  .status[data-tone="danger"] { color: var(--color-status-danger-ink); }
</style>
```

Press Tab to see the ripple. A mouse click does not show it. The solid ring stays while the button has focus, and two thin lines spread outward from it and fade. In Night, the filled button rests on gold-bright and turns gold on hover.

**Example: Focus ripple on a button**

```html
<button class="action ivn-focus-ripple" type="button">Sample action</button>

<style>
  .action {
    --ivn-host-radius: var(--radius-control);
    min-height: var(--size-control-md);
    padding: 0 var(--space-6);
    border: 0;
    border-radius: var(--radius-control);
    background-color: var(--color-primary);
    color: var(--color-primary-foreground);
    font-family: var(--font-family-text);
    font-weight: var(--font-weight-semibold);
    transition: background-color var(--motion-duration-fast)
      var(--motion-easing-standard);
  }
  .action:hover { background-color: var(--color-primary-hover); }
</style>
```

## When to use tokens

Use tokens when you write CSS for a page or block that no component covers.

- You build a layout, a band, a card, or a table with your own CSS.
- You need a value for color, space, corner, type, motion, or layer, and want it to follow the theme.
- You read token values in code, for example to check contrast.

Do not use tokens directly when a component or primitive already stores the decision. Use the component (for example a heading or button primitive, once it exists) so you do not repeat its choices by hand.

Do not use token values outside the IVN system, for example by copying a resolved value into another project. Link the CSS instead.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Take color from the surface the element sits on: `--color-surface-card-link` on a card. | Write a hex, `rgb()`, or named color anywhere in a component, recipe, or example. |
| Set `background-color` and `color` together, from the same surface. | Use ink from one surface on another. `--color-surface-page-link` on a Night card (Sand) is 1.43:1. |
| Use role variables such as `--color-surface-page-fg`. | Use palette variables such as `--color-gold` or `--color-sand` in pages. They belong to the package. |
| Give spacing from the container with `--space-*` and `gap`. | Add margin to each child to push siblings apart. |
| Write headings in sentence case and let the display font show capitals. | Use `text-transform: uppercase` on Cinzel, or set Cinzel under 18px or in italic. |
| Use `--font-family-mono` with `font-variant-numeric: tabular-nums` for number columns. | Use the text family for columns of numbers. Its digits are close in width but not equal. |
| Switch themes with `data-theme`. | Swap tokens with `dark:` or a media query. The variables already change. |
| Pair a status color with an icon and a label. | Show a status in color only. |
| Add a row to the contrast spec before you use ink on a new surface. | Lower a contrast target to make a pair pass. Fix the token. |
| Turn animation off under `prefers-reduced-motion: reduce`. | Loop decorative motion or add scroll parallax. The focus ripple is the one looping exception. |
| Add the class `ivn-focus-ripple` to a button or link, and set `--ivn-host-radius` to its corner. | Put `ivn-focus-ripple` on `input`, `select`, or `textarea`, or on a link that wraps onto several lines. Those keep the solid ring. |
| Use `chart-mono-4` for a chart with one series, and `chart-analog-1` to `-3` for up to three related categories. | Mix mono and analog colors in one chart, or use a status color as a series. |

## Themes, surfaces, and type contexts

### Themes

There are two themes built from the same eight anchor colors. Night is the default. Marble is the light theme.

| Theme | How to set it | Page |
| --- | --- | --- |
| Night | No attribute, or `data-theme="night"` | Void, a near-black navy |
| Marble | `data-theme="marble"` | Ivory, a warm off-white |

Set `data-theme` on `<html>` for the whole page, or on any element to theme one section. Sections can nest, and the nearest `data-theme` ancestor wins, because every theme rule redeclares all of its roles.

The CSS only defines variables. It does not paint anything by itself. A themed section does not repaint its own background, so give it a rule that does, as the full example at the end shows.

### Surfaces

A surface is a background plane that owns a matching set of ink.

| Surface | Night | Marble | Use for |
| --- | --- | --- | --- |
| `page` | Void | Ivory | The page background. |
| `plate` | Abyss | Sand | Bands, closing strips, code blocks, and table lines. This is also the flat role `muted`. |
| `card` | Sand (light) | Stone (dark) | Cards and callouts. It is always the inverse of the page, so its ink is inverted too. |

The Marble plate and the Night card use the same Sand and the same ink set.

### Type contexts

Type has two contexts. Editorial is the default and suits long reading. Product is denser and suits tools. Variables carry the context in their name (`--type-role-editorial-body`, `--type-role-product-body`). Typography primitives arrive in a later release and will choose for you.

## CSS variables

Every variable is the token path joined with hyphens, with no prefix. The token `color.surface.card.fg` is the variable `--color-surface-card-fg`. This matches the Tailwind v4 namespaces (`--color-*`, `--radius-*`).

### Files

| Import | Contents | Required |
| --- | --- | --- |
| `@ivn/foundations/fonts.css` | `@font-face` for Cinzel and AR One Sans. Load it before `tokens.css`. | Yes, for the brand fonts |
| `@ivn/foundations/tokens.css` | Every variable on this page, for both themes. | Yes |
| `@ivn/foundations/tailwind.css` | Maps Tailwind v4 utilities to the same variables. | No |
| `@ivn/foundations/tokens.json` | Every token resolved per theme, with its CSS variable name. | No |

### Surface ink roles

Each surface has the same set of roles. Replace `<surface>` with `page`, `plate`, or `card`.

| Variable | Job | Needs against its surface |
| --- | --- | --- |
| `--color-surface-<surface>-bg` | The surface background. | Not applicable |
| `--color-surface-<surface>-fg` | Body text and headings. | Text, 4.5:1 |
| `--color-surface-<surface>-muted-fg` | Secondary text. | Text, 4.5:1 |
| `--color-surface-<surface>-subtle-fg` | Captions and the quietest text. Not used on `accent`. | Text, 4.5:1 |
| `--color-surface-<surface>-link` | Link text and selected markers. | Text, 4.5:1 |
| `--color-surface-<surface>-ring` | The focus ring. | UI sign, 3:1 |
| `--color-surface-<surface>-ring-crest` | The color of the two ripple lines. The strongest ink of the surface, always at least as strong as `ring`. | UI sign, 3:1 |
| `--color-surface-<surface>-input` | The border of a form control, the line that marks it. | UI sign, 3:1 |
| `--color-surface-<surface>-primary` | The fill of the one filled button. | UI sign, 3:1 |
| `--color-surface-<surface>-primary-fg` | Text on the primary fill and on its hover fill. | Text, 4.5:1 |
| `--color-surface-<surface>-primary-hover` | The primary fill on hover. | UI sign, 3:1 |
| `--color-surface-<surface>-accent` | Row or item background on hover or when selected. `fg`, `muted-fg`, and `link` stay legible on it. | Text on it, 4.5:1 |
| `--color-surface-<surface>-border` | Thin decorative lines. Never the only mark of a control. | Decorative, none |
| `--color-surface-<surface>-ornament` | Decoration such as a hairline accent. | Decorative, none |

The ink for each surface in each theme, by palette name:

#### Ink sets by surface

| Role | Night page | Night plate | Night card and Marble plate | Marble page | Marble card |
| --- | --- | --- | --- | --- | --- |
| `bg` | void | abyss | sand | ivory | stone |
| `fg` | ivory | ivory | abyss | abyss | ivory |
| `muted-fg` | sand | sand | deep | stone-deep | sand-bright |
| `subtle-fg` | sand-dim | sand-dim | stone-deep | stone-light | sand-bright |
| `link` | gold | gold | bronze-deep | bronze | gold-bright |
| `ring` | gold | gold | bronze-deep | bronze | gold-bright |
| `input` | stone-light | stone-light | stone | stone | sand |
| `ring-crest` | gold-bright | gold-bright | abyss | abyss | ivory |
| `primary`, `primary-fg` | gold-bright, void | gold-bright, abyss | abyss, ivory | abyss, ivory | ivory, abyss |
| `primary-hover` | gold | gold | deep | deep | sand |
| `accent` | abyss | deep | sand-bright | ivory-shade | stone-shade |
| `border` | deep | deep | sand-shade | sand | stone-light |
| `ornament` | gold | gold | bronze-deep | bronze | gold-bright |

Two things follow from this table. Gold cannot be text or a UI line on Ivory or Sand, so Marble uses Bronze and Bronze-deep for the same jobs. On the Stone card, `muted-fg` and `subtle-fg` are the same color, because there is no room for three distinguishable levels between the required contrast and Ivory.

The palette names above are the primitives: `--color-void`, `--color-gold`, and so on. They exist so that theme roles can point to them. Pages use roles.

### Flat roles

Short names that point to the surface roles, for code that expects shadcn-style names. They are separate variables that hold a `var()` reference, not a copy of a color.

| Variable | Points to |
| --- | --- |
| `--color-background` | `--color-surface-page-bg` |
| `--color-foreground` | `--color-surface-page-fg` |
| `--color-card` | `--color-surface-card-bg` |
| `--color-card-foreground` | `--color-surface-card-fg` |
| `--color-muted` | `--color-surface-plate-bg` |
| `--color-muted-foreground` | `--color-surface-page-muted-fg`. Legible on both the page and `muted`. |
| `--color-subtle-foreground` | `--color-surface-page-subtle-fg` |
| `--color-accent` | `--color-surface-page-accent` |
| `--color-accent-foreground` | `--color-surface-page-fg` |
| `--color-border` | `--color-surface-page-border` |
| `--color-input` | `--color-surface-page-input` |
| `--color-ring` | `--color-surface-page-ring` |
| `--color-ring-crest` | `--color-surface-page-ring-crest` |
| `--color-primary` | `--color-surface-page-primary` |
| `--color-primary-foreground` | `--color-surface-page-primary-fg` |
| `--color-primary-hover` | `--color-surface-page-primary-hover` |
| `--color-primary-ink` | `--color-surface-page-link` |
| `--color-ornament` | `--color-surface-page-ornament` |

Flat roles always describe the page surface (except the two card names). Inside a card, use the card variables, not the flat ones.

### Status

Four tones with hues outside the brand anchors and a muted chroma. Each tone has three variables for the page and plate, and three `card` variables for the card surface.

| Variable pattern | Job | Needs |
| --- | --- | --- |
| `--color-status-<tone>-ink` | Status text on a page or plate. | Text, 4.5:1 |
| `--color-status-<tone>-fill` | A fill or line that marks the status. | UI sign, 3:1 |
| `--color-status-<tone>-on-fill` | Text on the fill. | Text, 4.5:1 |
| `--color-status-<tone>-card-ink` | Status text on a card. | Text, 4.5:1 |
| `--color-status-<tone>-card-fill` | A fill or line on a card. | UI sign, 3:1 |
| `--color-status-<tone>-card-on-fill` | Text on the card fill. | Text, 4.5:1 |

`<tone>` is `success`, `warn`, `info`, or `danger`. A plate has no status variables of its own. Use the page ones on a plate. Always show an icon and a label with the color.

### Chart series

Two families per theme, both taken from the action color of the theme: gold in Night, navy in Marble. Each series is legible against the page and the plate. The package does not provide series for the card surface, so do not place charts on cards. Write labels, values, and legends in text ink, not in the series colors.

| Family | Variables | Night | Marble |
| --- | --- | --- | --- |
| Mono, 5 steps. Step 1 is closest to the surface, step 5 is the strongest. | `--color-chart-mono-1` to `--color-chart-mono-5` | Gold, from dim to bright | Navy, from light to dark |
| Analog, 3 series, in a fixed order. | `--color-chart-analog-1` to `--color-chart-analog-3` | Gold, copper, olive | Teal-blue, indigo, violet |

Use the family that matches the data.

#### Which chart family

| Data | Family | Steps or series |
| --- | --- | --- |
| One measure: a single series of bars, a line, or an area. | Mono | `chart-mono-4` only. |
| Ordered data such as funnel stages, sizes, or density. | Mono | 2 classes: steps 3 and 5. 3 classes: 1, 3, 5. 4 classes: 2 to 5. 5 classes: 1 to 5. Small values take small steps. |
| One series that stands out from the rest. | Mono | The highlighted series on step 5, the others on step 2. |
| Two or three related categories with no order, in bars, stacked bars, or lines. | Analog | Series 1, 2, 3 in token order. Never skip or rotate. |
| Two categories in a scatter, bubble, map, or small multiples. | Analog | Series 1 and 2 only. |

Limits:

- Analog allows at most 3 series (2 in a scatter, bubble, map, or small multiples). For more categories, merge the rest into "Other" in `--color-surface-<surface>-input`, split into small multiples with one `chart-mono-4` per panel, or use a table.
- Mono allows at most 5 classes. Split continuous data into 5 classes or fewer.
- Do not mix mono and analog in one chart. Night analog 1 and mono 3 are almost the same gold.
- Do not use a status color as a series, and do not put a status color in the same chart as the series. Night analog 1 is close to the warning color. If a series means good or bad, use a status token with an icon and a label.
- With two or more series, show a legend. With three or fewer, also label the series directly.

Upgrade note. The old variables `--color-chart-1` to `--color-chart-6` are gone, with no aliases. Series `chart-1`, `chart-2`, and `chart-3` become `chart-analog-1`, `-2`, and `-3`. A chart with one series on `chart-1` becomes `chart-mono-4`. Series `chart-4` to `chart-6` have no replacement. The primitives follow the same pattern: `--color-chart-night-1` becomes `--color-chart-night-analog-1` or `--color-chart-night-mono-1`, and the same for `marble`.

### Space

Steps of 4px. The variable `--space-<n>` is `n` times 4px.

| Variable | Value |
| --- | --- |
| `--space-0` | 0 |
| `--space-1` to `--space-8` | 4px to 32px, one step per number (`--space-5` is 20px) |
| `--space-10`, `--space-12`, `--space-14`, `--space-16` | 40, 48, 56, 64px |
| `--space-20`, `--space-24`, `--space-32`, `--space-40` | 80, 96, 128, 160px |

Named rhythm. The suffix `-sm` covers phones and tablets. The suffix `-md` is the tablet value where there is one. The suffix `-lg` covers desktop, from 960px.

#### Named rhythm

| Variables | sm | md | lg | Use for |
| --- | --- | --- | --- | --- |
| `--space-gutter-*` | 16px | 32px | 56px | The sides of the page. |
| `--space-section-*` | 64px | 96px | 128px | Vertical padding of a section. |
| `--space-hero-top-*` | 64px | uses sm | 128px | Top of a hero. |
| `--space-hero-bottom-*` | 96px | uses sm | 160px | Bottom of a hero, larger than the top on purpose. |
| `--space-block-*` | 40px | uses sm | 64px | Distance between blocks inside a section. |
| `--space-stack-*` | 16px | uses sm | 24px | Distance between items inside a block. |
| `--space-inline-*` | 8px | uses sm | 16px | Distance between buttons or tags on one line. |
| `--space-card-padding-*` | 24px | uses sm | 32px | Inside a card. |

Prose flow, measured in `em` of the element that follows: `--space-flow-paragraph` (1em), `--space-flow-paragraph-product` (0.75em), `--space-flow-heading-before` (1.75em), and `--space-flow-heading-after` (0.5em).

### Corners

| Variable | Value | Use for |
| --- | --- | --- |
| `--radius-none` | 0 | Plates, closing bands, full-width areas, tables. |
| `--radius-surface` | 4px | Cards, code blocks, callouts. |
| `--radius-control` | 15px | Buttons, text inputs, selects. |
| `--radius-pill` | 9999px | Tags, badges, small dots. |

Controls are soft and surfaces are firm. Only controls get the large radius.

### Sizes

| Variable | Value | Use for |
| --- | --- | --- |
| `--size-container` | 1280px | Maximum width of page content. |
| `--size-touch-min` | 24px | Smallest allowed touch target. |
| `--size-control-sm` | 40px | Control height in the product context. |
| `--size-control-md` | 48px | Control height, the default. |

### Type

Typography primitives and their rules will have their own page. These variables are available now.

| Variable | Value | Use for |
| --- | --- | --- |
| `--font-family-display` | Cinzel, Georgia, serif | Headings, 18px and up. |
| `--font-family-text` | AR One Sans, then system sans-serif | Text, interface, and labels. |
| `--font-family-mono` | System monospace stack | Code and number columns. |
| `--font-weight-display-regular`, `--font-weight-display-medium` | 400, 500 | Cinzel: h1, h2, display at 400; h3, h4 at 500. |
| `--font-weight-regular`, `-medium`, `-semibold`, `-bold` | 400, 500, 600, 700 | AR One Sans. |
| `--font-variation-arrr` | 10 | The `ARRR` axis of AR One Sans, fixed at 10. |
| `--font-synthesis-display`, `--font-synthesis-text` | none, style | Value for `font-synthesis`. Only oblique may be synthesized, and only for text. |
| `--type-step-editorial-<n>`, `--type-step-product-<n>` | 14 to 69px and 13 to 37px | The size ladder. Editorial base 18px, ratio 1.25. Product base 15px, ratio 1.2. |
| `--type-role-<context>-<role>` | Roles such as `display`, `h1`, `body`, `label`, `code` | A size for each role. Display and h1 to h2 in the editorial context are fluid with `clamp()`. |
| `--type-line-height-<role>`, `--type-tracking-<role>` | Roles such as `display`, `body`, `label` | Line height and letter spacing for each role. |
| `--type-measure-<role>` | `66ch` body, `48ch` lede, `22ch` heading, `16ch` display | Reading width. The product body is `80ch`. |

Cinzel has capital letters only. Lowercase letters are small capitals about 86% of the capital height, and headings set in it read about 5% narrower than the same words typed in capitals. Write headings in sentence case in the source.

### Motion

CSS only. Duration and easing variables are for `transition` and `animation`.

| Variable | Value | Use for |
| --- | --- | --- |
| `--motion-duration-instant` | 0ms | No transition. |
| `--motion-duration-fast` | 120ms | Color and line change on hover. |
| `--motion-duration-base` | 200ms | Small open and close. |
| `--motion-duration-slow` | 320ms | Large surface change. |
| `--motion-duration-reveal` | 700ms | Reveal of headings and paragraphs. |
| `--motion-duration-stagger` | 80ms | Delay between items in one reveal. |
| `--motion-easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` | State changes. |
| `--motion-easing-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entering and reveals. |
| `--motion-easing-in` | `cubic-bezier(0.4, 0, 1, 1)` | Leaving. |
| `--motion-easing-linear` | `cubic-bezier(0, 0, 1, 1)` | Only the focus ripple, so the lines do not pulse. |
| `--motion-focus-ripple-duration` | 3600ms | Time one ripple line takes to spread and fade. |
| `--motion-focus-ripple-iterations` | `infinite` | The ripple repeats while the element has focus. |
| `--motion-focus-ripple-layers` | 2 | Number of ripple lines. A number for your own code, not a CSS length. |
| `--motion-focus-ripple-spread` | 18px | How far the lines travel outward from the ring. The lines are 9px apart. |
| `--motion-focus-ripple-width` | 1px | Thickness of each line. |
| `--motion-focus-ripple-opacity-start` | 0.5625 | Opacity of a line when it appears. |
| `--motion-focus-ripple-opacity-end` | 0 | Opacity of a line when it has faded out. |
| `--motion-reveal-distance` | 8px | How far an item rises while it appears. |
| `--motion-reveal-max-items` | 3 | At most three staggered items per group. A number for your own code, not a CSS length. |

A reveal fades `opacity` from 0 to 1 and moves `translateY` from 8px to 0 once on load. There are no loops and no parallax, except the focus ripple below. Hover transitions change color only.

### Focus ripple

While an element has keyboard focus, a solid ring (2px, `ring` color, 3px offset) is drawn in every frame. Two thin lines in the `ring-crest` color start at the outer edge of that ring, spread 18px outward (9px apart), and fade out. The lines start at 0.5625 opacity, one cycle takes 3600ms, and a new line starts every 1800ms, so the flow never stops. The technique is in. Press Tab to see the ripple. A mouse click shows neither the ring nor the ripple, because the rule uses `:focus-visible`.

Add the class `ivn-focus-ripple` to the element and set `--ivn-host-radius` to its corner. The rules are part of `tokens.css`, so no extra import is needed. The class sets `position: relative` through `:where()`, so your own `position` wins. It draws one line with `::before` and one with `::after`, half a cycle apart. The names inside that rule, such as `--ivn-ripple-end`, `--ivn-ripple-r0`, and `--ivn-ripple-corner`, are internal. Do not set or override them. On an element with a border, the lines sit 1px closer to the ring, because they are placed from the padding edge.

The ripple needs `clip-path: shape()`. A browser that does not support it shows only the solid ring. It was tested in Chrome only so far. The lines do not trigger layout, and they move in sub-pixel steps. In a Chrome performance trace, a 3 second run had 0 layout events and ran at 60fps, with line steps of about 0.25px. This is a result of that check, not a promise for every GPU.

| Name | Job |
| --- | --- |
| `.ivn-focus-ripple` | The class that turns the ripple on for an element. |
| `--ivn-host-radius` | The corner of the element, for example `var(--radius-control)`. The ring follows it. Default `0px`. Keep it at or below half of the shortest side of the element. |
| `--ivn-focus-ring` | Color of the solid ring. Default `--color-ring`, the page ring. |
| `--ivn-focus-ring-crest` | Color of the ripple lines. Default `--color-ring-crest`, the page ring-crest. |

The defaults read the page surface of the nearest `data-theme`. On a plate or a card, set both color hooks to that surface:

```css
.sample-card .ivn-focus-ripple {
  --ivn-host-radius: var(--radius-control);
  --ivn-focus-ring: var(--color-surface-card-ring);
  --ivn-focus-ring-crest: var(--color-surface-card-ring-crest);
}
```

The ripple disappears under `prefers-reduced-motion: reduce` and under `forced-colors: active` (the browser uses a system color). The solid ring stays in both cases. There is no switch for this on the page. Users control it through their system settings.

#### Layout limits

The ripple is decoration drawn outside the element, so the layout around it matters.

- **Leave 23px free around the element.** The ring sits 3px out and the lines spread another 18px, plus the ring width and line widths. Do not put `overflow: hidden`, `overflow: auto`, or `clip-path` on an ancestor that would cut it.
- **The surface must set `isolation: isolate`.** The lines sit behind the element (`z-index: -1`). Without an isolated surface they go behind the surface background and disappear. `tokens.css` does not set `isolation`, because it would trap the `z-index` of your own menus inside every themed section. Set it on the element that draws the surface, for example `.card { isolation: isolate; }`. `theme.css` does this for every `[data-theme]` and `[data-surface]` (see [Theme](theme.md)). Without it, only the ripple is lost. The solid ring stays.
- **The focused element must not create its own stacking context.** Do not add `z-index`, `transform`, `opacity` below 1, or `filter` to an element that has `ivn-focus-ripple`. It would hide the lines behind its own background.
- **Use the solid ring only on `input`, `select`, `textarea`, `img`, `iframe`, and links that wrap onto several lines.** They cannot hold the lines. Draw the ring with the focus variables below.

#### The accepted accessibility risk

The ripple repeats for as long as the element has focus. WCAG 2.2.2 (Pause, Stop, Hide) asks for a way to stop motion that lasts more than five seconds. This ripple does not meet that for users who have not turned on reduced motion, and the page has no switch. This is an accepted risk. The solid ring always carries the focus indication, so the ripple adds nothing a user needs.

### Borders, focus, opacity, breakpoints, and layers

| Variable | Value | Use for |
| --- | --- | --- |
| `--border-width-hairline` | 1px | Every line. |
| `--border-width-strong` | 2px | The mark of a selected or current item. |
| `--focus-width`, `--focus-style`, `--focus-offset` | 2px, solid, 3px | The focus ring: `outline` plus `outline-offset`. Its color is `--color-surface-<surface>-ring`. Use it as is on `input`, `select`, and `textarea`. Other elements can add `ivn-focus-ripple` on top. |
| `--opacity-disabled` | 0.45 | Disabled controls. Keep the label visible. |
| `--breakpoint-sm` | 641px | Tablet and up. Phones are 640px and under. |
| `--breakpoint-md` | 960px | Desktop and up. |
| `--breakpoint-lg` | 1280px | Wide. |
| `--z-base`, `--z-raised` | 0, 1 | Normal flow and slightly raised items. |
| `--z-sticky`, `--z-header` | 100, 200 | Sticky elements and the page header. |
| `--z-overlay`, `--z-modal` | 1000, 1100 | Overlays and dialogs. |
| `--z-toast`, `--z-tooltip` | 1200, 1300 | Toasts and tooltips. |

CSS does not allow variables inside a media query. Write the breakpoint number in the query itself (`@media (min-width: 960px)`), and use the variable in JavaScript.

### Read the values in code

`tokens.json` holds every token resolved for each theme. It has the keys `themes`, `defaultTheme`, `cssVar` (token path to variable name), and `values` (theme, then token path, to the resolved value).

```js
import tokens from '@ivn/foundations/tokens.json' with { type: 'json' };

const name = tokens.cssVar['color.surface.page.bg'];
const nightValue = tokens.values.night['color.surface.page.bg'];
console.log(name, nightValue);
```

The package also exports `themes` (`['night', 'marble']`), `defaultTheme` (`'night'`), and the type `Theme` from `@ivn/foundations`.

## Accessibility

Tokens are not elements, so they have no keyboard behavior of their own. What they guarantee is contrast, a visible focus ring, and sizes. What you must keep is the pairing.

- **Every surface sets its own ink.** Set the background and the text color from the same surface, on the element that draws the surface. A child on a card uses card ink. The pairs are measured per surface, so ink from another surface can fail even when it looks fine in one theme.
- **Contrast is measured in both themes, from the real CSS.** The check loads the built CSS in a browser and reads computed colors, in five contexts: Night with no attribute, Night, Night inside Marble, Marble, and Marble inside Night. Text must reach 4.5:1 at any size. UI signs (input borders, focus rings, fills) must reach 3:1. The tokens here pass all 194 pairs.
- **Decorative lines have no target.** `border` and `ornament` can be quiet. Use `input` for the line that marks a control, so the control is visible without them.
- **Focus must be visible.** Draw it with the focus variables and the surface `ring`, or add `ivn-focus-ripple`. Do not remove the outline. The ring is measured against the surface it sits on, and so is `ring-crest`. The ripple keeps a solid ring in every frame.
- **Touch targets are at least 24px** (`--size-touch-min`). Controls are 48px by default and 40px in the product context.
- **Respect reduced motion.** Put animations and transitions inside a rule that turns them off for `prefers-reduced-motion: reduce`. The focus ripple already does this, and it also stops under `forced-colors`.
- **Disabled controls** keep their label and use `--opacity-disabled`. They are exempt from contrast targets under WCAG 1.4.3.
- **Status is never color alone.** Add an icon and a label.

You can measure contrast in your own page with `checkLegibility` and `checkSignals` from `@ivn/foundations/contrast`. They need a real browser, because they read computed colors.

## Copyable code

### Plain HTML, no build

Copy the `dist/css` and `dist/fonts` folders from the package next to your page and keep the folder layout, because `fonts.css` finds the font files at `../fonts`. Link `fonts.css` first, then `tokens.css`.

**Example: A themed page in one file**

```html
<!doctype html>
<html lang="en" data-theme="night">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sample page</title>
  <link rel="stylesheet" href="css/fonts.css">
  <link rel="stylesheet" href="css/tokens.css">
  <style>
    /* Repaint every themed element, so a nested data-theme works. */
    [data-theme] {
      background-color: var(--color-surface-page-bg);
      color: var(--color-surface-page-fg);
    }
    body {
      margin: 0;
      font-family: var(--font-family-text);
      font-size: var(--type-role-editorial-body);
      line-height: var(--type-line-height-body);
      font-synthesis: var(--font-synthesis-text);
    }
    a { color: var(--color-surface-page-link); }
    a:focus-visible {
      outline: var(--focus-width) var(--focus-style) var(--color-surface-page-ring);
      outline-offset: var(--focus-offset);
    }
    h1 {
      margin: 0;
      font-family: var(--font-family-display);
      font-weight: var(--font-weight-display-regular);
      font-size: var(--type-role-editorial-h1);
      line-height: var(--type-line-height-h1);
      font-synthesis: var(--font-synthesis-display);
    }
    main {
      display: grid;
      gap: var(--space-stack-sm);
      padding: var(--space-section-sm) var(--space-gutter-sm);
    }
    .card {
      display: grid;
      gap: var(--space-2);
      padding: var(--space-card-padding-sm);
      border-radius: var(--radius-surface);
      background-color: var(--color-surface-card-bg);
      color: var(--color-surface-card-fg);
    }
    .card a { color: var(--color-surface-card-link); }
    .card a:focus-visible { outline-color: var(--color-surface-card-ring); }
  </style>
</head>
<body>
  <main>
    <h1>Sample heading</h1>
    <p>Sample paragraph on the page surface. <a href="#">Sample link</a></p>
    <div class="card">
      <p>Sample text on a card.</p>
      <a href="#">Sample link on a card</a>
    </div>
  </main>
</body>
</html>
```

To switch themes, change `data-theme` on `<html>` to `marble`. To theme one section, put `data-theme="marble"` on that element. The `[data-theme]` rule repaints it.

### A project with a build

Install the package from a release tarball (`"@ivn/foundations": "file:<path to the .tgz>"`). See [Use it in a project with a build](start-with-a-build.md).

Import the CSS once, at the root of your app. Keep the order: fonts, then tokens.

```js
import '@ivn/foundations/fonts.css';
import '@ivn/foundations/tokens.css';
```

Set `data-theme="night"` or `data-theme="marble"` on `<html>`. The painting rule is the same as in the plain HTML page.

### Optional: use Tailwind CSS v4

Tailwind needs a build step, so this layer is optional. Import it after Tailwind. It removes Tailwind's default palette and spacing, so only IVN values exist, and it points utilities at the same variables. Utilities then follow the theme without `dark:`.

```css
@import "tailwindcss";
@import "@ivn/foundations/tailwind.css";
```

Keep loading `tokens.css` on the page. `tailwind.css` does not define the variables itself.

```html
<div class="bg-surface-card-bg text-surface-card-fg p-6 rounded-surface">
  <p>Sample text on a card.</p>
</div>
```
