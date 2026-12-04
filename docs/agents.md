# Agents

Give a coding agent the IVN Foundations rules through llms.txt, and use the /ivn-foundations skill.

A coding agent builds better IVN pages when it reads the rules first. The package ships one file for that: `llms.txt`. It lists the rules, which component to use, the entry points, and common mistakes.

## Install llms.txt

After you install the package, the file is at `@ivn/foundations/llms.txt`. In `node_modules` it is at `node_modules/@ivn/foundations/dist/llms.txt`. Add one line to the `AGENTS.md` (or `CLAUDE.md`) of your project.

```md
Before you write markup or CSS for IVN pages, read node_modules/@ivn/foundations/dist/llms.txt fully.
```

The agent then reads the file at the start of each task. Update the package and the file updates with it.

## The rules in short

The file has the full text. These are the rules an agent breaks most often.

- Colors come from CSS variables. No hex, no `rgb()`, no named colors.
- Every surface sets its own ink.
- Load the boot script first, then fonts, tokens, and theme.
- Never swap colors with `dark:` or a media query.
- Use role variables, not palette names.
- Cinzel is for headings of 18px and up. AR One Sans is for everything else.
- Status is never color alone.
- Respect reduced motion.
- Use one filled button per view.
- Do not invent components that are not shipped.

## Use the skill

`/ivn-foundations` is a skill for Claude Code. It starts when you name IVN or an IVN project, points the agent to `llms.txt`, and links to this documentation.

The skill is available since v0.1.0. `llms.txt` ships inside the package, so the agent reads the same file that is installed in the product.
