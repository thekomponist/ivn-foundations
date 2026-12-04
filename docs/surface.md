# Surface

Surface and SurfaceLink: an inked box with a thin line, its own padding, and the ink for everything inside, plus the card that is clickable as a whole, as plain CSS classes or React components.

A surface is a box that sets the ink of everything inside it: a 1px line, 4px corners, its own padding, and a background with matching text colors. Use it for one item that stands apart, such as a chapter summary, a tool, or an offer. This page covers two components. `Surface` is the box. `SurfaceLink` makes the whole card one link.

The examples below are placeholders. Their text is sample text, not real content.

## Which one to use

| Use | For | Not for |
| --- | --- | --- |
| `Surface` (`variant="card"`, default) | One standalone item that should stand out: a chapter summary, a tool, an offer, a sample quote. | A full-width band. Use `Section surface="plate"`. |
| `Surface variant="plate"` | A calm group: a long list of cards, a side panel, a form area. | Inside a plate band. A plate in a plate is not allowed: use `card` or `outline`. |
| `Surface variant="outline"` | A note, or a soft border on any surface, also inside a card. | Giving new ink. An outline uses the ink of its parent. |
| `Surface` with `SurfaceLink` | A card that goes to one address as a whole: a chapter list, a tool list. | A card with more than one action. Use a plain card with visible `Button` or `Link` controls. |
| Something else | Code blocks, tables, dialogs, toasts. | A status message: use [Callout](callout.md). |
| `Stack` | The space between the items inside a card. | Surface does not space its children. |

## Variants

`variant` sets how much ink the box has. It is the same as the theme surface: `card` writes `data-surface="card"`, `plate` writes `data-surface="plate"`, and `outline` writes no surface attribute. There is no second color mechanism. See [Theme](theme.md) for the surfaces themselves.

| Variant | Night | Marble | Use for |
| --- | --- | --- | --- |
| `card` (default) | Sand background, dark ink. | Stone background, light ink. | A standalone item that should stand out. |
| `plate` | Abyss background, light ink. | Sand background, dark ink. | A calm group, or a long list. |
| `outline` | Transparent, 1px line, ink of the parent. | Transparent, 1px line, ink of the parent. | A note, or a soft border. |

All three have the same 1px line and 4px corners, so the box does not change size when you change the variant. The line is decorative. In a card it is close to the background on purpose. The card is seen by its background, not by its line.

**Example: Three variants**

```tsx
<Surface>
  <Stack gap={2}>
    <Label tone="muted">Sample label</Label>
    <Heading level={3} size={4}>Card sample</Heading>
    <Text tone="muted">A standalone item.</Text>
  </Stack>
</Surface>
<Surface variant="plate">
  <Stack gap={2}>
    <Label tone="muted">Sample label</Label>
    <Heading level={3} size={4}>Plate sample</Heading>
    <Text tone="muted">A calm group.</Text>
  </Stack>
</Surface>
<Surface variant="outline">
  <Stack gap={2}>
    <Label tone="muted">Sample label</Label>
    <Heading level={3} size={4}>Outline sample</Heading>
    <Text tone="muted">A note with a line only.</Text>
  </Stack>
</Surface>
```

### The nesting rules of the theme apply

Because the variant is the theme surface, the theme nesting rules apply to Surface too. A surface needs a different background from the one around it, or its edge disappears.

| Inside | Allowed | Not allowed |
| --- | --- | --- |
| The page | `card`, `plate`, `outline` | None. |
| A plate (`Surface` or `Section surface="plate"`) | `card`, `outline` | `plate` |
| A card | `outline` | `card`, `plate` |
| An outline | Whatever the surface behind it allows | None. |

`Surface variant="plate"` inside a `Section surface="plate"` is the same mistake. Use `variant="card"` or `variant="outline"` there. To start again with a clean surface, open a new `data-theme` (see [Theme](theme.md)).

### No tone on Surface

There is no `tone` prop on Surface. A status message is its own component: [Callout](callout.md). It has no background and no `data-surface`. It takes the ink and the status colors of the surface it sits on, so a callout inside a card uses the card status inks. To show a callout on a plate, wrap it in a Surface with `variant="plate"`.

## Padding

The box gives its own padding. The content inside is spaced by a `Stack`. The padding changes at 960px, and it follows the width of the screen, not the width of the card.

| `padding` | Below 960px | From 960px | Use for |
| --- | --- | --- | --- |
| `default` | 24px | 32px | Most cards. |
| `compact` | 16px | 24px | A dense list. |
| `none` | 0 | 0 | Content that sets its own edge, such as an image cut by its own container. |

A surface fills the width of its container and is as tall as its content. In a grid, cards on one row are the same height. There is no size prop: for a denser card, use `padding="compact"`, not a smaller type size.

## Clickable cards

Some cards go to one place as a whole: a chapter list, a tool list. `SurfaceLink` does this. Put one `SurfaceLink` in the heading of the card. An empty hidden element inside it stretches the click area over the whole card.

**Example: A clickable card**

```tsx
<Surface variant="plate" as="article">
  <Stack gap={2}>
    <Label tone="muted">Chapter 1</Label>
    <Heading level={3} size={4}>
      <SurfaceLink href="#surface">Sample introduction</SurfaceLink>
    </Heading>
    <Text tone="muted">A short sample summary of the chapter.</Text>
  </Stack>
</Surface>
```

Press Tab to see the focus: a solid 2px ring goes around the whole card, with two thin ripple lines outside it. On a pointer device, hover turns the line of the card to the ornament color and underlines the title. The background does not change, because a color step there would lower the contrast of the muted text in Marble.

### The pattern has four rules

1. **One link only.** The card has one `SurfaceLink` and no other link, button, or input. A second control cannot be reached by a click, because the click area covers it. If the card needs more than one action, use a plain card with visible controls.
2. **The title is the name.** The link text is the whole accessible name. A screen reader says "Sample introduction", not the whole card. Write a title that makes sense out of context: "Sample introduction", not "Read more". The summary is read as plain text after it.
3. **The text cannot be selected with a mouse.** A click anywhere on the card opens the link, so the text of a clickable card cannot be selected by dragging. This is the cost of the pattern. Do not make a card clickable if its text must be copied.
4. **No `theme` on a clickable card.** The ring uses the page colors of the nearest theme. On a card with its own `theme`, that is the theme of the card, not the theme around it, and the ring can fail the 3:1 contrast. For example, a `theme="night"` card on a Marble page gets a gold ring on Ivory at 2.04:1.

Do not wrap the whole card in an `<a>`. A screen reader would read the full content as the link name, and the card could not hold any other control.

### A list of clickable cards needs a 24px gap

The focus ripple spreads 23px outside the card. In a list of clickable cards, the gap must be at least 24px, or the ripple of one card crosses its neighbor. Use `<Stack as="ul" gap={6}>` with `as="li"` on each Surface. In a grid, use a column gap of 24px or more. The default `stack` gap on a phone is 16px, which is too small.

**Example: A list of clickable cards**

```tsx
<Stack as="ul" gap={6}>
  <Surface as="li" variant="plate">
    <Stack gap={2}>
      <Label tone="muted">Chapter 1</Label>
      <Heading level={3} size={4}>
        <SurfaceLink href="#surface">Sample introduction</SurfaceLink>
      </Heading>
      <Text tone="muted">A short sample summary.</Text>
    </Stack>
  </Surface>
  <Surface as="li" variant="plate">
    <Stack gap={2}>
      <Label tone="muted">Chapter 2</Label>
      <Heading level={3} size={4}>
        <SurfaceLink href="#surface">Sample next step</SurfaceLink>
      </Heading>
      <Text tone="muted">Another short sample summary.</Text>
    </Stack>
  </Surface>
</Stack>
```

### A card that cannot be opened yet

A clickable card has no disabled state. If the target is not ready, render a plain `Surface` without `SurfaceLink`, and write why in the text.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Put a `Stack` inside the Surface: `<Surface><Stack>label, title, text</Stack></Surface>`. | Add a margin to the children, or to the Surface to move it away from its neighbor. The container gives the space. |
| Use `plate` or `outline` for a long list (more than about three cards). Keep `card` for the item that must stand out. | Fill a page with cards. Everything stands out, so nothing does. |
| Inside a `Section surface="plate"`, use `variant="card"` or `"outline"`. | Nest card in card, plate in card, or plate in plate. |
| Put the one `SurfaceLink` in the heading, with a title that makes sense alone. | Put a button, a second link, or an input inside a clickable card. |
| Space a list of clickable cards with `gap={6}` (24px) or more. | Use a 16px gap between clickable cards. The ripple crosses the next card. |
| Use the roles inside a card: `<Text tone="muted">`, `text-foreground`. | Set a color with `className`, `style`, or a utility class such as `bg-*`, `border-*`, `shadow-*`. Choose a `variant`. |
| Make a card stand out by changing `variant`. | Add a shadow, a glow, a gradient, glass, or a background image. |
| Keep one `solid` button per view. In a view with several cards, only one card can hold it. | Put a solid button in each of two cards shown together. |
| Clip an image with its own container. | Put `overflow: hidden` on a Surface or its wrapper. It cuts the ring and the ripple. |
| Keep a card as a plain Surface when its text must be selected or copied. | Make that card clickable. |

## Install and use

Load `surface.css` after `button.css`. The theme layer must be loaded too, because the colors come from the surface.

### Plain CSS

```html
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/theme.css">
<link rel="stylesheet" href="css/typography.css">
<link rel="stylesheet" href="css/layout.css">
<link rel="stylesheet" href="css/logo.css">
<link rel="stylesheet" href="css/button.css">
<link rel="stylesheet" href="css/surface.css">

<!-- card (default), plate, outline -->
<div class="ivn-surface" data-surface="card">…</div>
<div class="ivn-surface" data-surface="plate">…</div>
<div class="ivn-surface">…</div>

<!-- padding -->
<div class="ivn-surface" data-surface="card" data-padding="compact">…</div>

<!-- a box of the other theme, for card and plate only -->
<div class="ivn-surface" data-surface="plate" data-theme="night">…</div>
```

In plain HTML the variant is the theme attribute `data-surface`, not `data-variant`. No attribute means `outline`. `data-padding` takes `compact` or `none`. Without it the padding is `default`. A Surface can also be a Stack: `class="ivn-surface ivn-stack"` on one element works, with the padding from the Surface and the gap from the Stack.

A clickable card in plain HTML:

```html
<ul class="ivn-stack" role="list" data-gap="6">
  <li class="ivn-surface" data-surface="plate">
    <div class="ivn-stack" data-gap="2">
      <p class="ivn-label" data-tone="muted">Chapter 1</p>
      <h3 class="ivn-heading" data-size="4">
        <a class="ivn-surface-link ivn-focus-ripple" href="/chapter-1">Sample introduction<span class="ivn-surface-link-area" aria-hidden="true"></span></a>
      </h3>
      <p class="ivn-text" data-tone="muted">A short sample summary.</p>
    </div>
  </li>
</ul>
```

The empty `ivn-surface-link-area` span must be the last child of the link and must have `aria-hidden="true"`.

### React

```tsx
import '@ivn/foundations/fonts.css';
import '@ivn/foundations/tokens.css';
import '@ivn/foundations/theme.css';
import '@ivn/foundations/typography.css';
import '@ivn/foundations/layout.css';
import '@ivn/foundations/logo.css';
import '@ivn/foundations/button.css';
import '@ivn/foundations/surface.css';
import { Surface, SurfaceLink, Heading, Label, Stack, Text } from '@ivn/foundations';

export function ChapterList() {
  return (
    <Stack as="ul" gap={6}>
      <Surface as="li" variant="plate">
        <Stack gap={2}>
          <Label tone="muted">Chapter 1</Label>
          <Heading level={3} size={4}>
            <SurfaceLink href="/chapter-1">Sample introduction</SurfaceLink>
          </Heading>
          <Text tone="muted">A short sample summary.</Text>
        </Stack>
      </Surface>
    </Stack>
  );
}
```

### Next.js

Both components have no hooks and work in server components. For a router link, pass it as `as`. It must render an `<a href>`.

```tsx
import NextLink from 'next/link';
import { Surface, SurfaceLink, Heading } from '@ivn/foundations';

export function ToolCard() {
  return (
    <Surface as="article">
      <Heading level={3} size={4}>
        <SurfaceLink as={NextLink} href="/tools/sample">Sample tool</SurfaceLink>
      </Heading>
    </Surface>
  );
}
```

## API

The types are `SurfaceProps`, `SurfaceVariant`, `SurfacePadding`, `SurfaceElement`, and `SurfaceLinkProps`. All are exported from `@ivn/foundations`.

### Types

| Type | Values |
| --- | --- |
| `SurfaceVariant` | `'card' \| 'plate' \| 'outline'` |
| `SurfacePadding` | `'default' \| 'compact' \| 'none'` |
| `SurfaceElement` | `'div' \| 'article' \| 'section' \| 'aside' \| 'li'` |

`variant` and `theme` are checked together. `theme` is only allowed with `card` and `plate`, so `variant="outline" theme="night"` is a type error: an outline opens no surface, so another theme would have no background of its own.

### Surface props

`Surface` renders `<div class="ivn-surface">` (or the element in `as`). It also accepts the other HTML attributes, except `color`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `children` | `ReactNode` | none | The content. Usually one `Stack`. |
| `as` | `SurfaceElement` | `'div'` | `article` for a standalone item with a heading, `li` inside `<Stack as="ul">`. A `section` needs a name with `aria-labelledby`. |
| `variant` | `SurfaceVariant` | `'card'` | How much ink. It writes `data-surface`. The default `card` still writes `data-surface="card"`. `outline` writes no attribute. |
| `padding` | `SurfacePadding` | `'default'` | `default` writes no attribute. `compact` and `none` write `data-padding`. |
| `theme` | `'night' \| 'marble'` | none | A fixed theme for this box (`data-theme`). Only with `card` and `plate`. Never on a clickable card. |
| `className` | `string` | none | Extra class, merged. Use it for layout only, never for color. |
| `ref` | `Ref<HTMLElement>` | none | Forwarded to the element. |

### SurfaceLink props

`SurfaceLink` renders `<a class="ivn-surface-link ivn-focus-ripple" href>` with the children and an empty `<span class="ivn-surface-link-area" aria-hidden="true">` as the last child. It also accepts the other `<a>` attributes, except `color`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the card goes. |
| `children` | `ReactNode` | required | The title text. It is the whole accessible name of the link, so it must make sense on its own. |
| `as` | `ElementType` | `'a'` | A router link component such as `next/link`. It must render an `<a href>`. |
| `className` | `string` | none | Extra class, merged. |
| `ref` | `Ref<HTMLAnchorElement>` | none | Forwarded to the `<a>`. |

The types cannot see the children of a Surface. The rules "one link, no other control" and "no forbidden nesting" are not checked by TypeScript. The `doctor` command checks them in plain HTML. A check for JSX is not built yet.

## Behavior

### States

A plain Surface is not a control. It has no hover, focus, active, disabled, loading, error, or selected state. The controls inside have their own, with the ink of the surface they sit on.

A clickable card has these states:

- **Hover.** Only on devices with a pointer (`@media (hover: hover)`). The line of the card turns to the ornament color and the title is underlined. The background does not change. The surface around the card does not change either.
- **Active.** The same as hover, also on touch. There is no scale, shadow, or opacity change.
- **Focus.** Keyboard focus draws a 2px solid ring around the whole card, 3px from its line, and two thin ripple lines outside it. The ring has the color of the parent surface. The ring around the title text is off. A mouse click does not show the ring.
- **Disabled, loading, error, selected.** Not available. Choosing one card from several is a radio group. A card that points at the current page has no special style.

### Focus ripple space

The ripple spreads 23px outside the card. Do not put `overflow: hidden` on a Surface or on an ancestor closer than that. For a list of clickable cards, see the 24px gap above.

### Forced colors

In forced colors mode (Windows high contrast), the line of a Surface is `CanvasText`, the line of a clickable card is `LinkText`, and the ring is `Highlight`. The background is the system `Canvas`. The ripple is off, and the solid ring stays.

### Reduced motion

Under `prefers-reduced-motion: reduce`, the line transition and the ripple stop. The solid ring stays.

## Accessibility

- **Element.** A Surface adds no role. Use `article` for a standalone item with a heading, `li` inside a list, `section` only when it has a name, and `div` otherwise. A clickable card is an ordinary `<a href>` inside the heading.
- **Keyboard.** A plain card cannot take focus. A clickable card is one tab stop, the link in its title. Enter opens it. Tab order is source order.
- **Name.** The name of the link is the title text only. The span of the click area is empty and hidden. Do not add `aria-label` or `aria-describedby`.
- **Contrast.** The text inside uses the inks of the surface, measured in both themes. The ring of a clickable card on the page or on a plate is at least 3.70:1 against the surface around it. the release checks measured them from the real cascade.
- **Touch target.** The whole card, far above the 24px minimum.
- **Text selection.** The text of a clickable card cannot be selected with a mouse. Keep content that must be copied out of clickable cards.
- **Not checked yet.** Firefox and Safari (the click area when the link is inline, `:has()` for hover, and the ring following the corner). Tested in Chrome so far.
