# Button

Button, ButtonLink, and IconButton: the button for an action on this page, the link that looks like a button, and the square icon button, as plain CSS classes or React components.

A button runs an action on the page you are on: save, send, open a dialog, copy. A link goes to another address. The choice depends on what happens on click, not on how the control looks. This page covers three components. `Button` is the `<button>`. `ButtonLink` is an `<a href>` with the look of a button. `IconButton` is a square `<button>` with only an icon.

The examples below are placeholders. Their labels are sample text, not real actions.

## Which one to use

| Use | For | Not for |
| --- | --- | --- |
| `Button` | An action: submit, save, delete, open or close a dialog, copy, reload. | Going to another page. Use `ButtonLink` or `Link`. |
| `ButtonLink` | The main call to action that goes to another page, such as the next step at the end of a page. | An action with no address. Use `Button`. A link inside a sentence is a `Link`. |
| `IconButton` | A repeated action whose icon is well known: close, add, copy in a code block. | A rare or risky action such as delete. Give it a text label. |
| A link (`Link`) | A link in a sentence or in a navigation menu. | Nothing that looks like a main action. |
| Not a button | A choice that is on or off, or one of several. Use the theme switch, Tabs, or a checkbox. | A button has no selected state. It does not support `aria-pressed`. |

## Variants and tones

`variant` sets how much ink the button has. `tone` sets what it means. They are separate props.

| Variant | Look | Use for |
| --- | --- | --- |
| `outline` (default) | Transparent background, a 1px line, text in the tone ink. | A second action next to a solid one, or an ordinary action. |
| `ghost` | Transparent background and no visible line. The box keeps the same size. | A third action, a toolbar, "Cancel" in a dialog, and icon buttons. |
| `solid` | Filled with the primary color. Only `tone="primary"` is allowed. | The one main action of a view. |

### Tones

| Tone | Ink | Use for |
| --- | --- | --- |
| `neutral` (default) | The text ink of the surface. | Most actions. |
| `primary` | The link color of the surface: gold on Night, bronze or navy on Marble. | An action that leads the view, with `outline` or `ghost`. |
| `danger` | The danger color of the status set. | Only for deleting or discarding data. Not for "Cancel". |

**Example: Variants and tones**

```html
<button class="ivn-button ivn-focus-ripple" type="button" data-variant="solid">
  <span class="ivn-button-label">Save sample</span>
</button>
<button class="ivn-button ivn-focus-ripple" type="button">
  <span class="ivn-button-label">Outline sample</span>
</button>
<button class="ivn-button ivn-focus-ripple" type="button" data-variant="ghost">
  <span class="ivn-button-label">Ghost sample</span>
</button>
<button class="ivn-button ivn-focus-ripple" type="button" data-tone="primary">
  <span class="ivn-button-label">Primary outline sample</span>
</button>
<button class="ivn-button ivn-focus-ripple" type="button" data-tone="danger">
  <span class="ivn-button-label">Danger outline sample</span>
</button>
```

### One solid button per view

A view is what you see at once: a form, a dialog, a card, or a band. Each view has at most one `solid` button. Two cards side by side with a solid button in each break the rule. The other actions are `outline` or `ghost`.

`solid` is always `primary`. A neutral solid would be a second filled button, so the types reject it. The example above shows five buttons in one view with only one `solid`.

### Danger has no filled button yet

A filled danger button does not exist in v0.1.. For a risky action, use `outline` with `tone="danger"`. Put a `ghost` button beside it for "Cancel".

**Example: A risky action**

```tsx
<Stack direction="row" gap="inline" align="center">
  <Button variant="outline" tone="danger">Delete sample</Button>
  <Button variant="ghost">Cancel</Button>
</Stack>
```

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Use one `solid` button in each view, in the first place of the source order, aligned left. | Put a `solid` button in each of two cards side by side, or two in one form. |
| Use `Button` for an action and `ButtonLink` for a main call to action that goes to another page. | Use `onClick` with a router to change pages, or `<a href="#">` for an action. |
| Write a short verb in sentence case: "Save changes". | Write "OK", "Click here", or "SAVE". |
| Use `outline` with `tone="danger"` for a risky action, and `ghost` for "Cancel". | Use `danger` for "Cancel", or ask for a filled red button. |
| Pass `label` to every `IconButton`, with words that say the action: "Close dialog". | Leave the label empty. A button without a name is a mistake. |
| Let the container give the space: a `Stack` with `direction="row"` and `gap="inline"`. | Add a margin to a button, or put `overflow: hidden` on a wrapper. The focus ripple is cut. |
| Change the look with `variant` and `tone`. | Set a color with `className`, `style`, or a utility class such as `bg-blue-500`. |
| Keep the button active, then explain the error after the click (see [Form field](form-field.md)). | Disable a button just to say the form is not ready. |
| Pass an icon from `@ivn/foundations/icons`, or your own SVG that uses `currentColor`. | Give the icon a `size` or `label` inside a button, or hard code a hex color in the icon. |

## Sizes

The size follows the type context. In the editorial context (the default on `:root`) a button is 48px high with 18px text. In the product context (`data-type-context="product"`) it is 40px high with 15px text. The nearest context wins, also when contexts are nested.

Set `size="md"` or `size="sm"` to lock the size in any context. In HTML the same is `data-size="md"` or `data-size="sm"`.

| Size | Height | Text | Side padding | Icon button |
| --- | --- | --- | --- | --- |
| `md` | 48px minimum | 18px | 24px | 48 by 48px, icon 24px |
| `sm` | 40px minimum | 15px | 16px | 40 by 40px, icon 20px |

The width follows the label, with a minimum equal to the height and a maximum of the container. A long label wraps to the next line and is never cut. Use `fullWidth` to fill the container, for example for the main action of a form on a phone.

**Example: Sizes**

```tsx
<Button size="md">Medium sample</Button>
<Button size="sm">Small sample</Button>
<Button fullWidth>Full width sample</Button>
```

## Icons

The package ships seventeen icons (see [Icons](icons.md)). A button takes any SVG that uses `currentColor`, such as `<PlusIcon />` from `@ivn/foundations/icons`. The icon is 1em, so it is 18px or 15px beside the label. It is always hidden from assistive technology. Use at most one icon on each side. Give the icon no `size` and no `label`: the button sets the size and gives the name.

**Example: Icons**

```tsx
<Button iconStart={<PlusIcon />}>Add sample</Button>
<Button iconEnd={<ArrowIcon />}>Next sample</Button>
<IconButton icon={<CloseIcon />} label="Close sample" />
<IconButton icon={<PlusIcon />} label="Add sample" variant="outline" />
```

`IconButton` is `ghost` by default and can be `outline`. It is never `solid`, because an icon alone is never the main action.

## Links that look like buttons

`ButtonLink` renders `<a href>` and takes the same `variant`, `tone`, and `size`. It has no `disabled`, no `loading`, and no `type`. Use it for the main call to action that changes the page. The screen reader says "link", which is correct.

**Example: ButtonLink**

```html
<a class="ivn-button ivn-focus-ripple" href="#button-link" data-variant="solid">
  <span class="ivn-button-label">Start sample</span>
</a>
<a class="ivn-button ivn-focus-ripple" href="#button-link">
  <span class="ivn-button-label">Learn more sample</span>
</a>
```

## Disabled and loading

There are two ways to stop a button.

- **Disabled.** The native `disabled` attribute. The button cannot take focus and does not get clicks. It is drawn at 0.45 opacity and is not part of the contrast target. Prefer not to disable a button. Keep it active and explain the error after the click, or write near it why it cannot be used yet.
- **Loading.** The button gets `aria-disabled="true"` and `data-loading`. It stays focusable, so focus does not jump to the page after a click. A spinner replaces the start icon, the colors stay the same, and the label stays too. A click, Enter, and Space call `preventDefault()` and do not call `onClick`, so a submit button does not send the form twice. Tell the result with a live region, not with the button.

If both are set, `disabled` wins.

**A loading button must be in a client component.** It sets a click handler, and React cannot send a handler from a server component. Loading is client state in any case. A plain `Button` without `loading` has no hooks and no handler, so it works in a server component.

```tsx
'use client';

import { useState } from 'react';
import { Button } from '@ivn/foundations';

export function SaveSample() {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSaving(false);
  }

  return (
    <Button variant="solid" tone="primary" loading={saving} onClick={save}>
      Save sample
    </Button>
  );
}
```

In plain HTML, write `aria-disabled="true"` and `data-loading` yourself, and stop the click with your own script.

```html
<button class="ivn-button ivn-focus-ripple" type="submit" data-variant="solid" aria-disabled="true" data-loading>
  <span class="ivn-button-spinner" aria-hidden="true"></span>
  <span class="ivn-button-label">Save sample</span>
</button>
```

## Install and use

Load `button.css` last, after `logo.css`. The theme layer must be loaded too, because the colors come from the surface.

### Plain CSS

```html
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/theme.css">
<link rel="stylesheet" href="css/typography.css">
<link rel="stylesheet" href="css/layout.css">
<link rel="stylesheet" href="css/logo.css">
<link rel="stylesheet" href="css/button.css">

<div class="ivn-stack" data-direction="row" data-gap="inline">
  <button class="ivn-button ivn-focus-ripple" type="submit" data-variant="solid">
    <span class="ivn-button-label">Save sample</span>
  </button>
  <button class="ivn-button ivn-focus-ripple" type="button" data-variant="ghost">
    <span class="ivn-button-label">Cancel</span>
  </button>
</div>

<a class="ivn-button ivn-focus-ripple" href="/next">
  <span class="ivn-button-label">Next sample</span>
</a>

<button class="ivn-button ivn-focus-ripple" type="button" data-icon-only aria-label="Close sample">
  <span class="ivn-button-icon" aria-hidden="true"><svg viewBox="0 0 24 24">…your own SVG…</svg></span>
</button>
```

The attributes are `data-variant` (`solid`, `ghost`), `data-tone` (`primary`, `danger`), `data-size` (`md`, `sm`), `data-width="full"`, `data-icon-only`, and `data-loading`. Without them a button is `outline`, `neutral`, and `responsive`. `data-tone` on a solid button is ignored by the CSS. Always use a real `<button>` or an `<a href>`. Never use a `div` with `role="button"`, an `<a>` without `href`, or `<a href="#">` for an action.

### React

```tsx
import '@ivn/foundations/fonts.css';
import '@ivn/foundations/tokens.css';
import '@ivn/foundations/theme.css';
import '@ivn/foundations/typography.css';
import '@ivn/foundations/layout.css';
import '@ivn/foundations/logo.css';
import '@ivn/foundations/button.css';
import { Button, ButtonLink, IconButton, Stack } from '@ivn/foundations';

export function Actions() {
  return (
    <Stack direction="row" gap="inline" align="center">
      <Button type="submit" variant="solid" tone="primary">Save sample</Button>
      <Button variant="ghost">Cancel</Button>
      <ButtonLink href="/next">Next sample</ButtonLink>
      <IconButton icon={<svg viewBox="0 0 24 24">…your own SVG…</svg>} label="Close sample" />
    </Stack>
  );
}
```

The default `type` is `button`, so a button in a form never sends the form by accident. Write `type="submit"` on purpose.

### Next.js

Without `loading`, the three components have no hooks and work in server components. For a router link, pass it as `as`. It must render an `<a href>`.

```tsx
import NextLink from 'next/link';
import { ButtonLink } from '@ivn/foundations';

export function NextStep() {
  return (
    <ButtonLink as={NextLink} href="/next" variant="solid">
      Next sample
    </ButtonLink>
  );
}
```

## API

The types are `ButtonProps`, `ButtonLinkProps`, `IconButtonProps`, `ButtonVariant`, `ButtonTone`, and `ButtonSize`. All are exported from `@ivn/foundations`.

### Types

| Type | Values |
| --- | --- |
| `ButtonVariant` | `'outline' \| 'ghost' \| 'solid'` |
| `ButtonTone` | `'neutral' \| 'primary' \| 'danger'` |
| `ButtonSize` | `'responsive' \| 'md' \| 'sm'` |

`variant` and `tone` are checked together. `solid` only accepts `tone="primary"`, so `variant="solid" tone="danger"` is a type error.

### Button props

`Button` renders `<button class="ivn-button ivn-focus-ripple">`. It also accepts the other `<button>` attributes, but not `color` or `type` values outside the list.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `children` | `ReactNode` | required | The label: a short verb in sentence case. |
| `variant` | `ButtonVariant` | `'outline'` | How much ink. `solid` is one per view and only for `primary`. `outline` writes no attribute. |
| `tone` | `ButtonTone` | `'neutral'` | What it means. `danger` is only for deleting or discarding data. `neutral` writes no attribute. |
| `size` | `ButtonSize` | `'responsive'` | `responsive` follows the type context: 48px editorial, 40px product. `md` and `sm` lock it. |
| `iconStart` | `ReactNode` | none | Your own SVG with `currentColor`, before the label. A spinner takes its place while loading. |
| `iconEnd` | `ReactNode` | none | Your own SVG with `currentColor`, after the label. |
| `fullWidth` | `boolean` | `false` | Fills the container (`data-width="full"`). |
| `loading` | `boolean` | `false` | Sets `aria-disabled="true"` and `data-loading`. Stays focusable. Stops the click and the submit. Needs a client component. |
| `disabled` | `boolean` | `false` | The native `disabled` attribute. It wins over `loading`. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Write `submit` on purpose. |
| `className` | `string` | none | Extra class, merged. Use it for layout only, never for color. |
| `ref` | `Ref<HTMLButtonElement>` | none | Forwarded to the `<button>`. |

### ButtonLink props

`ButtonLink` renders `<a class="ivn-button ivn-focus-ripple" href>`. The type is `ButtonLinkProps`. It takes `children`, `variant`, `tone`, `size`, `iconStart`, `iconEnd`, `fullWidth`, `className`, and the other `<a>` attributes, with the same meaning as above. These are different:

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link goes. |
| `as` | `ElementType` | `'a'` | A router link component such as `next/link`. It must render an `<a href>`. |
| `disabled`, `loading`, `type` | `never` | not allowed | A link has no disabled or loading state and no button type. The types reject them. |
| `ref` | `Ref<HTMLAnchorElement>` | none | Forwarded to the `<a>`. |

### IconButton props

`IconButton` renders a square `<button class="ivn-button ivn-focus-ripple" data-icon-only aria-label>`. The type is `IconButtonProps`. It takes `tone`, `size`, `loading`, `disabled`, `type`, `className`, and the other `<button>` attributes, with the same meaning as above.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | required | Your own SVG with `currentColor`. Always hidden from assistive technology. |
| `label` | `string` | required | The accessible name, written as `aria-label`. It must not be empty. An empty label prints a warning in development. |
| `variant` | `'ghost' \| 'outline'` | `'ghost'` | Never `solid`. |
| `children` | `never` | not allowed | The icon goes in `icon`. |
| `ref` | `Ref<HTMLButtonElement>` | none | Forwarded to the `<button>`. |

## Behavior

### States

- **Hover.** Only on devices with a pointer (`@media (hover: hover)`). A solid button moves one step toward the surface. An outline or ghost button gets the `accent` background. The text, the line, and the size do not change.
- **Active.** The same as hover, also on touch. There is no scale, no shadow, and no opacity change.
- **Focus.** Keyboard focus draws a 2px ring with a 3px offset, and two ripple lines move out from it. A mouse click does not show the ring. The color of the button does not change.
- **Disabled and loading.** See the section above.
- **Error and selected.** Not available. An error belongs to a field or a status message. A button has no selected state.

### Focus ripple space

The focus ripple needs 23px of free space around the button. The container gives it: a `Stack` leaves 24px to its neighbors. Do not put `overflow: hidden` on an ancestor that is closer than that, because it cuts the ripple.

### Forced colors

In forced colors mode (Windows high contrast), a `<button>` uses `ButtonText` for text and line in every variant, also on hover and active. A `ButtonLink` uses `LinkText`, so it still reads as a link. A disabled button uses `GrayText`. The ripple is off, and the system draws the ring.

### Reduced motion

Under `prefers-reduced-motion: reduce`, the color transition, the spinner, and the ripple stop. The solid ring stays. The spinner stays visible as a three quarter circle.

## Accessibility

- **Element.** `<button>` for an action, `<a href>` for a page change. Never a `div` with `role="button"`.
- **Name.** The name is the visible label. `IconButton` needs `label`, and its icon is hidden. Do not add `aria-label` to a button that has text, because the name would differ from the visible text (WCAG 2.5.3).
- **Keyboard.** One tab stop per button, in source order. Enter and Space run a `<button>`. Enter opens a link. A loading button keeps its tab stop. A disabled button does not.
- **Loading.** The name does not change and the spinner is hidden. Say "saving" or the result in a live region.
- **Contrast.** Text is at least 4.5:1 and lines and fills at least 3:1, in both themes on page, plate, and card. the release checks measured them from the real cascade, including hover, active, and loading. The lowest label is 4.61:1.
- **Touch target.** At least 40px high, and 48px by default. The minimum in WCAG 2.2 is 24px.
- **Not checked yet.** Firefox and Safari, and how screen readers say a loading button. Tested in Chrome so far.
