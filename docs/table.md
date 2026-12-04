# Table

A static data table with hairlines, in its own scroller that is a named region you can focus, so a wide table never makes the page scroll sideways.

A table compares values in rows and columns: a token list, a props list, a summary of numbers. It is a native `<table>` with hairlines, no background, and no vertical lines. When it is wider than its container, only its own scroller moves, and the page never scrolls sideways.

The examples below are placeholders. Their text and numbers are sample values, not real data.

## When to use it

| Use | For | Not for |
| --- | --- | --- |
| `Table` | Static data that is compared in rows and columns. | Layout. Use `Grid` or `Stack`. |
| `ul` or `ol` in `Prose` | A list in one dimension. | Data with more than one column. |
| `dl` | A few short name and value pairs. | Many rows with several values each. |
| `Surface` | A summary card. | Values to compare across rows. |
| `TableScroll` | A `<table>` that already exists, such as one made from Markdown. | A new table. Use `Table`. |

Not in v0.1: sorting, selecting rows, a sticky header, pages, row hover, and editable cells.

## Anatomy

- **Frame.** `.ivn-table-wrap` does not scroll. It sits 8px wider than the text on each side, so the table lines line up with the text above it, and it draws the focus ripple.
- **Scroller.** `.ivn-table-scroll` scrolls sideways, is a `region` with a name, and is always in the Tab order.
- **Table.** `<table class="ivn-table">` with a `caption` (required, may be hidden), `thead`, `tbody`, and an optional `tfoot`. A row can be named with `th scope="row"`.
- **Cells.** Native `th` and `td`. Three attributes shape them: `data-numeric="tabular"` for numbers, `data-align="end"` or `"center"`, and `data-nowrap` for dates, short codes, and cells with a button.
- **Look.** Hairline between rows, a stronger line under the header and above the footer. The first cell has no left padding and the last has no right padding, so the first column lines up with the text above.

**Example: Editorial table with a link and a footer**

```tsx
<Table caption="Sample table">
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col" data-align="end">Sample value</th>
      <th scope="col">Link</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Sample row 1</th>
      <td data-numeric="tabular">11</td>
      <td><a className="ivn-link" href="#">Sample link</a></td>
    </tr>
    <tr>
      <th scope="row">Sample row 2</th>
      <td data-numeric="tabular">22</td>
      <td><a className="ivn-link" href="#">Sample link</a></td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <th scope="row">Sample total</th>
      <td data-numeric="tabular">33</td>
      <td></td>
    </tr>
  </tfoot>
</Table>
```

**Example: Compact table with a hidden caption**

```tsx
<Table caption="Sample compact table" hideCaption size="sm">
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col" data-align="end">Sample value</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Sample row 1</th>
      <td data-numeric="tabular">11</td>
    </tr>
    <tr>
      <th scope="row">Sample row 2</th>
      <td data-numeric="tabular">22</td>
    </tr>
  </tbody>
</Table>
```

## Size

By default the table follows the type context: 18px text with 12px cell padding on an editorial page, 15px text with 8px padding in a product screen. Set `size="md"` or `size="sm"` to lock it. Column headings are 14px (editorial) or 13px (product), weight 600, in `color.muted-foreground`, and never wrap. Row headings are weight 500. Numbers use the mono font with tabular figures, aligned to the end.

A button in a cell is the `sm` button (40px tall), on one line, and its label sits on the same baseline as the other text in the row.

## States

- **Default.** No background. Hairline `color.border` between rows. The line under the header and above the footer is `color.input`.
- **Hover.** None. The table is static. Links and buttons inside keep their own hover.
- **Focus.** The scroller shows a solid ring (2px, 3px offset) and the frame draws the focus ripple. A link or button inside a scrolling table shows the solid ring only, with no ripple, because the ripple would be cut by the scroller. A link in running text keeps the normal focus ring.
- **Not applicable.** No active, disabled, selected, loading, error, or empty state. Show a loading message or an error message outside the table. Do not render a table with no rows: write a sentence that says why.

Under `prefers-reduced-motion: reduce` the frame ripple is off and the solid ring stays. In forced colors mode the ring uses `Highlight`, row lines use `GrayText`, and the header and footer lines use `CanvasText`.

## Responsive

The table is 100% of its container at every width. If the content is wider, only the scroller moves. On a 390px phone the scroller is 374px wide and the first column still starts at the 16px gutter. Column headings do not wrap, so the columns are not squeezed to one word per line. There is no "rows become cards" mode in v0.1.

The `caption` is inside the `<table>`, so it scrolls with it and leaves the screen when a wide table is moved to the right. Screen readers still have the name. If the title must always be visible, write the title outside the table and pass `hideCaption`.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Always give a `caption`, or a visible title with the same hidden caption. | Use a table for layout or for one list. |
| Use `data-numeric="tabular"` on every number column and `data-align="end"` on its heading. | Add zebra stripes, vertical lines, or a background per cell. |
| Use `th scope="row"` for the first column when it names the row. | Show meaning with a status colour only. Write the word or the number. |
| Use `size="sm"` (or the product context) for dense tables, `md` for reading pages. | Wrap the table in your own `overflow`, or fix column widths to make it fit. Use `TableScroll`. |
| Put the table straight on a surface (page, card). The surface sets the ink. | Put more than one filled button in a table. Use `ghost` buttons or links for row actions. |
| Write clear sample values or `[needs confirmation]` in examples. | Invent numbers that look real. |

## Install and use

Load `table.css` after `icon.css`.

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
import '@ivn/foundations/table.css';
import { Table } from '@ivn/foundations';

export function SampleTable() {
  return (
    <Table caption="Sample table" size="sm">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col" data-align="end">Sample value</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Sample row 1</th>
          <td data-numeric="tabular">11</td>
        </tr>
      </tbody>
    </Table>
  );
}
```

`Table` has no `'use client'`, so it works in a server component. The caption id comes from `useId`, and the scroller is named by it.

### An existing table (Markdown)

`TableScroll` wraps a `<table>` that you did not write, for example one from an MDX mapping. It needs a name: `label` as text, or `labelledBy` with the id of the nearest heading.

```tsx
import { TableScroll } from '@ivn/foundations';

<TableScroll labelledBy="sample-heading">
  <table>…</table>
</TableScroll>
```

A plain `<table>` inside `TableScroll` gets the same look, and the `align` attribute from Markdown is honoured.

### Plain CSS

```html
<div class="ivn-table-wrap">
  <div class="ivn-table-scroll" role="region" tabindex="0" aria-labelledby="t1-caption">
    <table class="ivn-table">
      <caption id="t1-caption">Sample table</caption>
      <thead>
        <tr><th scope="col">Name</th><th scope="col" data-align="end">Sample value</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Sample row 1</th><td data-numeric="tabular">11</td></tr>
      </tbody>
    </table>
  </div>
</div>
```

To hide the caption, use `<caption id="…" class="ivn-visually-hidden">`. Put `data-size="md"` or `data-size="sm"` on the `<table>` to lock the size.

## API

The types are `TableProps`, `TableScrollProps`, and `TableSize` (`'sm' | 'md'`). All are exported from `@ivn/foundations`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `caption` | `ReactNode` | required | The `<caption>`, and the name of the scroller region. |
| `hideCaption` | `boolean` | `false` | Hides the caption visually (`ivn-visually-hidden`). It stays in the page and names the table. |
| `size` | `TableSize` | none | `'sm' \| 'md'`. Writes `data-size`. Without it the size follows the nearest `data-type-context`. |
| `children` | `ReactNode` | required | `thead`, `tbody`, and `tfoot`. |
| `className` | `string` | none | Extra class on the `<table>`. |
| `ref` | `Ref<HTMLTableElement>` | none | Forwarded to the `<table>`. |

### TableScroll props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | none | The region name as text (`aria-label`). Give this or `labelledBy`. |
| `labelledBy` | `string` | none | The id of the element that names the region (`aria-labelledby`). |
| `children` | `ReactNode` | none | The `<table>`. |
| `className` | `string` | none | Extra class on the scroller `.ivn-table-scroll`, not on the frame. |
| `ref` | `Ref<HTMLDivElement>` | none | Forwarded to the scroller. |

On `Table`, other attributes of `<table>` pass through to the `<table>`. On `TableScroll`, other attributes of `<div>` pass through to the scroller. The component owns `role`, `tabIndex`, `aria-label`, and `aria-labelledby` on the scroller, and the type rejects them. The frame `.ivn-table-wrap` has no API. There is no cell component in v0.1: write `data-numeric`, `data-align`, and `data-nowrap` on the `<td>` and `<th>`.

## Accessibility

- **Elements.** A native `table` with `caption`, `thead`, `tbody`, `tfoot`, and `th scope="col"` or `"row"`. The scroller is `role="region"` with a name.
- **Keyboard.** The scroller is always in the Tab order, even when the table fits. The left and right arrows move it sideways (browser behaviour). Links and buttons in cells follow the page order, and focusing one that is off screen scrolls the scroller to it.
- **Name.** `aria-labelledby` points to the caption (automatic in React). The caption can be hidden but stays. A Markdown table without a caption needs `labelledBy` or `label`.
- **Contrast.** Measured from the real cascade in both themes, on the page and on a card. Cell text, column headings, links, and the ring pass 4.5:1 or 3:1 as needed. The lines under the header and above the footer pass 3:1. Row lines are decoration. the release checks measured them.
- **Touch target.** A button in a cell is 40px tall. Inline links follow the WCAG 2.5.8 inline exception.
- **Not checked yet.** Firefox and Safari (the `:has()` ripple and the scrollbar styling). Tested in Chrome so far.
