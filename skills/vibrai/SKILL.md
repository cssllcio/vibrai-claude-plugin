---
name: vibrai
description: >-
  Use when producing music in Ableton Live with Vibrai — generating genre
  tracks, building arrangements, applying automation, or loading instruments
  and devices. Drives the `vibrai` CLI (and connected Vibrai MCP tools when
  available). Trigger on requests like "make a techno track in Ableton",
  "apply a genre to my project", or "build an arrangement".
---

# Vibrai — drive Ableton Live from your coding agent

Vibrai is a music-production toolkit for Ableton Live. It generates and
arranges MIDI deterministically from a `.vibrai` project file and controls a
running Live set over a local bridge. You drive it either by running `vibrai`
CLI commands or by calling the Vibrai MCP tools — the two surfaces are paired
1:1, so use whichever this session has.

## Surface selection

If Vibrai MCP tools are available in this session, prefer them — they are
paired 1:1 with the CLI. Otherwise run the CLI.

For the exhaustive list of every command and tool with arguments, use the first
of these that is available to you:

1. **The `get_skill` MCP tool** — call
   `get_skill(doc="reference", section="Genre")` for one section (swap in any
   name from `get_skill()`'s `reference_sections`). Prefer a section: the whole
   reference is ~100 KB.
2. **`references/command-reference.md` next to this file** — present on
   directory installs (Claude Code, Codex, Gemini).
3. **`vibrai llms --section genre`** — always available where the CLI is.
   `vibrai llms --list-sections` lists the section names.

## Preflight — run once per session

Each step names the CLI command and its MCP tool. Do whichever your session
can — they are the same operation, and a session with no shell needs only the
tools.

1. **Confirm Vibrai is installed.** Run `vibrai --version`, or call
   `get_version`. If the CLI is missing *and* no Vibrai MCP tools are
   available, Vibrai is not installed — stop and tell the user to install it
   and start a free trial at https://vibrai.io. If the MCP tools are there,
   Vibrai is installed: keep going with them, no shell required.
2. **Install the Live integration** (first run only): `vibrai install all` /
   `install_all` installs the Max-for-Live device, the Python remote script,
   and the templates. (Or `vibrai install remote-script` / `install_vibrai_remote_script`
   for just the remote script.) The user must have Ableton Live 12 open with the
   Vibrai device loaded.
3. **Confirm the bridge is live.** `vibrai track list` / `list_tracks` should
   return the session's tracks. Where you have a shell, `curl -s
   http://localhost:3333/health` is an independent check at the HTTP layer.
4. **Make generation audible.** Run `vibrai device load-defaults` /
   `load_default_instruments` to load each part's default instrument onto its
   track. Generating MIDI onto a track with no instrument produces silence.

## Core workflows

The command lines below show the shape of each workflow. For the exact required
flags and arguments of any command, run it with `--help` (or read the tool
schema your MCP client shows), or read the command reference — see **Surface
selection** above for how to reach it on your surface. That reference is
authoritative.

On an MCP-only session, read every CLI line below as its tool: the mapping is
1:1 by capability. The ones whose names differ: `vibrai genre list` →
`list_genres`, `vibrai genre presets` → `list_genre_presets`,
`vibrai genre apply … --yes` → `apply_genre` with `confirm=true`,
`vibrai generate --with-instruments` → `generate` with `with_instruments=true`,
`vibrai arrangement get-clips` → `get_arrangement_clips`,
`vibrai arrangement place` → `place_arrangement_clip`,
`vibrai automation slots` → `list_automation_slots`,
`vibrai automation apply` → `apply_automation_template`, `vibrai capture` →
`capture_project`, `vibrai session export` → `export_session`.

### Generate a genre track
1. `vibrai genre list` — see installed genres.
2. `vibrai genre presets <genre>` — see presets in one genre.
3. `vibrai genre apply <genre> <preset> [project-path] --yes` — apply a genre+preset
   to a `.vibrai` project (deterministic; prefer this over free-form generation
   for repeatable results). `--yes` is required — it confirms the destructive
   overwrite; `project-path` defaults to `./project.vibrai`.
4. `vibrai generate --with-instruments` — render the project into Live, loading
   instruments as it goes.

### Build or extend an arrangement
- `vibrai arrangement get-clips <track>` — inspect a track's arrangement clips.
- `vibrai arrangement place <track> <scene> <start>` — place a session clip into
  the arrangement timeline at a beat position.

### Apply automation
- `vibrai automation slots <part-type>` — list the symbolic automation slots
  for a part.
- `vibrai automation apply --part <part-id> --slot <key> --sections all` — apply an
  automation slot to project sections (`--part`, `--slot`, `--sections` are required;
  `--sections` takes a comma-separated list of section ids or `all`).

### Capture / export
- `vibrai capture` — snapshot the current Live set to a `.vibrai` file.
- `vibrai session export <session>` — export a session as a re-runnable script
  of vibrai commands.

## Hard rules (learned the hard way)

- **Never leave empty MIDI clips.** Generation drops zero-note clips by default;
  do not force-create them.
- **Load an instrument before generating**, or the track is silent (preflight
  step 4).
- **The bridge uses two ports:** `:3333` (Max-for-Live / session view) and
  `:3334` (Python remote script / automation envelopes).
- **Live's automation is main-thread-only** — don't issue rapid-fire bursts of
  arrangement writes; let each command return before the next.
- **Drum pitches follow the General MIDI map per part type** — don't assume note
  36 for every drum voice.
- **Prefer `vibrai genre apply` for deterministic output** — same project in,
  same arrangement out.
- **A clip rejects duplicate `(pitch, start)` notes** — two notes at the same
  pitch and start time is an error, not a stack.

## Full reference

Every command and MCP tool, paired by capability, is in the command reference.
Reach it whichever way applies to your session — see **Surface selection**
above. Quickest paths: `get_skill(doc="reference", section="Genre")` over MCP,
or `vibrai llms --section genre` from a shell.

