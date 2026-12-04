# Accessibility

The Floor every page must meet, why contrast is measured from the real CSS cascade, contrast ratios per surface and theme, and keyboard behavior per component.

Accessibility in IVN Foundations is a floor, not a goal. Every rule below holds in both themes, and no decision can lower it.

## The Floor

- **Contrast** meets WCAG 2.2 AA in both themes. Text needs 4.5:1. Large text and UI signs need 3:1.
- **Focus** is always visible.
- **Keyboard**: everything works without a mouse.
- **Touch targets** are at least 24px.
- **Reduced motion**: `prefers-reduced-motion` is respected. Motion turns off, and content stays visible.
- **Phone layout** does not break.
- **No invented data**: examples use obvious sample text or `[needs confirmation]`.

## Why contrast is measured from the cascade

A token value on paper says little. What a reader sees is the final color after the cascade: the theme, the surface, and every rule that wins. A pair can pass in a table and fail on the page.

So the checks read the computed colors in a real browser, in Night and in Marble. Ink from one surface is never used on another. Gold on a Night card (Sand) is 1.43:1 and fails, so a card has its own ink.

When a pair fails, the token is fixed. The target is never lowered.

## Contrast per surface and theme

These are the main text pairs. Each ratio is truncated to two decimals, never rounded up. The target for every row is 4.5:1.

| Surface | Ink | Night | Marble |
| --- | --- | --- | --- |
| `page` | `fg` | 17.43 | 15.96 |
| `page` | `muted-fg` | 12.23 | 7.15 |
| `page` | `link` | 8.54 | 5.27 |
| `plate` | `fg` | 15.96 | 11.19 |
| `plate` | `muted-fg` | 11.19 | 8.40 |
| `plate` | `link` | 7.82 | 5.03 |
| `card` | `fg` | 11.19 | 6.41 |
| `card` | `muted-fg` | 8.40 | 5.22 |
| `card` | `link` | 5.03 | 4.83 |

The tightest margin is Marble `card` `link` at 4.83. The full list covers every ink, hover, ring, input, status, chart, and ornament pair. The release checks measured all of them, in both themes, from the real cascade.

## Keyboard behavior

Tab order follows source order everywhere. Nothing changes the visual order of focus.

| Component | Behavior |
| --- | --- |
| [Theme switch](theme.md) | Tab enters at Night, then Marble. Enter or Space chooses. No arrow keys. |
| [Button](button.md) | One tab stop. Enter or Space runs a button. Enter opens a link. A disabled button is skipped. |
| [Form field](form-field.md) | One tab stop per control. Space checks a checkbox. Alt+Down, Space, or Enter opens a select. |
| [Tabs](tabs.md) | Tab enters on the selected tab, then goes to its panel. Left and right arrows select the next or previous tab. Home and End select the first and last. |
| [Disclosure](disclosure.md) | Tab reaches the summary. Enter or Space opens and closes it. |
| [Dialog](dialog.md) | Focus stays inside. Escape closes it. Focus starts on the cancel action or the close button. |
| [Toast](toast.md) | Tab reaches a message after the last control of the page. Escape closes the message that holds focus. |
| [Table](table.md) | The scroller is a tab stop. Left and right arrows scroll it. |
| [Code block](code-block.md) | Tab goes to the copy button, then to the scroller. Left and right arrows scroll the code. |
| [Page frame](page-frame.md) | The skip link comes first. Below 960px, the menu button opens a panel. Escape closes it and returns focus to the button. |
| [Clickable surface](surface.md) | One tab stop: the link in the title. Enter opens it. |

Layout, Split, Divider, Logo (without a link), and icons take no focus.

## What stays with you

- Write a label for every field. A placeholder is not a label.
- Give each `<nav>` a short, different name.
- Pair a status color with an icon and a word.
- Write link text that makes sense alone.

Tested in Chrome so far. Firefox, Safari, and real screen readers (NVDA, VoiceOver) are not checked yet.
