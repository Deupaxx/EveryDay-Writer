#!/usr/bin/env bash
set -euo pipefail

driver=${1:?Pass the path to mcpfs-fusefs}
archive=${2:?Pass the path to the Everyday Writer MCP tarball}
work=$(mktemp -d)
mount=$work/mount
story=$work/story
server=$work/consumer/node_modules/everyday-writer-mcp
pid=''

cleanup() {
  if mountpoint -q "$mount"; then
    fusermount3 -u -- "$mount" || return 1
  fi
  if [[ -n "$pid" ]]; then
    kill "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
  fi
  rm -rf -- "$work"
}
trap cleanup EXIT
mkdir -p "$mount" "$story" "$work/consumer"
npm install --prefix "$work/consumer" --ignore-scripts --no-audit --no-fund "$archive"

printf '%s\n' 'The clock struck twice.' > "$story/Chapter One.md"
cat > "$story/00 - Story Hub.md" <<'HUB'
## Resume
- Chapter: "Chapter One.md"
- Anchor: "The clock struck twice."
- Question: "Who heard the second bell?"
HUB

env -u EW_WORKSPACE_WRITE EW_WORKSPACE_READ="$story" "$driver" mount stdio:// "$mount" -- node "$server/mcp/stdio.mjs" &
pid=$!
for ((attempt=0; attempt<100; attempt++)); do
  if mountpoint -q "$mount"; then break; fi
  if ! kill -0 "$pid" 2>/dev/null; then wait "$pid"; exit 1; fi
  sleep 0.1
done
mountpoint -q "$mount" || { echo 'MCPFS mount did not become ready' >&2; exit 1; }

guides=resources/ew/workflows/world-builder
for file in index.md chapter-resume.md; do
  cat "$mount/$guides/$file" | cmp - "$server/skills/world-builder/$file"
done
"$mount/search" --resources 'where did i leave off?' | grep -Fx "$guides/chapter-resume.md"
test ! -e "$mount/tools/edit_workspace_note"
"$mount/tools/resume_workspace_chapter" '{}' | jq -e '
  .chapter == "Chapter One.md" and .anchor == "The clock struck twice." and
  .question == "Who heard the second bell?" and (.excerpt | contains("The clock struck twice."))'
