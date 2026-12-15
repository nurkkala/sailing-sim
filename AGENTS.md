# Sailing Sim: agent and contributor guide

Handoff written 2026-12-14 from the cloud session. Commit this as `AGENTS.md` (ticket #52) or keep it wherever your tools read standing instructions.

## What this is

A Three.js sailing simulator built with Vite, plain ES modules, no framework. Three waters (Apostle Islands, Lake Harriet, Dowling Lake) and a fleet that includes a cutter, a sloop, a Sunfish and a Hobie 16.

- Repo: `nurkkala/sailing-sim`
- Live site: https://nurkkala.github.io/sailing-sim/
- Preview of unreleased work: https://nurkkala.github.io/sailing-sim/preview/

## Standing rules

1. **Develop on `claude/overnight`.** Do not commit to `main` directly.
2. **Publish new work only under `/preview/`.** The standard URL and `main` change only when the owner explicitly says so, each time. A yes for one release does not cover the next.
3. **No private addresses or personal location data** in code, data, tickets or commit messages. Do not re-add custom property markers to Dowling Lake.
4. **Tickets move, they do not close.** When work is built, label it `status: testing` and add a comment: commit, what changed, tests, what was not checked, decisions made. The owner closes tickets.
5. **Say what was not verified.** Sound, real phones and frame rates on real hardware could not be checked from the cloud session.
6. **Skip unless asked:** cloud scenery (#49, #50) and new boats (#35, #36, #38 to #41).

## State on 2026-12-14

| Ref | Commit | Holds |
|---|---|---|
| `claude/overnight` | `31cf99d` | Everything on `main` plus going ashore at Bayfield and walkable streets |
| `main` | `1513264` | v1.0 plus two fixes (trees on charted piers; raindrops off by default) |
| tag `v1.0` | `8e95279` | The first release |
| `gh-pages` | `ea0abc7` | `main`'s build at the root, the work branch's build under `preview/` |

`main` and `claude/overnight` have diverged: the two fixes on `main` exist on the work branch as separate commits. The next release from the work branch is a merge, not a fast-forward. Expect conflicts only in `docs/`; resolve them by rebuilding (`npm run pages`).

## Running it

```
npm install
npm run dev        # Vite dev server
npm run pages      # rebuild docs/, the published build; run before every commit that changes the app
```

## Tests

```
KIND=unit npm test                 # logic tests only, a few seconds, no browser
npm test                           # everything: builds, serves, runs tools/test-*.mjs and tools/test-*.py
npm test -- bayfield ashore        # only tests whose names match
VERBOSE=1 npm test -- ashore.py    # show a test's output
```

- Browser tests are Python with Playwright. They use `CHROMIUM=/path/to/chrome` if set, otherwise Playwright's own Chromium. `tools/browser.py` forces software WebGL (SwiftShader) so they run without a GPU. `GPU=1 npm test` uses the real GPU instead, which is more than twice as fast on a Mac but is not what CI runs; `test-graphics.py` stays on software rendering either way because it needs slow frames.
- `?warp=N` in the URL (1 to 20) runs the sim clock faster for tests.
- Do not edit source files while a test run is in progress: the dev server reloads and tests fail for no real reason.
- On GitHub, logic tests run on every push. The browser tests run in six shards on `main`, nightly, and on request (Actions > Test > Run workflow).

## Publishing

`docs/` on a branch is that branch's build. `gh-pages` is assembled by hand from two builds:

- root = `main:docs`
- `preview/` = `claude/overnight:docs`

To refresh the preview without touching the root (the pattern the cloud session used):

```
git fetch origin gh-pages && base=$(git rev-parse FETCH_HEAD)
export GIT_INDEX_FILE=/tmp/pages.index; rm -f $GIT_INDEX_FILE
git read-tree $base && git rm -rq --cached preview
git read-tree --prefix=preview/ claude/overnight:docs
tree=$(git write-tree); unset GIT_INDEX_FILE
git push origin $(git commit-tree $tree -p $base -m "Preview under preview/"):refs/heads/gh-pages
```

For a release, start the index from `main:docs` instead of `$base` and add the preview back with `--prefix=preview/`. Before pushing, check that only the intended half changed: `git diff --name-only $base <new commit>`. Ticket #55 would replace all of this with a workflow.

## Code conventions

- Terse style: 1-space indent, no semicolons, short names. Comments explain why, not what.
- Pure logic lives in modules with no DOM, WebGL or audio, each with a `tools/test-*.mjs` test. `main.js` wires everything together and is too big (#56).
- `restart()` runs while `main.js` is still loading. Any state it touches must be declared near the top of the file.
- Settings persist in `localStorage` under `sailing-sim:v1:*` (`logbook.js`). A new setting needs a default that is safe when the key is absent.
- Timed notices wait until the status line is empty, so they never cover a warning.

## Bayfield

- `bayfield.js`: the plan. Street grid, City Dock, marina floats, slips, ferry, lights, dredged depths, landmarks. Pure.
- `harbor.js`: the scenery and the chart overlay built from the plan.
- `ashore.js`: walking. What is underfoot, what blocks, the stride. Pure.
- Only the shoreline is charted. Everything else is laid out from published descriptions; sources are in `CHARTS.md`. The harbor is treated as dredged to about 12 ft because the chart's general depth area would ground the cutter.
- Next step: replace the approximate grid with OpenStreetMap's real street centrelines, names and building footprints. The cloud session could not reach `overpass-api.de`.
- Google Street View imagery must not be copied or traced into scenery. Linking out or an official embed is fine.

## Queue

- **In Testing, waiting on the owner (21):** #9, #10, #13, #14, #15, #16, #18, #19, #20, #25, #26, #27, #29, #32, #37, #54, #59, #60, #63, #64, #65. Note for #25: raindrops are now off by default.
- **In progress:** #53. Luffing, waves and sounds still need real ears and a real phone.
- **Blocked in the cloud session, fine locally:** #52 (this guide) and #58 (issue templates).
- **Suggested next:** #55 publish from a workflow, #22 water clarity, #31 custom instrument panel, #56 split `main.js`.
- **Not ticketed yet:** going ashore and the walkable town (on the preview); the yacht club docks south-west of Bayfield's marina; a capsize for the Hobie 16 (lift is capped at 34°).
- **Never tried on a phone:** the walking pad for going ashore.
