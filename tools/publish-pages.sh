#!/usr/bin/env bash
# Run from the trusted main workflow, under the shared sailing-pages lock.
set -euo pipefail
fail(){ echo "$*" >&2; exit 1; }
[[ $GITHUB_REF == refs/heads/main && $GITHUB_EVENT_NAME == workflow_dispatch ]] || fail 'Dispatch from main'
git fetch --tags origin main preview production gh-pages
base=$(git rev-parse origin/gh-pages)
preview=$(git rev-parse origin/preview)
production=$(git rev-parse origin/production)
api="repos/$GITHUB_REPOSITORY/pages/builds"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
case "$DESTINATION" in
 preview)
  source=$GITHUB_SHA
  [[ $(git rev-parse HEAD) == "$source" ]] || fail 'Unexpected checkout'
  git merge-base --is-ancestor "$preview" "$source" || fail 'Preview has advanced'
  git add --force -- docs/
  build=$(git write-tree --prefix=docs/)
  ;;
 production)
  [[ $GITHUB_ACTOR == "$GITHUB_REPOSITORY_OWNER" && $GITHUB_TRIGGERING_ACTOR == "$GITHUB_REPOSITORY_OWNER" && $GITHUB_RUN_ATTEMPT == 1 ]] || fail 'Owner must start a fresh production run'
  [[ $APPROVED_SHA == "$preview" ]] || fail 'Preview changed since review'
  [[ $VERSION =~ ^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]] || fail 'Expected vMAJOR.MINOR.PATCH'
  if git show-ref --verify --quiet "refs/tags/$VERSION"; then fail 'Version already exists'; fi
  source=$preview
  git merge-base --is-ancestor "$production" "$source" || fail 'Production has advanced'
  [[ $source != "$production" ]] || fail 'Already in production'
  build=$(git rev-parse "$base:preview")
  ;;
 *) fail 'Unknown destination' ;;
esac
git merge-base --is-ancestor "$source" origin/main || fail 'Source must belong to main'
if [[ $DESTINATION == preview ]]; then
 # Verify the branch again under the publication lock before writing any Pages files.
 bash tools/preview-source.sh pin
fi
tree=$(bash tools/pages-tree.sh "$DESTINATION" "$base" "$build")
subject="Publish $DESTINATION from $source"
if [[ $(git log -1 --format=%s "$base") == "$subject" && $(git rev-parse "$base^{tree}") == "$tree" ]]; then
 # A previous attempt may have stopped between pushing Pages and recording the source.
 release=$base
else
 [[ $(gh api "$api/latest" --jq '.commit + " " + .status') == "$base built" ]] || fail 'Check the previous Pages build first'
 # Two source revisions can have byte-identical builds.
 published=$(git log -1 --format=%H --grep='^Publish preview from ' "$base")
 [[ $(git log -1 --format=%s "$published") == "Publish preview from $preview" && $(git rev-parse "$published:preview") == $(git rev-parse "$base:preview") ]] || fail 'Preview source mismatch'
 if [[ $(git log -1 --format=%s "$base") == "Publish production from "* ]]; then
  [[ $(git log -1 --format=%s "$base") == "Publish production from $production" ]] || fail 'Finish the previous promotion first'
 fi
 release=$(git commit-tree "$tree" -p "$base" -m "$subject")
 git push origin "$release:refs/heads/gh-pages"
fi
if [[ $(gh api "$api/latest" --jq '.commit + " " + .status') != "$release built" ]]; then
 gh api --method POST "$api" >/dev/null
fi
for attempt in {1..100}; do
 state=$(gh api "$api/latest" --jq '.commit + " " + .status')
 if [[ $state == "$release built" ]]; then
  refs=("$source:refs/heads/$DESTINATION")
  if [[ $DESTINATION == production ]]; then
   git tag -a "$VERSION" "$source" -m "Promote preview $source to production" -m "Pages $release"
   refs+=("refs/tags/$VERSION")
  fi
  git push --atomic origin "${refs[@]}"
  echo "$DESTINATION now serves $source via $release"
  exit 0
 fi
 sleep 5
done
fail "Check Pages build $release before retrying. Source refs unchanged."
