# Contributing to IVN Foundations

Thank you for your interest in IVN Foundations. This guide explains how to report a problem, suggest a change, and send a pull request.

## Before you start

- IVN Foundations is the brand system of IVN. The look (colors, fonts, logo, mood) is decided by the owner. Changes that alter the identity are proposed in an issue first, not in a pull request.
- The IVN name and the IVN mark are trademarks and are not covered by the MIT license. They are not part of this repository, and contributions do not add them.
- The release tooling (token build, tests, packing) is kept by the maintainer and is not in this repository. Releases are built by the maintainer. A pull request changes the source and the docs; the change ships in the next release.

## Report a problem

Open an issue and include:

1. What you did: the page, the markup or component, and the package version (line 1 of `tokens.css`).
2. What you expected, and what happened instead.
3. Browser and operating system, and the theme (Night or Marble).
4. A screenshot when the problem is visual.

## Suggest a change

Open an issue that describes the need first: what you want to build and why the current components do not cover it. Wait for a reply before you write code for a new component.

## Send a pull request

1. Fork the repository and create a branch from `main`.
2. Run `npm install` at the root.
3. Make the change. Keep it small and about one thing.
4. Run the checks:

   ```sh
   npm run lint
   npm run typecheck
   ```

   If you changed a recipe or another HTML page, also run `npm run doctor -- path/to/page.html`.
5. Update the docs in `docs/` and the rules in `packages/foundations/llms.txt` when the change affects how the package is used.
6. Add a line under "Unreleased" in `CHANGELOG.md`.
7. Open the pull request and describe what changed and how you checked it.

## Rules for code

- **No hex colors, `rgb()`, or named colors** in components or examples. Use the token variables, such as `var(--color-surface-page-fg)`.
- **Plain HTML and CSS first.** Every component must work with the package CSS alone. React is a layer on top.
- **Accessibility floor.** WCAG 2.2 AA contrast in both themes, visible focus, full keyboard use, 24px touch targets, and `prefers-reduced-motion` respected. Status is never shown by color alone.
- **Spacing comes from the container**, not from margins on the children.
- **No invented data** in examples: use obvious sample text or `[needs confirmation]`.

## Rules for text

All text is in English, with American spelling: docs, comments, commit messages, and sample text. Follow [docs/writing-style.md](docs/writing-style.md). In short: plain, calm sentences, the reader as "you", no hype, no exclamation marks.

## License

By contributing, you agree that your contribution is licensed under the MIT license of this repository (see [LICENSE](LICENSE)).
