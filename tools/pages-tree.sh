#!/usr/bin/env bash
# Assemble one Pages destination from a tested build. Print the tree without pushing.
set -euo pipefail
base=$(git rev-parse --verify "$2^{tree}")
build=$(git rev-parse --verify "$3")
git cat-file -e "$build:index.html"
if git cat-file -e "$build:preview" 2>/dev/null; then
 echo 'The build already contains a preview directory' >&2
 exit 1
fi
case "$1" in
 preview)
  { git ls-tree "$base" | grep -v $'\tpreview$'
    printf '040000 tree %s\tpreview\n' "$build"
  } | git mktree ;;
 production)
  { git ls-tree "$build"
    git ls-tree "$base" preview
  } | git mktree ;;
 *) echo 'Choose preview or production' >&2; exit 2 ;;
esac
