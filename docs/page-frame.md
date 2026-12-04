# PageFrame

The frame of one web page: skip link, sticky header with logo, navigation and theme switch, a phone menu, optional side navigation and table of contents, and a footer.

`PageFrame` is the frame of one web page: a skip link, a sticky header (logo, main navigation, theme switch, and a menu button on phones), optional side navigation and table of contents, the main content area, and an optional footer. The documentation site uses it for its own header.

The examples below are placeholders. Their text is sample text, not real content.

## When to use it

| Use | Not for |
| --- | --- |
| The frame of every explanatory web page, once per page. | Print pages, slides, and A4 documents (outside v0.1). |
| A page with a header, navigation, and optionally a footer. | A block inside a page. Use `Section` and `Container`. |
| Navigation that belongs to the whole page. | Navigation inside a card or a dialog. |

A page has one `PageFrame` and one `<main>`. Put `data-theme` on `<html>` and render `PageFrame` as the content of `<body>`. Do not nest it in a themed section, a card, or an element with `transform` or `overflow`.

## Live example

The three [recipes](recipes-explainer.md) use `PageFrame` markup and show the whole frame.

## Anatomy

- **Skip link.** The first tab stop. It is hidden until it has focus, then it appears above the header. Enter moves focus to `<main>`.
- **Header.** Sticky, 64px tall, with a line below. It holds the logo link, the main navigation (from 960px), the theme switch, and on narrow screens the menu button.
- **Menu panel.** Below 960px the main navigation and the side navigation move into a panel that opens from the menu button.
- **Side navigation.** A column from 960px, with optional labeled groups. Below 960px it sits in the menu panel.
- **Main.** The page content, with `id="main"`.
- **Table of contents.** A column from 1280px. Below that it becomes a `<details>` at the top of the content.
- **Footer.** Optional, inside a `Container`.

### Two layouts

- **Document.** You pass `sidenav` or `toc`. The content sits in a column between them. Use it for reference pages. Themed bands that run edge to edge are not possible here.
- **Page.** You pass neither. `<main>` holds `Section` components directly, each with its own `Container`, so bands can run edge to edge. Use it for landing pages.

## Menu on phones

Below 960px the menu button opens the panel with the native popover feature, so it works without JavaScript. The browser handles the rest:

- Enter or Space on the button opens the panel.
- Escape closes the panel and focus goes back to the button.
- A click outside closes it.

With JavaScript, the component also closes the panel after you follow a link in it and when the screen grows to 960px or wider, and it keeps `aria-expanded` in step. The panel is not modal: the page behind it is not locked for the keyboard (decision 0047).

## Focus rings in the navigation

The two kinds of links use different focus effects (decision 0047, approved for the scrolling lists).

- **Header links.** The logo, the main navigation, the skip link, and the table of contents summary use the solid ring with the ripple.
- **Vertical navigation lists.** The side navigation, the table of contents, and the menu panel use the solid ring only, with no ripple. These lists scroll, and a scrolling container would clip the ripple.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Render one `PageFrame` per page, as the content of `<body>`. | Render two frames or two `<main>` elements. |
| Give each `<nav>` a short, different name: "Main", "Components", "On this page". | Leave two navigations with the same name. |
| Mark this page with `current: 'page'` and its parent section with `'section'`. | Mark links by color alone. |
| Keep the main navigation to five short links. Put the rest in `sidenav`. | Crowd the header until it wraps. |
| Build the table of contents from the real h2 and h3 headings, with stable ids. | List headings that are not on the page. |
| Put an outline or ghost button in `actions`. | Put a solid button in the header when the page content already has one. |
| Pass a router link in `linkAs` (for example `next/link`). | Write `aria-expanded` into static HTML yourself. |
| Use `[needs confirmation]` in a footer until real content exists. | Fill the footer with invented clients, numbers, or contacts. |

## Install and use

Load `page-frame.css` after `icon.css`. The frame uses the icons menu, x, and chevron-down, the logo link, the theme switch, and the button styles.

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
<link rel="stylesheet" href="css/page-frame.css">

<body>
  <a class="ivn-skip-link ivn-focus-ripple" href="#main">Skip to content</a>
  <header class="ivn-page-header">
    <div class="ivn-container ivn-page-header__inner">
      <div class="ivn-page-header__brand">
        <!-- logo link: see the logo page -->
      </div>
      <nav class="ivn-page-nav" aria-label="Main">
        <ul class="ivn-page-nav__list" role="list">
          <li>
            <a class="ivn-page-nav__link ivn-focus-ripple"
               href="/sample/" aria-current="page">Sample link</a>
          </li>
        </ul>
      </nav>
      <div class="ivn-page-header__actions">
        <button type="button"
                class="ivn-button ivn-focus-ripple ivn-page-menu-button"
                data-size="sm" data-icon-only
                popovertarget="ivn-page-menu" aria-label="Menu">
          <span class="ivn-button-icon" data-icon="open" aria-hidden="true">
            <!-- menu.svg with class="ivn-icon" -->
          </span>
          <span class="ivn-button-icon" data-icon="close" aria-hidden="true">
            <!-- x.svg with class="ivn-icon" -->
          </span>
        </button>
      </div>
    </div>
    <div class="ivn-page-menu" id="ivn-page-menu" popover>
      <div class="ivn-container ivn-page-menu__inner">
        <nav aria-label="Main">
          <ul class="ivn-navlist" role="list">
            <li>
              <a class="ivn-navlist__link" href="/sample/"
                 aria-current="page">Sample link</a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </header>
  <main class="ivn-page-main" id="main" tabindex="-1">
    <!-- Sections, each with its own Container -->
  </main>
</body>
```

This is the page layout. For the document layout, wrap the side navigation, `<main>`, and the table of contents in `<div class="ivn-container ivn-page-body" data-sidenav data-toc>`. Do not write `aria-expanded` on the menu button: without JavaScript the value would go stale, and the browser reports the state from `popovertarget`. The side navigation appears twice (column and menu panel), so the label ids must differ between the copies. The [recipes](recipes-explainer.md) show the theme switch and a complete page.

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
import '@ivn/foundations/page-frame.css';
import { PageFrame, Heading, Text } from '@ivn/foundations';

export function SamplePage() {
  return (
    <PageFrame
      home={{ href: '/', viewBox: '0 0 32 32', mark: <circle cx="16" cy="16" r="12" /> }}
      nav={[
        { href: '/sample/', label: 'Sample link', current: 'page' },
        { href: '/other/', label: 'Other link' },
      ]}
      sidenav={[
        {
          label: 'Sample group',
          items: [
            { href: '/sample/one', label: 'Sample page one', current: 'page' },
            { href: '/sample/two', label: 'Sample page two' },
          ],
        },
      ]}
      sidenavLabel="Sample section"
      toc={[
        { id: 'first', label: 'First heading' },
        { id: 'second', label: 'Second heading', level: 3 },
      ]}
      footer={<Text>[needs confirmation: footer text]</Text>}
      className="sample-main"
    >
      <Heading level={2} id="first">First heading</Heading>
      <Text>Sample content.</Text>
    </PageFrame>
  );
}
```

`PageFrame` has no root element: it renders the skip link, header, content area, and footer side by side. So `className` goes on `<main>`, for layout only. It uses `useId()` and no other hook, so it renders in a server component. The theme switch, the menu button, and the active heading marker are small client components inside it. Without JavaScript everything works except the active heading marker and the theme switch.

## API

The types are `PageFrameProps`, `NavItem`, `NavGroup`, `TocItem`, and `PageTocListProps`. All are exported from `@ivn/foundations`, with the component `PageTocList`.

### PageFrame props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `home` | `{ href: string; viewBox: string; mark: ReactNode; label?: string; current?: boolean }` | required | The logo link. `viewBox` and `mark` are your logo (see [Logo](logo.md)). `label` defaults to `'IVN'`. |
| `nav` | `NavItem[]` | none | Main navigation: in the header from 960px, in the menu panel below. Up to five short links. |
| `navLabel` | `string` | `'Main'` | Accessible name of the main navigation. |
| `sidenav` | `NavGroup[]` | none | Side navigation groups. Turns on the document layout. |
| `sidenavLabel` | `string` | `'Section'` | Accessible name of the side navigation. |
| `toc` | `TocItem[]` | none | Table of contents from the h2 and h3 of the page. Turns on the document layout. |
| `tocLabel` | `string` | `'On this page'` | Label of the table of contents. |
| `themeSwitch` | `boolean` | `true` | Show the Night and Marble switch in the header. |
| `themeSwitchLabel` | `string` | `'Theme'` | Accessible name of the switch group. |
| `actions` | `ReactNode` | none | Extra header actions after the switch, before the menu button. Outline or ghost, never solid. |
| `footer` | `ReactNode` | none | Footer content, inside a `Container`. No footer when absent. |
| `skipLabel` | `string` | `'Skip to content'` | Text of the skip link. |
| `menuLabel` | `string` | `'Menu'` | Accessible name of the menu button. |
| `mainId` | `string` | `'main'` | The id of `<main>`, the target of the skip link. |
| `linkAs` | `ElementType` | `'a'` | A router link component for the logo and the navigation links. It must render an `<a href>`. Table of contents links stay plain anchors. |
| `hero` | `ReactNode` | none | A hero placed first in `<main>`, before the content. See "Hero" below. |
| `className` | `string` | none | Extra class on `<main>`, merged. Layout only. |
| `children` | `ReactNode` | none | The page content. In the page layout: `Section` components. |

The default labels are English. A page in another language passes its own labels.

### Data types

| Type | Fields |
| --- | --- |
| `NavItem` | `href: string`, `label: string`, `current?: 'page' \| 'section' \| false`. `'page'` writes `aria-current="page"`, `'section'` writes `aria-current="true"`. |
| `NavGroup` | `label?: string`, `items: NavItem[]`. The label names the list. |
| `TocItem` | `id: string`, `label: string`, `level?: 2 \| 3` (default 2). A level 3 item nests under the level 2 item before it. |

The menu button and the panel appear only when `nav` or `sidenav` has items.

## Accessibility

- **Landmarks.** `<header>` as banner, one `<nav>` per kind with its own name, one `<main>`, and `<footer>` as contentinfo. The navigation lists carry `role="list"` so Safari keeps the list role.
- **Skip link.** It is the first tab stop. `<main>` has `tabindex="-1"`, so focus really moves there.
- **Tab order.** Skip link, logo, main navigation, theme switch, menu button, the open panel, side navigation, content, table of contents.
- **Menu button.** A native `<button>` with `popovertarget` and the name "Menu". The browser reports expanded or collapsed, also without JavaScript. Escape closes the panel and returns focus to the button.
- **Current page.** `aria-current="page"` for this page and `"true"` for the parent section and the active heading. The mark is also an underline (main navigation) or a 2px bar (lists), never color alone.
- **Duplicate navigation.** The side navigation and the main navigation render twice, in the column and in the menu panel. Only one copy is visible at any width, so the landmark does not repeat for assistive technology.
- **Anchors and focus.** Anchor jumps and Tab stop 24px below the header, so the sticky header does not cover the focused element.
- **Contrast.** Measured in both themes from the real cascade: text at 4.5:1 or more, the line, the current mark, and the ring at 3:1 or more. the release checks ran it.
- **Touch targets.** Main navigation links are 40px tall, list links 32px (48px in the panel), the menu button 40 by 40px.
- **Motion and forced colors.** Under `prefers-reduced-motion: reduce` the ripple, the link transitions, and the panel fade stop. In forced colors mode the system colors are used.
- **Not checked yet.** Firefox and Safari: the popover, `:popover-open`, `@starting-style`, and `:has()`. Tested in Chrome so far.

### Hero

Pass a `hero` (usually a `Section` with `data-spacing="hero"`) to put it first in `<main>`, above the columns. With `hero` and `sidenav` or `toc`, `<main>` holds the hero, then `.ivn-page-body`: the side navigation, `div.ivn-page-main` (the inline table of contents and your children), and the table of contents column. With `hero` and neither, `<main>` holds the hero, then your children. Without `hero` the markup is the same as before.

### PageTocList

`PageTocList` is the table of contents list with the active heading marker, for a page that builds its own layout (a recipe template, for example). It renders only `<ul class="ivn-navlist">`. You write the wrapper and its label.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | `readonly TocItem[]` | required | The headings: `id`, `label`, `level?: 2 | 3`. |

```tsx
import { PageTocList } from '@ivn/foundations';

<nav aria-label="On this page">
  <PageTocList items={[{ id: 'intro', label: 'Sample intro' }]} />
</nav>
```

It is a client component. The hook behind it is not exported.
