# Dialog

A modal dialog that asks for one decision or one short form and holds the rest of the page until the reader answers, built on the native dialog element.

A dialog asks for one decision or one short form and holds the rest of the page until the reader answers. It is the native `<dialog>` element opened with `showModal()`, so the browser makes the page behind it inert and handles Escape and focus.

The examples below are placeholders. Their text is sample text, not real content.

## When to use it

| Use | For | Not for |
| --- | --- | --- |
| `Dialog` | A decision that must be answered before the reader goes on: a confirmation, a confirmation of something destructive, or a short form of one to five fields that comes from one action. | Anything the reader can ignore. |
| `Toast` | A status message the reader may ignore, after an action. | A decision, or an error from an action inside a dialog. Keep that error in the dialog. |
| Plain page | A long or multi-step form. | A short form. Use `Dialog`. |
| Direct action with an "Undo" message | An action that can be undone afterwards: run it at once. | An action that cannot be undone. Use `Dialog`. |
| `Disclosure` or a panel in the page | Content read while looking at the page: help, a map legend. | A decision. A disclosure does not hold the flow. |
| Popover (PageFrame menu) | A navigation menu. | A form or a decision. |

Dialog inside a dialog is not supported in v0.1. Change the content of the same dialog, or use a page. There is also no non-modal dialog and no bottom sheet.

## Anatomy

- **Box.** A `plate` surface with a 1px `ornament` line and 4px corners. No shadow, no blur, no gradient. It is as wide as `size` allows, and never wider than the screen minus the gutter on both sides.
- **Backdrop.** The page background of the theme at 85% opacity, so the page fades back. There is no black scrim.
- **Header.** The title (a heading) and a ghost close button. The first line of the title lines up with the centre of the button.
- **Description.** One short sentence under the title, such as the consequence of the action.
- **Content.** Anything between the header and the footer: text, a field, a form.
- **Footer.** The actions, left aligned, with the main action first and Cancel after it. On a phone the buttons stack at full width, main action on top.
- **Scroll.** The whole dialog scrolls when it is taller than the screen, header and footer included. Nothing sticks. Content that needs a lot of scrolling belongs on a page.

### Example

This opens a confirmation dialog. The dialog takes the theme of the page.

```tsx
<Dialog>
  <DialogTrigger variant="solid">Publish sample map</DialogTrigger>
  <DialogContent
    size="sm"
    title="Publish this sample map?"
    description="Everyone on the sample team will see the sample map."
  >
    <DialogFooter>
      <DialogClose variant="solid">Publish map</DialogClose>
      <DialogClose variant="ghost">Cancel</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

Press Esc, the close button, or Cancel to close it. A click on the backdrop does nothing, on purpose. Tab moves around inside the dialog and never reaches the page behind it.

## Sizes

| `size` | Maximum width | Use for |
| --- | --- | --- |
| `sm` | 400px | A confirmation: one question, one or two sentences, two actions. |
| `md` (default) | 560px | A short form or some detail. |
| `lg` | 720px | A longer form or a small table. |

On a phone the dialog is the screen width minus the gutter on each side (16px at 390px). Padding is 24px below 960px and 32px from 960px. Use `sm` for confirmations, and go up only when the content is really wider.

## Variants and tones

Dialog has no `variant` and no `tone` in v0.1 (decision 0055). The meaning, ordinary or dangerous, comes from the title, the sentence about the consequence, and the buttons in the footer.

| Kind | Main action | Cancel | First focus |
| --- | --- | --- | --- |
| Ordinary confirmation | `solid` | `ghost` | The main action, or the close button (default). |
| Dangerous confirmation | `outline` with `tone="danger"`, a verb and its object ("Delete project") | `ghost` | Cancel, through `initialFocusRef`. |
| Form | `solid` submit | `ghost` | The first field, through `initialFocusRef`. |
| Information or long text | `solid` "I understand", or no footer | none | The close button (default). |

There is no filled danger button (decision 0056, which closes the plan from decision 0038). A filled garnet would be the loudest area in a system with one accent. A dangerous dialog has no solid button at all, and that is correct: the rule is at most one solid button per dialog.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Write the title as a question or a task that names its object ("Delete this project?") and the main action as the same verb and object ("Delete project"). | Label the main action "Yes", "OK", or "Continue". |
| For a dangerous action, use `outline` with `tone="danger"`, a ghost Cancel, `initialFocusRef` on Cancel, and a true sentence about the consequence. | Use a `solid` button for a dangerous action, or two `solid` buttons in one dialog. |
| Keep the dialog open while an async action runs (`loading` on the button), close it on success, and show the error inside it on failure. | Close the dialog first and report the failure somewhere else. |
| Focus the first field of a form dialog, and wrap the fields and the footer in one form. | Remove the close button. A touch screen has no Escape. |
| Use `sm` for confirmations and go up only when the content is wider. | Close the dialog on a click on the backdrop, or add a blur, a shadow, or a gradient. |
| Open a dialog only from something the reader did. | Open a dialog on page load, after a delay, or for a promotion. |
| Render the dialog outside any themed section (the React component does this for you). | Add `role="dialog"`, `aria-modal`, or your own focus trap to the native element. |

## Install and use

Load `dialog.css` after `button.css` and `icon.css`. The close button and the field error need both.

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
import '@ivn/foundations/form-field.css';
import '@ivn/foundations/dialog.css';
import { Dialog, DialogTrigger, DialogContent, DialogFooter, DialogClose } from '@ivn/foundations';

export function SampleConfirm() {
  return (
    <Dialog>
      <DialogTrigger variant="solid">Publish sample map</DialogTrigger>
      <DialogContent
        size="sm"
        title="Publish this sample map?"
        description="Everyone on the sample team will see the sample map."
        closeLabel="Close"
      >
        <DialogFooter>
          <DialogClose variant="solid">Publish map</DialogClose>
          <DialogClose variant="ghost">Cancel</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

All five parts come from `@ivn/foundations`. They are client components (`'use client'` inside the package), so you can use them from a server component as long as you pass no function props. `DialogContent` renders nothing on the server. After mount it renders through a portal into `document.body`, so the dialog follows the theme of `<html>`, not the theme of the section where the trigger sits.

`closeLabel` is the label of the close button, and its default is `"Close"`. Write it in the language of your product. A product in Bahasa Indonesia writes `closeLabel="Close"`.

### A dangerous confirmation

Cancel gets the first focus, so a quick Enter does not delete anything.

```tsx
'use client';
import { useRef } from 'react';
import { Dialog, DialogTrigger, DialogContent, DialogFooter, DialogClose } from '@ivn/foundations';

export function SampleDelete({ onDelete }: { onDelete: => void }) {
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <Dialog>
      <DialogTrigger tone="danger">Delete sample project…</DialogTrigger>
      <DialogContent
        size="sm"
        title="Delete this sample project?"
        description="The sample project and all its layers will be deleted. This cannot be undone."
        closeLabel="Close"
        initialFocusRef={cancel}
      >
        <DialogFooter>
          <DialogClose tone="danger" onClick={onDelete}>Delete project</DialogClose>
          <DialogClose ref={cancel} variant="ghost">Batal</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

`tone="danger"` with no `variant` is an outline button. The types reject `variant="solid"` with `tone="danger"`.

### Controlled mode and an async action

With `open`, your state decides. `onOpenChange` must really change that state, or the dialog and your page disagree.

`onOpenChange` runs when the trigger opens the dialog (with `true`) and once when the dialog closes by Escape, the close button, `DialogClose`, or a `<form method="dialog">` submit (with `false`). When you close the dialog yourself with `open={false}`, the dialog closes and `onOpenChange` is not called.

This example keeps the dialog open while the save runs, closes it on success, and shows the error inside it on failure. The error has no component of its own: it is a `p.ivn-field-error` with `role="alert"` and a `CircleAlertIcon`, right above the footer.

```tsx
'use client';
import { useRef, useState } from 'react';
import { Button, Dialog, DialogTrigger, DialogContent, DialogFooter, DialogClose, TextField } from '@ivn/foundations';
import { CircleAlertIcon } from '@ivn/foundations/icons';

export function SampleRename({ save }: { save: (name: string) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFailed(false);
    try {
      await save(field.current?.value ?? '');
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>Rename sample</DialogTrigger>
      <DialogContent title="Rename sample layer" closeLabel="Close" initialFocusRef={field}>
        <form className="ivn-stack" data-gap="6" onSubmit={submit}>
          <TextField ref={field} label="Layer name" defaultValue="Sample layer" />
          {failed ? (
            <p className="ivn-field-error" role="alert">
              <CircleAlertIcon />
              <span>Sample error message: the name was not saved, try again.</span>
            </p>
          ) : null}
          <DialogFooter>
            <Button type="submit" variant="solid" loading={busy}>Save</Button>
            <DialogClose variant="ghost">Batal</DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

While `loading` is on, the button stays focusable and the close button, Cancel, and Escape still work. Closing the dialog does not cancel your request unless you cancel it.

### Focus after closing

The browser returns focus to the element that was focused before the dialog opened, which is the trigger. If the trigger is gone after the action (a row you deleted), pass `returnFocusRef` with another element, such as the heading of the list (give it `tabIndex={-1}`). It is focused after the dialog closes, if it is still in the page.

### Plain CSS

```html
<link rel="stylesheet" href="css/button.css">
<link rel="stylesheet" href="css/icon.css">
<link rel="stylesheet" href="css/dialog.css">

<button class="ivn-button ivn-focus-ripple" type="button" data-tone="danger"
        commandfor="delete-sample" command="show-modal">Delete sample project…</button>

<!-- Put the dialog outside any themed section (a child of <body> or <main>). -->
<dialog class="ivn-dialog" id="delete-sample" data-surface="plate" data-type-context="product" data-size="sm"
        aria-labelledby="delete-sample-title" aria-describedby="delete-sample-desc">
  <div class="ivn-dialog-header">
    <h2 class="ivn-heading ivn-dialog-title" data-size="3" id="delete-sample-title">Delete this sample project?</h2>
    <button class="ivn-button ivn-focus-ripple ivn-dialog-close" type="button" data-variant="ghost" data-icon-only
            aria-label="Close" commandfor="delete-sample" command="close">
      <span class="ivn-button-icon" aria-hidden="true">
        <!-- paste x.svg from @ivn/foundations/icons/svg, with class="ivn-icon" -->
      </span>
    </button>
  </div>
  <p class="ivn-text" id="delete-sample-desc">The sample project and all its layers will be deleted. This cannot be undone.</p>
  <div class="ivn-dialog-footer">
    <button class="ivn-button ivn-focus-ripple" type="button" data-tone="danger">Delete project</button>
    <button class="ivn-button ivn-focus-ripple" type="button" data-variant="ghost" autofocus
            commandfor="delete-sample" command="close">Batal</button>
  </div>
</dialog>
```

`data-surface="plate"` and `data-type-context="product"` are required on the dialog. They are not options. Put `data-size="sm"` or `data-size="lg"` for the other sizes (no attribute is `md`). Do not add `role` or `aria-modal`: the native element provides both.

For a form, wrap the fields and the footer in `<form class="ivn-stack" data-gap="6" method="dialog">`. A submit button then closes the dialog with no script, and its `value` becomes `returnValue`.

The `command` and `commandfor` attributes open and close the dialog with no script. They are checked in Chrome only. Where the browser does not support them, use a small script instead:

```js
const dialog = document.getElementById('delete-sample');
document.querySelector('[commandfor="delete-sample"][command="show-modal"]')
  .addEventListener('click', => dialog.showModal());
dialog.querySelectorAll('[command="close"]')
  .forEach((button) => button.addEventListener('click', => dialog.close()));
```

## API

Exported types: `DialogProps`, `DialogTriggerProps`, `DialogContentProps`, `DialogFooterProps`, `DialogCloseProps`, and `DialogSize` (`'sm' | 'md' | 'lg'`). All come from `@ivn/foundations`.

| Component | Prop | Type | Default | Meaning |
| --- | --- | --- | --- | --- |
| `Dialog` | `open` | `boolean` | none | Controlled mode. Change it from `onOpenChange`. |
| `Dialog` | `onOpenChange` | `(open: boolean) => void` | none | Called with `true` from the trigger and once with `false` when the dialog closes. Not called when `open` changes from outside. |
| `Dialog` | `defaultOpen` | `boolean` | `false` | Open on mount (uncontrolled). Never open a dialog without a reader action. |
| `Dialog` | `children` | `ReactNode` | none | The trigger and the content. `Dialog` renders no element of its own. |
| `DialogTrigger` | Button props | `ButtonProps` without `type` | none | All `Button` props (`variant`, `tone`, `size`, `iconStart`, `ref`, ...). The type is always `button`. Your `onClick` runs first, and `preventDefault()` stops the dialog from opening. |
| `DialogContent` | `title` | `ReactNode` | required | The name of the dialog. Not empty: an empty title warns in development. |
| `DialogContent` | `description` | `ReactNode` | none | One short sentence under the title. It becomes the `aria-describedby`. |
| `DialogContent` | `size` | `DialogSize` | `'md'` | `'sm' \| 'md' \| 'lg'`. Writes `data-size` for `sm` and `lg`. |
| `DialogContent` | `closeLabel` | `string` | `'Close'` | The `aria-label` of the close button. Write it in the language of your product ("Close"). |
| `DialogContent` | `initialFocusRef` | `RefObject<HTMLElement \| null>` | none | Focused right after the dialog opens. Without it the browser focuses the first focusable element, the close button. |
| `DialogContent` | `returnFocusRef` | `RefObject<HTMLElement \| null>` | none | Focused after the dialog closes, when the trigger is gone. |
| `DialogContent` | `className` | `string` | none | Extra class on the `<dialog>`. Layout only. |
| `DialogContent` | `ref` | `Ref<HTMLDialogElement>` | none | Forwarded to the `<dialog>`. |
| `DialogContent` | `children` | `ReactNode` | none | The content between the description and the footer, then `DialogFooter`. |
| `DialogFooter` | `children`, `className` | `ReactNode`, `string` | none | The action row. Main action first, then Cancel. |
| `DialogClose` | Button props | `ButtonProps` without `type` | none | All `Button` props. The click closes the dialog. `preventDefault()` in your `onClick` stops it. |

Other `<dialog>` attributes pass through `DialogContent` (such as `id`, `data-*`, and `onClose`). The types reject `role`, `aria-modal`, `aria-label`, `aria-labelledby`, and `aria-describedby`, because the component owns them.

## Accessibility

- **Elements.** A native `<dialog>` opened with `showModal()`. The browser gives it the dialog role and the modal state. The page behind it is inert and out of the accessibility tree. Add no ARIA, and no focus trap.
- **Name and description.** The title is the name. The description, when you give one, is the description. Keep it to one short sentence. Do not point it at a form or at long content.
- **Keyboard.** Tab and Shift+Tab move through the dialog and never reach the page. Escape closes it. Enter or Space presses a button. Focus starts on `initialFocusRef`, or on the close button when there is none.
- **Focus return.** Focus goes back to the trigger when the dialog closes, and the ring shows if the reader used the keyboard. Use `returnFocusRef` when the trigger is gone.
- **Long content without a control at the top.** Give the dialog `tabindex="-1"` and focus it, so a screen reader starts at the top.
- **Close button.** Always there, with an `aria-label` from `closeLabel`. It is at least 40px square.
- **Backdrop.** A click on the backdrop does not close the dialog. Three ways out are always visible: the close button, Cancel, and Escape.
- **Scroll lock.** The page behind does not scroll while the dialog is open.
- **Contrast.** Measured in both themes from the real cascade: text at 4.5:1 or more, the dialog line, the ring, and the icons at 3:1 or more. The dangerous outline button is garnet on the plate: 6.52:1 in Night, 5.23:1 in Marble. the release checks measured them.
- **Motion.** The dialog fades in and moves up 8px over 200ms. It closes at once. Under `prefers-reduced-motion: reduce` there is no transition. In forced colors mode the line and the buttons use system colors.
- **Not checked yet.** Firefox and Safari: the `command` and `commandfor` attributes, `@starting-style` on the backdrop, and the Safari iOS behaviour when the on-screen keyboard shrinks the screen. Tested in Chrome so far.
