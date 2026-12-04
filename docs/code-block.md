# CodeBlock and Kbd

A block of code or commands in one colour with an optional copy button, and a mark for a keyboard key in a sentence.

`CodeBlock` shows several lines of code or commands, in one colour, exactly as they must be typed, with an optional copy button. `Kbd` marks a keyboard key inside a sentence, such as "press Ctrl+K".

The examples below are placeholders. Their text is sample text, not real commands for a real project.

## When to use it

| Use | For | Not for |
| --- | --- | --- |
| `CodeBlock` | Several lines of code or commands to read or copy. | A word or a prop name in a sentence. |
| `Code` | Short code inside a sentence. | Several lines. |
| `Table` | Data in columns, such as tokens with their values. | Code. |
| `Text` or `Prose` | Quotes and output that is not code. | Code. |
| `Kbd` | A keyboard key in a sentence. | The name of an on-screen button ("Save"). Write it as plain text. |

Not in v0.1: syntax highlighting, diff colours, line numbers, line highlights, and a maximum height with vertical scroll.

## Anatomy

- **Wrapper.** `.ivn-code-block` is a grid. The wrapper, not the children, sets the gap.
- **Bar.** `.ivn-code-block-bar` exists when there is a title or a copy button. The title is on the left and the button is on the right.
- **Title.** A muted `Label`. Use a file name or a context, such as "Terminal" or "package.json".
- **Copy button.** A small ghost button. It has three states in one cell (copy, copied, could not copy), so its width never changes.
- **Frame.** `pre.ivn-code-block-pre` draws the background, the line, and the focus ripple. It does not scroll.
- **Scroller.** The `code` inside the `pre` scrolls sideways and takes the solid focus ring.

**Example: Block with a title and a copy button**

```tsx
<CodeBlock title="Terminal">{'npm install example-package\nnpm run example-command'}</CodeBlock>
```

**Example: Compact block without a copy button**

```css
<CodeBlock language="css" copy={false} size="sm">{'.example {\n  color: inherit;\n}'}</CodeBlock>
```

**Example: Output that folds (wrap)**

```tsx
<CodeBlock title="Output" wrap copy={false}>{'Sample output line that is long enough to fold at the edge of the block instead of scrolling sideways.'}</CodeBlock>
```

**Example: Kbd in a sentence**

```tsx
<p>Press <Kbd>Esc</Kbd> to close. Press <Kbd keys={['Ctrl', 'K']} /> to search.</p>
```

## No syntax highlighting in v0.1

There is one colour only (`color.foreground` on `color.accent`). The `language` prop is metadata: it writes `data-language` on the `<pre>` and does nothing else. Do not colour code by hand, with a hex value, `span style`, or a status class. Highlighting at build time is judged again in P2.

## The copy button

- It is on by default (`copy`). It copies `children` without the newlines at the end, so a command pasted into a terminal does not run by itself.
- After a click it shows "Copied" with a check icon for 2 seconds. If the browser cannot copy, it shows "Couldn't copy" for 2 seconds. A screen reader hears the same text (`role="status"`).
- The button stays enabled when copying is not supported. It tells the truth instead of staying silent.
- It needs JavaScript. When scripting is off (`@media (scripting: none)`) the button is hidden and the code is still readable.
- With a `title`, the button is described by the title, so several "Copy" buttons on one page can be told apart.
- Change the three texts with `copyLabels`. There is no default in Indonesian.
- Use `copy={false}` for output that nobody will paste.

## Size

By default the block follows the type context: 16px code with 16px padding on an editorial page, 14px with 12px padding in a product screen. Set `size="md"` or `size="sm"` to lock it. The line height is 1.6. The corners are 4px with a hairline.

`Kbd` is 0.9em of the text around it, with a hairline in `color.input`, no background, and padding of `space.1` at the sides. It does not fold inside; the sentence folds between keys.

## States

- **Default.** `color.accent` background, `color.border` hairline, `color.foreground` text.
- **Hover.** None on the block and on `Kbd`. The copy button keeps the ghost hover.
- **Focus.** The scroller shows a solid ring (2px, 3px offset) and the frame draws the focus ripple. The copy button has the full ring and ripple of the button.
- **Copy button.** `data-copy-state` is `idle`, `done`, or `error`. The colour stays neutral, also on error (it is a short notice, not a form error).
- **Not applicable.** No disabled, loading, or status-tone block.

Under `prefers-reduced-motion: reduce` the ripple is off and the solid ring stays. In forced colors mode the lines use `CanvasText` and the ring uses `Highlight`.

## Responsive

The block is as wide as its column, with no maximum width, because code does not follow the reading width. A long line scrolls inside the block and the page never moves. On a 390px phone the scroller is 356px wide, about 34 characters of 16px code. A `wrap` block folds and does not scroll. A long title folds and the button stays at the end of the bar.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Use `title="Terminal"` for commands, so it is clear where to type them. | Use `CodeBlock` for one word or a prop name. Use `Code`. |
| Use a file name as `title` for a piece of a file. | Colour code by hand, or expect `language` to highlight it. |
| Use `wrap` with `copy={false}` for long terminal output. | Use `wrap` for source code. Folding breaks the indentation. |
| Use `Kbd keys={['Ctrl', 'K']}` for a combination, so every key has its own line. | Put a button, a link, or any control inside the `pre`. Controls belong in the bar. |
| Write code that runs as it is, or mark it as an example (`example.com`, `[needs confirmation]`). | Use `Kbd` for on-screen names such as "Save", or as a tag. |
| Write `<code tabindex="0">` inside `pre` in hand-written HTML. | Add shadows, gradients, or a three-dot terminal window. |

## Install and use

Load `code-block.css` after `icon.css`.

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
import '@ivn/foundations/code-block.css';
import { CodeBlock, Kbd } from '@ivn/foundations';

export function SampleSnippet() {
  return (
    <>
      <CodeBlock title="Terminal">{'npm install example-package'}</CodeBlock>
      <p>
        Press <Kbd keys={['Ctrl', 'K']} /> to search.
      </p>
    </>
  );
}
```

`CodeBlock` and `Kbd` have no `'use client'`, so they work in a server component. Only the copy button inside `CodeBlock` is a client component, and it is not exported.

### Plain CSS

```html
<div class="ivn-code-block">
  <div class="ivn-code-block-bar">
    <span class="ivn-label ivn-code-block-title" data-tone="muted" id="cb1-title">Terminal</span>
  </div>
  <pre class="ivn-code-block-pre"><code tabindex="0">npm install example-package</code></pre>
</div>

<p>Press <kbd class="ivn-kbd"><kbd class="ivn-kbd">Ctrl</kbd>+<kbd class="ivn-kbd">K</kbd></kbd>.</p>
```

The copy button needs your own script. Its full markup is in the comment at the top of `code-block.css`.

### Hand-written HTML needs `tabindex="0"`

In hand-written HTML, always write `<code tabindex="0">` inside the `pre`, both in `.ivn-code-block-pre` and in `Prose`. Safari may not make a scrolling area focusable by itself, so a long line could not be moved with the keyboard. The one exception is a `wrap` block, which does not scroll and has no `tabindex`.

```html
<article class="ivn-prose">
  <pre><code tabindex="0">npm install example-package</code></pre>
</article>
```

A plain Markdown `pre > code` from a tool, where you cannot set attributes, is still supported and looks the same. Chrome focuses it when it overflows. Firefox and Safari are not checked yet.

## API

The types are `CodeBlockProps`, `CodeBlockSize` (`'md' | 'sm'`), `KbdProps`, and `CodeBlockCopyLabels`. All are exported from `@ivn/foundations`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `children` | `string` | required | The raw code, shown exactly as given. |
| `title` | `ReactNode` | none | The bar text. It also describes the copy button. |
| `language` | `string` | none | Metadata only. Writes `data-language` on the `<pre>`. No highlighting. |
| `copy` | `boolean` | `true` | Shows the copy button. Hidden when JavaScript is off. |
| `wrap` | `boolean` | `false` | Folds long lines. The code then has no Tab stop. For output, not for source code. |
| `size` | `CodeBlockSize` | none | `'md' \| 'sm'`. Writes `data-size`. Without it the size follows the nearest `data-type-context`. |
| `copyLabels` | `CodeBlockCopyLabels` | see meaning | `{ copy?, copied?, failed? }`. Defaults: `'Copy'`, `'Copied'`, `"Couldn't copy"`. |
| `className` | `string` | none | Extra class on the wrapper. |
| `ref` | `Ref<HTMLDivElement>` | none | Forwarded to the wrapper. |

Other attributes of `<div>` pass through to the wrapper, except `children` and `title`, which have their own types.

### Kbd props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `children` | `ReactNode` | one of two | One key, for example `Esc`. Do not use it together with `keys`. |
| `keys` | `string[]` | one of two | A combination, for example `['Ctrl', 'K']`. Each key is its own `<kbd>`, joined by `+` with no spaces. |
| `className` | `string` | none | Extra class on the outer `<kbd>`. |
| `ref` | `Ref<HTMLElement>` | none | Forwarded to the outer `<kbd>`. |

## Accessibility

- **Elements.** A `div` wrapper with a native `pre` and `code`. The scroller has no `role="region"` and no name, so many blocks on one page do not become many landmarks. The copy button is a `<button type="button">`. `Kbd` is a native `<kbd>`, nested for combinations.
- **Keyboard.** Tab goes to the copy button, then to the scroller. The left and right arrows move the code sideways. Enter or Space on the button copies. A `wrap` block has no Tab stop.
- **Name.** The button name is its visible text ("Copy"). With a `title`, `aria-describedby` points to it. The status text is announced politely and cleared after 2 seconds. Icons are hidden from screen readers.
- **Contrast.** Measured from the real cascade in both themes, on the page, on a plate, and on a card. Code text, the scroller ring, and the `Kbd` line pass 4.5:1 or 3:1 as needed. On a Marble card the block turns dark (`stone-shade`) with light text. That is correct, not a bug. the release checks measured it.
- **Touch target.** The copy button is 40px tall. The scroller is as wide as the block. `Kbd` is not a control.
- **Not checked yet.** Firefox and Safari (the `:has()` ripple, `@media (scripting)`, and focus of a plain Markdown block). Tested in Chrome so far.
