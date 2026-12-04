# Callout

Callout: a status message that stays in the page flow while its state holds, with a 1px tone line, a tone icon, a title, optional actions, and an optional close button.

A callout is a status message that stays in the page flow for as long as its state holds, such as old data, a read-only mode, or a failed check. It uses the same tones and icons as [Toast](toast.md), plus a `warn` tone, so readers learn one language for status. It needs `callout.css`, which you load after `typography.css`, `layout.css`, `button.css`, and `icon.css`.

The messages on this page are placeholders. Their text is sample text, not real content.

## When to use Callout

| Situation | Use |
| --- | --- |
| A state of the page or tool that must stay readable: old data, read-only mode, a trial feature, a quota that is nearly used. | `Callout` |
| The summary of a result, next to the result: all passed, some failed, could not run. | `Callout` |
| A warning inside the body text: sample numbers, a chapter that is not final. | `Callout` |
| The result of an action the reader cannot see where they are looking (copied, published, deleted with an undo). | [Toast](toast.md). A toast is short and sits in a corner. A callout stays where the state is. |
| An error on one form field. | The error message on the field (`error` on a form field). A `danger` callout above the form is only a summary when there is more than one error, and every field still has its own message. |
| An error from an action inside a dialog. | `<p class="ivn-field-error" role="alert">` inside the dialog. |
| A decision the reader must answer, or a dangerous action. | [Dialog](dialog.md). |
| A process that is still running. | `loading` on the button that started it. A callout holds a state or a result. |
| A side note with no status (a tip, a definition). | Plain text, or a [Surface](surface.md) card. A callout with no status weakens the meaning of the tones. |
| A promotion, a feature announcement, or a greeting. | Nothing. A callout carries status only. |

A callout is not a tone of Surface. It has no `data-surface` and no background. It takes the ink and the status colors of the surface it sits on (page, plate, or card). To put a callout on a plate, wrap it in a Surface with `variant="plate"`.

## Anatomy

- **Box.** A `div` with a 1px line in the color of its tone and 4px corners. No background, no shadow, no blur, no gradient, and no thick colored side line.
- **Icon.** The tone icon, 20px, always `aria-hidden`, centered on the first line.
- **Title.** Optional. One sentence that names the state in words ("Warning: the data is more than 30 days old."). It is a `p`, not a heading.
- **Content.** Optional. Paragraphs, a list, or links, in the ink of the surface. Give the callout a title, content, or both.
- **Actions.** Optional, at most two. Outline (default) or ghost buttons, or links. Never `solid` and never `danger`.
- **Close button.** Optional. Rendered only when you pass `onDismiss`. It is an icon button named from `closeLabel`.
- **Words carry the tone.** The icon and the color are not read aloud. The title (or the first sentence of the content) must say the state, so a reader who sees neither still gets it.

### Live example

**Example: Four tones**

```tsx
<Stack gap="block">
  <Callout title="Info: this page uses sample data." />
  <Callout tone="success" title="All sample criteria passed.">
    <p>Sample body text, one or two sentences.</p>
  </Callout>
  <Callout
    tone="warn"
    title="Warning: the sample data is more than 30 days old."
    actions={<Button>Refresh sample data</Button>}
  >
    <p>Sample body text. The results may be out of date.</p>
  </Callout>
  <Callout tone="danger" title="The sample check could not run.">
    <p>Sample body text. The last results are still shown.</p>
  </Callout>
</Stack>
```

The close button needs an `onDismiss` handler. Try it in a page of your own to see the focus move.

## Variants and tones

Callout has no `variant`: it is always a line, an icon, and words. The `tone` carries the meaning, from status tokens that already exist.

| `tone` | Line | Icon | Use for |
| --- | --- | --- | --- |
| `neutral` (default) | `--color-ornament` | `info`, in the ink of the surface | Context the reader should know: sample data, a trial feature. |
| `success` | `--color-status-success-fill` | `circle-check` | A good state that stays: all criteria passed, connected. |
| `warn` | `--color-status-warn-fill` | `triangle-alert` | Needs attention but has not failed: old data, nearly out of quota, read-only. |
| `danger` | `--color-status-danger-fill` | `circle-alert` | Failed or blocked: a process failed, access denied. Give a way out in the content or an action. |

The title and the content keep the ink of the surface. The tone is one thin line, one icon, and the words. The `warn` icon is `triangle-alert`, the usual warning shape. It is the only place the package uses that icon, and the choice is waiting for confirmation from the owner.

On Night, `neutral` (gold) and `warn` (ember) are close in color. The icon and the words tell them apart, so never rely on color.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Write the title as a full state with a status word: "Warning: the data is more than 30 days old.", "The check could not run." | Write a title that only works with the icon or the color. |
| Put the callout right above or inside the part whose state it describes (above the result table, at the start of a chapter). | Put every state at the top of the page. |
| Use `warn` for "needs attention, has not failed" and `danger` only for failed or blocked, with a way out. | Use `danger` for a warning. |
| For a callout that appears after an action, keep a `role="status"` wrapper in the page from the start and insert the callout inside it. | Put `role="alert"` on a warning, or on a callout that exists when the page loads. |
| Wrap the callout in a Surface when it needs a different surface. | Give the callout `data-surface`, a background, a shadow, a glow, a gradient, or a thick colored side line. |
| Remove the callout, or change its content, when the state no longer holds. | Leave a stale state on the page. |
| Keep at most two callouts on a screen. Merge them or keep the most important. | Stack three or more. |
| Use outline or ghost buttons, at most two. | Put a `solid` button or a `danger` action in a callout. |
| Keep an error on its field, and a dialog error in the dialog. | Move a field error into a callout with no message on the field. |
| Use a [Toast](toast.md) for the short result of an action. | Use a callout for "Link copied." |

## Install and use

Load `callout.css` after `typography.css`, `layout.css`, `button.css`, and `icon.css`. The close button, the actions, and the tone icons need `button.css` and `icon.css`.

### React

```tsx
import '@ivn/foundations/fonts.css';
import '@ivn/foundations/tokens.css';
import '@ivn/foundations/theme.css';
import '@ivn/foundations/typography.css';
import '@ivn/foundations/layout.css';
import '@ivn/foundations/button.css';
import '@ivn/foundations/icon.css';
import '@ivn/foundations/callout.css';
import { Button, Callout } from '@ivn/foundations';

export function SampleStatus({ refresh }: { refresh: => void }) {
  return (
    <Callout
      tone="warn"
      title="Warning: the sample data is more than 30 days old."
      actions={<Button onClick={refresh}>Refresh sample data</Button>}
    >
      <p>Sample body text. The results may be out of date.</p>
    </Callout>
  );
}
```

`Callout` without `onDismiss` is static markup that also renders on the server. With `onDismiss`, the close button holds state, so use it from a client component.

### A callout the reader can close

```tsx
'use client';
import { Callout } from '@ivn/foundations';

export function SampleDismissable({ remember }: { remember: (id: string) => void }) {
  return (
    <Callout
      tone="danger"
      title="The sample check could not run."
      onDismiss={() => remember('sample-scan-error')}
      closeLabel="Dismiss message"
    >
      <p>Sample body text. The last results are still shown.</p>
    </Callout>
  );
}
```

The close button works like this:

1. The click (or Enter, or Space) hides the callout at once, with no exit motion.
2. If focus was inside the callout, it moves to the first focusable element after the callout in the page. If there is none, it moves to the last one before it.
3. `onDismiss` runs. The package stores nothing, so remembering a closed callout across page loads is your job.
4. Escape does not close a callout. A callout is not a layer, and Escape belongs to dialogs and menus.

### A callout that appears after an action

Keep a live region in the page from the first render, and insert the callout inside it. Give the callout itself no `role`.

```tsx
'use client';
import { useState } from 'react';
import { Button, Callout } from '@ivn/foundations';

export function SampleCheck() {
  const [runs, setRuns] = useState(0);

  return (
    <>
      <Button onClick={() => setRuns(runs + 1)}>Run sample check</Button>
      <div role="status">
        {runs > 0 ? (
          <Callout tone="success" title={`Success: sample check ${runs} finished.`} />
        ) : null}
      </div>
    </>
  );
}
```

### Plain CSS

```html
<link rel="stylesheet" href="css/button.css">
<link rel="stylesheet" href="css/icon.css">
<link rel="stylesheet" href="css/callout.css">

<div class="ivn-callout" data-tone="warn">
  <span class="ivn-callout-icon" aria-hidden="true">
    <!-- paste triangle-alert.svg from @ivn/foundations/icons/svg, with class="ivn-icon" -->
  </span>
  <div class="ivn-callout-body">
    <p class="ivn-callout-title">Warning: the sample data is more than 30 days old.</p>
    <div class="ivn-callout-content">
      <p>Sample body text. The results may be out of date.</p>
    </div>
    <div class="ivn-callout-actions">
      <button class="ivn-button ivn-focus-ripple" type="button">
        <span class="ivn-button-label">Refresh sample data</span>
      </button>
    </div>
  </div>
</div>
```

`data-tone` is `success`, `warn`, or `danger`; no attribute is `neutral`. The icons are `info` (neutral), `circle-check` (success), `triangle-alert` (warn), and `circle-alert` (danger). The title, content, and actions are each optional, but a callout needs the title or the content. For the close button, add the markup below inside `.ivn-callout`, after the body, and give the title an `id`. The package ships no script for plain HTML in v0.1, so you write the script that hides the callout. Follow the close button steps above. Without JavaScript the CSS hides the button (`@media (scripting: none)`) and the callout stays visible.

```html
<button class="ivn-button ivn-focus-ripple ivn-callout-close" type="button"
        data-variant="ghost" data-icon-only
        aria-label="Dismiss message" aria-describedby="sample-callout-title">
  <span class="ivn-button-icon" aria-hidden="true">
    <!-- paste x.svg from @ivn/foundations/icons/svg, with class="ivn-icon" -->
  </span>
</button>
```

## API

Exported types: `CalloutProps` and `CalloutTone` (`'neutral' | 'success' | 'warn' | 'danger'`), from `@ivn/foundations`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `tone` | `CalloutTone` | `'neutral'` | Sets the line, the icon, and `data-tone` (not written for `neutral`). |
| `title` | `string` | none | One sentence that names the state in words. Plain text. Rendered as `p.ivn-callout-title`. |
| `children` | `ReactNode` | none | The content: paragraphs, a list, links. Not rendered when empty. Give a `title`, content, or both. |
| `actions` | `ReactNode` | none | At most two outline or ghost `Button`s, or links. Never `solid`, never `danger`. |
| `onDismiss` | `() => void` | none | When set, a close button is rendered. It is called after the callout is hidden and focus has moved. |
| `closeLabel` | `string` | `'Dismiss message'` | The `aria-label` of the close button. Write it in the language of your product ("Dismiss message"). |
| `role` | `'status' \| 'alert'` | none (no role) | See Accessibility. No other value is accepted. |
| `className`, `ref`, and the other `div` attributes | `HTMLAttributes<HTMLDivElement>` | none | Passed to the `div`. `className` is added to the callout classes. `ref` (React 19) points to the `div`. |

In development, React logs a `console.warn` when `title` and `children` are both empty, and when `role="alert"` is used with a tone other than `danger`.

## Accessibility

- **Elements.** A plain `div` with no role and no live region. A callout that exists when the page loads is read in the normal reading order. The title is a `p`, not a heading, because a callout is not part of the page outline. The icon is `aria-hidden`.
- **`role="status"`.** Use it only for a callout that stays mounted and changes content in place after a reader action (for example a result summary that is replaced on every run). More reliable: keep a wrapper with `role="status"` in the page from the start, and insert a callout with no role inside it. Never put the role on both the wrapper and the callout, or it is read twice. If the page already has a status region, put the callout in it with no role.
- **`role="alert"`.** Only with `tone="danger"`, only after a reader action that failed and blocks the next step, and at most one per view. Never on page load, and never for `warn`, `success`, or `neutral`. A field error follows the form field pattern.
- **Keyboard.** The callout is not a control and is not in the Tab order. Tab reaches the links, the actions, and then the close button, in the order they appear. Enter or Space runs a button. Escape does nothing. Focus after closing: see the steps above.
- **Name.** The close button is named from `closeLabel`. When there is a title, the button is also described by it, so several close buttons on one page can be told apart.
- **Tone.** Carried by the words, not by color or icon alone (WCAG 1.4.1, 1.3.1).
- **Contrast.** Measured in both themes, on the page, plate, and card surfaces, from the real cascade: text at 4.5:1 or more, and the line and the icon at 3:1 or more. The lowest line measured is 4.71:1 (a `danger` line on a card on Marble). the release checks measured them.
- **Touch targets.** The close button is 40px square on a product page and 48px on an editorial page. The actions are 40px or 48px high.
- **Motion.** A callout never moves. It appears and disappears at once, with and without `prefers-reduced-motion`. In forced colors mode the line and the icon use system colors, and the tone is read from the title.
- **Not checked yet.** A real screen reader (NVDA with Chrome, VoiceOver with Safari), especially a callout inserted into a `role="status"` wrapper and a `role="alert"` danger callout. Firefox and Safari: `1lh` in `calc()`, `:has()`, and `@media (scripting: none)`. Tested in Chrome so far.
