# Claude Code skill

[`SKILL.md`](SKILL.md) is the `/ivn-foundations` skill for [Claude Code](https://claude.com/claude-code). It gives Claude the IVN identity in brief, the install steps, and the order to work in: read `llms.txt`, pick a recipe, use the components, then the tokens.

## Install

Copy this folder into your skills folder, named `ivn-foundations`:

- For one project: `.claude/skills/ivn-foundations/SKILL.md` in the project.
- For all projects: `~/.claude/skills/ivn-foundations/SKILL.md`.

Then type `/ivn-foundations` in Claude Code, or ask for an IVN page and Claude loads it by itself.

Other coding agents can use the same rules through [`llms.txt`](../packages/foundations/llms.txt). See [Agents](../docs/agents.md).
