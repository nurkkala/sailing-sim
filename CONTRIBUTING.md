# Developing and releasing Sailing Sim

For contributors and agents picking up a change, the first question is **which commit needs work?** Start new work from `main`. To reproduce a report from a sailor, use the branch for the URL they visited. To resume unfinished work, find the existing branch and [handoff](AGENTS.md#session-handoff) first.

[Find the current state](#find-the-current-state) · [Develop a change](#develop-a-change) · [Choose the checks](#choose-the-checks) · [Publish preview](#publish-preview) · [Prepare a release draft](#prepare-a-release-draft) · [Promote to production](#promote-to-production) · [Recover a release](#recover-a-release)

![A feature joins main at C. While main advances to E, the owner reviews C on preview and promotes C from preview to production.](diagrams/development.svg)

*Figure 1. The owner can release C even after D and E reach main. The vertical arrows follow one build through both sites. Each letter identifies a source commit.*

Use **GNU Make 4.3 or newer**. On macOS, run `brew install make` and use `gmake` in place of `make` throughout this guide. Run plain `make` to list the commands. The two publishing targets require an authenticated GitHub CLI (`gh`). They start the existing Actions workflow. You can also use the GitHub web interface.

## Find the current state

Run `make status` before switching branches. It takes a snapshot each time you run it. Preserve uncommitted work and check the issue or pull request for the last handoff.

On a fresh checkout, use Python 3.9 or newer with `venv` support. The following commands work on macOS with Homebrew Make. On Linux use `make` in place of `gmake`.

```sh
gmake setup-status
gmake status
```

The first command installs [Rich and Typer](tools/status-requirements.txt) in the ignored `.status-venv/` directory. Make uses it automatically. Run setup again if dependencies change. Skip this step if you already ran `make setup`.

| What you want | Command |
| --- | --- |
| Branches and pending commits, with a summary at the top | `make status` |
| A quick look at the working tree, tests and deployments | `make status BRIEF=1` |
| Cached Git data without contacting GitHub | `make status OFFLINE=1` |
| A short offline summary | `make status BRIEF=1 OFFLINE=1` |
| Save a plain-text copy | `make status > "$HOME/sailing-status.txt"` |

The report disables color for redirected output. Use `NO_COLOR=1 make status` to disable it in a terminal. For the underlying command’s options, run `.status-venv/bin/python tools/status.py --help`.

### Read the report

**Working tree** describes your checkout. A clean tree can still have unpushed commits. In **Branches**, `*` marks the current branch. Compare **Local** with **Origin**. A dash means that copy is absent. **Tracking** shows the configured upstream or how far ahead or behind you are.

The **Main tests** row follows the push to the exact commit at `origin/main`, even while you work on a feature branch. Routine pushes show **Logic only** when GitHub skips the browser job. A passing push does not establish browser coverage. Open the run link for details. For a feature branch, scheduled run or manual deployment, find the corresponding run in [Actions](https://github.com/nurkkala/sailing-sim/actions/workflows/test.yml).

The **Pages** row compares the latest GitHub Pages build with `origin/gh-pages`. The age belongs to that commit. A preview update can change the age while production stays untouched. If the build differs from the branch tip, [check publication](#recover-a-release) before retrying. Verify the intended URL in a browser after publishing.

**Preview** counts commits on remote main awaiting preview. **Production** counts commits already on preview awaiting promotion. If Preview shows two pending and Production shows five, promoting the reviewed preview releases five commits. The other two stay on main. Use the full SHA recorded during review for production approval. The report abbreviates commit IDs.

### When live results are missing

- **Offline** or **Fetch failed** means the report uses cached references. Refresh successfully before making a release decision.
- **Unavailable** means the GitHub lookup failed. Check `gh auth status` and your connection. The Git comparison still works without the GitHub CLI.
- **No push run found** can appear just after pushing. Run the report again or check Actions. **Unverified** means the report could not confirm the run for this branch and commit.
- **Missing source or destination ref** means the report cannot compute that range. Check `git remote -v` and `git branch -r` before assuming there are no pending changes.

### Git fallback

Without Make or the report dependencies, use these commands. Skip the fetch when offline.

```sh
git fetch --prune --tags origin
git status --short --branch
git branch -avv
git log --oneline origin/preview..origin/main
git log --oneline origin/production..origin/preview
git log -3 --oneline origin/gh-pages
```

The first range lists work awaiting preview. The second lists what a promotion would release. A new clone may have only `main` locally. Read the freshly fetched `origin/*` references even if you keep local copies.

### Branch roles

| Branch | What it records | Who moves it |
| --- | --- | --- |
| `feature/*`, `fix/*` | One change in progress | Contributor |
| [`main`](https://github.com/nurkkala/sailing-sim/tree/main) | Integrated source | Contributor after owner approval |
| [`preview`](https://github.com/nurkkala/sailing-sim/tree/preview) | Source for [preview](https://nurkkala.github.io/sailing-sim/preview/) | Preview workflow |
| [`production`](https://github.com/nurkkala/sailing-sim/tree/production) | Source for the [live site](https://nurkkala.github.io/sailing-sim/) | Production workflow |
| [`gh-pages`](https://github.com/nurkkala/sailing-sim/tree/gh-pages) | Compiled files for both URLs | Publishing job |
| `pages-source/<run-id>` | Temporary copy of the exact preview source during a run | Preview workflow |

The deployment branches record the last confirmed builds. They may contain older instructions or workflows. Always consult the guide on `origin/main` and dispatch publication from `main`. During a deployment, check [Actions](https://github.com/nurkkala/sailing-sim/actions/workflows/test.yml) before relying on those pointers. The latest commit on `gh-pages` identifies a publication and has its own SHA.

## Develop a change

Read the [project rules](AGENTS.md) first. Use Node.js 22.12 or newer, Python 3.9 or newer and an active Python environment for Playwright. The full setup installs Playwright there and keeps the report dependencies separate. For a new feature, substitute a short description for `anchor-drag`. Use `fix/` for a correction.

```sh
git switch --no-track -c feature/anchor-drag origin/main
make setup
make dev
```

### Choose the checks

Stop the development server before running browser tests. The test runner builds into a temporary directory and needs port 3000. Leave the source alone until it finishes.

| Command | Coverage |
| --- | --- |
| `make unit` | Simulator logic tests without a browser |
| `make check` | Logic tests, [status report tests](tools/test_status.py), Git whitespace check and the shared skill link |
| `npm test -- bayfield ashore` | Simulator tests whose filenames match either term |
| `make test` | Simulator logic and browser tests |
| `JOBS=1 gmake test` | Run serially to investigate a timing failure. Use a larger number to set a worker limit. |
| `GPU=0 make test` | Force SwiftShader to match GitHub’s browser jobs. |
| `make build` | Local Pages build in the ignored `docs/` directory. Run before committing app changes. |
| `make offline` | Refresh the local review file `dist/Sailing-Adventures.html`. Reload the same tab after each build. |

On a local Mac, `gmake test` and `npm test` use up to eight workers with GPU rendering. [The runner](tools/workers.mjs) runs the navigation lights test alone first when selected for a parallel run. Its camera drags can miss the side lights when other browsers compete for the GPU. The remaining tests share one build and run in parallel. A failure in either phase fails the run.

CI, sharded runs, logic-only runs, `GPU=0` and other platforms default to one worker per process. An explicit `JOBS` overrides the default. To investigate a failure, repeat just that test with one worker, for example `JOBS=1 VERBOSE=1 npm test -- nav-lights.py`.

Run `make check` for changes to the [status report](tools/status.py). The simulator runner and GitHub test workflow discover `test-*` files, so they skip `test_status.py`. To run just those Python tests after setup, use the following command.

```sh
.status-venv/bin/python -m unittest discover -s tools -p test_status.py
```

See [test options](AGENTS.md#tests) for timing and diagnostics.

Review the diff, stage only the intended files, commit, and push with `git push -u origin HEAD`. Record tests and gaps on the ticket. For work in progress, use **Actions → Test → Run workflow** on the feature branch with `tests-only`.

### Add an adventure

Add a preset to [the adventure list](src/sim/adventures.js). The Adventures tab uses the list directly. Keep each `id` stable for bookmarks and leave the plotter’s numbered start locations unchanged. Each trip specifies its lake, boat, position in chart metres, heading, wind, starting mode and goal. An offshore sail-by needs a mark. A visit that starts at the pier can finish on foot without a waypoint. [Raspberry Island](src/places/raspberry.js) shares its sighting position with the renderer.

Check the start and the whole approach against shore, depth and pier clearance. Test the actual goal, including a missed approach or skipped waypoint, and confirm that replay and exit preserve the original sail. Keep the lake and boat selectors available during trips. Leaving via **Boat** must open the selected regular sail without clearing its route. Extend [the logic tests](tools/test-adventures.mjs) and [the browser walkthrough](tools/test-adventures.py). Run `npm test -- adventures` and check the sightline on a narrow screen.

### Where rendering runs

[![The Test workflow runs logic on pushes, smoke checks for locally tested previews and eight browser groups for full runs.](diagrams/test-workflow.svg)](diagrams/test-workflow.svg)

| Browser test work | Local `GPU=0` | Local Mac default | GitHub browser jobs |
| --- | --- | --- | --- |
| Simulation and controls | CPU | CPU | CPU |
| Three.js scene setup | CPU | CPU | CPU |
| WebGL shaders and drawing | CPU | GPU | CPU |
| Graphics backend | SwiftShader | Metal | SwiftShader |
| Graphics timing test | CPU | CPU | CPU |

On a local Mac, `make test`, `npm test` and individual Playwright scripts request GPU acceleration by default. Actual hardware use depends on Chromium and the available driver. Other platforms and CI default to SwiftShader. Use `GPU=1` to request acceleration or `GPU=0` to force software rendering. The graphics timing test always uses SwiftShader to exercise automatic quality reduction.

Run relevant browser tests locally before merging. A push does not start work on your Mac. GitHub Pages serves files to visitors, whose browsers normally use a local GPU. Logic tests use no 3D renderer.

| Trigger | Local tests started by the command | GitHub checks |
| --- | --- | --- |
| Push or pull request | None | Logic |
| `make preview` | Full suite, Mac GPU by default | Logic and one SwiftShader job on the Pages artifact |
| Preview from Actions with `tested_sha` blank | None | Logic and all eight browser groups |
| Nightly, manual `tests-only` or production | None | Logic and all eight browser groups |

[The Chromium launcher](tools/browser.py) selects the renderer. The simulation still runs on the CPU. In browser tests, wait for the scene to change before inspecting it. A fixed delay can expire before a slow renderer draws the next frame.

### Integrate and retire the branch

After explicit owner approval, refresh the remote references and verify the worktree is clean. For the example above, run the following commands one at a time and stop on any failure.

```sh
git fetch origin
git switch main
git merge --ff-only origin/main
git merge --ff-only feature/anchor-drag
git push origin main
```

If the branches have diverged, integrate current `main` on the feature branch and retest. Never force a push to a permanent branch. Pushes and pull requests run the logic suite. A push to `main` leaves both sites alone.

Run `make status BRIEF=1` and confirm **Main tests** refers to the commit you pushed. If main has advanced, find your commit’s run in Actions. Once its checks pass, confirm the remote contains the exact work before deleting either copy. The lease prevents deletion if someone pushes another commit after you check.

```sh
git fetch origin
tip=$(git rev-parse origin/feature/anchor-drag) &&
git merge-base --is-ancestor "$tip" origin/main &&
git push --force-with-lease="refs/heads/feature/anchor-drag:$tip" origin --delete feature/anchor-drag &&
git branch -d feature/anchor-drag
```

## Publish preview

1. Start with a clean checkout matching `origin/main`. Run `make preview` once. The [preview command](tools/request-preview.sh) runs the full local suite, ignoring `KIND` and `SHARD` filters. It checks for edits and compares HEAD with remote main before and after testing. If either changes or a test fails, it stops before dispatch. Run `make status` and review the change or failure before retrying.
2. Record the local result and follow the GitHub run. The command supplies the full commit as `tested_sha`. GitHub rejects a mismatch, runs logic and builds the site. The **browser (smoke)** job downloads that artifact and checks installation, startup, helm, chart and Settings on SwiftShader. The publisher uses the same artifact and replaces only `preview/`. A separate `pin` job holds the dispatched source on `pages-source/<run-id>`.
3. Wait for the publishing job to confirm the Pages build and advance `preview`. Check that `unpin` removed the temporary branch. Fetch again and record `git rev-parse origin/preview` alongside the run URL.
4. Use the [acceptance checklist](ACCEPTANCE.md) to record the build and device results. Open [preview](https://nurkkala.github.io/sailing-sim/preview/) in a fresh browser profile. Exercise the changed behavior and check the helm, chart and lake selection. For offline changes, also test an installed app after disconnecting and relaunching. Record the device, result and any gaps.

**Full GitHub fallback.** If local browser testing is unavailable, open [Test → Run workflow](https://github.com/nurkkala/sailing-sim/actions/workflows/test.yml), select `main` and choose `preview`. Leave all SHA and version inputs blank. Confirm all eight browser groups pass. The local SHA is a report from the caller, so let `make preview` supply it only after the tests pass.

To reproduce the short checks locally, run `make build` followed by `GPU=0 KIND=smoke npm test`. These checks use the existing `docs/` files. If the build needs a fix, work from current `main` and publish a new preview. Review the new SHA before promotion.

## Prepare a release draft

1. Record the full reviewed preview SHA and [acceptance results](ACCEPTANCE.md). Compare the candidate with both the last published tag and `origin/production`. A fix may already be live between tags.
2. Write a candidate entry in the [changelog](CHANGELOG.md) on a documentation branch. Keep the reviewed SHA even if the notes reach main later. Link the evidence and remaining checks from the [roadmap](https://github.com/nurkkala/sailing-sim/issues/51).
3. Check [GitHub Releases](https://github.com/nurkkala/sailing-sim/releases) for an existing draft and check remote tags for the proposed version. Save the notes as a **draft** targeting the full reviewed SHA. Leave the tag for the production workflow. Verify the draft target and confirm the proposed tag is still absent.

If preview changes, compare the new build with the review record before any promotion. Keep the draft unpublished while the owner decides which build to release.

## Promote to production

**The owner approves each release separately.** Compare the recorded review SHA with the current preview. If they differ, stop and review the new candidate.

```sh
git fetch --tags origin
git rev-parse origin/preview
git log --oneline origin/production..origin/preview
git tag --list 'v*' --sort=-version:refname
```

The owner can request a promotion with the following command. Replace the example version and placeholder with the approved values. Copy the SHA from the review record. The command rejects a changed preview or an existing version tag.

```sh
make production VERSION=v1.1.0 APPROVED_SHA=REVIEWED_FULL_SHA
```

A successful command means the request was sent. Follow the run in Actions until publication finishes. If the response is unclear, check for an existing run before dispatching again.

Alternatively, the owner starts a fresh [Test workflow](https://github.com/nurkkala/sailing-sim/actions/workflows/test.yml) from **main**. Use **production**, paste the full reviewed preview SHA into **approved_sha**, and supply a fresh **version** such as `v1.1.0`. Choose the next major, minor or patch number according to the change. The example reserves no version.

The jobs test the approved preview commit. The publisher verifies the owner and rechecks the SHA, then copies the existing preview files to the site root while keeping `preview/` intact. After GitHub confirms the Pages build, one atomic push advances `production` and creates the annotated version tag. Later changes on `main` stay out of the release.

Verify the [live site](https://nurkkala.github.io/sailing-sim/) and [preview](https://nurkkala.github.io/sailing-sim/preview/). Immediately after promotion the following three commands should print the same source SHA. Substitute the actual release tag.

```sh
git fetch --tags origin
git rev-parse origin/production
git rev-parse origin/preview
git rev-parse 'v1.1.0^{commit}'
```

After verification, confirm that the GitHub release draft names the same version and reviewed SHA. Publish the notes only with owner approval, using the annotated tag the workflow created. Then update the changelog and roadmap with the release date, tag and production result. Keep unfinished device checks visible until verified.

## Recover a release

**Tests failed.** Inspect the first failing job. Reproduce it with `VERBOSE=1 npm test -- pages.py`, substituting the test name. Publishing waits for all tests to pass.

**Preview source could not be pinned.** Check the run SHA and `git ls-remote origin refs/heads/pages-source/RUN_ID`, replacing `RUN_ID` with the numeric Actions run ID. A permissions refusal at this stage leaves Pages untouched. If the workflow changed on main and the old source is unavailable, get approval for the new SHA before starting a fresh preview. Never substitute a newer commit in an existing run.

**Publishing stopped after a push.** Pause other releases. Compare the latest [Pages build](https://docs.github.com/en/rest/pages/pages#get-latest-pages-build) with the published tree and the source branches.

```sh
git fetch --tags origin
git log -1 --format='%H %s' origin/gh-pages
gh api repos/nurkkala/sailing-sim/pages/builds/latest --jq '[.commit,.status]'
git rev-parse origin/preview origin/production
```

If Pages already serves the new files, a branch may still identify the preceding build. For preview, rerun the original workflow at the same commit. For production, the owner must start a fresh run with the same reviewed SHA and unused version. The publisher recognizes the same tree and publication message. If the files, source or tag disagree, preserve the evidence and resolve the discrepancy with the owner before retrying.

**Temporary source remains.** The cleanup job keeps the source when Pages records the new preview but the preview branch still points elsewhere. Recover the publication first. If only cleanup failed, rerun the failed cleanup job. If the temporary branch points to an unexpected SHA, stop and investigate with the owner. Never force a replacement or deletion.

**A released change broke sailing.** Identify the last good version tag. On a new `fix/` branch from current `main`, revert the offending change or make a focused correction. Test, integrate, publish preview and obtain fresh production approval. Keep the release history intact.

## Maintain the workflow

[The workflow](.github/workflows/test.yml) selects the tested revision and controls credentials. [The publisher](tools/publish-pages.sh) serializes publication through the workflow’s concurrency group and checks the Pages result. [The tree builder](tools/pages-tree.sh) preserves the other destination. Run `KIND=unit npm test -- pages` to exercise both scripts against disposable Git data. The test simulates GitHub’s Pages API and never publishes a site.

GitHub restricts [workflow file changes](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes). The [preview source helper](tools/preview-source.sh) keeps the same workflow paths and contents on a branch even when main advances. Before writing Pages, the publisher checks the run's branch again and recreates it if a previous test failure triggered cleanup. Cleanup deletes only the expected SHA. For production, the reviewed `preview` branch already holds the exact source throughout the locked promotion. No personal token is needed.

For unfinished work, leave the [session handoff](AGENTS.md#session-handoff) with the exact next action and any approval still needed.
