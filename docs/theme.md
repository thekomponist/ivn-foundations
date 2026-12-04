# Theme

Night and Marble themes, the surface rules that paint them, a boot script with no flash, and the theme switch.

The theme layer sets which theme a page uses (Night or Marble), paints each theme and surface with its own ink, restores the saved choice before the first frame, and gives the reader a switch. Use it on every page that loads `tokens.css`.

## The theme switch in both themes

The switch has two buttons, Night and Marble. The selected one shows a small dot, so the state is never color alone. Press Tab to reach it, then Enter or Space to choose. The whole page changes at once.

**Example: Theme switch**

```html
<div class="ivn-theme-switch" role="group" aria-label="Theme">
  <button type="button" class="ivn-theme-switch__option ivn-focus-ripple"
    data-theme-value="night" aria-pressed="true">
    <span class="ivn-theme-switch__mark" aria-hidden="true"></span>Night
  </button>
  <button type="button" class="ivn-theme-switch__option ivn-focus-ripple"
    data-theme-value="marble" aria-pressed="false">
    <span class="ivn-theme-switch__mark" aria-hidden="true"></span>Marble
  </button>
</div>
```

The switch in these examples is the real one. It changes the theme of this whole page, not only of its own panel. The selected look follows the theme of `<html>`, so both panels show the same selected button.

## When to use the theme layer

- Load `theme.css` on every page that loads `tokens.css`. It paints the page and every themed section.
- Add one switch per view, in the header (`sm`) or on a settings page (`md`). If you add two, for example in the header and in a phone menu, they always agree.
- Use `data-surface` on any element that needs its own background, so its children read the right ink.

Do not use it for these jobs:

- **An effects switch or a calm mode.** Neither exists. Motion turns off only through the operating system setting `prefers-reduced-motion`.
- **Choosing a component color.** Components read roles. The surface decides which ink a role gives.
- **A complete card with padding and corners.** That is a separate block that uses `data-surface` from this layer.
- **Changing the theme of one section from the switch.** A section with its own `data-theme` keeps it. The switch changes only `<html>`.
- **A page that must stay in one theme**, such as a print cover. Use `theme.css` and leave out the switch and the boot script.

## Do's and don'ts

| Do | Do not |
| --- | --- |
| Put the boot script as the first element in `<head>`, before any stylesheet, with no `defer` or `async`. | Load the boot script with `defer`, `async`, or `type="module"`. The first frame can paint in the wrong theme. |
| Load `tokens.css` first, then `theme.css`. | Load `theme.css` alone, or before `tokens.css`. The surface rules then lose to the theme rules. |
| Use `data-surface="card"` or `"plate"` for each colored area, and let children read flat roles such as `var(--color-foreground)`. | Write ink variables from another surface inside it. |
| For a band that must stay Night, write `data-theme="night" data-surface="plate"` on one element. | Rely on a media query or a `dark:` class for a dark band. Themes change only through `data-theme`. |
| Render menus, dialogs, toasts, and tooltips outside nested themed sections: at the end of `<body>`, in a `<dialog>`, or with the Popover API. | Use `z-index` inside a themed section and expect it to reach outside. Every `[data-theme]` and `[data-surface]` traps it. |
| Listen to `ivn:themechange` when a canvas or chart draws colors once, then read the variables again. | Read the theme from `matchMedia` yourself. The runtime already decides. |
| Nest page, then plate, then card. A theme inside any surface is also fine. | Put a card in a card, a plate in a plate, or a plate in a card. The edge disappears. |
| Keep one filled button per view. The switch is outlined by design. | Fill the switch with the primary color. It would be a second filled button. |
| Use the labels Night and Marble. Translate only the group label. | Replace the labels with icons, or add a third option such as System. |
| Leave the rule that hides the switch without JavaScript alone. | Show a switch on a page where the boot script does not run. It would do nothing. |
| Give `<body>` no background of its own. | Paint `<body>` with a background. It hides the focus ripple. |

## Load order and files

Put the boot script first, then the stylesheets in this order.

| Order | Import | Contents | Required |
| --- | --- | --- | --- |
| 1 | `themeBootScript` or `theme.global.js` | Reads the saved choice or the system setting, then sets `data-theme` and `data-theme-js` on `<html>`. | Yes, if there is a switch |
| 2 | `@ivn/foundations/fonts.css` | Fonts. | Yes |
| 3 | `@ivn/foundations/tokens.css` | Variables for both themes. It paints nothing. | Yes |
| 4 | `@ivn/foundations/theme.css` | Paints each theme and surface, freezes transitions during a change, and styles the switch. | Yes |

`theme.css` is separate from `tokens.css` because `isolation` on every `[data-theme]` traps `z-index`. If you only need the variables, load `tokens.css` alone.

If you put the stylesheets in a cascade layer, put both in the same layer, or put `theme.css` in a later one. If only `theme.css` is in a layer, or it loads first, a surface loses to the theme on an element that has both attributes.

## Attributes

| Attribute | Where | Values | Meaning |
| --- | --- | --- | --- |
| `data-theme` | `<html>` (set by the boot script and the switch), or any section (fixed) | `night`, `marble` | The theme. No attribute means Night. Each `data-theme` starts a new `page` surface. |
| `data-surface` | Any element inside a theme | `plate`, `card` | Points the flat roles to that surface ink. There is no `page` value. To return to the page, open a new `data-theme`. |
| `data-theme-value` | A button inside `.ivn-theme-switch` | `night`, `marble` | The theme that button chooses. |
| `data-theme-js` | `<html>`, set by the boot script | Empty | Tells `theme.css` that the boot script ran. Without it, the switch is hidden. Not for your code. |
| `data-theme-switching` | `<html>`, set and removed by the runtime | Empty | Freezes transitions during one change. Not for your code. |

`data-theme` and `data-surface` can sit on one element. The surface wins. Example: `<section data-theme="night" data-surface="plate">` is an Abyss band on a Marble page.

## Surfaces and ink

Every `:root`, `[data-theme]`, and `[data-surface]` paints `background-color` from `--color-background` and `color` from `--color-foreground`. It also sets `isolation: isolate`, and sets `--ivn-focus-ring` and `--ivn-focus-ring-crest` for the focus ripple.

`data-surface="plate"` and `data-surface="card"` point the flat roles to that surface set: `background`, `foreground`, `muted-foreground`, `subtle-foreground`, `accent`, `accent-foreground`, `border`, `input`, `ring`, `ring-crest`, `primary`, `primary-foreground`, `primary-hover`, `primary-ink`, and `ornament`. On a card, the `status-*` roles point to the card status set too. `--color-card`, `--color-card-foreground`, and `--color-muted` stay as they are, because their names refer to other surfaces.

So a component that reads `var(--color-foreground)`, or a Tailwind utility such as `text-foreground`, uses the right ink on a card or a plate without any prop.

**Example: Surfaces set their own ink**

```html
<section data-surface="plate">
  <p>Plate: body text</p>
  <p class="muted">Muted text</p>
</section>
<section data-surface="card">
  <p>Card: body text</p>
  <p class="muted">Muted text</p>
</section>
<section data-theme="night" data-surface="plate">
  <p>A band that stays Night</p>
</section>

<style>
  section { padding: var(--space-4); }
  .muted { color: var(--color-muted-foreground); }
</style>
```

`color-scheme` (scrollbars and native controls) follows the brightness of the surface.

| Surface | Night | Marble |
| --- | --- | --- |
| `page` | dark | light |
| `plate` | dark | light |
| `card` | light | dark |

Allowed nesting: page, plate, card. Also page, card. A theme inside any surface starts a new page. Not allowed: card in card, plate in card, and plate in plate.

## Behavior

### The boot script

The script runs before the first frame, so a saved choice never flashes the wrong theme. It does these steps in order:

1. Sets `data-theme-js` on `<html>`, even if storage is blocked.
2. Reads `localStorage["ivn-theme"]`. If the value is `night` or `marble`, it uses it.
3. Otherwise it follows the operating system: `prefers-color-scheme: light` gives Marble, anything else gives Night.

Everything is inside `try/catch`, so blocked storage (private mode, a sandboxed iframe) never breaks the page.

### First visit follows the system

Until the reader chooses, the theme follows the operating system, and a change of the system setting while the page is open is followed at once, without saving. When the reader presses a button, that choice is saved and used from then on. The switch keeps two options. There is no System option. Night stays the face of the brand for brand material and examples.

### Without JavaScript

The page shows Night. The switch is not shown, because `theme.css` hides `.ivn-theme-switch` until `data-theme-js` exists. A switch is only useful where the boot script is installed, so do not add a switch to a page without it.

### Choosing a theme

A click, Enter, or Space on a button does these steps:

1. Sets `data-theme-switching` on `<html>`.
2. Sets `data-theme` on `<html>`.
3. Saves the choice to `localStorage`. A storage error is ignored.
4. Updates `aria-pressed` on every switch on the page.
5. Sends the `ivn:themechange` event on `document`.
6. Removes `data-theme-switching` after two animation frames.

The change is immediate. There is no fade or view transition, and `data-theme-switching` stops all transitions during it, so every element changes in the same frame. Choosing the theme that is already selected changes nothing. Other tabs follow through the `storage` event, without saving again. Only `<html>` changes. A section with its own `data-theme` stays as it is.

### Events

`ivn:themechange` fires on `document` after every change from the switch, from `setTheme`, from another tab, and from a system change before a choice. The value is in `event.detail.theme`.

```js
document.addEventListener('ivn:themechange', (event) => {
  console.log(event.detail.theme); // "night" or "marble"
});
```

## Install the boot script

### Plain HTML

Copy `dist/css`, `dist/fonts`, and `dist/theme.global.js` from the package and keep the folder layout. Put the script first in `<head>`.

```html
<!doctype html>
<html lang="en" data-theme="night">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sample page</title>
  <script src="theme.global.js"></script>
  <link rel="stylesheet" href="css/fonts.css">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/theme.css">
</head>
<body>
  <header>
    <div class="ivn-theme-switch" role="group" aria-label="Theme">
      <button type="button" class="ivn-theme-switch__option ivn-focus-ripple"
        data-theme-value="night" aria-pressed="true">
        <span class="ivn-theme-switch__mark" aria-hidden="true"></span>Night
      </button>
      <button type="button" class="ivn-theme-switch__option ivn-focus-ripple"
        data-theme-value="marble" aria-pressed="false">
        <span class="ivn-theme-switch__mark" aria-hidden="true"></span>Marble
      </button>
    </div>
  </header>
  <main>
    <h1>Sample heading</h1>
    <p>Sample text.</p>
  </main>
</body>
</html>
```

`theme.global.js` runs the boot, wires every `.ivn-theme-switch` on the page, keeps `aria-pressed` in sync, follows other tabs, and sets `window.IVNTheme = { get, set, subscribe }` for your own scripts.

If your site blocks inline scripts with a Content Security Policy, use the external file as above, or allow the inline script by the `sha256` hash of its text. The script must stay blocking: no `async` and no `defer`.

### React and Next.js

Put `themeBootScript` first in `<head>` with `dangerouslySetInnerHTML`, then import the stylesheets. The server always renders Night. The boot script then sets the real theme before the first frame, so add `suppressHydrationWarning` to `<html>`.

```tsx
import '@ivn/foundations/fonts.css';
import '@ivn/foundations/tokens.css';
import '@ivn/foundations/theme.css';
import { ThemeSwitch } from '@ivn/foundations';
import { themeBootScript } from '@ivn/foundations/theme';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="night" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <header>
          <ThemeSwitch />
        </header>
        {children}
      </body>
    </html>
  );
}
```

Check the order of the `<head>` in the page source. Some frameworks place stylesheet links before your script. The script must come before the first stylesheet.

### Optional: use Tailwind

`theme.css` is plain CSS and works with Tailwind v4. Import `tailwind.css` after `tokens.css`. Utilities such as `text-foreground` and `ring-ring` then use the ink of the surface they sit on.

## API

### ThemeSwitch props

`ThemeSwitch` is exported from `@ivn/foundations`. It renders the same markup as the plain HTML switch.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `size` | `'sm' \| 'md'` | `'sm'` | `sm` is 40px tall, for a header or toolbar. `md` is 48px, for a settings page or a phone menu. |
| `label` | `string` | `'Theme'` | The accessible name of the group. Follow the page language, for example "Tema" on an Indonesian page. The button labels Night and Marble are not translated. |
| `className` | `string` | none | Extra class on the wrapper. Use it for layout only, never for color, padding, or radius. |

### useTheme

`useTheme(): Theme` returns the current theme and re-renders on every change, including a change from another tab or the system. Use it when a React component must know the theme. Do not use it to choose colors. Colors follow the theme through the variables.

```tsx
import { useTheme } from '@ivn/foundations';

export function ThemeName() {
  const theme = useTheme();
  return <p>Current theme: {theme}</p>;
}
```

### Runtime: @ivn/foundations/theme

This entry point has no React and is safe on the server. The functions that touch the DOM do nothing on the server. All of it is also exported from `@ivn/foundations`.

| Export | Type | What it does |
| --- | --- | --- |
| `THEME_STORAGE_KEY` | `'ivn-theme'` | The `localStorage` key that holds the choice. |
| `THEME_CHANGE_EVENT` | `'ivn:themechange'` | The event name. |
| `ThemeChangeDetail` | type | The shape of `event.detail`: `{ theme }`. |
| `themeBootScript` | `string` | The boot script as text, for an inline script. About 1.1 KB. |
| `bootTheme()` | function | The boot steps. Call it only if you build your own loader. The plain HTML file calls it for you. |
| `isTheme(value)` | type guard | True if the value is `night` or `marble`. |
| `getTheme()` | `Theme` | The current theme, from `<html data-theme>`. |
| `getStoredTheme()` | `Theme \| null` | The saved choice, or `null` if there is none or storage is blocked. |
| `getSystemTheme()` | `Theme` | The theme the operating system asks for. |
| `setTheme(theme)` | function | Chooses a theme as a button press does: changes `<html>`, saves, updates switches, sends the event. Other values are ignored. |
| `subscribeTheme(callback)` | returns an unsubscribe function | Calls `callback(theme)` after each change. Also follows other tabs while subscribed. Fits `useSyncExternalStore`. |
| `connectThemeSync()` | returns a disconnect function | Follows choices made in other tabs. Calls are counted. |
| `syncThemeSwitches(root?)` | function | Sets `aria-pressed` on every switch inside `root` (default `document`) to match the theme. |
| `themes`, `defaultTheme`, `Theme` | values and type | `['night', 'marble']`, `'night'`, and the union of the two names. |

```js
import { getTheme, setTheme, subscribeTheme } from '@ivn/foundations/theme';

const stop = subscribeTheme((theme) => {
  console.log(theme);
});

setTheme('marble');
console.log(getTheme()); // "marble"
stop();
```

## Layers and overlays

Every `[data-theme]` and `[data-surface]` sets `isolation: isolate`, so it becomes a stacking context. A `z-index` inside it does not compete with elements outside it. This is on purpose: it puts the focus ripple above the surface background and behind the content.

For menus, dialogs, toasts, and tooltips, render them where no themed section traps them: at the end of `<body>`, in a `<dialog>` opened with `showModal()`, or with the Popover API, which uses the top layer. Content you move there must carry its own `data-surface` or theme if it needs different ink.

## Accessibility

- **Structure.** The switch is a `<div role="group" aria-label="Theme">` with two `<button type="button">` elements. Each uses `aria-pressed`. Screen readers say "pressed" after you activate a button, so no live region is needed.
- **Keyboard.** Tab enters the group at Night, then Marble, then leaves. Enter and Space choose. There are no arrow keys and no global shortcut, because a shortcut can clash with the browser or a screen reader. Focus stays on the button you pressed, and the ring changes to the new theme at once.
- **Not color alone.** The selected button has a dot, a label in the foreground color, and `aria-pressed`. The background difference is deliberately quiet and is not relied on.
- **Contrast.** Every pair is already in the contrast spec, per surface and theme, and the release checks measured them from the real cascade.
- **Touch target.** The `sm` option is 30px high and the `md` option is 38px, both above the 24px minimum.
- **Reduced motion.** Hover transitions and the ripple stop under `prefers-reduced-motion: reduce`. The solid ring stays. A theme change is never animated.
- **Forced colors.** The selected option uses `Highlight` and `HighlightText`, and the dot stays visible.
- **WCAG 2.2.2.** The ripple on a focused option loops. This exception is accepted in.
- **Keep.** Give the switch a group label in the page language. Do not remove the dot or the label.

Tested in Chrome so far. Firefox and Safari are not checked yet.

## Sizes and layout

| Size | Height | Option height | Use for |
| --- | --- | --- | --- |
| `sm` (default) | 40px | 30px | Header, toolbar |
| `md` | 48px | 38px | Settings page, phone menu |

The switch is about 179px wide at `sm`, so it fits a 320px screen and never wraps. If a header is too full, move the switch into the menu at `md` instead of shrinking it. Leave 23px around an option for the ripple, and do not set `overflow: hidden` on the header, because it would cut the ripple.
