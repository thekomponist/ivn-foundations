# Disclosure

One section of extra content that opens and closes, built on the native details and summary elements, as a plain CSS class or a React component.

A disclosure opens and closes one piece of extra content that not every reader needs: a common question, a technical detail, a long note. It is the native `<details>` and `<summary>` pair, so it works without JavaScript and the browser handles the keyboard and the screen reader state.

The examples below are placeholders. Their text is sample text, not real content.

## When to use it

| Use | For | Not for |
| --- | --- | --- |
| `Disclosure` | Extra content some readers want: a question and its answer, a technical detail, a long note. | Content every reader needs, or an important warning. Show it as plain text. |
| Tabs | Several equal views of one topic, where the reader picks one. | One optional section. Use `Disclosure`. |
| PageFrame | Navigation and menus. | A navigation list. A disclosure is not a menu. |
| Dialog | A confirmation or a form that holds the flow. | Content that stays in the page. Use `Disclosure`. |
| Plain text | A short page where everything fits. | Hiding content only to make a short page look tidy. |

## Anatomy

- **Container.** A `<details>` with a hairline above and below. No background, no corners, no shadow. Two disclosures placed one after the other share a single line between them, so a list of them reads as a question list without a group component. There is no group or accordion variant in v0.1 (decision 0048).
- **Summary.** The row you click: the label at the start and a chevron at the end. The whole row is the click area. The browser gives it the button role and the expanded state. The default triangle marker is hidden.
- **Label.** Text only: no heading, link, or button inside. A long label wraps, and the chevron stays on the first line.
- **Chevron.** The `chevron-down` icon, muted. It turns 180 degrees when the section is open, and it is hidden from screen readers. There is no plus or minus sign.
- **Content.** Anything: text, a list, code. It has no side padding, so it lines up with the label.

**Example: Three disclosures in a row**

```tsx
<div>
  <Disclosure summary="Sample question one">
    <Text>Sample answer text.</Text>
  </Disclosure>
  <Disclosure summary="Sample question two" defaultOpen>
    <Text>Sample answer text, open at first.</Text>
  </Disclosure>
  <Disclosure summary="Sample question three">
    <Text>Sample answer text.</Text>
  </Disclosure>
</div>
```

The disclosures sit in a plain `<div>` with no gap, so the lines join. Do not put a `Stack` gap between them.

## Size

By default the disclosure follows the type context: a 48px summary with 18px text on an editorial page, a 40px summary with 15px text in a product screen. Set `size="md"` or `size="sm"` to lock it. The whole summary row is the click area, far above the 24px minimum.

## States

- **Closed.** The content is hidden by the browser.
- **Open.** The chevron turns 180 degrees over 200ms. The content appears at once, with no height animation.
- **Hover.** On devices with a pointer, the label gets an underline and the chevron takes the primary ink.
- **Focus.** A keyboard user sees a solid ring with the ripple of the focus effect on the summary. A mouse click does not show it.
- **Not applicable.** There is no disabled, loading, or error state. If the content is not ready, do not render the disclosure.

Under `prefers-reduced-motion: reduce` the chevron turns without a transition and the ripple stops. The solid ring stays. In forced colors mode the lines and the chevron use `CanvasText`.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Write the label as a clear question or noun phrase, so the reader knows what is inside. | Hide required information (prices, terms, warnings) inside a disclosure. |
| Put several disclosures in one wrapper with no gap, so the lines join. | Space them apart with a `Stack` gap. |
| Let several stay open at once, which is the default. | Use the `name` attribute for "only one open". It closes what the reader is reading. |
| Use `defaultOpen` for the item most readers look for on a long page. | Put a link, a button, or a heading inside `summary`. |
| Put a heading above the list if the page needs one. | Nest a disclosure inside a disclosure more than one level. |
| Pair `open` with `onOpenChange` in controlled mode. | Add your own height animation. v0.1 opens at once on purpose. |

## Install and use

Load `disclosure.css` after `icon.css`. The chevron comes from the icon set.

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
<link rel="stylesheet" href="css/icon.css">
<link rel="stylesheet" href="css/disclosure.css">

<details class="ivn-disclosure">
  <summary class="ivn-disclosure-summary ivn-focus-ripple">
    <span class="ivn-disclosure-label">Sample question</span>
    <!-- paste chevron-down.svg from @ivn/foundations/icons/svg,
         with class="ivn-icon ivn-disclosure-icon" aria-hidden="true"
         focusable="false" -->
  </summary>
  <div class="ivn-disclosure-content">
    <p class="ivn-text">Sample answer text.</p>
  </div>
</details>
```

Add the `open` attribute to start open. Put `data-size="md"` or `data-size="sm"` on `.ivn-disclosure` to lock the size. Do not add `role` or `aria-expanded`: the browser provides both.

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
import '@ivn/foundations/icon.css';
import '@ivn/foundations/disclosure.css';
import { Disclosure, Text } from '@ivn/foundations';

export function SampleFaq() {
  return (
    <div>
      <Disclosure summary="Sample question one">
        <Text>Sample answer text.</Text>
      </Disclosure>
      <Disclosure summary="Sample question two" defaultOpen>
        <Text>Sample answer text.</Text>
      </Disclosure>
    </div>
  );
}
```

`Disclosure` has no hooks and no `'use client'`, so it works in a server component. The toggle handler is attached only when you pass `onOpenChange`, and a function can only come from a client component.

### Controlled mode

With `defaultOpen`, React writes the `open` attribute on the first render, and after that the browser holds the state. With `open`, your state decides. Always pass `onOpenChange` too, or the page and the DOM can disagree.

```tsx
'use client';
import { useState } from 'react';
import { Disclosure, Text } from '@ivn/foundations';

export function ControlledSample() {
  const [open, setOpen] = useState(false);
  return (
    <Disclosure summary="Sample question" open={open} onOpenChange={setOpen}>
      <Text>Sample answer text.</Text>
    </Disclosure>
  );
}
```

## API

The types are `DisclosureProps` and `DisclosureSize` (`'responsive' | 'md' | 'sm'`). Both are exported from `@ivn/foundations`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `summary` | `ReactNode` | required | The label text. Phrasing only: no heading, link, or button. |
| `children` | `ReactNode` | none | The content shown when open. |
| `defaultOpen` | `boolean` | `false` | Open on the first render. After that the browser holds the state. |
| `open` | `boolean` | none | Controlled mode. Wins over `defaultOpen`. Pair it with `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | none | Called from the native toggle event with the new state. |
| `size` | `DisclosureSize` | `'responsive'` | `'responsive' \| 'md' \| 'sm'`. Writes `data-size` for `md` and `sm`. |
| `className` | `string` | none | Extra class on the `<details>`. Layout only. |
| `ref` | `Ref<HTMLDetailsElement>` | none | Forwarded to the `<details>`. |

All other `<details>` attributes (such as `id`) pass through, except `open` and `onToggle`, which the component owns.

## Accessibility

- **Elements.** Native `<details>` and `<summary>`. The browser gives the summary the button role and the expanded state. Add no ARIA.
- **Keyboard.** Tab reaches the summary. Enter or Space opens and closes it. Open content comes right after the summary in the tab order.
- **Name.** The accessible name is the label text. Keep headings out of the summary, because some screen readers do not announce a heading inside a button.
- **Chevron.** Hidden from assistive technology.
- **Contrast.** Measured in both themes and on all three surfaces: the label at 4.5:1 or more, the chevron and the ring at 3:1 or more. the release checks measured them from the real cascade. The hairlines are decoration.
- **Touch target.** The whole summary row, at least 40px tall.
- **Not checked yet.** Find in page (Ctrl+F) opening a closed disclosure, Firefox, and Safari. Tested in Chrome so far.
