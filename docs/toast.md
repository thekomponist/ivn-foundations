# Toast

A short status message in the corner of the screen that reports the result of something the reader just did, read aloud through a live region without moving focus.

A toast is a short status message in the corner of the screen. It reports the result of something the reader just did or started, such as a copied link or a failed export. A screen reader announces it through an `aria-live` region, and focus does not move (WCAG 4.1.3).

The messages in this page are placeholders. Their text is sample text, not real content.

## When to use it

| Situation | Use |
| --- | --- |
| The result of an action is not visible where the reader is looking: copy to clipboard, publish, save in the background. | `Toast` |
| A background job finishes later (export, upload). | `Toast` |
| A short chance to undo, right after an action that can be reversed. | `Toast` with an `action` |
| A validation error in a form. | The error message on the field (`error` on a form field). |
| An error from an action inside a dialog. | `<p class="ivn-field-error" role="alert">` inside the dialog, above the footer. The dialog stays open. |
| A status that must stay readable while the page is open (quota warning, read-only mode, old data). | [Callout](callout.md). It stays in the page while the state holds. Do not use a toast. |
| A decision the reader must answer, or a dangerous action. | `Dialog`. |
| A process that is still running. | `loading` on the button that started it. A toast carries only the final result. |
| The only place that holds important information. | A place that stays (the page, a history). A toast can disappear. |
| A promotion, a greeting, or "Welcome" when the page loads. | Nothing. A toast answers an action or a process of the reader. |

## Anatomy

- **Toaster.** One `<section>` per document with a name (a `region` landmark), fixed in the bottom corner, the last child of `<body>`. It holds an `<ol aria-live="polite">` that exists in the HTML from the first render, even when it is empty.
- **Message.** A `plate` surface with a 1px line in the colour of its tone and 4px corners. No shadow, no blur, no gradient, no thick side line. It has a tone icon (always `aria-hidden`), a body, and a close button.
- **Title.** Required. One sentence that names the result in words ("Export failed."), never "Oops!". The tone is never carried by colour and icon alone.
- **Description.** Optional. One sentence with the cause or the consequence.
- **Action.** Optional, at most one. An outline neutral button with a verb label ("Undo", "Try again"). The same thing must also be possible somewhere else, because the toast can close before the reader reaches it.
- **Length.** Title and description together stay near 120 characters. Longer text wraps and is never cut.
- **Position.** The toaster is 400px wide in the bottom end corner, 56px from the edges from 960px, 32px from 641px, and 16px on a phone, where it is the screen width minus the gutters. New messages sit closest to the bottom edge.

### Live example

A toast needs a `ToastProvider` and an action from the reader. Try it in a page of your own.

## Variants and tones

Toast has no `variant`: it is always a bordered plate. The `tone` carries the meaning, from the status tokens that already exist.

| `tone` | Line and icon | Use for | Closes by itself |
| --- | --- | --- | --- |
| `neutral` (default) | `info` icon, `ornament` line | Neutral information: copied, moved, saved automatically. | Yes, unless it has an action. |
| `success` | `circle-check` icon, success line | An action of the reader worked. | Yes, unless it has an action. |
| `danger` | `circle-alert` icon, danger line | An action or a background process failed. Add a way out in the description or the action ("Try again"). | Never. |

The title and the description keep the ink of the plate. The tone is one thin line, one icon, and the words. There is no `warn` or `info` tone: a warning that must stay visible is a [Callout](callout.md), which stays in the page and has a `warn` tone.

## Behaviour

- **Limit.** At most 3 messages show at once, 2 on a phone (640px and below). The rest wait in a queue. A message that moves up from the queue into a free place is never closed at once.
- **Making room.** A new message that arrives when the stack is full closes one message: the one that has been shown longest among the neutral and success messages without an action, and only a message that was already shown before the new one arrived. If every shown message is danger or has an action, nothing is closed and the new message waits. This also holds when `duration` is `Infinity`.
- **Time.** A message that may close by itself stays 8000ms by default. The time starts when the message is really shown, not when it was sent.
- **Pause.** The time of all messages stops while the pointer is over the toaster, while focus is inside it, and while the tab is hidden. It then continues with the time that was left (WCAG 2.2.1).
- **Danger and action.** A message with `tone="danger"` or with an `action` never closes by itself. The reader closes it with the close button, the action, Escape, or your code calls `dismiss()`. A `duration` on such a message is ignored and warns in development.
- **Close.** Every message has a close button, also the ones that close by themselves. Escape closes the message that holds focus.
- **Action.** A click runs your `onClick`, then closes the message.
- **While a modal dialog is open.** New messages wait in the queue and appear after the dialog closes. The page behind a modal dialog is inert, so a toast there could not be read or clicked. Keep the result of a dialog action in the dialog.
- **Same message again.** Give the message the same `id` ("link-copied") so repeated clicks do not stack twin messages.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Write the title as a full result with its object: "Map published.", "Export failed." A screen reader gives only the words. | Write "Oops!", "Done", or a title that only works with the icon. |
| Use `danger` only for a failure, and give a way out in the description or the action ("Try again"). | Use `danger` for a warning, or give it a `duration`. |
| Add an "Undo" action after something that can be reversed, and also give another way to reverse it. | Make the toast the only way to reach an action. |
| Put `ToastProvider` once, right inside `<body>`. | Put it inside a themed section or an element with `transform`, `filter`, or `contain`. They break `position: fixed`. |
| Pass an `id` to a message that can fire again (copy link). | Let repeated clicks stack the same message. |
| Keep a form error on the field and a dialog error in the dialog. | Report a validation error or a dialog action error in a toast. |
| Let the toaster exist from the first render. | Insert the toaster together with its first message, or give it `hidden`, `display: none`, or `popover`. A live region that is born with its message is not announced. |
| Use one action, as an outline neutral button. | Use a `solid` button, a `danger` action, or more than one action. |
| Send a toast only after an action or a process of the reader. | Send a greeting, a promotion, or "Welcome" on load. |
| Leave focus where it is when a message appears. | Move focus to the toast. |
| Let the surface be plain: a 1px line and no more. | Add a shadow, glass, blur, a gradient, a full status background, or a thick coloured side line. |

## Install and use

Load `toast.css` after `button.css` and `icon.css`. The close button, the action, and the tone icons need both.

### React

Put the provider once, right inside `<body>`, around everything. `ToastProvider` renders the toaster after its children in the first render, so the live region is already in the server HTML.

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
import '@ivn/foundations/toast.css';
import { ToastProvider } from '@ivn/foundations';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-theme="night">
      <body>
        <ToastProvider label="Notifications" closeLabel="Dismiss notification">
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
```

Call `useToast()` in any client component inside the provider.

```tsx
'use client';
import { Button, useToast } from '@ivn/foundations';

export function SampleCopyLink() {
  const toast = useToast();

  return (
    <Button
      onClick={() => toast.show({ id: 'link-copied', title: 'Sample link copied.' })}
    >
      Copy sample link
    </Button>
  );
}
```

### A message with an action, and a failure

An action closes the message after it runs, so the message waits for the reader. The same undo must also exist elsewhere on the page.

```tsx
'use client';
import { Button, useToast } from '@ivn/foundations';

export function SampleLayerActions({ remove, restore, exportMap }: {
  remove: => void;
  restore: => void;
  exportMap: => Promise<void>;
}) {
  const toast = useToast();

  function onRemove() {
    remove();
    toast.show({
      tone: 'success',
      title: 'Sample layer deleted.',
      action: { label: 'Urungkan', onClick: restore },
    });
  }

  async function onExport() {
    try {
      await exportMap();
      toast.show({ tone: 'success', title: 'Sample export finished.' });
    } catch {
      toast.show({
        tone: 'danger',
        title: 'Sample export failed.',
        description: 'Sample error message: the connection was lost.',
        action: { label: 'Coba lagi', onClick: => void onExport() },
      });
    }
  }

  return (
    <>
      <Button variant="outline" onClick={onRemove}>Delete sample layer</Button>
      <Button variant="outline" onClick={onExport}>Export sample</Button>
    </>
  );
}
```

`show` returns the id of the message. Keep it to close the message yourself:

```tsx
const id = toast.show({ title: 'Saving the sample in the background.' });
toast.dismiss(id);
toast.dismissAll();
```

Messages sent before the provider is mounted (for example from an effect on page load) wait one frame after mount. `useToast()` outside a `ToastProvider` throws an error in development. `ToastProvider` is a client component, and `useToast` works only in client components.

To turn off closing by itself for the whole product, for example from a reader setting, pass `duration={Infinity}` to `ToastProvider`.

### Plain CSS

The package ships the CSS and no script for plain HTML in v0.1. Toast always needs a script, because messages come from actions. You write the script. The behaviour on this page is the contract. Start with the toaster in the HTML, once, as the last child of `<body>`:

```html
<link rel="stylesheet" href="css/button.css">
<link rel="stylesheet" href="css/icon.css">
<link rel="stylesheet" href="css/toast.css">

<!-- Once, the last child of <body>, in the first HTML (not inserted with the first message). -->
<section class="ivn-toaster" aria-label="Notifications" data-type-context="product">
  <ol class="ivn-toast-list" aria-live="polite"></ol>
</section>
```

Your script inserts each message into the `<ol>`:

```html
<li class="ivn-toast" data-surface="plate" data-tone="success">
  <span class="ivn-toast-icon" aria-hidden="true">
    <!-- paste circle-check.svg from @ivn/foundations/icons/svg, with class="ivn-icon" -->
  </span>
  <div class="ivn-toast-body">
    <p class="ivn-toast-title">Sample layer deleted.</p>
    <p class="ivn-toast-description">Sample description.</p>
    <div class="ivn-toast-actions">
      <button class="ivn-button ivn-focus-ripple" type="button">
        <span class="ivn-button-label">Urungkan</span>
      </button>
    </div>
  </div>
  <button class="ivn-button ivn-focus-ripple ivn-toast-close" type="button" data-variant="ghost" data-icon-only
          aria-label="Dismiss notification">
    <span class="ivn-button-icon" aria-hidden="true">
      <!-- paste x.svg from @ivn/foundations/icons/svg, with class="ivn-icon" -->
    </span>
  </button>
</li>
```

`data-tone` is `success` or `danger`; no attribute is `neutral`. The icons per tone are `info` (neutral), `circle-check` (success), and `circle-alert` (danger). `data-surface="plate"` on each message and `data-type-context="product"` on the toaster are required, not options. `.ivn-toast-description` and `.ivn-toast-actions` are optional.

## API

Exported types: `ToastProviderProps`, `ToastOptions`, `ToastTone` (`'neutral' | 'success' | 'danger'`), and `ToastApi`. All come from `@ivn/foundations`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `'Notifications'` | The name of the toaster region. Write it in the language of your product. |
| `closeLabel` | `string` | `'Dismiss notification'` | The `aria-label` of every close button ("Dismiss notification"). Not just "Close", so it differs from the close button of a dialog. |
| `duration` | `number` | `8000` | Milliseconds on screen for messages that may close by themselves. `Infinity` turns closing by itself off for the whole product. A value above 2147483647 counts as no limit. |
| `children` | `ReactNode` | none | The whole app. The toaster is rendered after the children, in the first render. |

### useToast return value

| Member | Type | Meaning |
| --- | --- | --- |
| `show` | `(options: ToastOptions) => string` | Adds a message (shown now, or queued) and returns its id. |
| `dismiss` | `(id: string) => void` | Closes a shown message, or drops a waiting one. |
| `dismissAll` | `() => void` | Closes every shown message and empties the queue. |

### ToastOptions

| Option | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | One sentence that names the result in words. Plain text only. An empty title warns in development. |
| `description` | `string` | none | One sentence with the cause or the consequence. Plain text only. |
| `tone` | `ToastTone` | `'neutral'` | `'neutral' \| 'success' \| 'danger'`. `danger` never closes by itself. |
| `action` | `{ label: string; onClick: => void }` | none | One action, an outline neutral button. The click runs `onClick`, then closes the message. A message with an action never closes by itself. |
| `duration` | `number` | the provider `duration` | Milliseconds on screen for this message. Ignored, with a development warning, when the tone is `danger` or the message has an `action`. |
| `id` | `string` | made for you | A message with the same id that is still shown or waiting is not added twice. |

There is no `update()` in v0.1: a running status belongs to the button (`loading`), and a toast carries only the result. `title` and `description` are text, not JSX, so the message stays short and is read aloud whole.

## Accessibility

- **Elements.** `section[aria-label]` (a `region` landmark) holding `ol[aria-live="polite"]` holding one `li` per message. A message has no `role="status"`, `role="alert"`, or `role="dialog"`. The tone icon is `aria-hidden`.
- **Live region.** The `ol` is rendered, not hidden, from the first render, so the first message is announced. Every tone is `polite`: a toast never interrupts the sentence being read. An error that needs action now belongs in the field or the dialog, where `role="alert"` is used. A `danger` message does not close by itself, so it is not missed.
- **Focus.** Focus never moves to a toast when it appears.
- **Keyboard.** The toaster is the last child of `<body>`, so Tab reaches a message after the last control of the page. Tab goes to the action and the close button. Enter or Space runs them. Escape closes the message that holds focus. There is no shortcut key in v0.1, so every toast action must also exist somewhere else.
- **Focus after closing.** Focus goes to the close button of the next (newer) message, else the previous one, else the element that was focused before the reader entered the toaster, else it stays on `<body>`.
- **Name.** The region is named from `label`. The close button is named from `closeLabel`. The action is named by its text.
- **Time.** Messages that close by themselves stay 8000ms by default, stop while the pointer or focus is on the toaster or the tab is hidden, and go on with the time that is left. Messages that need a response never close by themselves.
- **Contrast.** Measured in both themes from the real cascade: title text at 4.5:1 or more, the line, the tone icon, and the focus ring at 3:1 or more. the release checks measured them.
- **Touch targets.** The close button is 40px square and the action is 40px high. The empty area of the toaster does not catch clicks.
- **Motion.** A message fades in and moves up 8px over 200ms. It closes at once. Under `prefers-reduced-motion: reduce` there is no transition, and the time on screen does not change. In forced colors mode the line and the icon use system colors, and the tone is read from the title.
- **Not checked yet.** A real screen reader (NVDA with Chrome, VoiceOver with Safari): how a new `li` is read, and whether the button labels are read too. If it is too noisy, a separate hidden announcer with only the title and description is the planned alternative. Firefox and Safari: `@starting-style` on inserted elements, `dialog:modal`, and the `lh` unit. Tested in Chrome so far.
