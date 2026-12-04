# Split

Two columns side by side from 960px, in a ratio of 4/8, 6/6, or 8/4, stacked in one column below that, with the reading order always the same as the source order.

Split lays out two columns. From 960px they sit side by side in a ratio of 4/8 (the default), 6/6, or 8/4. Below 960px they stack in one column. The first child is always read first, at every width. Split paints nothing and sets no maximum width or gutter: it goes inside a Container. It is part of `layout.css`, so there is no new file to load.

## Split in both themes

The example has two equal columns. The first child is a Stack with a label, a heading, and a paragraph. The second child is a Stack with a paragraph and a link. Neither child has a margin of its own.

**Example: Split 6/6**

```html
<div class="ivn-split" data-ratio="6-6">
  <div class="ivn-stack">
    <p class="ivn-label" data-tone="muted">Sample kicker</p>
    <h3 class="ivn-heading" data-size="3">Sample heading</h3>
    <p class="ivn-text">Sample paragraph in one or two sentences.</p>
  </div>
  <div class="ivn-stack">
    <p class="ivn-text">Second sample paragraph.</p>
    <a class="ivn-link ivn-focus-ripple" data-variant="standalone" href="/docs/layout">Sample link</a>
  </div>
</div>
```

Press Tab to see focus on the link. Split itself takes no focus.

## When to use Split

- Use it for a short heading column beside a wide column of text. This is the 4/8 default.
- Use it for main content with a short side note. This is 8/4, with the main content written first.
- Use it for two cards or two choices of equal weight. This is 6/6, with `align="stretch"` when the cards must be the same height.
- Use `sticky` for a short heading that stays in view beside a long list.

Do not use it for these jobs:

- **Items one after another in one direction.** Use a Stack.
- **The frame of a page** with side navigation, content, and a contents list. Use PageFrame.
- **Three or more columns, a gallery, or a list of cards.** A Grid primitive is not shipped yet. Use a Stack, or write your own CSS with the `--ivn-space-*` hooks.
- **Content inside the document column of PageFrame** (`.ivn-page-main`), or inside a card. The column there is 616 to 720px wide, so a 4/8 column is about 190px. Use a Stack.
- **The width of a text line.** The type primitives limit their own measure. Split does not.

## Build order

Build the page as `Section > Container > Split > Stack`. Section gives the vertical rhythm and the theme. Container gives the width and the gutter. Split gives the two columns. A Stack in each column gives the space inside the column. Split sets the gap between the columns (`--ivn-space-gutter`) and between the stacked rows (`--ivn-space-block`).

## Reading order and ratio

The order on screen is always the order in the source. The first child is on the left from 960px, and on top below 960px. There is no `order`, `row-reverse`, `grid-column`, or `direction` in the API, because Tab and screen readers would not follow the move.

To flip the look, choose the ratio. Write the part that is read first in the source, then pick `4-8` if that part should be narrow, or `8-4` if it should be wide. There is no way to put the second child on the left.

| `ratio` | First child | Second child | Use for |
| --- | --- | --- | --- |
| `4-8` (default) | Narrow | Wide | A label and heading beside text and links |
| `6-6` | Half | Half | Two cards or two choices of equal weight |
| `8-4` | Wide | Narrow | Main content, then a short side note |

Column widths in the content area, measured in Chrome 158:

### Column widths

| Screen | Split | 4-8 | 6-6 | 8-4 |
| --- | --- | --- | --- | --- |
| 1440 | 1280 | 408 / 816 | 612 / 612 | 816 / 408 |
| 1024 | 912 | 285.33 / 570.67 | 428 / 428 | 570.66 / 285.34 |
| 960 | 848 | 264 / 528 | 396 / 396 | 528 / 264 |
| 959 and below | Container width | Stacked, gap 40 | Stacked | Stacked |

All values are in px. A column is (Split width minus 56) times its twelfths, divided by 12. Text in a column keeps its own measure.

## Sticky column

`sticky="start"` keeps the first child in view while the second scrolls, and `sticky="end"` does the same for the second child. It works from 960px only: below that, nothing sticks. The column stops 64px from the top of the screen, or 128px when the page has a PageFrame header.

A sticky column does not scroll by itself, and it paints no background, line, or shadow. So it must be short:

- **The content must be shorter than the screen height minus the sticky offset.** On a 700px screen under a PageFrame header, that is less than 572px. Use a heading, one paragraph, and at most one action.
- Put the sticky column beside the longer column. If the other column is shorter, there is nothing to scroll past and no effect.
- Do not combine `sticky` with `align="center"` or `align="stretch"`. The sticky column stays at the start.

If the rule is broken, keyboard focus is not guaranteed to stay on screen. In Chrome at 1440 x 700, a sticky column of 1654px beside a column of 1061px scrolled to the last link on Tab. The same sticky column beside a column of 3200px did not: the last link stayed 1690px from the top, off screen. That fails WCAG 2.4.11. Making the column scroll by itself would fix it, but it needs an exception to the focus ripple rules that has not been approved.

```html
<div class="ivn-split" data-sticky="start">
  <div class="ivn-stack">
    <h2 class="ivn-heading" data-size="3">Sample heading</h2>
    <p class="ivn-text">One short sample paragraph.</p>
  </div>
  <div class="ivn-stack">
    <!-- A long column of content -->
  </div>
</div>
```

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Use the 4/8 default for a label and heading beside text and links. | Put three children in a Split, or a Split inside a Split to get three columns. The third child drops to a new row in the first column. |
| Write the part read first at the top of the source, then choose `ratio="4-8"` or `ratio="8-4"`. | Use `order`, `flex-direction: row-reverse`, `grid-column`, or `direction: rtl` to move a column. Tab and screen readers do not follow. |
| Put one Stack in each column, so the space inside a column comes from its container. | Add a margin or padding to a column to push it down. Use `align="center"` or change the content. |
| Use `ratio="6-6" align="stretch"` for two cards that must be the same height. | Use a Split in the document column of PageFrame or inside a card. Use a Stack. |
| Keep a sticky column short: a heading, one paragraph, at most one action. | Make a sticky column from a long contents list, a form, or several cards. Focus can end up off screen. |
| Put a Split inside a Container, inside a Section. | Expect Split to set the maximum width or the gutter. It sets neither. |
| Leave the focus ripple room alone: the gap of 40px between rows and 56px between columns is enough. | Set `overflow: hidden`, `max-height`, or `overflow: auto` on a Split or a column. It cuts the ripple and stops `position: sticky`. |

## Plain HTML

Split is one class. The ratio, the alignment, and the sticky column are `data-*` attributes, and a default value is written as no attribute. Load `layout.css` as on the [layout page](layout.md).

```html
<section class="ivn-section" aria-labelledby="h-approach">
  <div class="ivn-container">
    <div class="ivn-split">
      <div class="ivn-stack">
        <p class="ivn-label" data-tone="muted">Sample kicker</p>
        <h2 class="ivn-heading" data-size="2" id="h-approach">Sample section</h2>
      </div>
      <div class="ivn-stack">
        <p class="ivn-text">Sample paragraph in one or two sentences.</p>
        <a class="ivn-link ivn-focus-ripple" data-variant="standalone" href="/notes">See all notes</a>
      </div>
    </div>
  </div>
</section>

<div class="ivn-split" data-ratio="8-4">...</div>
<div class="ivn-split" data-ratio="6-6" data-align="stretch">...</div>
<div class="ivn-split" data-sticky="start">...</div>
```

| Attribute | Values | Default | Meaning |
| --- | --- | --- | --- |
| `data-ratio` | `6-6`, `8-4` | `4-8` (no attribute) | Column widths in twelfths, in source order. |
| `data-align` | `center`, `stretch` | `start` (no attribute) | Vertical alignment of the columns, side by side only. |
| `data-sticky` | `start`, `end` | None | The first or second child sticks, from 960px only. |

A value outside the list matches no selector, so the element falls back to the default. Split has no `variant` and no `tone`: it has no ink.

## React

Import `Split` from `@ivn/foundations`. It has no hooks, so it works in server components. It forwards `ref`, `className` (merged with `ivn-split`), and other HTML attributes. A default value writes no attribute.

```tsx
import { Section, Container, Split, Stack, Heading, Label, Text, Link } from '@ivn/foundations';

export function Approach() {
  return (
    <Section aria-labelledby="h-approach">
      <Container>
        <Split>
          <Stack>
            <Label as="p" tone="muted">Sample kicker</Label>
            <Heading level={2} size={2} id="h-approach">Sample section</Heading>
          </Stack>
          <Stack>
            <Text>Sample paragraph in one or two sentences.</Text>
            <Link href="/notes" variant="standalone">See all notes</Link>
          </Stack>
        </Split>
      </Container>
    </Section>
  );
}
```

The columns are two ordinary children. There is no `Split.Start`, `Split.End`, or `start` and `end` prop, so the order of the children is the reading order and nothing can be swapped without a trace.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `'div' \| 'section' \| 'article' \| 'aside' \| 'header' \| 'footer'` | `div` | The element to render. Use `section` only for a named part, with `aria-labelledby`. |
| `ratio` | `'4-8' \| '6-6' \| '8-4'` | `'4-8'` | Column widths in twelfths, in source order. Writes `data-ratio` (not for `4-8`). |
| `align` | `'start' \| 'center' \| 'stretch'` | `'start'` | Vertical alignment of the columns, side by side only. Writes `data-align` (not for `start`). |
| `sticky` | `'start' \| 'end'` | None | The first (`start`) or second (`end`) child sticks from 960px. Writes `data-sticky`. |
| `children` | Two elements |  | Exactly two child elements, in reading order. |

The exported types are `SplitProps`, `SplitElement`, `SplitRatio`, `SplitAlign`, and `SplitSticky`. A value outside a union, such as `ratio="3-9"`, is a type error.

### Two children

Split needs exactly two child elements. In development only, React logs a `console.warn` when the count is not two. It logs once per render, and it can appear twice in StrictMode. There is no warning in production. Text, `null`, and `false` are not counted.

## Accessibility

- **Elements.** A `div` by default, with no role. Use `as="section"` only for a named part with `aria-labelledby`. A side note column can be an `aside` with a name. Split adds no landmark of its own.
- **Keyboard.** Nothing in Split takes focus. The Tab order is the source order at every width, and the API has no way to change the visual order.
- **Focus.** Gaps of 40px between rows and 56px between columns leave room for the 23px focus ripple of a child. A sticky column covers nothing and has no background. If it is taller than the screen, focus is not guaranteed to be visible (see the sticky section).
- **Contrast.** There are no new color pairs. Split paints nothing, so the theme and surface come from the Section.
- **Touch targets.** Split has no target of its own. The gaps keep targets in different columns apart.
- **Reduced motion.** Split has no motion. A sticky column moves only as far as the reader scrolls.
- **Zoom and reflow.** At 200% zoom on a wide screen, the CSS width is below 960px, so Split stacks. No horizontal scroll was measured at 390, 700, 959, 960, 1024, and 1440. 320px has not been measured.

Tested in Chrome so far. Firefox and Safari: Not checked yet, including focus order with a sticky column taller than the screen, and the `:has()` rule that moves the sticky offset below a PageFrame header (without it the column stops 64px from the top, which is the height of the header).

## Optional: use Tailwind

Split adds no Tailwind utility. With Tailwind CSS v4, use the `ivn-split` class and the `data-*` attributes.
