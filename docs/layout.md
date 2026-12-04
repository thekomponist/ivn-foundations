# Layout

Container, Section, and Stack: the three primitives that set page width, vertical rhythm, and the space between items, as plain CSS classes or React components.

Three primitives lay out a page without a single margin written by hand. Container sets the content width and the side gutter. Section sets the vertical rhythm of one full-width band and is where a theme, surface, or type context goes. Stack sets the space between items in one direction. Build a page as `Section > Container > Stack`. For two columns side by side, put a [Split](split.md) between Container and Stack.

## Stack in both themes

The example below stacks a kicker, a heading, a paragraph, and a row of links. The outer Stack uses the `block` gap. The inner Stacks use the default gaps. No child has a margin of its own.

**Example: Stack**

```html
<div class="ivn-stack" data-gap="block">
  <div class="ivn-stack">
    <p class="ivn-label" data-tone="muted">Sample kicker</p>
    <h3 class="ivn-heading" data-size="3">Sample heading</h3>
    <p class="ivn-text">Sample paragraph in one or two sentences.</p>
  </div>
  <div class="ivn-stack" data-direction="row">
    <a class="ivn-link ivn-focus-ripple" data-variant="standalone" href="/docs/tokens">First sample link</a>
    <a class="ivn-link ivn-focus-ripple" data-variant="standalone" href="/docs/theme">Second sample link</a>
  </div>
</div>
```

Press Tab to see focus on the links.

## When to use the layout primitives

- Use Container on every row of page content: header, the content of a band, footer.
- Use Section for every full-width band of a page: hero, a content band, a colored strip. It is also the place for `theme`, `surface`, and `context`.
- Use Stack for every list of blocks, a heading with its text, and a row of buttons or tags.

Do not use them for these jobs:

- **The width of a text line.** The type primitives limit their own line length (measure). Container does not.
- **Cards.** A card has its own corners and padding, in a separate block.
- **Space inside one block.** Use Stack, not a Section.
- **Long plain HTML from MDX or a generator.** Wrap it in `Prose`. It spaces itself.
- **Two columns side by side**, such as 4 and 8. Stack does only one direction. Use [Split](split.md). Three or more columns, or a grid of cards, are not shipped yet: write the columns in your own CSS and use the `--ivn-space-*` hooks below for the gaps.
- **A menu, dialog, or tooltip.** Render those outside themed Sections.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Build the page as `Section > Container > Stack`. Section gives top and bottom space, Container gives the gutter, Stack gives the space between items. | Put a margin or padding on a child to push it away from its neighbor. |
| Change the `gap` of the Stack, or split the content into two Stacks. | Add `mt-4` or `style={{ marginTop }}` to a child of a Stack. |
| Separate content from its actions with the `block` gap: `<Stack gap="block">` around a text Stack and a row Stack. | Use a number gap above 8. Space of 32px or more is rhythm, so use `block`. |
| Put `theme`, `surface`, and `context` on the Section, so the band runs the full width of the screen. | Put them on a `div` inside the Container. The color then stops at the gutter. |
| Give every `<section>` that has a heading `aria-labelledby` that points to it. Use `as="div"` when there is no heading. | Leave a `<section>` without a name. It is not a landmark then. Two landmarks with the same name on one page also fail. |
| Use a number gap of 2 to 4 only for tight space inside one item, such as a label above a value. | Use number gaps to space whole parts of a page. Use the named gaps for that. |
| Keep the Container free of `overflow`. If a full-width image spills out, clip it on the image. | Set `overflow: hidden` on a Container, a Section, or a wrapper between them. It cuts the focus ring and the ripple. |
| Use `spacing` on a Section to change its rhythm. | Put a Container inside a Container (double gutter), or a Section inside a Section to add space. |
| Merge two `surface="plate"` bands that follow each other into one Section. | Place two plate Sections in a row. The color is the same, but the space doubles. |
| Render menus, dialogs, toasts, and tooltips at the end of `<body>`, in a `<dialog>`, or with the Popover API. | Render them inside a themed Section and expect `z-index` to win. Every `[data-theme]` and `[data-surface]` traps it. |
| Let rows wrap (the default). | Set `wrap={false}` on a row of buttons or tags that can grow. It overflows on a phone. |

## Load order and files

Load `layout.css` after `tokens.css` and `typography.css`. The boot script comes first, then the stylesheets.

| Order | Import | Contents | Required |
| --- | --- | --- | --- |
| 1 | `themeBootScript` or `theme.global.js` | Sets the theme before the first frame. | Yes, if there is a theme switch |
| 2 | `@ivn/foundations/fonts.css` | Fonts. | Yes |
| 3 | `@ivn/foundations/tokens.css` | Variables for both themes. | Yes |
| 4 | `@ivn/foundations/theme.css` | Paints themes and surfaces. | Yes |
| 5 | `@ivn/foundations/typography.css` | Type primitives and the base text style. | Yes |
| 6 | `@ivn/foundations/layout.css` | The classes and attributes on this page, and the `--ivn-space-*` hooks. | Yes |

`layout.css` has no `@layer`. If you put the stylesheets in a cascade layer, put all of them in the same layer. The page needs `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` so the gutter can respect the safe area on a phone in landscape.

## Plain HTML

Each primitive is one class. Variants are `data-*` attributes. Nothing else is needed.

```html
<main>
  <section class="ivn-section" data-spacing="hero" aria-labelledby="h-intro">
    <div class="ivn-container">
      <div class="ivn-stack" data-gap="block">
        <div class="ivn-stack">
          <h1 class="ivn-heading" data-size="display" id="h-intro">Sample page title</h1>
          <p class="ivn-text" data-size="lede">Sample opening in one or two sentences.</p>
        </div>
        <div class="ivn-stack" data-direction="row">
          <a class="ivn-link ivn-focus-ripple" data-variant="standalone" href="/notes">See all notes</a>
        </div>
      </div>
    </div>
  </section>

  <section class="ivn-section" aria-labelledby="h-more">
    <div class="ivn-container">
      <h2 class="ivn-heading" data-size="2" id="h-more">Sample section</h2>
      <ul class="ivn-stack" role="list" data-gap="3">
        <li class="ivn-text">First sample item</li>
        <li class="ivn-text">Second sample item</li>
      </ul>
    </div>
  </section>

  <section class="ivn-section" data-theme="night" data-surface="plate" data-type-context="product">
    <div class="ivn-container">
      <p class="ivn-text">A band that stays Night on a Marble page.</p>
    </div>
  </section>
</main>
```

A page has one `<main>`. It is usually a plain element around all the Sections.

### Classes and attributes

| Attribute | On | Values | Default |
| --- | --- | --- | --- |
| `data-size` | `.ivn-container` | `full` | Content at most 1280px wide |
| `data-spacing` | `.ivn-section` | `hero`, `compact`, `none` | Default rhythm |
| `data-theme` | `.ivn-section` | `night`, `marble` | Follows the parent |
| `data-surface` | `.ivn-section` | `plate` | The page surface |
| `data-type-context` | `.ivn-section` | `editorial`, `product` | Follows the parent |
| `data-direction` | `.ivn-stack` | `row` | Column |
| `data-gap` | `.ivn-stack` | `none`, `1`, `2`, `3`, `4`, `6`, `8` (fixed steps, 0 to 32px), `inline`, `stack`, `block` (responsive rhythm) | `stack` in a column, `inline` in a row |
| `data-align` | `.ivn-stack` | `start`, `center`, `end`, `stretch`, and `baseline` (rows only) | `stretch` in a column, `center` in a row |
| `data-justify` | `.ivn-stack` | `start`, `center`, `end`, `between` | `start` |
| `data-wrap` | `.ivn-stack` rows | `nowrap` | Wraps |

A value outside the list matches no selector, so the element falls back to the default. Do not use `data-surface="card"` on a Section. A card has its own corners and padding.

## Container

Container keeps the content at most 1280px wide, centers it, and adds a gutter on both sides. The width of 1280px is the width of the content, not the outer box. The gutter changes with the screen.

| Size | Phone, up to 640 | Tablet, 641 to 959 | Desktop, 960 and up |
| --- | --- | --- | --- |
| Gutter | 16px | 32px | 56px |
| Content width | Screen minus 32px | Screen minus 64px | The smaller of screen minus 112px and 1280px |

The gutter is never smaller than the safe area of the device, so a notch in landscape does not cover content. Content aligns to the start inside a Container. `size="full"` removes the maximum width and keeps the gutter.

Container sets no `overflow`, `container-type`, `contain`, `isolation`, or `transform`. `overflow` would cut the focus ring and the ripple. The others would trap `position: fixed` overlays inside it. Do not add them to a Container yourself.

**Example: Container**

```html
<div class="ivn-container">
  <p class="ivn-text">Content with the gutter on both sides.</p>
</div>
<div class="ivn-container" data-size="full">
  <p class="ivn-text">Content with no maximum width.</p>
</div>
```

## Section

Section is one full-width band. It sets `margin-block: 0` and the vertical padding. Its background, if it has one, runs the full width of the screen. A Section does not add a Container for you: put one inside.

### Spacing

| `data-spacing` | Phone (top / bottom) | Tablet | Desktop | Use for |
| --- | --- | --- | --- | --- |
| None (default) | 64 / 64 | 96 / 96 | 128 / 128 | Most bands |
| `hero` | 64 / 96 | 96 / 128 | 128 / 160 | The opening of a page. The bottom is larger than the top. |
| `compact` | 40 / 40 | 40 / 40 | 64 / 64 | Dense bands |
| `none` | 0 / 0 | 0 / 0 | 0 / 0 | Content that sets its own space, such as a full-width image |

All values are in px.

### No double space

Two Sections in a row that share the same background do not add their space together. The second one drops its top padding, so the space between them is the bottom padding of the first. This keeps a run of plain bands from getting a huge gap.

- It applies when neither Section has `data-theme` or `data-surface`.
- It does not apply when the first is `none`, or when the second is `hero` or `none`.
- If one of the two has its own background, both keep full padding, because the edge of a background needs space on both sides.

### Theme, surface, and type context

Section is the main place to set `data-theme`, `data-surface="plate"`, and `data-type-context`. Section paints nothing itself: `theme.css` paints the background and ink, and sets `isolation: isolate` on a themed or plate Section.

- A band that stays dark in both themes: `<Section theme="night" surface="plate">`.
- A band that follows the theme: `<Section surface="plate">`. It is Abyss in Night and Sand in Marble.
- A dense band: `<Section context="product">`. It applies to everything inside.

The nesting rules of the theme page still apply. Do not put one plate Section in another. The example uses a `div` because it has no heading of its own and renders twice on this page.

**Example: Section with a surface**

```html
<div class="ivn-section" data-spacing="compact" data-surface="plate">
  <div class="ivn-container">
    <h3 class="ivn-heading" data-size="4">Sample band</h3>
    <p class="ivn-text">Sample text on the plate surface.</p>
  </div>
</div>
```

## Stack

Stack sets the space between its children in one direction.

- **Column (default).** One column of equal width. A long word does not widen the column.
- **Row.** Children sit side by side and wrap to the next line when they do not fit. Children can shrink, so long text folds instead of overflowing.
- **No child margin.** Stack removes the margin of its direct children, including the default margin of `p`, `ul`, and `h2`. The gap is the only space.
- **As a list.** A `ul` or `ol` Stack loses its bullets and padding. React adds `role="list"`, because Safari with VoiceOver drops the list meaning when `list-style` is `none`. In plain HTML, add `role="list"` yourself.
- **Links and buttons in a column.** A link or button that is a direct child keeps the width of its content, as in normal flow. Any `data-align` value overrides this, so `data-align="stretch"` makes it full width.

### Gap

| `gap` | Phone and tablet | Desktop | Use for |
| --- | --- | --- | --- |
| `inline` | 8px | 16px | Items in a row (the row default) |
| `stack` | 16px | 24px | Items in a column (the column default) |
| `block` | 40px | 64px | Parts of a page: content and actions |
| `0`, `1`, `2`, `3`, `4`, `6`, `8` | 0 to 32px, fixed | Same | Tight space inside one item |

The named gaps switch at 960px, the same as the Section rhythm. The number gaps follow the space scale and never change.

**Example: Stack row, wrap, and align**

```html
<div class="ivn-stack" data-direction="row" data-justify="between">
  <p class="ivn-text">Sample label</p>
  <a class="ivn-link" href="/docs/tokens">Sample link</a>
</div>
<div class="ivn-stack" data-direction="row">
  <span class="ivn-label">First</span>
  <span class="ivn-label">Second</span>
  <span class="ivn-label">Third</span>
</div>
<div class="ivn-stack" data-gap="2" data-align="start">
  <p class="ivn-text">Tight column, aligned to the start.</p>
  <a class="ivn-link" href="/docs/theme">Sample link</a>
</div>
```

In a row with `justify="between"`, items that wrap onto a second line sit at the start. This is correct on a narrow screen.

### Room for the focus ripple

A standalone link or a button with `ivn-focus-ripple` throws a ripple 23px past its edge. In a column, Stack adds extra margin above and below such a child so the ripple does not cross the text next to it. The extra margin is `max(0px, clearance - gap)`, with a clearance of 24px. With a gap of 16px the neighbor sits 24px away, and with a gap of 24px it also sits 24px away. The rule applies to a child that has the ripple class, or a child whose only element is one with the class, such as `<p><a class="ivn-link ivn-focus-ripple" data-variant="standalone">`. It does not apply before the first child or after the last.

## Rhythm hooks

`layout.css` writes custom properties on `:root` that switch with the screen width. The primitives read them, and your own CSS can too, for example for columns of your own.

| Hook | Phone, up to 640 | Tablet, 641 to 959 | Desktop, 960 and up |
| --- | --- | --- | --- |
| `--ivn-space-gutter` | 16px | 32px | 56px |
| `--ivn-space-section` | 64px | 96px | 128px |
| `--ivn-space-hero-top` | 64px | 96px | 128px |
| `--ivn-space-hero-bottom` | 96px | 128px | 160px |
| `--ivn-space-block` | 40px | 40px | 64px |
| `--ivn-space-stack` | 16px | 16px | 24px |
| `--ivn-space-inline` | 8px | 8px | 16px |
| `--ivn-ripple-clearance` | 24px | 24px | 24px |

The breakpoints are 641px and 960px. They are written as numbers in `@media`, because `var()` does not work there. Tests check that the numbers match the tokens.

```css
.sample-columns {
  display: grid;
  gap: var(--ivn-space-block);
}
```

## React

The components render the same markup as plain HTML. Import them from `@ivn/foundations` and load the stylesheets as above. They have no hooks, so they work in server components. Each one forwards `ref`, `className` (merged with the primitive class), and other HTML attributes. A default value writes no attribute.

```tsx
import { Container, Section, Stack, Heading, Text, Link } from '@ivn/foundations';

export function Page() {
  return (
    <main>
      <Section spacing="hero" aria-labelledby="h-intro">
        <Container>
          <Stack gap="block">
            <Stack>
              <Heading level={1} size="display" id="h-intro">Sample page title</Heading>
              <Text size="lede">Sample opening in one or two sentences.</Text>
            </Stack>
            <Stack direction="row">
              <Link href="/notes" variant="standalone">See all notes</Link>
            </Stack>
          </Stack>
        </Container>
      </Section>

      <Section surface="plate" as="div">
        <Container>
          <Stack as="ul" gap={3}>
            <Text as="li">First sample item</Text>
            <Text as="li">Second sample item</Text>
          </Stack>
        </Container>
      </Section>
    </main>
  );
}
```

A form is a common Stack. `as="form"` takes form attributes, including a function for `action` in React 19, with no cast.

```tsx
import { Stack, Label, Text } from '@ivn/foundations';

export function SampleForm({ send }: { send: (data: FormData) => Promise<void> }) {
  return (
    <Stack as="form" action={send} gap="block">
      <Stack gap={2}>
        <Label as="label" htmlFor="sample-name">Name</Label>
        <input id="sample-name" name="name" autoComplete="name" />
      </Stack>
      <Text size="caption">Sample note under the field.</Text>
    </Stack>
  );
}
```

### Container

#### Container props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `'div' \| 'main' \| 'header' \| 'footer' \| 'nav' \| 'section' \| 'article' \| 'aside'` | `div` | The element to render. |
| `size` | `'default' \| 'full'` | `default` | `full` removes the maximum width and keeps the gutter. It writes `data-size="full"`. |

### Section

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `'section' \| 'div' \| 'header' \| 'footer' \| 'aside' \| 'article'` | `section` | The element to render. Use `div` for a band with no heading. |
| `spacing` | `'default' \| 'hero' \| 'compact' \| 'none'` | `default` | The vertical rhythm. `default` writes no attribute. |
| `theme` | `'night' \| 'marble'` | Follows the parent | Writes `data-theme`. |
| `surface` | `'plate'` | The page surface | Writes `data-surface`. There is no `card`. |
| `context` | `'editorial' \| 'product'` | Follows the parent | Writes `data-type-context`. |

### Stack

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `'div' \| 'section' \| 'article' \| 'aside' \| 'header' \| 'footer' \| 'nav' \| 'ul' \| 'ol' \| 'form'` | `div` | The element to render. `ul` and `ol` get `role="list"`, and you can override it. The props follow the element. |
| `direction` | `'column' \| 'row'` | `column` | The direction. `row` writes `data-direction="row"`. |
| `gap` | `0 \| 1 \| 2 \| 3 \| 4 \| 6 \| 8 \| 'inline' \| 'stack' \| 'block'` | `stack` in a column, `inline` in a row | `0` writes `data-gap="none"`. Other numbers write the number as text. |
| `align` | `'start' \| 'center' \| 'end' \| 'stretch' \| 'baseline'` | `stretch` in a column, `center` in a row | Position across the direction. `baseline` is allowed only with `direction="row"`: in a column it is a type error. |
| `justify` | `'start' \| 'center' \| 'end' \| 'between'` | `start` | Position along the direction. |
| `wrap` | `boolean` | `true` | `false` writes `data-wrap="nowrap"`. Use it only for a row that cannot grow. |

With `as="form"` the props are the form attributes (`action` as a URL or a function, `method`, `noValidate`, `encType`, `target`, `name`, `autoComplete`) and `ref` is a form ref. With `as="ol"` they are the list attributes (`start`, `reversed`, `type`). On other elements these props are type errors. Props on the other elements are the normal HTML attributes and `ref`.

The exported types are `ContainerProps`, `ContainerElement`, `SectionProps`, `SectionElement`, `SectionSpacing`, `StackProps`, `StackElement`, `StackGap`, `StackAlign`, and `StackJustify`.

## Accessibility

- **Elements.** The primitives add no role, except `role="list"` on a Stack `ul` or `ol`. A `<section>` is a landmark only when it has a name, so give it `aria-labelledby` that points to its heading. A band without a heading uses `as="div"`. Landmark names must not repeat on one page.
- **One main.** A page has one `<main>`. Wrap all Sections in a plain `<main>`, or use `<Container as="main">` on a page without bands.
- **Keyboard.** Nothing in these primitives takes focus. Tab follows the source order. `justify` and `align` do not change the reading order, and there is no `order` or `row-reverse` in the API.
- **Contrast.** There are no new color pairs. A themed Section uses the pairs of the theme page.
- **Touch targets.** A row with the `inline` gap keeps at least 8px between items. With controls of 24px or more, the spacing meets WCAG 2.5.8.
- **Reduced motion.** Layout has no motion.
- **Zoom and reflow.** The gutter and wrapping keep content on the screen at 320px and at 200% zoom.

Tested in Chrome so far. Firefox and Safari are not checked yet, including the `:has()` rule for the ripple room (without it, there is no extra margin and the ripple may cross a neighbor) and `env()` inside `max()`. Right-to-left pages are not checked: the safe-area value on the left side is applied to the start side.

## Optional: use Tailwind

The layout primitives add no Tailwind utility. With Tailwind CSS v4, use the `ivn-*` classes, or read a hook in an arbitrary value: `gap-[var(--ivn-space-stack)]`.
