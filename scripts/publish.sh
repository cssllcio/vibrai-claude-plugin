#!/usr/bin/env bash
set -euo pipefail

# Regenerates skills/vibrai/SKILL.md and bumps plugin.json's version from a
# locally-installed `vibrai` binary. Run this at each Vibrai release, from
# the vibrai-claude-plugin repo root. VIBRAI_BIN overrides which binary to
# use (defaults to `vibrai` on PATH).
#
# Requires: jq (https://jqlang.org) — a dependency of this maintainer-run
# script only, not of the plugin itself.

VIBRAI_BIN="${VIBRAI_BIN:-vibrai}"

if ! command -v "$VIBRAI_BIN" >/dev/null 2>&1; then
  echo "publish.sh: '$VIBRAI_BIN' not found on PATH or VIBRAI_BIN" >&2
  exit 1
fi
if ! command -v jq >/dev/null 2>&1; then
  echo "publish.sh: 'jq' is required (brew install jq)" >&2
  exit 1
fi

VERSION="$("$VIBRAI_BIN" version --json | jq -r '.cli_version')"
if [ -z "$VERSION" ] || [ "$VERSION" = "null" ]; then
  echo "publish.sh: could not read cli_version from '$VIBRAI_BIN version --json'" >&2
  exit 1
fi

mkdir -p skills/vibrai
"$VIBRAI_BIN" skill print > skills/vibrai/SKILL.md

# Targeted substitution (not a jq round-trip) so this only touches the
# version line — jq's default writer reformats the whole file (e.g.
# collapses/expands array line-breaks), which would touch unrelated fields.
# Escape sed-replacement metacharacters ('&', '\') in case a future
# cli_version ever contains them.
VERSION_ESCAPED="$(printf '%s' "$VERSION" | sed 's/[&\]/\\&/g')"
sed -i.bak -E "s/(\"version\": *)\"[^\"]*\"/\1\"$VERSION_ESCAPED\"/" .claude-plugin/plugin.json
rm -f .claude-plugin/plugin.json.bak

# Fail loudly instead of silently no-op'ing if the key's format ever drifts
# (sed exits 0 whether or not the pattern matched).
grep -qF "\"version\": \"$VERSION\"" .claude-plugin/plugin.json || {
  echo "publish.sh: version substitution did not take effect — check .claude-plugin/plugin.json's \"version\" key format" >&2
  exit 1
}

echo "publish.sh: skills/vibrai/SKILL.md and plugin.json updated to $VERSION"
echo "Review the diff, then: git add -A && git commit -m \"chore: publish v$VERSION\" && git push"
