# Sailing Sim: agent and contributor guide

## What this is

A Three.js sailing simulator built with Vite, plain ES modules, no framework. Four waters (Portage Lake, Apostle Islands, Lake Harriet, Dowling Lake) and a fleet that includes a cutter, a sloop, a Sunfish and a Hobie 16.

- Repo: `nurkkala/sailing-sim`
- Live site: https://nurkkala.github.io/sailing-sim/
- Preview of unreleased work: https://nurkkala.github.io/sailing-sim/preview/

## Standing rules

1. **Create a short-lived branch from the latest `main` for each change.** Do not commit to `main` directly.
2. **Publish new work only under `/preview/`.** The standard URL and `main` change only when the owner explicitly says so, each time. A yes for one release does not cover the next.
3. **No private addresses or personal location data** in code, data, tickets or commit messages. Do not re-add custom property markers to Dowling Lake.
4. **Tickets move, they do not close.** When work is built, label it `status: testing` and add a comment: commit, what changed, tests, what was not checked, decisions made. The owner closes tickets.
5. **Say what was not verified.** Sound, real phones and frame rates on real hardware could not be checked from the cloud session.
6. **Skip unless asked:** cloud scenery (#49, #50) and new boats (#35, #36, #38 to #41).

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
- On GitHub, logic tests run on every push. The browser tests run in eight shards on `main`, nightly, and on request (Actions > Test > Run workflow).

## Publishing

See README.md for the manual destination selector. A push to main runs tests only. Use the tested branch for preview. Only publish stable on explicit instruction from the owner. Never replace the entire gh-pages tree with the build from one branch.

## Code conventions

- Terse style: 1-space indent, no semicolons, short names. Comments explain why, not what.
- Pure logic lives in modules with no DOM, WebGL or audio, each with a `tools/test-*.mjs` test. `main.js` wires everything together.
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
