# Sailing Sim: agent and contributor guide

## What this is

A Three.js sailing simulator built with Vite, plain ES modules, no framework. Four waters (Portage Lake, Apostle Islands, Lake Harriet, Dowling Lake) and a fleet that includes a cutter, a sloop, a Sunfish and a Hobie 16.

- Repo: `nurkkala/sailing-sim`
- Live site: https://nurkkala.github.io/sailing-sim/
- Preview of unreleased work: https://nurkkala.github.io/sailing-sim/preview/

## Start here

`CLAUDE.md` imports this file. Keep agent instructions here and the shared development and publishing procedure in [CONTRIBUTING.md](CONTRIBUTING.md). Use the [sailing-workflow skill](.agents/skills/sailing-workflow/SKILL.md) for status, issue work, integration, deployment and handoff. Claude uses the same file via `.claude/skills/sailing-workflow`. If discovery is unavailable, open the linked file directly. On macOS use `gmake` wherever this guide says `make` if the system Make is older than 4.3. A checkout of an old release may predate these instructions. Check the current versions with `git show origin/main:AGENTS.md` and `git show origin/main:CONTRIBUTING.md`.

1. Run `make status` or use the [Git fallback](CONTRIBUTING.md#git-fallback). Use `make status OFFLINE=1` when disconnected. Check the current branch, uncommitted files, local-only commits and open worktrees. Preserve existing edits. If offline, identify cached refs as unverified.
2. Read the owner's latest request and the last handoff on the relevant issue or pull request. Inspect `git diff`, `git diff --cached` and `git log --oneline origin/main..HEAD`. Resume the existing branch for unfinished work. For a remote-only branch, use `git switch --track origin/feature/name` with the actual name.
3. The [report](CONTRIBUTING.md#read-the-report) tracks the push to `origin/main`. Check [Actions](https://github.com/nurkkala/sailing-sim/actions/workflows/test.yml) separately for feature and deployment runs. Compare `origin/production..origin/preview` and `origin/preview..origin/main` with `git log --oneline`. For release work, confirm the last Pages build and any pending approval before acting.

## Standing rules

1. **Start each new change on a short-lived `feature/*` or `fix/*` branch from the latest `origin/main`.** Never commit directly to `main`. Merge only with explicit owner authorization for that change. Retire the branch after checking the merge and tests.
2. **Publish new work to preview first.** A merge leaves both sites untouched. Production requires separate, explicit owner approval of the reviewed preview SHA for each release. Never infer approval from an earlier release or a handoff.
3. **No private addresses or personal location data** in code, data, tickets or commit messages. Do not re-add custom property markers to Dowling Lake.
4. **Tickets move, they do not close.** When work is built, label it `status: testing` and add a comment: commit, what changed, tests, what was not checked, decisions made. The owner closes tickets.
5. **Say what was not verified.** Sound, real phones and frame rates on real hardware could not be checked from the cloud session.
6. **Skip unless asked:** cloud scenery (#49, #50) and new boats (#35, #36, #38 to #41).

## Running it

```
make               # show commands
make setup-status  # just the local report dependencies for status and check
make setup         # also install npm dependencies, Playwright and Chromium
make dev           # Vite dev server
make build         # rebuild docs/ before every commit that changes the app
make offline       # refresh dist/Sailing-Adventures.html for local review
```

For local review, refresh the same file after committing. Keep the existing tab and URL, including adventure parameters. The owner can reload it in Safari with **⌘R** and check the build ID in Settings. Avoid creating a new HTML file or opening another tab for each build.

## Tests

```
make check                         # logic, status report, whitespace and shared skill checks
make test                          # simulator logic and browser tests
npm test -- bayfield ashore        # only tests whose names match
VERBOSE=1 npm test -- ashore.py    # show a test's output
```

- Run `make check` for report changes. [The report tests](CONTRIBUTING.md#choose-the-checks) run locally outside the simulator suite and GitHub workflow.
- Browser tests are Python with Playwright. They use `CHROMIUM=/path/to/chrome` if set, otherwise Playwright's own Chromium. The shared launcher requests hardware acceleration on local Macs. Use `GPU=0` to reproduce CI rendering, or `GPU=1` to request acceleration elsewhere. The graphics timing test always uses SwiftShader.
- Local Mac GPU runs use up to eight workers. In parallel runs the runner executes `test-nav-lights.py` alone first if selected. Use `JOBS=1 gmake test` to check for contention or `JOBS=1 npm test -- nav-lights.py` to isolate a failure. Report the original failure even if the repeat passes.
- `?warp=N` in the URL (1 to 20) runs the sim clock faster for tests.
- Do not edit source files while a test run is in progress: the dev server reloads and tests fail for no real reason.
- Pushes and pull requests run logic only. Run relevant browser tests locally before merging. For preview, `make preview` runs the full local suite and GitHub checks the Pages artifact with one SwiftShader smoke job. Nightly, `tests-only`, production and previews without a locally tested SHA use all eight GitHub browser groups. Report local and GitHub results separately.

## Publishing

Follow [the release procedure](CONTRIBUTING.md#publish-preview). Run `make preview` from a clean checkout matching remote main. Let the command supply `tested_sha`. Leave it blank in the Actions UI. Dispatch **Test** from `main` for publication. Use `tests-only` for verification. Only automation moves `preview`, `production`, release tags and `gh-pages`. Never edit a deployment branch, replace both destinations, or run the publisher directly against the repository. If publication stops mid-run, follow [recovery](CONTRIBUTING.md#recover-a-release).

The preview workflow owns `pages-source/<run-id>` while testing and publishing. Leave it alone during branch cleanup. Confirm the temporary branch is gone after success. If it remains, check the run and recovery instructions before taking further action.

## Session handoff

Before switching tasks or ending a session, leave a concise record where the next agent will find it. Use the existing ticket for built work as required above. For other work, use the authorized pull request or the final response. Keep temporary state out of these standing instructions. Include enough detail to resume without the original chat.

```text
Goal and issue or pull request
Branch, full HEAD SHA, upstream and any unpushed commits
Changed files, uncommitted work and decisions with reasons
Tests run, results, Actions run links and checks still pending
Preview and production SHAs if relevant, published URL and build status
Owner decisions, outstanding approvals and blockers
Next concrete action, command and expected result
```

Recheck the recorded state against Git and Actions on resumption. Do not close tickets, discard someone else's work or assume a queued run passed.

## Code conventions

- Terse style: 1-space indent, no semicolons, short names. Comments explain why, not what.
- Pure logic lives in modules with no DOM, WebGL or audio, each with a `tools/test-*.mjs` test. `main.js` wires everything together.
- `restart()` runs while `main.js` is still loading. Any state it touches must be declared near the top of the file.
- Settings persist in `localStorage` under `sailing-sim:v1:*` (`logbook.js`). A new setting needs a default that is safe when the key is absent.
- Timed notices wait until the status line is empty, so they never cover a warning.

## Bayfield

- `tools/bayfield.py` converts a local OpenStreetMap XML export to `data/bayfield.json`. Keep attribution, license and the public-data filter intact. See [map maintenance](CHARTS.md#maintain-the-town) for projection, sources, rebuilding and tests.
- `bayfield.js` combines the map with the simulated City Dock, marina, ferry, lights and dredged basins. The NOAA shoreline takes precedence where the sources disagree. Dredged depths of about 12 ft keep the cutter afloat.
- `harbor.js` builds the chart and scenery. `streets.js` aligns the signs. `buildings.js` cuts openings in mapped walls to prevent depth flicker from offshore. `architecture.js` batches the detailed landmarks, including `rittenhouse.js`, `carnegie.js`, `civic.js`, `shops.js` and `waterfront.js`. Define stair heights and runs in `bayfield.js` so the model and walker agree. Check the view from City Dock, the walk and the plotter after changes.
- `ashore.js` owns ground, collision, stride, visits and the return flight. `berth.js` sets the secured pose and cleat positions. `world/dock-lines.js` follows the hull. Keep approach clearance separate from secured clearance.
- Google Street View imagery must not be copied or traced into scenery. Linking out or an official embed is fine.
