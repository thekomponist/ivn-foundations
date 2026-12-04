# Tabs

Several equal views of one topic in one place, with ARIA tabs, automatic activation, and a list that scrolls sideways when it does not fit.

Tabs show several equal views of one topic in the same place: code examples per language, "Summary / Detail", props per component. The reader picks one and the others stay hidden. Tabs follow the ARIA tabs pattern, and a tab is selected as soon as the arrow keys reach it.

The examples below are placeholders. Their text is sample text, not real content.

## When to use it

| Use | For | Not for |
| --- | --- | --- |
| `Tabs` | Two to six equal views of one topic, where the reader needs only one at a time. | Moving to another page or changing the URL. Tabs are not navigation. |
| PageFrame and `Link` | Moving between pages or sections of the site. | Views of one topic in one page. |
| `Stack` with headings | Content to read in order, or to compare side by side. | Content the reader should pick from. |
| `Disclosure` | One optional section that opens and closes. | Equal views. Use `Tabs`. |
| Form controls | A choice that belongs to a form, such as a display mode. | Switching content. Use `Tabs`. |

More than six tabs, or labels longer than two words, means the content needs another shape: separate pages or a list.

## Anatomy

- **Container.** `Tabs` renders a `div` with one column and a gap between the list and the panel (24px editorial, 16px product).
- **Scroller.** If the tabs do not fit, the list scrolls sideways inside its own box. The last visible tab is cut at the edge, so the reader sees it can be moved. There are no arrows and no edge gradient. The page itself never scrolls sideways.
- **List.** `TabList` is one row of tabs with a hairline below it.
- **Tab.** A text button in AR One Sans 600. Every tab has the same weight, so the widths do not shift when one is selected.
- **Marker.** The selected tab has a 2px line in `color.primary-ink`, as wide as its label. It sits on top of the hairline.
- **Panel.** `TabPanel` holds any content. Every panel stays in the page. Panels that are not selected carry the `hidden` attribute, so their content and state are kept when the reader switches.
- **Not included.** No icons, number badges, tab backgrounds, sliding pill, sliding line, or shadow.

**Example: Three tabs, one disabled**

```tsx
<Tabs defaultValue="summary">
  <TabList label="Sample sections">
    <Tab value="summary">Summary</Tab>
    <Tab value="detail">Detail</Tab>
    <Tab value="archive" disabled>Archive</Tab>
  </TabList>
  <TabPanel value="summary"><Text>Sample summary text.</Text></TabPanel>
  <TabPanel value="detail"><Text>Sample detail text.</Text></TabPanel>
  <TabPanel value="archive"><Text>Sample archive text.</Text></TabPanel>
</Tabs>
```

A disabled tab is allowed but not advised. Leave the tab out, or say in the panel why it is empty.

## Size

By default the tabs follow the type context: 48px tall with 18px text and a 24px gap on an editorial page, 40px tall with 15px text and a 16px gap in a product screen. Set `size="md"` or `size="sm"` to lock it. Every tab is at least 40px tall, above the 24px minimum.

## States

- **Default.** Muted text, no marker.
- **Hover.** On devices with a pointer, the text takes the foreground colour and an unselected tab shows a thin line in `color.input`. The selected tab does not change.
- **Selected.** Foreground text and the 2px primary ink marker. The state is shown by the line as well as the colour.
- **Focus.** A keyboard user sees a solid ring only, with no ripple, because the list scrolls and a scrolling box would cut the ripple. The panel is focusable and has the full ripple. A mouse click shows no ring.
- **Disabled.** Native `disabled`, at 0.45 opacity. It cannot be clicked and the arrow keys skip it.
- **Not applicable.** There is no loading or error state. A panel that loads shows its own loading status. Do not colour a tab red for an error: write the error count in the panel.

Under `prefers-reduced-motion: reduce` the colour and line transitions stop and the panel ripple stops. The solid ring stays. In forced colors mode the marker uses `Highlight`, the text uses `ButtonText`, and the list line stays whole.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Use two to six tabs with labels of one or two words and the same form (all nouns, or all verbs). | Use tabs to change page or URL. Use links. |
| Put the most used tab first and make it `defaultValue`. | Put numbered steps in tabs. The reader needs to see them all. |
| Name the list for what it chooses ("Code per language"), not "Tabs". | Nest tabs inside tabs. |
| Make each panel readable without the others. | Hide form errors in a tab that is not selected. |
| Leave out a tab that has no content. | Add icons or number badges to tabs in v0.1. |
| Pair `value` with `onValueChange` in controlled mode. | Use bold only for the selected tab, or all capitals. |

## Install and use

Load `tabs.css` after `icon.css`.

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
import '@ivn/foundations/tabs.css';
import { Tabs, TabList, Tab, TabPanel, Text } from '@ivn/foundations';

export function SampleTabs() {
  return (
    <Tabs defaultValue="summary">
      <TabList label="Sample sections">
        <Tab value="summary">Summary</Tab>
        <Tab value="detail">Detail</Tab>
      </TabList>
      <TabPanel value="summary"><Text>Sample summary text.</Text></TabPanel>
      <TabPanel value="detail"><Text>Sample detail text.</Text></TabPanel>
    </Tabs>
  );
}
```

The four components live in a `'use client'` file, because they hold state and handle the keyboard. You can still use them inside a server component, as long as you do not pass them a function from the server.

Each `Tab` needs a `TabPanel` with the same `value`. Ids and `aria-controls` are made for you. A `value` with spaces or other odd characters is safe: the id gets a short hash of the original value.

### Controlled mode

With `defaultValue`, the component holds the selection. With `value`, your state decides: the component calls `onValueChange` and waits for the new `value`. Focus still moves to the tab the reader chose.

```tsx
'use client';
import { useState } from 'react';
import { Tabs, TabList, Tab, TabPanel, Text } from '@ivn/foundations';

export function ControlledTabs() {
  const [value, setValue] = useState('summary');
  return (
    <Tabs value={value} onValueChange={setValue}>
      <TabList label="Sample sections">
        <Tab value="summary">Summary</Tab>
        <Tab value="detail">Detail</Tab>
      </TabList>
      <TabPanel value="summary"><Text>Sample summary text.</Text></TabPanel>
      <TabPanel value="detail"><Text>Sample detail text.</Text></TabPanel>
    </Tabs>
  );
}
```

### Plain CSS

The CSS gives only the look. Plain HTML needs your own JavaScript to switch tabs: set `aria-selected` and `tabindex` on the tabs, toggle `hidden` on the panels, and handle the arrow keys, Home, and End as in the Accessibility section. The package ships no vanilla script in v0.1 and has no `initTabs`.

```html
<div class="ivn-tabs">
  <div class="ivn-tabs-scroll">
    <div class="ivn-tabs-list" role="tablist" aria-label="Sample sections">
      <button class="ivn-tab" type="button" role="tab" id="s-tab-a"
              aria-selected="true" aria-controls="s-panel-a" tabindex="0">
        <span class="ivn-tab-label">Summary</span>
      </button>
      <button class="ivn-tab" type="button" role="tab" id="s-tab-b"
              aria-selected="false" aria-controls="s-panel-b" tabindex="-1">
        <span class="ivn-tab-label">Detail</span>
      </button>
    </div>
  </div>
  <div class="ivn-tabs-panel ivn-focus-ripple" role="tabpanel" id="s-panel-a"
       aria-labelledby="s-tab-a" tabindex="0">Sample summary text.</div>
  <div class="ivn-tabs-panel ivn-focus-ripple" role="tabpanel" id="s-panel-b"
       aria-labelledby="s-tab-b" tabindex="0" hidden>Sample detail text.</div>
</div>
```

Put `data-size="md"` or `data-size="sm"` on `.ivn-tabs` to lock the size. The state is read from attributes (`aria-selected`, `disabled`, `hidden`), not from classes. A short reference script is at the end of `packages/foundations/recipes/case-study.html` in the repository.

## API

The types are `TabsProps`, `TabListProps`, `TabProps`, `TabPanelProps`, and `TabsSize` (`'responsive' | 'md' | 'sm'`). All are exported from `@ivn/foundations`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `defaultValue` | `string` | none | The tab selected first. Give this or `value`: the type rejects giving neither. |
| `value` | `string` | none | Controlled mode. Pair it with `onValueChange`. |
| `onValueChange` | `(value: string) => void` | none | Called with the value of the tab the reader selects. |
| `size` | `TabsSize` | `'responsive'` | `'responsive' \| 'md' \| 'sm'`. Writes `data-size` for `md` and `sm`. |
| `className` | `string` | none | Extra class on the container. Layout only. |
| `ref` | `Ref<HTMLDivElement>` | none | Forwarded to the container. |

### TabList props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | none | The accessible name of the list (`aria-label`). Give this or `labelledBy`. |
| `labelledBy` | `string` | none | The id of an element that names the list (`aria-labelledby`). |
| `className` | `string` | none | Extra class on the tab list row. |

### Tab props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | `string` | required | Unique within one `Tabs`. The `TabPanel` with the same value is its panel. |
| `children` | `ReactNode` | required | A short label of one or two words. |
| `disabled` | `boolean` | `false` | Native disabled. Not clickable, skipped by the arrow keys, Home, and End. |
| `className` | `string` | none | Extra class on the button. |
| `ref` | `Ref<HTMLButtonElement>` | none | Forwarded to the button. |

### TabPanel props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | `string` | required | The value of its `Tab`. |
| `children` | `ReactNode` | none | The content. Always rendered, hidden while not selected. |
| `className` | `string` | none | Extra class on the panel. |
| `ref` | `Ref<HTMLDivElement>` | none | Forwarded to the panel. |

Other attributes of `<div>` and `<button>` pass through. The component owns `type`, `role`, `id`, `tabIndex`, `aria-selected`, and `aria-controls` on a tab, and `id`, `role`, `hidden`, `tabIndex`, and `aria-labelledby` on a panel. Your `onClick` on a `Tab` runs first, and `preventDefault()` there cancels the selection. If `defaultValue` names a disabled or missing tab, a warning shows in development and the first enabled tab is used. A `Tab` or `TabPanel` outside `Tabs` throws an error.

## Accessibility

- **Elements.** `role="tablist"` with a name, `role="tab"` on a `<button type="button">`, `role="tabpanel"` named by its tab. Each tab has `aria-selected` and `aria-controls`.
- **Keyboard.** Tab enters the list on the selected tab (only that tab is in the tab order), and the next Tab goes to the selected panel. The right and left arrows move focus and select the next or previous enabled tab, wrapping from end to end, and reversed when the page is right to left. Home and End select the first and last enabled tab. Disabled tabs are skipped. The up and down arrows, Enter, and Space do nothing special.
- **Why automatic.** Every panel is already in the page, so selecting on arrow press has no delay and the reader sees the content at once. Manual activation is not available in v0.1.
- **Name.** The tab name is its label text. Name the list for what it chooses.
- **Contrast.** Measured from the real cascade in both themes and on all three surfaces: text at 4.5:1 or more, the marker, the hover line, and the ring at 3:1 or more. The lowest is the hover line on a Night plate at 3.32:1. the release checks measured them. The hairline is decoration.
- **Touch target.** At least 40px tall and 24px wide.
- **On load.** If the selected tab is out of view in the scroller, the scroller (not the page) moves once so the tab is visible.
- **Not checked yet.** Firefox and Safari. Tested in Chrome so far. Vertical tabs, manual activation, and finding hidden panel text with Ctrl+F are not supported in v0.1.
