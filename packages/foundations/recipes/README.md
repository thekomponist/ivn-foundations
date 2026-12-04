# Recipes

Complete page templates in plain HTML that use only the package CSS. Copy one, keep the structure, and replace every sample text.

| File | For | Docs |
| --- | --- | --- |
| [`explainer.html`](explainer.html) | A long page read in order: hero, table of contents, tables, code, diagram. | [Explainer](../../../docs/recipes-explainer.md) |
| [`tool.html`](tool.html) | One task: fill in an input, run it, read the result and its status. | [Tool](../../../docs/recipes-tool.md) |
| [`case-study.html`](case-study.html) | A case with a slot for your own simulation canvas, and tabs for results and method. | [Case study](../../../docs/recipes-case-study.md) |

## Use a recipe

1. Copy `dist` of a release build next to your page, keeping the folder layout. The recipes link the files with `../css/...`, `../theme.global.js`, and `../motion.global.js`. Release builds are not published in this repository at the moment.
2. Copy the recipe into a folder next to `css/`, for example `pages/`.
3. Replace the sample text and the sample circle in the header with your own logo. Keep `data-ivn-recipe` on `<html>`.
4. Do not add colors, fonts, or sizes of your own: change the content, not the look.

The installed copies are at `@ivn/foundations/recipes/<name>.html`.
