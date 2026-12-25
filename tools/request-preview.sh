#!/usr/bin/env bash
# Test only the exact source being dispatched. GitHub checks it again after dispatch.
set -euo pipefail
sha=$(git rev-parse HEAD)
check_source(){
 local head changes remote
 head=$(git rev-parse HEAD)
 changes=$(git status --porcelain)
 remote=$(git ls-remote --exit-code origin refs/heads/main)
 if [[ -n $changes || $head != "$sha" || ${remote%%$'\t'*} != "$sha" ]]; then
  echo 'Preview needs a clean checkout at the current origin/main. Run make status.' >&2
  exit 1
 fi
}
check_source
echo "Testing preview $sha locally"
# Filters from a previous targeted run must never reduce preview coverage.
unset KIND SHARD BASE_URL
npm test
check_source
gh workflow run test.yml --ref main -f destination=preview -f tested_sha="$sha"
