# Typography

Heading, Text, Label, Link, Code, and Prose: the primitives that set every piece of text, as plain CSS classes or React components.

All text on an IVN page passes through one of six primitives. Heading sets titles in Cinzel. Text sets paragraphs and plain interface text in AR One Sans. Label sets form labels, metadata, and kickers. Link and Code set links and inline code. Prose styles plain HTML, such as MDX output, inside it.

## The primitives in both themes

The ladder below shows a kicker, a heading, a lede, a paragraph with a link and inline code, and a caption. Each theme paints its own ink.

**Example: Type ladder**

```html
<hgroup>
  <p class="ivn-label" data-tone="muted">Sample kicker</p>
  <h2 class="ivn-heading" data-size="2">Sample heading</h2>
</hgroup>
<p class="ivn-text" data-size="lede">Sample lede in one or two sentences.</p>
<p class="ivn-text">
  Sample paragraph with a <a class="ivn-link" href="/docs/tokens">link</a>
  and <code class="ivn-code">inline code</code>.
</p>
<p class="ivn-text" data-size="caption">Sample caption.</p>
```

## When to use the type primitives

- Use Heading for every title, from the hero to a small card title. The element carries the meaning, and `size` carries the look.
- Use Text for paragraphs, lede, captions, and plain interface text.
- Use Label for form labels, metadata, and the kicker above a heading.
- Use Link for every text link, and Code for inline code in a sentence.
- Use Prose around long plain HTML that you do not write by hand, such as MDX or output from a generator.

Do not use them for these jobs:

- **Text inside a button.** The button has its own label tokens.
- **Code blocks and keys.** Those arrive with a separate block. Inline `Code` stays for single names in a sentence.
- **Tables.** A table is a separate block. A numeric cell takes `data-numeric="tabular"` from this layer.
- **Spacing between elements outside Prose.** A layout container gives that spacing.
- **Error or success messages in color.** Text has no status tone. Status messages come with the alert and form blocks.
- **A big statistic number.** It needs its own block. Do not style a Heading for it.
- **A logo or wordmark.** The brand has no wordmark.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Choose the element by the document outline (`h1` to `h6`), then choose the look with `size`. Use one `h1` per page. | Skip a level (`h2` then `h4`), or use an `h3` only because its size fits. |
| Write headings in sentence case in the source. Cinzel shows capitals by itself. | Use `text-transform: uppercase`, italic, or a weight outside the tokens on a heading. |
| Put long text from MDX or a generator inside `Prose`, and let the container space it. | Add margins to each paragraph and heading in the generated markup. |
| Use `numeric="tabular"` on elements that hold only numbers: cells, counters, right-aligned lists. | Put `numeric="tabular"` on a paragraph that also has words. The words turn mono too. |
| Use `variant="standalone"` for a link that stands alone ("See all notes"), and the inline link inside a sentence. | Make a list of inline links packed together. The touch targets are too small. |
| Put `data-type-context="product"` on the section of a dense dashboard or tool. | Shrink each text size one by one, or set `font-size` on `<html>` or `<body>`. |
| Set `lang` on `<html>`, and `lang` on a quote or term in another language. | Leave out `lang`. Screen readers pick the wrong voice. |
| Use a hidden soft hyphen (`&shy;`) in a long heading word, as in `Pertanggung&shy;jawaban`. | Rely on automatic hyphenation. The package does not use `hyphens: auto`. |
| Keep the underline on links, and keep the link text meaningful ("Read the token guide"). | Remove the underline, tell links apart by color alone, or write "click here". |
| Use an icon component for arrows. | Type the character `→`. Neither font has it, so it comes from a fallback font. |
| Use `truncate` only on interface text whose full version is available elsewhere. | Truncate prose, headings, form labels, or error messages, and never put a link inside truncated text. |
| Color a whole text through `tone`, or leave it at the default. | Color a single word in a heading with gold or bold. |

## Load order and files

Load `typography.css` after `theme.css`. In the order a page needs them, the boot script comes first, then the stylesheets.

| Order | Import | Contents | Required |
| --- | --- | --- | --- |
| 1 | `themeBootScript` or `theme.global.js` | Sets the theme before the first frame. | Yes, if there is a theme switch |
| 2 | `@ivn/foundations/fonts.css` | Fonts. | Yes |
| 3 | `@ivn/foundations/tokens.css` | Variables for both themes. | Yes |
| 4 | `@ivn/foundations/theme.css` | Paints themes and surfaces. | Yes |
| 5 | `@ivn/foundations/typography.css` | The classes and attributes on this page, the base text style, and the type contexts. | Yes |

`typography.css` has no `@layer`, like the other stylesheets. If you put the stylesheets in a cascade layer, put all of them in the same layer.

The base text style sits on `body`: AR One Sans, no synthesized weights, and lining figures. It does not set `font-size` on `<html>`, so 1rem stays at the 16px of the browser setting. The fluid sizes in the tokens depend on that. Do not set `font-size` on `<html>`.

## Plain HTML

Each primitive is one class. Variants are `data-*` attributes. Nothing else is needed.

```html
<p class="ivn-label" data-tone="muted">Note</p>
<h1 class="ivn-heading" data-size="display">Sample page title</h1>
<p class="ivn-text" data-size="lede">Sample opening in one or two sentences.</p>
<p class="ivn-text">
  A paragraph with a <a class="ivn-link" href="/guide">link</a>
  and <code class="ivn-code">code</code>.
</p>
<p class="ivn-text" data-size="caption">Sample caption.</p>
<label class="ivn-label" for="name">Name</label>
<span class="ivn-text" data-numeric="tabular">12,480</span>
<a class="ivn-link ivn-focus-ripple" data-variant="standalone" href="/notes">
  See all notes
</a>
<article class="ivn-prose">
  <!-- plain h2, p, ul, a, and code elements -->
</article>
<section data-type-context="product">
  <!-- dense dashboard -->
</section>
```

A standalone link needs `ivn-focus-ripple` in plain HTML. The React `Link` adds it for you.

### Classes and attributes

| Attribute | On | Values | Default |
| --- | --- | --- | --- |
| `data-size` | `.ivn-heading` | `display`, `1`, `2`, `3`, `4` | Follows the element: `h1` is 1, `h2` is 2, `h3` is 3, `h4` to `h6` are 4. Other elements are 2. |
| `data-size` | `.ivn-text` | `body`, `lede`, `caption` | `body` |
| `data-tone` | `.ivn-text` | `default`, `muted`, `subtle` | `default`. A caption is `muted` unless you set the tone. |
| `data-tone` | `.ivn-label` | `default`, `muted` | `default` |
| `data-numeric` | `.ivn-text`, `.ivn-label` | `tabular` | None (lining figures of AR One Sans) |
| `data-truncate` | `.ivn-text`, `.ivn-label` | Empty or `1` (one line), `2`, `3` | Not cut |
| `data-measure` | `.ivn-text` | `none` | The reading width of the type context |
| `data-variant` | `.ivn-link` | `inline`, `standalone` | `inline` |
| `aria-current` | `.ivn-link` | `page` | None |
| `data-type-context` | Any element | `editorial`, `product` | `editorial` (set on `:root`). It can nest. |

A value outside the list matches no selector, so the element falls back to the default. There is also a helper class, `.ivn-visually-hidden`, that hides text from the eye and keeps it for screen readers.

## React

The components render the same markup as plain HTML. Import them from `@ivn/foundations` and load the stylesheets as above. They have no hooks, so they work in server components. Each one forwards `ref` and other HTML attributes.

Use `className` for layout only. Color, size, and font live in the primitive, and there are no `color`, `weight`, `font`, `italic`, `uppercase`, or typography `style` props.

```tsx
import { Heading, Text, Label, Link, Code } from '@ivn/foundations';

export function Intro() {
  return (
    <section>
      <hgroup>
        <Label as="p" tone="muted">Note</Label>
        <Heading level={1} size="display">Sample page title</Heading>
      </hgroup>
      <Text size="lede">Sample opening in one or two sentences.</Text>
      <Text>
        A paragraph with <Link href="/guide">a link</Link> and <Code>code</Code>.
      </Text>
      <Link href="/notes" variant="standalone">See all notes</Link>
    </section>
  );
}
```

### Heading

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | Required | The element: `h1` to `h6`. It sets the meaning and the page outline. |
| `size` | `'display' \| 1 \| 2 \| 3 \| 4` | Follows the element | The look, when it differs from the level. `data-size` is written only when you pass `size`. |

Heading uses one color, `foreground`. There is no gold, muted, or status heading. Inside a heading, `em`, `i`, `cite`, `strong`, and `b` stay upright and take the weight of the heading.

### Text

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `'p' \| 'span' \| 'div' \| 'li' \| 'dd' \| 'figcaption' \| 'small'` | `p` | The element to render. |
| `size` | `'body' \| 'lede' \| 'caption'` | `body` | The scale step. |
| `tone` | `'default' \| 'muted' \| 'subtle'` | `default` | The meaning. `muted` is secondary text. `subtle` is a supporting note. A caption defaults to `muted`. |
| `numeric` | `'tabular'` | None | Mono figures of equal width. For elements that hold only numbers. |
| `truncate` | `true \| 1 \| 2 \| 3` | None | `true` or `1` cuts to one line with an ellipsis. `2` and `3` cut to that many lines. |
| `measure` | `'auto' \| 'none'` | `auto` | `none` removes the maximum reading width. |

### Label

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `'span' \| 'label' \| 'p' \| 'dt' \| 'legend'` | `span` | The element to render. Use `label` with `htmlFor` for a form control. |
| `tone` | `'default' \| 'muted'` | `default` | There is no `subtle` tone for labels. |
| `numeric` | `'tabular'` | None | Same as Text. |
| `truncate` | `true \| 1 \| 2 \| 3` | None | Same as Text. |

### Link

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `href` | `string` | Required | The target. A link without a target is not a link: write Text instead. |
| `variant` | `'inline' \| 'standalone'` | `inline` | `standalone` adds `data-variant="standalone"` and the class `ivn-focus-ripple`, and makes the target at least 24px tall. |
| `external` | `boolean` | `false` | Sets `target="_blank"` and `rel="noopener noreferrer"` (merged with your `rel`), and adds a hidden note for screen readers. |
| `newTabLabel` | `string` | `'(opens in a new tab)'` | The hidden note after an external link. On an Indonesian page, use `(membuka tab baru)`. |
| `current` | `boolean` | `false` | Sets `aria-current="page"`. The link shows a thicker underline and the foreground color. |
| `as` | `ElementType` | `a` | A router link component. See the next section. |

The hidden note starts with one space inside its `span`. The space is invisible and not underlined, and it keeps the words apart in the accessible name ("Sample site (opens in a new tab)").

**Example: Links**

```html
<p class="ivn-text">
  A <a class="ivn-link" href="/docs/tokens">sample inline link</a> in a sentence.
</p>
<a class="ivn-link ivn-focus-ripple" data-variant="standalone"
  href="/docs/tokens">Sample standalone link</a>
<a class="ivn-link" href="/docs/typography" aria-current="page">Current page</a>
```

Press Tab to see focus. An inline link gets a solid ring with no ripple, because a link that wraps onto several lines has no single shape to animate. A standalone link gets the ring and the two-line ripple. Leave room around a standalone link and do not set `overflow: hidden` on its container, because that cuts the ripple.

#### Router links with the as prop

Pass the link component of your router to `as`. It receives the class, the `data-*` attributes, and the same props, and it must render an `<a href>` and forward `className`, `data-*`, `aria-current`, `target`, `rel`, and `ref`. Do not pass `'button'` or `'span'`: the types allow it, but the result is not a link. There is no `asChild`.

```tsx
import NextLink from 'next/link';
import { Link } from '@ivn/foundations';

export function DocsLink() {
  return (
    <Link as={NextLink} href="/docs/tokens">
      Read the token guide
    </Link>
  );
}
```

### Code

`Code` takes text as children and renders `<code class="ivn-code">`. It is 0.9 of the size of the text around it, sits on the `accent` background, and breaks long names and URLs so they never overflow. Inside a link, it keeps the link color.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `children` | `ReactNode` | None | The code text. Keep it inline and short. |

Do not put `Code` inside a Heading.

### Prose

`Prose` renders a container (`div` by default) with the class `ivn-prose`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `'div' \| 'article' \| 'section'` | `div` | The element to render. |

All the other props on every component are the normal HTML attributes of the element, and `ref`.

## Type contexts

Two contexts set the sizes. `editorial` is the default and is airy. `product` is dense. Set one with `data-type-context` on any element. It can nest, and the nearest one wins.

| Primitive | Editorial | Product |
| --- | --- | --- |
| Heading display | 40 to 69px, fluid | Same, always editorial |
| Heading 1 | 35 to 55px, fluid | 31px |
| Heading 2 | 28 to 44px, fluid | 26px |
| Heading 3 | 28px | 22px |
| Heading 4 | 23px | 18px |
| Text lede | 23px | 18px |
| Text body | 18px | 15px |
| Text caption | 14px | 13px |
| Label | 14px | 13px |

Fluid sizes use `clamp()` in `rem`, between a viewport of 360px and 1280px, so they follow the browser font setting. Fixed sizes are in `px` and follow browser zoom.

Use `editorial` for pages people read: this documentation, marketing pages, articles. Use `product` for dense sections: dashboards, settings, tables of props. The context is a choice per section. It does not change with the screen width.

**Example: Type context**

```html
<section data-type-context="editorial">
  <h3 class="ivn-heading" data-size="4">Sample editorial section</h3>
  <p class="ivn-text">Sample body text at the editorial size.</p>
</section>
<section data-type-context="product">
  <h3 class="ivn-heading" data-size="4">Sample product section</h3>
  <p class="ivn-text">Sample body text at the product size.</p>
</section>
```

## Element and look

The element is the meaning. `data-size` is the look. A section title in a dashboard stays an `h2`, even when it is shown at size 4: `<h2 class="ivn-heading" data-size="4">`.

- Use one `h1` per page and do not skip levels.
- Do not put `.ivn-heading` on a `p` or `div` to make it look like a heading. For a kicker, use Label.
- Put a kicker and a heading together in an `hgroup`: `<hgroup><p class="ivn-label">Kicker</p><h1 class="ivn-heading">Title</h1></hgroup>`. Screen readers read the kicker first.

## Reading width

Each primitive limits its own line length with `max-inline-size`, in `ch` of its own font and size. Do not set the width on a wrapper of a different size.

| Primitive | Maximum width |
| --- | --- |
| Heading display | 16ch |
| Heading 1 and 2 | 22ch |
| Heading 3 and 4 | No limit |
| Text body | 58ch in editorial, 62ch in product |
| Text lede | 48ch |
| Text caption | Same as body |
| Label and Code | No limit |

In AR One Sans, 1ch is wider than the average letter, so these widths hold about 66 to 77 characters per line, measured in the browser. Use `measure="none"` (or `data-measure="none"`) only when a parent already limits the width.

## Numbers

Numbers in running text use the lining figures of AR One Sans. For columns and counters that change in place, use `numeric="tabular"`. The element switches to the system monospace font with equal-width figures and no letter spacing, so columns line up.

**Example: Tabular numbers**

```html
<span class="ivn-text" data-numeric="tabular">1.111,11</span>
<span class="ivn-text" data-numeric="tabular">7.777,77</span>
```

Put the attribute only on an element that holds a number. Number format is a data job: use `Intl.NumberFormat` with the page `lang`. Monospace is for code and measured numbers. Do not use it for labels, captions, or table headers as a style.

## Truncate and wrap

- **Text** wraps with `text-wrap: pretty` and breaks a word only when it does not fit. **Code** breaks long names and URLs anywhere.
- **Heading** balances its lines and breaks a word anywhere only when it does not fit. A long Indonesian word in capitals can be wider than a phone screen, so it would be cut in the middle of the word. Add a soft hyphen (`&shy;`) at a syllable break to cut it cleanly: `Pertanggung&shy;jawaban` breaks as "PERTANGGUNG-" and "JAWABAN". Do this for heading words longer than about 14 letters.
- **Truncate** cuts text to one, two, or three lines with an ellipsis. Use it only for interface text whose full version is reachable elsewhere, such as a card title that links to a detail page. Screen readers still read the full text. Do not use it on prose, headings, form labels, or error messages, and do not put links or controls inside, because `overflow: hidden` cuts the focus ring.

**Example: Truncate and soft hyphens**

```html
<p class="ivn-text" data-truncate="1" style="max-inline-size: 16rem">
  Sample long title that does not fit on one line of its box
</p>
<p class="ivn-text" data-truncate="2" style="max-inline-size: 16rem">
  Sample long title that does not fit on two lines of its box, so it ends with
  an ellipsis after the second line of text.
</p>
<h3 class="ivn-heading" data-size="2">Pertanggung&shy;jawaban keberlanjutan</h3>
```

## Prose

Prose styles plain elements inside it, so you can render MDX or generated HTML without adding a class to each tag.

- It styles `h1` to `h6` as Heading (`h5` and `h6` look like size 4), `p`, `ul`, and `ol` as Text, `a[href]` as an inline Link, and `code` outside `pre` as Code. `strong`, `em`, `i`, and `cite` follow the base text style.
- The container gives the spacing. Each direct child has no margin of its own. A sibling gets the flow space of the context (1em in editorial, 0.75em in product). A heading after other content gets 1.75em above, and the element after a heading gets 0.5em. The space above a heading is more than twice the space below it, so a heading stays with its text.
- Lists have a start indent and quieter markers.
- A class inside Prose still wins. `<p class="ivn-text" data-tone="muted">` stays muted.
- Prose does not style `pre`, `table`, `blockquote`, `figure`, `img`, `hr`, or nested lists yet. They show browser defaults plus the base font until their blocks exist.

**Example: Prose**

```html
<article class="ivn-prose">
  <h3>Sample section</h3>
  <p>A sample paragraph with a <a href="/docs/tokens">link</a> and <code>code</code>.</p>
  <h4>Sample subsection</h4>
  <ul>
    <li>First sample item</li>
    <li>Second sample item</li>
  </ul>
</article>
```

This page is itself wrapped in `Prose`. In MDX, import `Prose` from `@ivn/foundations`, open `<Prose>` after your exports, and close it at the end of the file. Leave a blank line after the opening tag so the Markdown inside still works.

## Accessibility

- **Elements.** Heading renders a real `h1` to `h6`, Link renders `<a href>`, and Code renders `<code>`. There is no `role="heading"`.
- **Keyboard.** Only Link takes focus. Tab moves through links in document order, and Enter follows one. The focus ring appears for keyboard focus only, not after a mouse click.
- **Link names.** The name of a link is its text. Write what the link does. Do not write "click here" or "here".
- **External links.** The hidden note tells screen reader users that the link opens a new tab. Translate it on pages in another language.
- **Current page.** Use `current` so the page is marked by a thicker underline and `aria-current`, not by color alone.
- **Underline.** Links are always underlined, so they are not told apart by color alone.
- **Contrast.** Every color pair is in the contrast spec for each surface and theme, and the release checks measured them from the real cascade. Do not put `subtle` text over an `accent` background, for example a hovered row. That pair is not tested.
- **Touch targets.** A standalone link is at least 24px tall. Inline links in a sentence are exempt in WCAG 2.5.8, so do not pack inline links into a list. Use standalone links for lists.
- **Reduced motion.** The underline transition and the ripple stop under `prefers-reduced-motion: reduce`. The solid ring stays.
- **Forced colors.** Link and ring colors follow the system colors. Inline code gets a thin outline, because its background disappears in this mode.
- **Font size.** Fluid sizes use `rem`, and no `font-size` is set on `<html>`, so the browser font setting and zoom both work.
- **Language.** Set `lang` on `<html>`. Mark foreign terms: `<em lang="en">onboarding</em>`. Italic is a synthesized slant, because AR One Sans has no italic, and it is only for foreign terms and titles of works.
- **Characters.** Both fonts include curly quotes, the dashes, the ellipsis, and the common symbols. They do not include the arrow `→`.

Tested in Chrome so far. Firefox and Safari are not checked yet, including `text-wrap`, `line-clamp`, and the underline thickness transition. The slant of synthesized italic is not checked in Chrome and Safari either.

## Optional: use Tailwind

If you use Tailwind CSS v4, import `tailwind.css` after `tokens.css`. It removes the default Tailwind text scale (`--text-*`, `--leading-*`, and `--tracking-*`), so utilities such as `text-xl`, `leading-tight`, and `tracking-wide` do not exist. Set sizes through the primitives instead. Color utilities such as `text-foreground` and the families `font-display`, `font-text`, and `font-mono` stay.

## Sizes, in detail

| Primitive | Line height | Tracking | Font |
| --- | --- | --- | --- |
| Heading display, 1, 2 | 1.1, 1.15, 1.2 | 0.01em | Cinzel 400 |
| Heading 3 and 4 | 1.25 and 1.3 | 0.03em | Cinzel 500 |
| Text lede | 1.5 | 0 | AR One Sans 400 |
| Text body | 1.65 editorial, 1.5 product | 0 | AR One Sans 400 |
| Text caption | 1.45 | 0 | AR One Sans 400 |
| Label | 1.4 | 0.01em | AR One Sans 500 |
| Code | Follows the text | 0 | System monospace |

The system monospace font depends on the device. On Windows without Cascadia Mono it is Consolas.
