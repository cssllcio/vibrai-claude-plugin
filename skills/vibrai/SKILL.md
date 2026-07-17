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
running Live set over a local bridge. You drive it by running vibrai CLI
commands.

## Surface selection

If Vibrai MCP tools are available in this session, prefer them — they are
paired 1:1 with the CLI. Otherwise run the CLI. For the exhaustive list of
every command and tool with arguments, read `references/command-reference.md`
next to this file. If that file is not present (e.g. a marketplace install),
generate it with `vibrai docs export --format md`.

## Preflight — run once per session

1. **Confirm Vibrai is installed.** Run `vibrai --version`. If the command is
   not found, Vibrai is not installed — stop and tell the user to install it
   and start a free trial at https://vibrai.io. The skill cannot generate music
   without the licensed binary.
2. **Install the Live integration** (first run only): `vibrai install all`
   installs the Max-for-Live device, the Python remote script, and the
   templates. (Or `vibrai install remote-script` for just the remote script.)
   The user must have Ableton Live 12 open with the Vibrai device loaded.
3. **Confirm the bridge is live.** `vibrai track list` should return the
   session's tracks. As an independent check at the HTTP layer, run
   `curl -s http://localhost:3333/health`.
4. **Make generation audible.** Run `vibrai device load-defaults` to load each
   part's default instrument onto its track. Generating MIDI onto a track with
   no instrument produces silence.

## Core workflows

The command lines below show the shape of each workflow. For the exact required
flags and arguments of any command, run it with `--help`, or read
`references/command-reference.md` — that reference is authoritative.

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

Every command and MCP tool, paired by capability, is in
`references/command-reference.md`. Regenerate it any time with
`vibrai docs export --format md`.

