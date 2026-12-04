# Reveal

One shared way for content to come in: fade and rise 8px, once on load or as the reader scrolls, in CSS only. Set it with data-reveal on any element.

Reveal is a small motion for content. The heading, lede, and actions of the first section come in once when the page loads, and content blocks below the fold appear as the reader scrolls to them. The motion is always the same: the block fades in while it rises 8px, with no bounce. It is two attributes in CSS. There is no component, no prop, no extra element, and no JavaScript. It needs `reveal.css`, which you load last, after `layout.css` and every component file.

## See it move

Motion cannot be shown on a still page. To see both modes, add `data-reveal` to a page of your own and scroll it slowly. To compare, switch on "reduce motion" in your operating system and open it again: everything is there at once.

## When to use Reveal

- Use `data-reveal="enter"` with `data-reveal-stagger` **once per page**, on the stack of heading, lede, and actions in the first section.
- Use `data-reveal="scroll"` on a whole content block below the fold: one heading and its paragraph.
- Use `data-reveal-stagger` on a row of cards or a short list, so each child moves by itself.
- Put the attribute on the content inside a section, not on the section.

Do not use it for these jobs:

- **A Section with its own surface** (`data-surface`, `data-theme`, `data-celestial`). Opacity and translate would fade and shift the background and the stars, and the band would flicker. Put it on the content inside.
- **Dialog, Toast, or a menu.** They have their own entrance. Inside `dialog` and `[popover]` Reveal is switched off.
- **Dense product screens**: a table, a form, navigation, the PageFrame header, or the sticky column of a Split. Motion slows work down, and the translate makes the element a containing block for `position: fixed` while it runs.
- **The Celestial background.** The stars keep their own slow drift. See [Celestial](celestial.md).

## The two modes

| `data-reveal` | Trigger | Timing | Motion |
| --- | --- | --- | --- |
| `enter` | The page loads (the element is first drawn) | 700ms, once, with `motion.easing.out` | Opacity 0 to 1, rise from 8px to 0 |
| `scroll` | The scroll position (`animation-timeline: view()`) | From the moment the top edge enters at the bottom of the screen until the element is 160px in, or fully inside if it is shorter | Same motion, tied to the scroll |

| Attribute | Values | Meaning |
| --- | --- | --- |
| `data-reveal-stagger` | Boolean, no value | Moves every direct child instead of the element itself. With `enter`, the children start 0, 80, and 160ms apart, and the 4th child and later follow the 3rd step. With `scroll`, each child has its own timeline and there is no delay. |

Two things follow from tying `scroll` to the scroll position. The 700ms does not apply: the distance scrolled sets the length. And the motion only happens while the reader scrolls, so it never moves by itself. If the reader scrolls back up until the block leaves through the bottom edge, it fades out again there. A block that leaves through the top edge stays as it is.

The base state of every element is fully visible. The hidden state exists only inside the animation, so nothing can stay hidden.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Put `enter` with `data-reveal-stagger` once, on the stack of heading, lede, and actions in the first section. | Use more than one `enter` group per page, or use `enter` below the fold, where it runs unseen. Use `scroll`. |
| Put `scroll` on a whole block: one heading and its paragraph. | Put `scroll` on every paragraph. |
| Use `data-reveal-stagger` on a row of cards or a short list. | Nest one Reveal element inside another: the opacity multiplies. |
| Put Reveal on content inside a section that has `data-surface`, `data-theme`, or `data-celestial`. | Put `data-reveal` on that section: the background and the stars fade and shift. |
| Use `overflow-x: clip` on the page wrapper. | Use `overflow: hidden` on the wrapper: it changes what the scroll timeline follows. |
| Leave the content visible by default. | Hide content with your own CSS and show it with JavaScript. |
| Keep to the one motion: fade and rise 8px. | Add side slides, scale, blur, or bounce. |
| Leave it out of navigation, the PageFrame header, tables, forms, and a sticky Split column. | Put it inside an element with `position: fixed` or a sticky column. |

## Plain HTML

Load `reveal.css` last, after `tokens.css`, `theme.css`, `layout.css`, and every component file you use. Then set the attributes.

```html
<link rel="stylesheet" href="tokens.css" />
<link rel="stylesheet" href="theme.css" />
<link rel="stylesheet" href="layout.css" />
<link rel="stylesheet" href="reveal.css" />

<section class="ivn-section" data-spacing="hero">
  <div class="ivn-container">
    <div class="ivn-stack" data-reveal="enter" data-reveal-stagger>
      <h1 class="ivn-heading" data-size="display">Sample heading</h1>
      <p class="ivn-text" data-size="lede">Sample lede paragraph.</p>
      <div class="ivn-stack" data-direction="row">…actions…</div>
    </div>
  </div>
</section>
<section class="ivn-section">
  <div class="ivn-container">
    <div class="ivn-stack" data-reveal="scroll">…heading and paragraph…</div>
  </div>
</section>
```

| Attribute | Values | Default | Meaning |
| --- | --- | --- | --- |
| `data-reveal` | `enter`, `scroll` | None | Turns on the motion for this element. |
| `data-reveal-stagger` | Boolean | Off | Moves each direct child instead of the element. |

A value outside the list matches no selector, so there is no motion and the content is visible. You do not need `aria-hidden`, `inert`, or `visibility`: nothing is hidden from anyone.

## React

Reveal is not a component, and there is no new prop. `Section`, `Container`, `Stack`, and `Split` pass `data-*` attributes through to their element, and so does any plain HTML element. Load `@ivn/foundations/reveal.css` once, last. Because it is only an attribute, it works in server components with no `'use client'`.

```tsx
import '@ivn/foundations/reveal.css';
import { Section, Container, Stack, Heading, Text } from '@ivn/foundations';

export function Hero() {
  return (
    <Section spacing="hero" aria-labelledby="h-hero">
      <Container>
        <Stack data-reveal="enter" data-reveal-stagger>
          <Heading level={1} size={1} id="h-hero">Sample hero heading</Heading>
          <Text>Sample lede paragraph.</Text>
        </Stack>
      </Container>
    </Section>
  );
}

export function Band() {
  return (
    <Section>
      <Container>
        <Stack data-reveal="scroll">
          <Heading level={2} size={3}>Sample band heading</Heading>
          <Text>Sample paragraph in one or two sentences.</Text>
        </Stack>
      </Container>
    </Section>
  );
}
```

TypeScript does not check `data-*` attributes, so a wrong value is not a type error. It simply does nothing.

## When the content is always fully visible

There is no rule at all, so the content is simply there, in these cases:

| Condition | What happens |
| --- | --- |
| `prefers-reduced-motion: reduce` | No motion. Full content. |
| Forced colors | No motion, because half-transparent text breaks the system colors. |
| Print | No motion. Everything prints in full. |
| A browser without `animation-timeline: view()` (currently Firefox) | `scroll` has no motion and the content shows as normal. `enter` still runs. |
| JavaScript off | No effect: Reveal uses no JavaScript. |
| Focus inside the block | The block jumps to full at once, with its focus ring. |
| Inside `dialog` or `[popover]` | Reveal is switched off. |

## Accessibility

- **Elements.** No change. Nothing is hidden from the accessibility tree, and the DOM order is the reading order. A screen reader reads all content at any time, including blocks not scrolled to yet. Testing with real screen reader software is not done yet.
- **Keyboard.** A block that holds focus becomes fully visible at once, even if the browser stops it at the bottom edge of the screen.
- **Find in page and anchor links.** The browser scrolls the result into view, so the range has passed or is running. Text is never hidden at the place where it is read.
- **Contrast.** No new pairs. The end state is the base state that is already tested. Midway states last only while the motion runs and are not judged as a shown state.
- **Touch targets.** The size does not change. While moving, the click area shifts at most 8px, and only at the bottom edge of the screen.
- **Reduced motion.** Fully respected. It is the only mitigation.
- **Pause, stop, hide (WCAG 2.2.2).** `enter` lasts under one second (700ms plus 160ms of stagger). `scroll` moves only while the reader scrolls. Nothing moves for more than 5 seconds.
- **Flashing (WCAG 2.3.1).** None.
- **Layout shift.** 0 measured. Opacity and translate do not move the layout, and there is no sideways scroll (measured at 500px and 1440px).

Tested in Chrome so far. Firefox and Safari: not checked yet, including `animation-timeline: view()`, `animation-range` with `min()`, and keyframes with only a `from`. The effect of `enter` on Largest Contentful Paint is not measured: a hero heading starts at opacity 0.

## Choice behind this page

The package uses motion that follows the scroll, with CSS only, over a once-only motion that would need a script. The price is that a browser without support shows no motion for `scroll`, which is a safe failure: the content is there.

## Optional: use Tailwind

Reveal adds no Tailwind utility. With Tailwind CSS v4, load `reveal.css` and use the attributes on any element.
