# Vibrai — Claude Code plugin

[Vibrai](https://vibrai.io) drives Ableton Live from natural-language prompts: generate, render, and arrange music deterministically over a local bridge.

**This plugin is a discovery funnel, not the product.** It ships a skill that teaches Claude Code how to drive the `vibrai` CLI and (when available) its MCP tools — but the licensed `vibrai` binary itself is a separate download, not bundled here.

## Prerequisites

- [Install Vibrai](https://vibrai.io) and start a free trial, or use an existing license.
- Ableton Live 12 with Max for Live, for actually producing music (the skill itself installs fine without Live open — it just won't be able to do anything until Live is running).
- Node.js on `PATH`, if you want MCP auto-registration (see below) — the skill itself only needs the `vibrai` CLI and works without Node.

## What happens on install

- If `vibrai` isn't found on your `PATH`, the skill tells you to install it and start a free trial — it does nothing else.
- If `vibrai` is installed via the full installer (macOS `.pkg` / Windows installer) **and** `node` is on `PATH`, this plugin also auto-registers Vibrai's MCP server, so Claude Code gets direct tool access (tracks, clips, notes, scenes, automation, generation, and more) instead of just CLI commands.
- If `vibrai` is installed via Homebrew (CLI-only), or if `node` isn't on `PATH` (Claude Code's native installer doesn't itself guarantee this), the skill still works by driving the CLI directly — MCP auto-registration is skipped, not required.

## Source

`skills/vibrai/SKILL.md` in this repo is a generated copy, published from the canonical source embedded in [`gitizenme/Vibrai`](https://github.com/gitizenme/Vibrai) at `Vibrai.Mcp/Resources/SKILL.md`. Don't hand-edit it — see `scripts/publish.sh`.

## License

MIT for this plugin's glue code (manifest, launcher script, publish tooling). Vibrai itself is separately licensed — see [vibrai.io](https://vibrai.io).
