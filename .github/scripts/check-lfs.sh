#!/usr/bin/env bash
set -euo pipefail

design=design/nuxt-ui.figcraft
if [[ $(git check-attr filter -- "$design") != "$design: filter: lfs" ]] || (( $(git cat-file -s "HEAD:$design") >= 1024 )); then
  echo "Expected a Git LFS pointer for $design" >&2
  exit 1
fi

git cat-file blob "HEAD:$design" | git lfs pointer --check --strict --stdin
diff -u <(git cat-file blob "HEAD:$design") <(git lfs pointer --file="$design")
