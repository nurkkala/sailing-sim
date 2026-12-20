#!/usr/bin/env bash
# Keep an exact copy of the dispatched workflow files on a branch even if main moves.
set -euo pipefail
fail(){ echo "$*" >&2; exit 1; }
[[ $GITHUB_REF == refs/heads/main && $GITHUB_EVENT_NAME == workflow_dispatch ]] || fail 'Dispatch from main'
[[ $GITHUB_RUN_ID =~ ^[0-9]+$ && $(git rev-parse HEAD) == "$GITHUB_SHA" ]] || fail 'Unexpected preview run or checkout'
ref="refs/heads/pages-source/$GITHUB_RUN_ID"
current=$(git ls-remote --refs origin "$ref" | cut -f1)
[[ -z $current || $current == "$GITHUB_SHA" ]] || fail "Unexpected commit on $ref"
case "$1" in
 pin)
  # A retry may reuse the original branch or need to recreate it after a test failure.
  if [[ -z $current ]]; then
   git push --force-with-lease="$ref:" origin "$GITHUB_SHA:$ref"
  fi
  ;;
 unpin)
  [[ -n $current ]] || exit 0
  git fetch --no-tags --depth=1 origin refs/heads/gh-pages
  subject=$(git log -1 --format=%s FETCH_HEAD)
  preview=$(git ls-remote --exit-code origin refs/heads/preview | cut -f1)
  if [[ $subject == "Publish preview from $GITHUB_SHA" && $preview != "$GITHUB_SHA" ]]; then
   echo "Keep $ref for recovery of this partial publication"
   exit 0
  fi
  git push --force-with-lease="$ref:$GITHUB_SHA" origin ":$ref"
  ;;
 *) fail 'Choose pin or unpin' ;;
esac
