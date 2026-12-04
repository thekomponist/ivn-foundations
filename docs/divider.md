# Divider

Divider: a hairline that separates two groups, a vertical line between short inline items, and one small four-point star ornament, as plain CSS classes or a React component.

A divider is a thin line. It shows where one group of content ends and the next begins, and nothing more. It has one extra form: a small four-point star between two arms, for the end of a chapter. Luxury here comes from a fine line, not from a picture. It needs `divider.css`, which you load after `typography.css`.

The examples below are placeholders. Their text is sample text, not real content.

## When to use Divider

- Use a line to separate two groups of content inside one section.
- Use a vertical line between two to four short items in one row, such as a label, a sample date, and a link.
- Use the star **once** to close a chapter or to make one calm pause in an editorial section.
- Write `---` in Markdown inside [Prose](typography.md). It is styled by itself and is as wide as the reading column.

Do not use it for these jobs:

- **A frame for a card or a panel.** That is the line of [Surface](surface.md).
- **A line in the background** (meridian, orbit). That is [Celestial](celestial.md).
- **Space.** A divider has no margin. The container (Stack, Section, Prose) gives the space.
- **Between every list item or table row.** A table has its own row lines, and a list is separated by space.
- **Between Sections.** The surface and the section spacing already separate them.

## Variants and tones

`variant` sets how much ink there is. `tone` sets what it means.

| Form | Ink | Color | Use for |
| --- | --- | --- | --- |
| Line, `neutral` (default) | 1px | `--color-border` | A separator that a heading or the spacing already marks. Decorative. |
| Line, `ornament` | 1px | `--color-ornament` | A separator of two groups without headings. At least 3:1 on every surface. |
| Vertical line | 1px | `--color-border` | Between short inline items. Always decorative. |
| `star` | 1px arms and an 11px star | `--color-ornament` | The end of a chapter. At most one per view. |

A `neutral` line is close to its background on purpose (about 1.3 to 1.45:1). It is decoration, so it must **never be the only thing** that shows a structure. The groups must also differ by a heading or by `block` or `section` spacing. When the line is the only separator, use `ornament` or the star: both are at least 3:1 on Night and Marble, on the page, plate, and card surfaces.

**Example: Line, neutral and ornament**

```tsx
<Stack gap="block">
  <Text>First group, sample text.</Text>
  <Divider />
  <Text>Second group, sample text.</Text>
  <Divider tone="ornament" />
  <Text>Third group, sample text.</Text>
</Stack>
```

## Vertical line between items

A vertical line is as tall as the row. It is always decorative, so a screen reader does not announce it. Keep to two to four short items. In a row that wraps to several lines, the line can end up alone at the start or end of a line: use fewer items, or a column on a phone with no vertical line.

**Example: Vertical line**

```tsx
<Stack direction="row" gap="inline" align="center">
  <Label tone="muted">Sample label</Label>
  <Divider orientation="vertical" />
  <Label tone="muted">Sample meta</Label>
  <Divider orientation="vertical" />
  <Link href="#divider">Sample link</Link>
</Stack>
```

## The star ornament

The star is a four-point star in the middle with an arm on each side: 64px, an 8px gap, the 11px star, an 8px gap, and 64px, 155px in all, always centred. The star is still and has no animation. It is not the star of the Celestial background: those are round, dim, and move slowly. This one is pointed, gold or bronze, and always sits between its two arms. In a container narrower than 155px the arms get shorter and the star keeps its size.

**Example: Star**

```tsx
<Divider variant="star" />
```

At most **one star per view**. Do not put it beside the logo (two points of focus), or over a Celestial sky full of stars (they compete: use an `ornament` line there). Do not draw other ornaments, such as another star, a diamond, a double line, or a line that fades toward the ends. Do not use the star part on its own as an icon or a list bullet.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Use `<Divider />` for a change of topic inside one section, with the space from the Stack (`gap="block"` for a bigger pause). | Give a divider a margin. Set the `gap` of the container. |
| Use `decorative` on a line that only underlines a heading or a card head. | Leave a line as a separator where it adds nothing to a screen reader. |
| Use `tone="ornament"` when the line is the only separator of two groups without headings. | Use `neutral` alone to separate two groups without headings. It measures 1.33 to 1.45:1 and many people cannot see it. |
| Use the star once: the end of an article, or a pause before a closing section. | Use more than one star per view, or `ornament` on every divider. Gold is the one accent. |
| Use a vertical line for two to four short items in one row. | Use a vertical line in a row that wraps to many lines. |
| Put `data-reveal` on the block around a divider if it should move. | Put `data-reveal` on the divider itself. |
| Leave other components' own lines alone (Surface, Table, PageFrame). | Replace them with a Divider. |
| Keep to one hairline of 1px and one star. | Add shadow, glow, a gradient, an image, or animation. |

## Plain HTML

Load `divider.css` after `typography.css`, in the same order as the other files.

```html
<link rel="stylesheet" href="tokens.css" />
<link rel="stylesheet" href="theme.css" />
<link rel="stylesheet" href="typography.css" />
<link rel="stylesheet" href="divider.css" />

<!-- A thematic break: a screen reader says "separator" -->
<hr class="ivn-divider" />
<hr class="ivn-divider" data-tone="ornament" />

<!-- Decorative: a heading or the spacing already marks the structure -->
<hr class="ivn-divider" aria-hidden="true" />

<!-- Vertical, in a row. Always decorative -->
<div class="ivn-stack" data-direction="row">
  <span class="ivn-label" data-tone="muted">Sample label</span>
  <span class="ivn-divider" data-orientation="vertical" aria-hidden="true"></span>
  <a class="ivn-link ivn-focus-ripple" href="#">Sample link</a>
</div>

<!-- The star, with a separator role, or hidden -->
<div class="ivn-divider" data-variant="star" role="separator"><span class="ivn-divider-star"></span></div>
<div class="ivn-divider" data-variant="star" aria-hidden="true"><span class="ivn-divider-star"></span></div>
```

| Class or attribute | Values | Default | Meaning |
| --- | --- | --- | --- |
| `.ivn-divider` | None | None | The divider. A line unless `data-variant="star"`. |
| `data-tone` | `ornament` | `neutral` (no attribute) | Gold or bronze ink instead of the border color. |
| `data-orientation` | `vertical` | Horizontal | A vertical line for a row. |
| `data-variant` | `star` | Line | The star ornament. Needs the child `.ivn-divider-star`. |

Do not put an `<hr>` inside a `ul`, `ol`, or `p`: the HTML is not valid there.

## React

```tsx
import '@ivn/foundations/divider.css';
import { Divider, Stack, Text } from '@ivn/foundations';

export function Notes() {
  return (
    <Stack gap="block">
      <Text>First group, sample text.</Text>
      <Divider tone="ornament" />
      <Text>Second group, sample text.</Text>
      <Divider variant="star" />
    </Stack>
  );
}
```

`Divider` is a server component: it has no state and no `'use client'`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `variant` | `'line' \| 'star'` | `'line'` | `star` is always horizontal and always the ornament tone. |
| `tone` | `'neutral' \| 'ornament'` | `'neutral'` | Ignored for `variant="star"`. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | `vertical` is for `variant="line"` only. TypeScript rejects `star` with `vertical`. |
| `decorative` | `boolean` | `false` (`true` for vertical) | `true` writes `aria-hidden="true"` and no `role`. |
| `className` | `string` | None | Joined after `ivn-divider`. Layout only: no margin. |
| `ref` | `Ref` | None | Forwarded to the element. |

Other HTML attributes of the element pass through. `children`, `role`, `aria-hidden`, and `tabIndex` are not accepted. The element is `<hr>` for a horizontal line, `<span>` for a vertical line (valid inside text and in a flex row), and `<div>` with one `<span>` for the star.

## In Prose

A Markdown `---` becomes an `<hr>` inside `Prose`. It is styled as a divider automatically, with no class, and it is at most as wide as the reading column. A star in Prose is centred on the reading column, not on the wider container. The space comes from Prose.

## Accessibility

- **Separator or decorative.** A divider between two topics, or a pause between chapters, is a thematic break: `<hr>` or `role="separator"` on the star. A screen reader says "separator". A line that only underlines a structure that is already there (under a heading, between meta items) is `decorative`.
- **Contrast.** A `neutral` line is decoration and has no target, so it must never be the only marker of a structure. `ornament` and the star are at least 3:1 on every surface in both themes (WCAG 1.4.11): 4.83 at the lowest, on the Marble card.
- **Keyboard and touch.** A divider cannot be focused and is not in the Tab order. It is not interactive, so there is no touch target. A vertical line does not shrink the link next to it.
- **Reduced motion.** Nothing moves. The star does not blink or drift.
- **Forced colors.** The line and the star turn into the system text color. The star keeps its shape. Neutral and ornament look the same there, which is accepted: both are visible.
- **Right to left.** All properties are logical and the star is the same on both axes, so it needs nothing.
- **Phone.** A horizontal line follows the container. The star fits in any width. No sideways scroll was measured at 390px and 1440px.

Tested in Chrome so far. Firefox and Safari are not checked yet, including `clip-path` and `forced-color-adjust` on the star. How a real screen reader announces `hr` and `role="separator"` is not tested yet.

## Optional: use Tailwind

Divider adds no Tailwind utility. With Tailwind CSS v4, load `divider.css` and use the class and the attributes on any element.
