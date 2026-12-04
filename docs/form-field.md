# FormField

TextField, TextAreaField, SelectField and CheckboxField: a field with a visible label, help text, and an error message, as plain CSS classes or React components.

A field is one thing the visitor fills in or chooses: a label, optional help text, an optional error message, and the control. This page covers four components: `TextField` (one line), `TextAreaField` (several lines), `SelectField` (one choice from a list), and `CheckboxField` (one yes or no, or one checklist item). They use the native `<input>`, `<textarea>`, and `<select>` elements, so the keyboard, screen readers, and phone keyboards work without extra code.

The examples below are placeholders. Their text is sample text, not real content.

## Which one to use

| Use | For | Not for |
| --- | --- | --- |
| `TextField` | One line: a name, an email, a URL, a short number, a search word. | Text longer than one sentence. Use `TextAreaField`. |
| `TextAreaField` | Notes, a description, anything of several lines. | One word or one number. Use `TextField`. |
| `SelectField` | One choice from a fixed list of about 4 to 15 options. | Two or three options that are better all visible (radio buttons are not built yet). Several choices: use a column of `CheckboxField`. A long list that needs searching: not in v0.1. |
| `CheckboxField` | One yes or no statement (consent), or one checklist item. Stack several with `Stack`. | A switch that acts at once with no save button. Choosing one of several: use `SelectField`. |
| Plain text | Data the visitor cannot change. | A `readonly` field. Show it as text. |

## Anatomy

Every field has the same order: label, help text, error message, then the control. Help and error are read before the visitor types, and a phone keyboard or a select menu does not cover them.

- **Label.** Required and always visible, in sentence case, with no colon at the end. `hideLabel` hides it visually (it stays the accessible name), only for a search box whose purpose is clear from its place.
- **Required marker.** With `required`, a small muted word ("required" by default) is added inside the label. It is hidden from screen readers, because the native `required` attribute already announces it. Change the word with `requiredText`, or use an empty string for no visible marker.
- **Help text.** One or two sentences about the format or the purpose. It does not replace the label, and a placeholder is not help.
- **Error message.** Appears only when you pass `error`. It has a small alert icon and text that says how to fix the problem: "Write the full address, for example name@example.com", not "Invalid input". The icon and the text always appear together, because color alone is not a status.
- **Control.** The line, the corners, and the focus ring belong to a wrapper around the control. The background is transparent, so the ink follows the surface the field sits on (page, plate, or card).

**Example: A text field with help**

```tsx
<TextField
  label="Email"
  type="email"
  autoComplete="email"
  help="Sample help text: one short sentence about the format."
  required
/>
```

**Example: A field with an error**

```tsx
<TextField
  label="Email"
  type="email"
  defaultValue="sample"
  error="Write the full address, for example name@example.com"
  required
/>
```

**Example: The other three**

```tsx
<Stack gap={4}>
  <TextAreaField label="Notes" rows={4} help="Sample help text." />
  <SelectField label="Category" placeholder="Choose one">
    <option>Sample option A</option>
    <option>Sample option B</option>
  </SelectField>
  <Stack gap={3}>
    <CheckboxField label="Sample checklist item one" help="Sample help text." />
    <CheckboxField label="Sample checklist item two" defaultChecked />
  </Stack>
</Stack>
```

## Size

By default the field follows the type context: 48px tall with 18px text on an editorial page, 40px tall with 15px text in a product screen. Set `size="md"` or `size="sm"` to lock it. A checkbox box is 24px (`md`) or 20px (`sm`), and its click area stays 24 by 24px, plus the whole label row.

## States

States come from native attributes, not from classes or extra props.

- **Focus.** The wrapper of the control gets a solid ring with the ripple of the focus effect.
- **Disabled.** Pass `disabled`. It is not a tab stop and is exempt from the contrast rules.
- **Read-only.** `readOnly` works on `TextField` and `TextAreaField`. It stays a tab stop. For data that never changes, show plain text instead.
- **Invalid.** Only the `error` prop makes a field invalid. It sets `aria-invalid="true"` and shows the message. There is no `invalid` prop without a message, because an invalid field must say why.
- **Checked.** A checked checkbox shows a filled box with a check icon.

### The ring appears on click in text fields

When you click a text field with the mouse, the ring and the ripple appear. This is not a bug. It is the `:focus-visible` behavior of the browser: for text input the browser shows focus on click as well as on Tab, because the visitor is about to type (decision 0045). On buttons and links a mouse click does not show the ring.

### Reduced motion and forced colors

Under `prefers-reduced-motion: reduce`, the line transition and the ripple stop, and the solid ring stays. In forced colors mode the system colors are used.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Give every field a visible label. | Use a placeholder as the label, or hide the label to save space (the one exception is `hideLabel` in a search box). |
| Write an error that says how to fix it: "Write the full address". | Write "Invalid input", or show color alone. |
| Use the right `type` and `autoComplete` on `TextField`, so phone keyboards and autofill help. | Use `type="text"` for everything. |
| Pass `error` after the visitor submits, then move focus to the first invalid field. | Show an error on every keystroke. |
| Space fields with a `Stack` around them. | Add a margin to a field. |
| Stack several `CheckboxField` for several choices. | Use `multiple` on `SelectField`. It is a type error. |
| Let the field take the ink of its surface. | Set a color, a background, or a border with `className` or `style`. |
| Use the `ref` to call `focus()` after an error: it points to the control. | Look for the control by its class. |

## Install and use

Load `form-field.css` after `icon.css`. The field uses the icons chevron-down, check, and circle-alert from the icon set, and the focus ripple from `tokens.css`.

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
<link rel="stylesheet" href="css/form-field.css">

<!-- A text field, required, with help and an error -->
<div class="ivn-field">
  <label class="ivn-field-label" for="email">Email<span class="ivn-field-marker" aria-hidden="true">required</span></label>
  <p class="ivn-field-help" id="email-help">Sample help text.</p>
  <p class="ivn-field-error" id="email-error">
    <!-- paste circle-alert.svg from @ivn/foundations/icons/svg, with class="ivn-icon" aria-hidden="true" focusable="false" -->
    <span>Write the full address, for example name@example.com</span>
  </p>
  <div class="ivn-field-control ivn-focus-ripple-within">
    <input class="ivn-field-input" id="email" type="email" required aria-invalid="true" aria-describedby="email-help email-error">
  </div>
</div>

<!-- A select: the same shell, plus the chevron icon -->
<div class="ivn-field">
  <label class="ivn-field-label" for="category">Category</label>
  <div class="ivn-field-control ivn-focus-ripple-within">
    <select class="ivn-field-input" id="category"><option value="">Choose one</option><option>Sample option A</option></select>
    <!-- chevron-down.svg with class="ivn-icon ivn-field-chevron" aria-hidden="true" focusable="false" -->
  </div>
</div>

<!-- A checkbox -->
<div class="ivn-check">
  <label class="ivn-check-row ivn-focus-ripple-within" for="item1">
    <span class="ivn-check-box">
      <input class="ivn-check-input" id="item1" type="checkbox" aria-describedby="item1-help">
      <!-- check.svg with class="ivn-icon ivn-check-mark" aria-hidden="true" focusable="false" -->
    </span>
    <span class="ivn-check-label">Sample checklist item</span>
  </label>
  <p class="ivn-field-help" id="item1-help">Sample help text.</p>
</div>
```

For a textarea, use `<textarea class="ivn-field-input" rows="4">` in the same wrapper. Put `data-size="md"` or `data-size="sm"` on `.ivn-field` or `.ivn-check` to lock the size. Conditions come from native attributes: `disabled`, `readonly`, `required`, `aria-invalid="true"`, and `:checked`. Link help and error to the control yourself with `aria-describedby`, in the order they appear.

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
import { TextField, TextAreaField, SelectField, CheckboxField, Stack } from '@ivn/foundations';

export function SampleForm({ emailError }: { emailError?: string }) {
  return (
    <Stack gap={4}>
      <TextField label="Email" type="email" autoComplete="email" required help="Sample help text." error={emailError} />
      <TextAreaField label="Notes" rows={4} />
      <SelectField label="Category" placeholder="Choose one">
        <option>Sample option A</option>
      </SelectField>
      <CheckboxField label="Sample checklist item" />
    </Stack>
  );
}
```

The fields have no state of their own and only one hook, `useId()`, so they work in server components. An `onChange` handler needs a client component (`'use client'`), as with any native element. A field does not validate. It shows the `error` you give it. Use `<form noValidate>`, validate on submit, and move focus to the first invalid field.

## API

The types are `FieldBaseProps`, `FieldSize`, `TextFieldProps`, `TextAreaFieldProps`, `SelectFieldProps`, and `CheckboxFieldProps`. All are exported from `@ivn/foundations`.

### Props shared by all four

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `ReactNode` | required | The visible label. |
| `help` | `ReactNode` | none | Help text. Gets the id `{id}-help` and is added to `aria-describedby`. |
| `error` | `ReactNode` | none | The error message. When present (not undefined, null, false, or an empty string): shows the message with an alert icon, adds `{id}-error` to `aria-describedby`, and sets `aria-invalid="true"` on the control. |
| `required` | `boolean` | none | The native `required` attribute plus the visible marker. |
| `requiredText` | `string` | `'required'` | The marker text. An empty string shows no marker and the field stays required. |
| `hideLabel` | `boolean` | none | Hides the label visually. It stays the accessible name. Not available on `CheckboxField`. |
| `size` | `FieldSize` | `'responsive'` | `'responsive' \| 'md' \| 'sm'`. Writes `data-size` for `md` and `sm`. |
| `id` | `string` | from `useId()` | The id of the control. The help and error ids are made from it. |
| `className` | `string` | none | Extra class on the root, merged. Layout only. |
| `ref` | `Ref` | none | Forwarded to the control (`HTMLInputElement`, `HTMLTextAreaElement`, or `HTMLSelectElement`). |

Your own `aria-describedby` is merged after the help and error ids. `aria-invalid` cannot be passed: use `error`.

### Props for each component

| Component | Own props | Other attributes |
| --- | --- | --- |
| `TextField` | `type`: `'text' \| 'email' \| 'url' \| 'tel' \| 'password' \| 'search' \| 'number'`, default `'text'` | The other `<input>` attributes (`value`, `defaultValue`, `onChange`, `placeholder`, `autoComplete`, `inputMode`, `readOnly`, `disabled`, `name`). Types such as `checkbox`, `radio`, `file`, and `date` are not allowed. |
| `TextAreaField` | `rows`: number, default `4` | The other `<textarea>` attributes. |
| `SelectField` | `children`: the `<option>` and `<optgroup>` elements (required). `placeholder`: text of a first empty option, none by default. | The other `<select>` attributes. `multiple` is a type error. `readOnly` is not available. |
| `CheckboxField` | `label` is the text of the item. | `checked`, `defaultChecked`, `onChange`, `name`, `value`, `disabled`. `type`, `readOnly`, and `placeholder` are not available. |

## Accessibility

- **Elements.** Native `<input>`, `<textarea>`, `<select>`, and `<input type="checkbox">`. No extra `role`, no custom select.
- **Label.** Linked with `for` and `id`. In `CheckboxField` the `<label>` also wraps the input, and a click on the text checks the box.
- **Help and error.** Linked with `aria-describedby`, in the order they appear on screen. The error is not a live region: it appears after submit, and moving focus to the first invalid field makes the screen reader read the name, "invalid", and the description. A placeholder is neither a label nor a description.
- **Invalid.** `aria-invalid="true"` appears only when `error` is set. Without an error the attribute is not written at all (not `"false"`).
- **Required.** The native attribute announces it. The visible marker is `aria-hidden`.
- **Keyboard.** One tab stop per control, in source order. In a select, Alt+Down, Space, or Enter opens the native menu. In a checkbox, Space checks. A `readonly` field is a tab stop. A `disabled` field is not.
- **Icons.** The alert, chevron, and check icons are hidden from assistive technology.
- **Contrast.** Measured in both themes: label, help, error, marker, and text at 4.5:1 or more, and the line of the control, the box, the filled check, and the ring at 3:1 or more. the release checks measured them from the real cascade. Disabled fields are exempt.
- **Touch target.** The controls are 40 or 48px tall and as wide as their container. The checkbox area is 24 by 24px plus the whole label row.
- **Not checked yet.** Firefox and Safari, and the iOS zoom guard on a real phone. Tested in Chrome so far.
