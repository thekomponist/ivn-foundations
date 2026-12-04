# Icons

Seventeen small line icons that take the ink around them, as plain SVG files with one CSS class or as React components, with sizes and stroke widths from tokens.

An icon is a small line drawing that helps a word or fills an `IconButton`. It has no color of its own: it takes the ink of whatever it sits in (`currentColor`), so it is right on Night, on Marble, and on every surface as long as the text around it is right. There are seventeen icons, copied from Lucide, as plain SVG files and as React components.

The examples below use sample text. They are not real content.

## When to use an icon

Use an icon for an action people know well (close, add, copy, search, menu), for a direction (chevron, arrow, external link), and as a mark next to the text of a status.

Do not use an icon:

- as decoration or as an illustration. Use your logo (see [Logo](logo.md)).
- instead of a label for an action that is rare or risky. Use a `Button` with a text label.
- as the only sign of a status. Always write the status in words too.
- for the logo of another company.

## Decorative or meaningful

Most icons are decorative: the text next to them already says the same thing. A decorative icon is hidden from assistive technology. This is the default, so you write nothing.

An icon is meaningful only when it stands alone with no text and no button around it. That is rare. Give it `label`, and it gets `role="img"` and `aria-label`.

| Case | What to write | Result |
| --- | --- | --- |
| Icon beside a text label | `<PlusIcon />` | `aria-hidden="true"` and `focusable="false"`. |
| Icon inside `Button` or `IconButton` | `iconStart={<PlusIcon />}`, no `size`, no `label` | The button gives the size and the name. |
| Icon alone, with meaning | `<TriangleAlertIcon label="Warning" />` | `role="img"` and `aria-label="Warning"`. |
| Empty label | `label=""` | A mistake. It warns in development. Give a name or drop `label`. |

For an action with no text, use `IconButton`, not a bare icon. See [Button](button.md).

**Example: Decorative and meaningful**

```tsx
<Text><SearchIcon /> Search the sample list</Text>
<Text><TriangleAlertIcon label="Warning" /> Sample warning text</Text>
```

## Size and stroke width

An icon without `size` is 1em: it grows with the text beside it. In a button label or a paragraph this is almost always what you want. Fixed sizes are for places with no text size to follow.

| Size | Use for | Stroke (grid of 24) | Tokens |
| --- | --- | --- | --- |
| `1em` (default, no `data-size`) | Beside text: a paragraph, a button label, a link. | 2 | `stroke.icon.regular` |
| `16` | Dense lists, table cells, small marks in product screens. | 2 | `size.icon.sm`, `stroke.icon.regular` |
| `20` | `IconButton` size `sm` (40px). | 1.5 | `size.icon.md`, `stroke.icon.fine` |
| `24` | `IconButton` size `md` (48px), a lone icon in a header. | 1.5 | `size.icon.lg`, `stroke.icon.fine` |

Do not go below 16px. Icons above 24px are not part of this system.

The stroke is drawn in the grid of 24, so a bigger icon has a thicker line on screen. The width comes from tokens through `icon.css`. Every SVG also keeps `stroke-width="2"` as a fallback, but without `icon.css` the size is not controlled either, so always load it.

**Example: Four sizes**

```tsx
<CopyIcon />
<CopyIcon size={16} />
<CopyIcon size={20} />
<CopyIcon size={24} />
```

## Icons in buttons

Pass the icon to `iconStart` or `iconEnd` of `Button` and `ButtonLink`, or to `icon` of `IconButton`. The button sets the size and the stroke. It also hides the icon and uses its own label as the name. So give the icon no `size` and no `label`.

Put the icon before the label for an action that adds or starts (`PlusIcon`), and after it for a direction (`ArrowRightIcon`).

**Example: Icons in buttons**

```tsx
<Button iconStart={<PlusIcon />}>Add sample</Button>
<IconButton label="Close sample" icon={<XIcon />} />
<IconButton label="Close small sample" icon={<XIcon />} size="sm" />
```

## Icons with a status

The four status icons have four different shapes, so they are told apart without color: `InfoIcon` (circle with i), `CircleCheckIcon` (circle with a check), `TriangleAlertIcon` (triangle), and `CircleAlertIcon` (circle with an exclamation mark). Use them with the status text, never alone. There is no status message component yet.

**Example: Status icons with text**

```tsx
<Text><InfoIcon /> Sample information</Text>
<Text><CircleCheckIcon /> Sample success</Text>
<Text><TriangleAlertIcon /> Sample warning</Text>
<Text><CircleAlertIcon /> Sample error</Text>
```

## Color

There is no color prop. The icon takes `currentColor` from its parent: `foreground` in plain text, the muted ink in `<Text tone="muted">`, the button ink in a button, the link color in a link. Do not paint an icon with hex or `fill`. Do not put a gold icon on a Marble page (the contrast is too low). Do not give an icon `opacity` when it carries meaning.

## The seventeen icons

| Meaning | Lucide name | React export |
| --- | --- | --- |
| Close | `x` | `XIcon` |
| Add | `plus` | `PlusIcon` |
| Remove, less | `minus` | `MinusIcon` |
| Copy | `copy` | `CopyIcon` |
| Check, copied | `check` | `CheckIcon` |
| Open or close a part | `chevron-down` | `ChevronDownIcon` |
| Next, breadcrumb | `chevron-right` | `ChevronRightIcon` |
| Go on | `arrow-right` | `ArrowRightIcon` |
| Menu | `menu` | `MenuIcon` |
| Search | `search` | `SearchIcon` |
| External link | `external-link` | `ExternalLinkIcon` |
| Marble theme | `sun` | `SunIcon` |
| Night theme | `moon` | `MoonIcon` |
| Status: information | `info` | `InfoIcon` |
| Status: success | `circle-check` | `CircleCheckIcon` |
| Status: warning | `triangle-alert` | `TriangleAlertIcon` |
| Status: error | `circle-alert` | `CircleAlertIcon` |

Use `ExternalLinkIcon` as a decoration only. The link text still names the link. No other icons ship. See "Ask for a new icon" below.

**Example: Ten of the seventeen at 24px**

```tsx
import { iconNames } from '@ivn/foundations/icons';
// iconNames lists the 16 Lucide names, in the order of the table above.
```

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Put an icon beside a text label, and leave it decorative. | Use an icon as the only sign of a status or of a risky action. |
| Pass `<XIcon />` to `icon`, `iconStart`, or `iconEnd` with no `size` and no `label`. | Give a `size` or a `label` to an icon inside a button. The button owns both. |
| Use `IconButton` with a `label` for an action with no text. | Make a bare icon clickable with an `onClick`. |
| Leave the size at 1em beside text. | Set `font-size` or `width` on an icon to fit it. Use `size` 16, 20, or 24. |
| Use one style: the outline icons of this package. | Mix in filled or two color icons, or icons from another library, in the same view. |
| Let the parent set the color. | Paint an icon with hex, `fill`, a Tailwind color, or gold on Marble. |
| Use the four status shapes with status text. | Use `CircleAlertIcon` as a close button, or show a status by color alone. |
| Import from `@ivn/foundations/icons` and load `icon.css`. | Copy a Lucide file by hand, or install `lucide-react` next to this package and mix the two. |

## Install and use

Load `icon.css` after `surface.css`. The icons need the tokens (`tokens.css`) for sizes and stroke widths.

### Plain CSS

Every icon is one ready SVG file at `@ivn/foundations/icons/svg/<name>.svg`, with one file per Lucide name. Open the file and paste its content into your HTML. The icon must be inline: an `<img src="….svg">` cannot take the text color, so it is not supported.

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

<!-- decorative, 1em, beside text -->
<p class="ivn-text">
  <svg class="ivn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
  Copy the sample
</p>

<!-- fixed size: add data-size="16", "20" or "24" to the same svg -->
<!-- meaningful and alone: replace aria-hidden and focusable with role="img" aria-label="Warning" -->
```

The svg above is the file `copy.svg` as it ships. Keep the `viewBox`, the stroke, and the shapes as they are. In plain HTML the size is the attribute `data-size`, and no attribute means 1em.

In a plain HTML button, put the svg inside `<span class="ivn-button-icon" aria-hidden="true">`. See [Button](button.md).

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
import { Button, IconButton, Text } from '@ivn/foundations';
import { CopyIcon, PlusIcon, XIcon } from '@ivn/foundations/icons';

export function Sample() {
  return (
    <>
      <Text><CopyIcon /> Copy the sample</Text>
      <Button iconStart={<PlusIcon />}>Add sample</Button>
      <IconButton label="Close sample" icon={<XIcon />} />
    </>
  );
}
```

The icons are a separate entry point, so `@ivn/foundations` itself carries no icons. Each icon is its own export, so a bundler keeps only the ones you import. There is no generic `<Icon name="…">`, because it would pull in all seventeen. The components have no hooks and no `'use client'`, so they work in server components and add no client JavaScript.

## API

All of these are exported from `@ivn/foundations/icons`.

### Exports

| Export | Kind | Meaning |
| --- | --- | --- |
| `XIcon`, `PlusIcon`, … (17) | component | One component per icon. The names are in the table "The seventeen icons". |
| `iconNames` | `readonly` array | The 17 Lucide names, in the order of the table. |
| `IconName` | type | The union of the 17 names. |
| `IconProps` | type | The props of every icon component. |
| `IconSize` | type | `'1em' \| 16 \| 20 \| 24` |

`@ivn/foundations/icon.css` is the stylesheet. `@ivn/foundations/icons/svg/*` are the plain SVG files.

### Icon props

Every icon renders `<svg class="ivn-icon">` with `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, and round caps and joins. It also accepts the other `<svg>` attributes.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `size` | `IconSize` | `'1em'` | `1em` follows the text and writes no attribute. `16`, `20`, and `24` write `data-size`. |
| `label` | `string` | none | The name of a meaningful icon. Writes `role="img"` and `aria-label`. Without it the icon is hidden from assistive technology. An empty string warns in development. |
| `className` | `string` | none | Extra class, merged with `ivn-icon`. For layout only, never for color. |
| `ref` | `Ref<SVGSVGElement>` | none | Forwarded to the `<svg>`. |

The types reject `children`, `dangerouslySetInnerHTML`, `fill`, `stroke`, `strokeWidth`, `color`, `width`, `height`, and `viewBox`. The color comes from the parent. The stroke width comes from the tokens.

### Tokens

| Token | Value | Used for |
| --- | --- | --- |
| `--size-icon-sm` | 16px | `size` 16. |
| `--size-icon-md` | 20px | `size` 20. |
| `--size-icon-lg` | 24px | `size` 24. |
| `--stroke-icon-regular` | 2 | 1em and 16. |
| `--stroke-icon-fine` | 1.5 | 20, 24, and every `IconButton`. |

`icon.css` reads these and sets them on the icon through `--ivn-icon-stroke`. Do not set `--ivn-icon-stroke` yourself.

## Behavior

- **States.** An icon has no hover, focus, active, or disabled state of its own. The parent changes (a button, a link), and the icon follows its ink. An icon is never focusable.
- **Themes.** There are no rules per theme.
- **Forced colors.** The icon follows the system color of its parent: `CanvasText` in text, `LinkText` in a link, `ButtonText` in a button. This is checked in Chrome.
- **Screens.** The size does not change with the screen width. Only the parent changes.
- **Support.** Chrome only so far. Firefox and Safari are not tested.

## Ask for a new icon

Only the seventeen icons ship. To ask for one:

1. Check that the name exists in the locked Lucide version (1.84.0). Lucide sometimes renames an icon and keeps the old name as an alias.
2. Open an issue with the Lucide name, the use, and the place where it will appear.
3. The maintainer adds the icon in a release. Only the listed icons are copied from `lucide-static@1.84.0`, with no other version or license.
4. Moving to a new Lucide version is a separate, reviewed change.

Lucide is not a dependency of the package. You do not install it.

## License

The icons are copied from Lucide (`lucide-static` 1.84.0). Lucide is under the ISC license. Icons derived from Feather are also under the MIT license (Cole Bemis). Both notices are in `THIRD_PARTY.md` and in the package next to the SVG files. Keep them if you copy the SVG files into another project.
