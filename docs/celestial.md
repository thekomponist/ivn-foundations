# Celestial

A sky of slowly drifting stars behind one Section, with an optional meridian line, orbit arc, and focal dot, drawn in CSS only. Set it with data-celestial or the celestial prop of Section.

Celestial is a sky behind one Section: small stars that drift slowly like dust and, if you ask for `meridian`, one vertical line, one orbit arc, and one focal dot. It is drawn by CSS on the Section element itself. There is no image, no extra element, and no JavaScript. The layer sits behind the content and never changes the ink of anything on top of it. It needs `celestial.css`, which you load after `tokens.css`, `theme.css`, and `layout.css`.

## Celestial in both themes

The example is a Section with a plate surface and `celestial="stars"`, with a label, a heading, and a paragraph. The stars are dim by design: they are chosen so every ink of the surface stays at 4.5:1 or more against them, so a letter can sit on a star and still be readable. They move very slowly, and not at all when the reader asks for reduced motion.

**Example: Celestial stars on a plate**

```html
<section class="ivn-section" data-surface="plate" data-celestial="stars" data-spacing="compact">
  <div class="ivn-container">
    <div class="ivn-stack">
      <p class="ivn-label" data-tone="muted">Sample kicker</p>
      <h3 class="ivn-heading" data-size="3">Sample heading</h3>
      <p class="ivn-text">Sample paragraph in one or two sentences.</p>
    </div>
  </div>
</section>
```

## Marble Ivory has no visible sky

On a Marble page (the Ivory background), the layer is on purpose not visible: its color is the same as the background. No color is both visible and safe under every ink there (the lowest ink pair would fall below 4.5:1), and there is no color lighter than Ivory in the palette. The sky in Marble is carried by two kinds of band:

- **A plate band** (`surface="plate"`): the stars are Ivory on Sand, a soft "daytime star".
- **A Night band** (`theme="night"`): the stars are deep navy on the Night background.

The same attribute on a Marble page does nothing you can see, and it still costs a little to composite. Leave it off there.

**Example: Celestial on a Marble page**

```html
<section class="ivn-section" data-celestial="stars" data-spacing="compact">
  <div class="ivn-container">
    <p class="ivn-text">Sample text. In the Marble panel the stars are not visible.</p>
  </div>
</section>
```

## When to use Celestial

- Use `meridian` for **one** hero per page, with content aligned to the start and empty room on the other side. The line and arc fill that room.
- Use `stars` for a closing band, a Night band on a Marble page, or one editorial section that needs room to breathe.
- Put a section without the layer between two sections that have it, so the edge between bands stays visible.

Do not use it for these jobs:

- **Every section of a page.** The layer loses its meaning when it is everywhere, and each one costs two layers of memory.
- **Two sections next to each other.** The edge between them disappears and the sky reads as wallpaper.
- **A Surface or a card.** The layer is deliberately not drawn there. Put it on the Section around the card. The same goes for a dialog, a toast, a table, or a code block.
- **A section with a form.** See the accessibility section.
- **A divider or gold line between content.** That is a separate item (not shipped).
- **Motion that reveals content.** That is a separate item (not shipped).

## The two variants

Celestial has no `variant` and no `tone`: it carries no ink. It has one attribute with two values.

| `data-celestial` | What is drawn | Up to 640px | Use for |
| --- | --- | --- | --- |
| `stars` | The star field (drifting) | The star field | A band, an editorial section, a Night band on Marble |
| `meridian` | The star field (drifting), plus a still meridian line, orbit arc, and focal dot | The star field only | One hero per page, content aligned to the start |

Density and speed cannot be set. One calm density, about 46 stars on a 1440 x 900 screen, matches the "little on screen, much empty room" mood.

## Meridian is for tall sections

`meridian` is for a section at least 560px tall, which is any hero. The orbit arc has a radius of 30rem (480px) and is centered on the bottom edge of the section, so its top, where the focal dot sits, is 480px above the bottom. In a section shorter than 480px the dot falls above the top edge and the arc is cut off at the top, which reads as a clipped circle. A short band, such as a closing strip, uses `stars`.

The line is at 76% from the start edge, so on a tablet (641 to 959px) it can reach the content. Up to 640px the line, arc, and dot are not drawn at all, and `meridian` falls back to `stars`. Do not use `meridian` when the section fills the other side with content (a Split 8/4, a grid of cards, an image): the line would run through it. Use `stars`.

## How it moves

The stars drift like dust, in no fixed direction. Two groups of stars each follow their own closed path at an average of 2.0 and 1.4 pixels per second, with periods of 89 and 127 seconds, so the pattern does not repeat for about three hours. Size and color never change, and there is no twinkle or change in brightness. The meridian, arc, and focal dot stay still.

| Condition | What happens |
| --- | --- |
| Default | The stars drift continuously. |
| `prefers-reduced-motion: reduce` | No animation at all. The stars stay visible and still. |
| Forced colors | The layer is off. The system background stays. |
| Print | The layer is off. |

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Use `meridian` once, in a hero with content at the start and empty room beside it. | Use `meridian` more than once per page, so there is more than one focal dot. |
| Use `stars` on a closing band or a Night band on a Marble page, with plain sections between. | Put `celestial` on every section, or on two sections next to each other. |
| On a Marble page, carry the sky with `surface="plate"` or `theme="night"` bands. | Expect to see the layer on a Marble page with no surface. It is not visible there. |
| Use `meridian` on a Night band only when the band is at least 560px tall. | Use `meridian` on a band shorter than 480px: the focal dot falls outside and the arc is clipped. Use `stars`. |
| Let the heading, one filled button, or the logo be the focus. The layer is only a background. | Add star images, sky photos, glow, color gradients, twinkle, or scroll parallax over or beside the layer. |
| Leave the drift as it is: slow, and still for readers who ask for reduced motion. | Speed it up, or place a celestial section inside an element that already moves. |
| Keep forms in a plain section, a plate without the layer, or a card. | Put an input, select, or checkbox in a Night section that has `celestial`. |
| Leave the color, density, and speed to the system. | Change them with `style`, `className`, a Tailwind `bg-*` utility, or the internal `--ivn-celestial-*` hooks. They are not public API. |
| Leave `::before`, `::after`, `overflow`, `z-index`, and `will-change` of a celestial section alone. | Use them to tidy the motion. The layer needs those pseudo-elements and the section must not clip. |

## Plain HTML

Load `celestial.css` after `tokens.css`, `theme.css`, and `layout.css`, as on the [layout page](layout.md). Then set one attribute on a Section.

```html
<link rel="stylesheet" href="tokens.css" />
<link rel="stylesheet" href="theme.css" />
<link rel="stylesheet" href="layout.css" />
<link rel="stylesheet" href="celestial.css" />

<section class="ivn-section" data-spacing="hero" data-celestial="meridian">…</section>
<section class="ivn-section" data-celestial="stars">…</section>
<section class="ivn-section" data-surface="plate" data-celestial="stars">…</section>
<!-- A Night band on a Marble page -->
<section class="ivn-section" data-theme="night" data-celestial="meridian">…</section>
```

| Attribute | Values | Default | Meaning |
| --- | --- | --- | --- |
| `data-celestial` | `stars`, `meridian` | None | Turns on the star field, and for `meridian` also the line, arc, and focal dot. |

A value outside the list matches no selector, so nothing is drawn. The attribute works on any block element, but only Section is supported. You do not need `aria-hidden`: the layer is a CSS background and empty pseudo-elements, with no text, and it cannot take focus.

## React

Celestial is not a component. `Section` has one new prop. Import `Section` from `@ivn/foundations`, and load `@ivn/foundations/celestial.css` once. `Section` has no hooks, so it works in server components.

```tsx
import '@ivn/foundations/celestial.css';
import { Section, Container, Stack, Heading, Text } from '@ivn/foundations';

export function Hero() {
  return (
    <Section spacing="hero" celestial="meridian" aria-labelledby="h-hero">
      <Container>
        <Stack>
          <Heading level={1} size={1} id="h-hero">Sample hero heading</Heading>
          <Text>Sample paragraph in one or two sentences.</Text>
        </Stack>
      </Container>
    </Section>
  );
}
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `celestial` | `'stars' \| 'meridian'` | None | Writes `data-celestial`. Without the prop there is no attribute. |

The exported type is `SectionCelestial` (`'stars' | 'meridian'`). A value outside the union, such as `celestial="dense"`, is a type error. It can be combined with `theme`, `surface="plate"`, `spacing`, and `context`. Every other prop of Section is unchanged.

## Right-to-left pages

The meridian is at 76% from the start edge for left-to-right pages and at 24% for right-to-left pages, following the nearest `dir` attribute. A `dir="ltr"` inside a `dir="rtl"` goes back to 76%. In the Next.js build, one rare gap remains: an RTL `lang` with a nested `dir="ltr"` still moves the line to 24%, and `dir="auto"` is read as 76%. This is noted and not fixed.

## What the layer does to the section

A section with `data-celestial` gets `position: relative` and `isolation: isolate`. The layer is two pseudo-elements with `pointer-events: none`, so clicks in empty areas reach the section itself and links and buttons inside work as usual. Content is not changed, and a card inside the section covers the stars with its own background.

- **Positioned children.** The section becomes the reference for a `position: absolute` child that has no closer positioned ancestor. Remember that the reference is the section, not the page.
- **Stacking.** The section is its own stacking context, so a child with a `z-index` cannot rise above the next section. Dialogs and popovers use the top layer, so they are not trapped.
- **No clipping.** The layer stays inside the section box, so the focus ripple and shadows of content are not cut and there is no sideways scroll.

## Accessibility

- **Elements.** None. The layer is a CSS background and two empty pseudo-elements, so there is no text to read out. Screen reader testing with real software is not done yet.
- **Keyboard.** Not applicable. Controls inside the section keep their own focus ring and ripple, and the ring is 3:1 or more against the layer color too.
- **Contrast.** The layer color is chosen so every text ink of the surface stays at 4.5:1 or more against it. Lowest measured: Night `status.info.ink` 4.87:1, Marble plate `subtle-fg` 7.15:1. Motion does not change this, because only the position of the dots moves.
- **Form controls.** The outline of an input on Night over a star measures 2.49:1, under 3:1. A star is at most 3.5px wide and hundreds of pixels apart, so it covers only a few pixels of a line, but still, do not put forms in a celestial Night section. Use a plain section, a plate without the layer, or a card.
- **Reduced motion.** Fully respected: no animation, and the stars stay still.
- **Pause, stop, hide (WCAG 2.2.2).** The drift runs for longer than 5 seconds and there is no pause button. This is an accepted risk. The only mitigation is reduced motion from the operating system, so the drift is kept as slow as possible, with no flicker and no change in brightness.
- **Flashing (WCAG 2.3.1).** No change in brightness, so not applicable.
- **Forced colors and print.** The layer is off.
- **Touch targets.** Not applicable.
- **Reflow.** The layer adds no width. No horizontal scroll was measured at 390 and 1440 while the stars move.

Tested in Chrome so far. Firefox and Safari: Not checked yet, including `:dir()`, the many `radial-gradient` layers, `var()` inside `@keyframes`, and compositing of the moving layers. Memory and battery use on a real phone are not measured: each celestial section holds two layers the size of the section.

## Optional: use Tailwind

Celestial adds no Tailwind utility. With Tailwind CSS v4, load `celestial.css` and use the `data-celestial` attribute. Do not change the layer with `bg-*` utilities.
