#!/usr/bin/env bash
set -euo pipefail
# Keep the report together even when Git normally opens a pager.
export GIT_PAGER=cat
bold= reset=
width=80
if [[ -t 1 && ${TERM:-dumb} != dumb ]]; then
 width=$(tput cols 2>/dev/null || echo 80)
 if [[ -z ${NO_COLOR:-} ]]; then
  bold=$'\033[1;36m'
  reset=$'\033[0m'
 fi
fi
(( width > 100 )) && width=100
(( width < 36 )) && width=36

section(){
 printf -v rule '%*s' "$width" ''
 printf '\n%s%s%s\n%s\n' "$bold" "$1" "$reset" "${rule// /─}"
}

commits(){
 local range="origin/$1..origin/$2" count label=commits
 count=$(git rev-list --count "$range")
 if [[ $count == 1 ]]; then label=commit; fi
 section "AWAITING ${3}  ·  $count $label"
 if [[ $count == 0 ]]; then
  echo "  No new commits from $2."
 else
  git log --format="%w($width,2,11)%h  %s" "$range"
 fi
}

if ! git fetch --quiet --prune --tags origin; then
 echo 'WARNING  Fetch failed. Remote references are unverified.' >&2
fi
section 'WORKING TREE'
state=$(git status -sb)
printf '  %s\n' "${state#\#\# }"
if [[ $state != *$'\n'* ]]; then echo '  Clean'; fi

section 'BRANCHES'
printf '  %-32s  %-9s  %s\n' 'Local' 'Commit' 'Tracking'
git branch --format='%(HEAD) %(align:32)%(refname:short)%(end)  %(objectname:short)    %(upstream:short) %(upstream:track)' | sed 's/ *$//'
printf '\n  %-32s  %s\n' 'Remote' 'Commit'
git branch -r --format='%(if)%(symref)%(then)%(else)  %(align:32)%(refname:short)%(end)  %(objectname:short)%(end)' | sed '/^$/d'

section 'LAST PAGES COMMIT'
git log -1 --format="%w($width,2,11)%h  %s" origin/gh-pages
commits preview main PREVIEW
commits production preview PRODUCTION
echo
