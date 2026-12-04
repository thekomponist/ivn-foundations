# @ivn/foundations

The package source of IVN Foundations, the IVN brand system for the web. For an overview and install steps, see the [repository README](../../README.md).

## Folders

| Path | What it holds |
| --- | --- |
| [`src/css`](src/css) | The CSS: `tokens.css`, `theme.css`, `fonts.css`, and one file per component. Works without a build step. |
| [`src/react`](src/react) | React components. The markup is the same as the plain HTML in the docs. |
| [`src/theme`](src/theme) | The theme runtime and boot script (Night and Marble, no flash on load). |
| [`src/motion`](src/motion) | The optional motion layer (React entry and `motion.global.js` for plain HTML). |
| [`src/icons`](src/icons) | Seventeen Lucide icons as SVG files and React components. |
| [`src/contrast`](src/contrast) | `checkLegibility()` and `checkSignals()`: WCAG contrast checks from the real CSS cascade. |
| [`src/fonts`](src/fonts) | The bundled fonts. |
| [`recipes`](recipes) | Three complete page templates to copy. |
| [`llms.txt`](llms.txt) | Every rule in one file, for coding agents. Read it before you write markup. |

## Entry points

After install, the package exposes:

- `@ivn/foundations`: React components.
- `@ivn/foundations/icons`, `@ivn/foundations/motion`, `@ivn/foundations/theme`, `@ivn/foundations/contrast`.
- `@ivn/foundations/<name>.css`: one stylesheet per part, for example `tokens.css` or `button.css`.
- `@ivn/foundations/theme.global.js` and `motion.global.js`: scripts for plain HTML.
- `@ivn/foundations/recipes/*`, `fonts/*`, and `llms.txt`.

The full list and the load order are in [`llms.txt`](llms.txt), section "Entry points".

## License

MIT for the code. Fonts, icons, and GSAP have their own terms, and the IVN name and mark are not licensed: see [LICENSE](LICENSE) and [THIRD_PARTY.md](../../THIRD_PARTY.md).
