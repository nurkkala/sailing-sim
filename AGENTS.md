# Sailing Sim contributor guide

Use Node 22.12 or later. Install with `npm ci` and start Vite with `npm run dev`.
Keep JavaScript in ES modules with single quotes, compact indentation and no trailing semicolons.
Keep the physics deterministic and independent of the DOM. Chart units are metres east and south.
Headings are true degrees clockwise from north. Preserve old saved sails.

- `voyage.js` selects the boat and chart. Keep surveys lazy-loaded. Document sources in CHARTS.md.
- `sailing.js` and `lake-effects.js` model motion and local conditions. `polar.js` reuses that model.
- `world.js` and the vessel modules render the scene. `main.js` coordinates the simulation and UI.
- `index.html` and `style.css` define the interface. Check phone portrait, landscape and desktop.
- Never include private addresses or personal location data in code, data, tickets or commit messages.

Choose an issue from the roadmap (#51). Move it to in progress, then Testing when ready.
Use one status label. Verify every acceptance criterion and record evidence before closing as done.
Leave incomplete checks visible, especially those requiring physical hardware.

Run `KIND=unit npm test` for fast logic checks. Install Python Playwright and Chromium
for `npm test`, which runs the complete suite. Use `npm test -- pages` for project paths.
Keep live feeds out of the test result. Use `npm run offline` to check the standalone build.

Pushing source and deploying Pages are separate operations. Obtain the intended destination
from the maintainer before publishing. Follow README.md for publishing. Preserve the other site
and the gh-pages history. Never force-push or include local credentials.
