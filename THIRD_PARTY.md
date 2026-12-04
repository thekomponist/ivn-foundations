# Third-party material

Everything that ships inside `@ivn/foundations` (`packages/foundations/dist`) and is not written by IVN.

## Shipped in the package

### Cinzel

- Use: headings (`font.family.display`).
- Copyright: Copyright 2020 The Cinzel Project Authors (https://github.com/NDISCOVER/Cinzel).
- Licence: SIL Open Font License 1.1. No Reserved Font Name. Full text: `packages/foundations/src/fonts/OFL-Cinzel.txt` (shipped as `dist/fonts/OFL-Cinzel.txt`).
- Source file: `Cinzel-VariableFont_wght.ttf` (Version 2.000), SHA-256 `3192c4e40421bf2824f40f5b0eba1047eacfa7b08d6e8ba6941b803e701a29bf`, 126,348 bytes.
- Shipped file: `fonts/Cinzel-Variable.woff2` (52,504 bytes), axis `wght` 400-900.

### AR One Sans

- Use: text, UI and labels (`font.family.text`).
- Copyright: Copyright 2022 The Ar-One-Sans Project Authors (https://github.com/niteeshy/ar-one-sans).
- Licence: SIL Open Font License 1.1. No Reserved Font Name. Full text: `packages/foundations/src/fonts/OFL-AROneSans.txt` (shipped as `dist/fonts/OFL-AROneSans.txt`).
- Source file: `AROneSans-VariableFont_ARRR,wght.ttf` (Version 1.001), SHA-256 `ef24729e3db021bd3eb59926081206729a979db4988c8160b025b0d72784bdeb`, 189,380 bytes.
- Shipped file: `fonts/AROneSans-Variable.woff2` (78,892 bytes), axes `wght` 400-700 and `ARRR` 10-60.

### How the font files were made

- Converted from the TTF files above to WOFF2 (brotli). Glyph data is unchanged. Only the container changes and the `DSIG` table is dropped. Under the OFL this is not a Modified Version, and the font names are kept.
- Not subset (full character set). Static instances are not shipped: the variable files cover every weight in use.

### IVN logo (trademark, not MIT)

- Owner: Irvan Irama Sayhbana. The IVN name and the IVN mark are trademarks of IVN. They are **not** covered by the MIT licence, and no right to use them is granted (see `LICENSE`).
- The IVN logo files, favicon and mark geometry are not part of this repository. The only copy is `assets/logo/ivn-mark-gold.svg`, shown at the top of the README.

### Lucide icons (`lucide-static` 1.84.0)

- 17 icons: `x`, `plus`, `minus`, `copy`, `check`, `chevron-down`, `chevron-right`, `arrow-right`, `menu`, `search`, `external-link`, `sun`, `moon`, `info`, `circle-check`, `triangle-alert`, `circle-alert`.
- Licence: ISC (Copyright (c) 2026 Lucide Icons and Contributors). Icons derived from Feather are also under MIT (Copyright (c) 2013-present Cole Bemis). Both notices below cover every icon.
- Not a dependency. The icons are copied from `lucide-static@1.84.0` with these changes only: the per-file licence comment, `width`, `height` and the `lucide` classes are removed; `class="ivn-icon"`, `aria-hidden="true"` and `focusable="false"` are added. Shapes are unchanged. Tarball integrity and the SHA-256 of every source SVG: `packages/foundations/src/icons/lucide.lock.json`.
- Shipped: `dist/icons/svg/*.svg` (`@ivn/foundations/icons/svg/*`), the shapes inside `icons.js` / `icons.cjs` (`@ivn/foundations/icons`), and the full licence text as `dist/icons/LICENSE-lucide.txt`.
- Licence text (from `lucide-static` 1.84.0 `LICENSE`):

```
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

The MIT License (MIT) (for the icons derived from the Feather project)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### GSAP (motion layer)

- `gsap` 3.15.1, a dependency of the package: GSAP Standard "no charge" licence (https://gsap.com/standard-license). Not open source. Free for websites and web apps, including commercial use. No attribution needed, but GSAP notices must not be removed. Not allowed inside visual no-code animation tools that compete with Webflow.
- Loaded only from the separate motion entry point; the CSS core does not need it. Redistributed unchanged (licence header intact) as `dist/vendor/gsap/gsap.min.js` and `ScrollTrigger.min.js` with their `.map` files, for plain HTML pages that load `motion.global.js`. The React entry `@ivn/foundations/motion` loads it with `import()` only when motion may run.

## Package licence

`@ivn/foundations` code is MIT (`LICENSE`). MIT covers the code only: the fonts above stay OFL 1.1, the Lucide icons stay ISC (and MIT for Feather), GSAP stays under its own licence, and the IVN logo and identity are not licensed.

## Not shipped (development only)

Build, test and lint tools in `devDependencies` are not part of the package and are not redistributed.
