# Logo

Logo and LogoLink: your logo mark as inline SVG, colored from tokens per theme and surface, as an image, a decoration, or a link to the home page.

`Logo` wraps the shapes of a mark in an inline SVG, and the color comes from tokens, so the same markup is gold on Night and navy on Marble. `LogoLink` makes the mark a link to the home page. You supply the mark: a `viewBox` and the shapes inside it.

The IVN mark is not included in this repository. The IVN name and the IVN mark are trademarks of IVN, and no right to use them is granted. The examples on this page use a sample circle.

## The mark in both themes

Each theme paints its own color. Night gives gold on the page and plate surfaces. Marble gives navy. The mark never uses gold on Marble, because gold on Ivory reaches only 2.04:1.

**Example: Logo in both themes**

```html
<svg class="ivn-logo" viewBox="0 0 32 32" height="32" role="img" aria-label="Sample">
  <circle cx="16" cy="16" r="12"/>
</svg>
```

The mark follows the surface it sits on. On a Sand card in Night it turns navy, and on a Stone card in Marble it turns ivory. You write nothing for this: `theme.css` points `--color-logo` to the right color for each `data-surface`.

**Example: Logo on a card**

```html
<section data-surface="card" style="padding: var(--space-4)">
  <svg class="ivn-logo" viewBox="0 0 32 32" height="32" role="img" aria-label="Sample">…</svg>
</section>
```

## Prepare your mark

- Use one flat shape or a few flat shapes, with no `fill`, `stroke` color, gradient, or embedded image. The color comes from CSS (`fill: currentColor`).
- Keep the `viewBox` tight around the mark. The width of the mark follows the `viewBox`.
- Paste the shapes as they are from your official file. Do not redraw them.

## When to use the logo

- Use `LogoLink` in the site header, as the first tab stop after the skip link.
- Use one mark per view as a focal point. A closing band or a footer may use `size="lg"`, but not on the same screen as the header mark.
- Use it on an empty state, a sign-in page, or a 404 page.
- Use `decorative` when the name is already written next to the mark.

Do not use it for these jobs:

- **An avatar, an og:image, an email, or a favicon.** Use fixed-color image files of your own logo.
- **A pattern, a texture, a bullet, an icon inside a sentence, or a status marker.** Use an ornament or an icon.
- **A mark on top of a photo or an illustration.** No surface guarantees enough contrast there.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Use `LogoLink` in the header, aligned left with the content edge. The link has no padding for this reason. | Add padding or `overflow: hidden` to the wrapper of the logo link. The mark moves off the content edge, or the ring and ripple are cut. |
| Let the `brand` tone work alone. On a card, the color changes through `data-surface`. | Write a `fill` attribute, a hex color, a Tailwind color class, or gold on Marble. Use `tone` instead. |
| Keep the mark at 32px or more on screen. | Make it smaller than 32px. |
| Give the mark one quarter of its height as free space on every side, from the container: a Stack gap, or Section or Container padding. | Put text, a line, a surface edge, or another mark inside that space. Do not use a margin on the mark. |
| Use `decorative` when the name is written next to the mark. | Leave a named mark next to the same name. A screen reader says it twice. |
| Use one mark per view. | Repeat the mark as a pattern, a bullet, or a texture. |
| Keep the mark as it is: flat shapes, one color. | Add a glow, a shadow, an outline, a gradient, a circle or box behind it, or any motion. |
| Write the label in the page language. | Add a `<title>` inside the SVG. The name would be given twice. |

## Size and free space

The height comes from tokens. The width follows the `viewBox`, so the mark never stretches.

| Size | Height | Use for |
| --- | --- | --- |
| `responsive` (default) | 32px below 960px, 40px from 960px | Header |
| `sm` | 32px | The smallest size allowed on screen. Fixed at every width. |
| `md` | 40px | Fixed at every width. |
| `lg` | 64px | Closing band, footer, empty state, 404 page. |

The minimum is 32px. For a larger mark, such as an illustration on a 404 page, set `--ivn-logo-size` on the element to a multiple of 8, never below 32px.

Free space is one quarter of the height of the mark on every side: 8px at `sm`, 10px at `md`, and 16px at `lg`. Nothing sits inside it. The container gives this space with a gap or padding, not a margin on the mark.

A link needs more. The focus ripple ends 23px from the edge of the link, so a header leaves 24px around the link. Do not set `overflow: hidden` on the header.

Place the mark on the left. In a header, the left edge of the mark lines up with the left edge of the content, so the link has no padding.

## Tone

| Tone | Color | Use for |
| --- | --- | --- |
| `brand` (default) | `--color-logo`: gold on Night page and plate, navy on Marble page and plate and on a Sand card, ivory on a Stone card | Almost always. |
| `ink` | `--color-foreground`: the text ink of the surface. On Night page it is Ivory. | A mark next to text, or in a dense area that must stay quiet, such as a product footer. |

Every pair is an anchor color measured at 3:1 or more against its surface, in both themes. The lowest is ivory on Stone at 6.41:1.

**Example: Brand and ink tones and fixed sizes**

```html
<svg class="ivn-logo" viewBox="0 0 32 32" height="32" role="img" aria-label="Sample">…</svg>
<svg class="ivn-logo" data-tone="ink" viewBox="0 0 32 32" height="32" role="img" aria-label="Sample">…</svg>
<svg class="ivn-logo" data-size="lg" viewBox="0 0 32 32" height="32" role="img" aria-label="Sample">…</svg>
```

## The link to the home page

`LogoLink` is a link with an accessible name. The mark inside is hidden from screen readers, so the name has one source. The link has the focus ring and ripple of the focus layer. Hover and active do not change the mark.

On the home page, set `current`. The link gets `aria-current="page"` and the default cursor. It looks the same, with no line or dot.

**Example: Logo link**

```html
<a class="ivn-logo-link ivn-focus-ripple" href="/" aria-label="Home" aria-current="page">
  <svg class="ivn-logo" viewBox="0 0 32 32" height="32" aria-hidden="true">
    <circle cx="16" cy="16" r="12"/>
  </svg>
</a>
```

## Install and use

Load `logo.css` last, after `layout.css`. The theme layer must be loaded too, because it gives `--color-logo` per surface.

### Plain CSS

```html
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/theme.css">
<link rel="stylesheet" href="css/typography.css">
<link rel="stylesheet" href="css/layout.css">
<link rel="stylesheet" href="css/logo.css">

<!-- A mark that stands alone -->
<svg class="ivn-logo" viewBox="0 0 32 32" height="32" role="img" aria-label="Sample">
  <circle cx="16" cy="16" r="12"/>
</svg>

<!-- A decoration: the name is written nearby -->
<svg class="ivn-logo" data-size="lg" viewBox="0 0 32 32" height="32" aria-hidden="true">…</svg>
```

`height="32"` is a fallback for when the CSS does not load. Without it an inline SVG is 300 by 150 pixels. The CSS always overrides it.

The attributes are `data-size` (`sm`, `md`, `lg`) and `data-tone="ink"` on `.ivn-logo`, and `aria-current="page"` on `.ivn-logo-link`. Without `data-size` the mark is responsive. Without `data-tone` it is `brand`.

### React and Next.js

```tsx
import '@ivn/foundations/logo.css';
import { Container, LogoLink } from '@ivn/foundations';

export function SiteHeader({ isHome }: { isHome: boolean }) {
  return (
    <header>
      <Container>
        <LogoLink href="/" viewBox="0 0 32 32" current={isHome} label="Home">
          <circle cx="16" cy="16" r="12" />
        </LogoLink>
      </Container>
    </header>
  );
}
```

Both components have no hooks, so they work in server components. With a router, pass its link as `as`. It must render an `<a href>`. Keep your mark in one component of your own, so every page uses the same shapes.

## API

### Logo props

`Logo` is exported from `@ivn/foundations`. It renders `<svg class="ivn-logo">`. The types are `LogoProps`, `LogoSize`, and `LogoTone`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `viewBox` | `string` | required | The viewBox of your mark. |
| `children` | `ReactNode` | required | The shapes of your mark, with no fill. |
| `size` | `'responsive' \| 'sm' \| 'md' \| 'lg'` | `'responsive'` | Height from the size tokens. `responsive` is 32px below 960px and 40px above. `sm`, `md`, and `lg` are 32, 40, and 64px at every width. |
| `tone` | `'brand' \| 'ink'` | `'brand'` | `brand` is the logo color of the surface. `ink` is the text ink. |
| `label` | `string` | `'IVN'` | The accessible name of a mark that stands alone. Not used when `decorative`. An empty label prints a warning in development. |
| `decorative` | `boolean` | `false` | Sets `aria-hidden="true"` and removes the role and the name. |
| `className` | `string` | none | Extra class. Use it for layout only, never for color. |
| `ref` | `Ref<SVGSVGElement>` | none | Forwarded to the `<svg>`. |

`Logo` also accepts the other SVG attributes, but not `fill` or `role`.

### LogoLink props

`LogoLink` renders `<a class="ivn-logo-link ivn-focus-ripple">` with a decorative `Logo` inside. The type is `LogoLinkProps`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link goes, usually `/`. |
| `viewBox` | `string` | required | Passed to `Logo`. |
| `children` | `ReactNode` | required | The shapes of your mark, passed to `Logo`. |
| `label` | `string` | `'IVN'` | The accessible name of the link. Follow the page language. |
| `current` | `boolean` | `false` | Adds `aria-current="page"`. Set it on the home page. |
| `size` | `'responsive' \| 'sm' \| 'md' \| 'lg'` | `'responsive'` | Passed to `Logo`. |
| `tone` | `'brand' \| 'ink'` | `'brand'` | Passed to `Logo`. |
| `as` | `ElementType` | `'a'` | A router link component. It must render an `<a href>`. |
| `className` | `string` | none | Extra class. Use it for layout only. |
| `ref` | `Ref<HTMLAnchorElement>` | none | Forwarded to the `<a>`. |

`PageFrame` takes the mark through its `home` prop: `home={{ href: '/', viewBox: '0 0 32 32', mark: <circle cx="16" cy="16" r="12" /> }}`.

## Behavior

### Colors

`--color-logo` is a flat role. It is the `logo` color of the page surface in each theme, and `theme.css` points it to the plate and card colors under `data-surface`. A section with its own `data-theme` takes the colors of that theme.

### Focus

Only `LogoLink` takes focus. It is one tab stop, and Enter opens it. The ring is 2px with a 3px offset, in the ring color of the surface, and two ripple lines move out from it. A mouse click does not show the ring. The ripple stops under `prefers-reduced-motion: reduce`, and the solid ring stays.

### Forced colors

In forced colors mode (Windows high contrast), the mark becomes `CanvasText`, and `tone="ink"` follows it. A mark inside a link becomes `LinkText`. The ripple is off, and the system draws the solid ring.

## Accessibility

- **Structure.** A mark that stands alone is `<svg role="img" aria-label="…">`. A decorative mark is `aria-hidden="true"`. In a link, the SVG is always hidden and the name is on the `<a>`.
- **Keyboard.** Only `LogoLink` takes focus, in source order. In a header it comes right after the skip link.
- **Contrast.** The mark is a graphic, so the target is 3:1 (WCAG 1.4.11). Every logo color passes in both themes on every surface.
- **Touch target.** The link box is the mark box. Keep it at least 24px wide.
- **Not checked yet.** Firefox and Safari. Tested in Chrome so far.
