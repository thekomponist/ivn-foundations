# Use it in a project with a build

Install @ivn/foundations from a release tarball, import the CSS, and theme the root of a project with a bundler.

Use this path when your project has npm and a bundler, such as Next.js or Vite. The CSS is the same as in [plain HTML](start-plain-html.md). The package adds imports, types, and React components.

## Install the package

The package is installed from a release tarball, not from the npm registry. Release tarballs are not published in this repository at the moment. If you have one:

1. Put it in your project, for example in a `vendor/` folder.
2. Add the path to the tarball in the `package.json` of your project, then run `npm install`.

```json
{
  "dependencies": {
    "@ivn/foundations": "file:vendor/ivn-foundations-0.1.1.tgz"
  }
}
```

Line 1 of `tokens.css` names the version, for example `/* @ivn/foundations v0.1.1 */`. To check a page, clone this repository, run `npm install`, then `npm run doctor -- path/to/page.html`.

## Import the CSS

Import the stylesheets once, in a root file, in this order.

```js
import '@ivn/foundations/fonts.css';
import '@ivn/foundations/tokens.css';
import '@ivn/foundations/theme.css';
import '@ivn/foundations/typography.css';
```

Add each component file after `typography.css`, in the order shown on the page of that component. `reveal.css` loads last.

## Theme the root

Set `data-theme="night"` on `<html>` and put the boot script first in `<head>`. It sets the real theme before the first frame. The full React and Next.js example is on the [Theme](theme.md) page.

```tsx
import { themeBootScript } from '@ivn/foundations/theme';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="night" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

## Optional: use React components

React 19 is an optional peer dependency. Import components from the package entry point.

```tsx
import { Heading, Text } from '@ivn/foundations';

export function Sample() {
  return (
    <>
      <Heading level={1}>Sample heading</Heading>
      <Text>Sample text.</Text>
    </>
  );
}
```

## Optional: use Tailwind

Tailwind CSS v4 is an optional peer dependency. Import `tailwind.css` after `tokens.css`. Utilities such as `bg-surface-page-bg` and `text-surface-page-fg` then read the package tokens.

```css
@import 'tailwindcss';
@import '@ivn/foundations/tokens.css';
@import '@ivn/foundations/tailwind.css';
```

Never swap colors with `dark:` or a media query. The variables change by themselves when `data-theme` changes.

Tested in Chrome so far. Firefox and Safari are not checked yet.
