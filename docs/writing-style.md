# Writing style for IVN Foundations

Applies to every page in `docs/`, every `README.md`, `packages/foundations/llms.txt`, `skill/`, and comments in the code. Language: English, American spelling.

Based on the [Google developer documentation style guide](https://developers.google.com/style) (CC BY 4.0). Where this file is stricter, this file wins.

## Voice

1. Write plainly and calmly. The brand is quiet luxury, so the voice has no jokes, slang, hype, or pop references.
2. Address the reader as "you". Use active voice. Put the condition before the instruction: "If you use Tailwind, import `tailwind.css` after `tokens.css`."
3. No exclamation marks. No "please", "simply", "just", "easy", "quickly", "let's", or "note that".
4. Cut filler. If a sentence still works without a word, remove the word.
5. Vary sentence openings. Do not start every sentence with "You can".
6. Never announce a feature that does not exist. If something is planned, say nothing, or mark it `[needs confirmation]`.
7. No invented data: no made-up numbers, clients, quotes, or contacts. Examples use obvious sample text such as "Sample heading".
8. Read each page aloud once. Rewrite any sentence that sounds awkward.

## Sentences and paragraphs

- Keep sentences short. Aim for 20 words or fewer.
- Start with the verb in steps: "Load the font file", not "You should now load the font file".
- One idea per paragraph. At most 4 lines.
- No em dashes and no en dashes to join clauses. Use a period, a comma, a colon, or parentheses. Number ranges use "to" ("400 to 700") or a hyphen in code.
- Use the serial comma only when it prevents ambiguity.
- No AI cliches: "delve", "tapestry", "seamless", "robust", "elevate", "unlock", "in today's world", "it is worth noting", "not just X but Y". Say the concrete thing instead.

## Headings

- Sentence case. One h1 per page, set by the page title. Do not repeat the page title as a section heading.
- Say what the section contains. "Overview", "Introduction", and "Details" are labels, not headings.
- Task headings start with a base verb: "Link the stylesheets". Concept headings are noun phrases: "Surfaces and ink".
- Do not skip levels. Do not leave a heading without content. No numbers, no links, and avoid code in headings.
- Mark a section that does not apply to every reader with "Optional:" (example: "Optional: use Tailwind").

## Code in text

Use code font for: component, prop, and function names, values, files, paths, folders, CLI commands, package names, CSS variables, attributes, and token names. Examples: `data-theme`, `--color-surface-page-bg`, `tokens.css`, `@ivn/foundations`.

- No quotation marks around code. Product names stay in regular type: IVN Foundations, Tailwind CSS.
- Write placeholders in code font so the reader sees what to replace: `<your-page>.html`.
- Do not turn a code name into a verb or add endings to it. Add a noun: "set the `data-theme` attribute".
- Boolean literals in code font (`true`). Results of conditions in plain words.

## Code examples

- A reader must be able to paste the example and have it work. Include the links, attributes, or imports it needs.
- Import only from the package (`@ivn/foundations/...`). No relative paths into the repo.
- No hex colors, no `rgb()`, no named colors. Colors come from package variables: `var(--color-surface-page-fg)`.
- No invented class names. Only write a class or attribute the package really defines, or one the example defines itself in a visible `<style>` block.
- Plain HTML and CSS comes first. React and Tailwind examples come second and are labeled optional.
- Spacing comes from the container, not from the children.
- Keep lines under about 80 characters so they do not scroll sideways on a phone.

## Fixed terms

Use one word for one thing. Do not swap synonyms.

| Term | Meaning | Do not write |
|---|---|---|
| token | A named design value with one source of truth (`color.surface.page.bg`) | variable (for the idea), setting, style |
| CSS variable | The CSS custom property generated from a token (`--color-surface-page-bg`) | CSS token, custom property (outside code context) |
| role | A named job a token does inside a theme ("page background", "link") | purpose, slot |
| primitive (colour) | A raw palette value that roles point to (`--color-gold`). Components never use these | base color, raw color |
| primitive (type) | A typography component (Heading, Text) | text component |
| theme | A full set of role values: Night or Marble | mode, skin, dark/light mode |
| surface | A background plane with its own ink set: page, plate, card | layer, panel, container (for color) |
| ink | The text, line, and signal colors that belong to one surface | text color, foreground (except in flat role names) |
| tone | A semantic color intent (for example status: success, warn, info, danger) | color, style |
| variant | A named alternative form of one component, set with `data-variant` | type, kind, style |
| block | A page-level building piece such as a card or a hero | widget, module |
| recipe | A complete page you can copy, built from blocks | template, layout (for the whole page) |

Theme names are capitalized in prose (Night, Marble) and lowercase in code (`night`, `marble`). Surface names are lowercase (page, plate, card).

## Page structure

Each page is one [Diátaxis](https://diataxis.fr/) type: tutorial, how-to, reference, or explanation. Do not mix types on one page.

- **Tutorial** (Start): one linear path that always works. Every step ends in something the reader can see.
- **How-to**: a goal in the title, numbered steps, no theory.
- **Reference** (Tokens, Typography, Blocks): neutral tables of names, values, and roles. No persuasion.
- **Explanation** (Philosophy, parts of Accessibility): the why, with no steps.

Component and token pages follow this order: one-sentence summary, an example, when to use and not to use, do's and don'ts, variants and tones, props (or CSS variables), accessibility, copyable code.

## Links

- Link text is short and makes sense out of context. Key words first. "Accessibility rules", not "click here" or "this page".
- Say when a link does something unexpected (opens a download, opens a new tab).
- Punctuation goes outside the link.
- Relative links inside `docs/`. Absolute links in `llms.txt`, because that file is read from `node_modules`.

## Lists and tables

- Numbered list for a sequence. Bulleted list for everything else.
- Every image needs alt text. Prefer a live `<Example>` over a screenshot.
- Use unambiguous dates: `2026-11-29`.
- Tables hold facts that share the same columns. Do not use a table for prose.

## Before you commit a page

- [ ] Code examples run as pasted, in both themes.
- [ ] No hex colors anywhere on the page (`npm run doctor -- page.html` reports them).
- [ ] CSS variable names and exports match the code in `packages/foundations/src`, not only the spec.
- [ ] No em dash, no en dash, no exclamation mark.
- [ ] Terms match the table above.
- [ ] The page has an entry in `llms.txt` if it documents something an agent would use.
