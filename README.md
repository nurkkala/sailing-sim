# Sailing Sim · Apostle Islands

[**Launch the sailing simulator**](https://nurkkala.github.io/sailing-sim/)

Sail an Island Packet–style cutter through the Apostle Islands on Lake Superior. Trim the main, jib and staysail separately, steer from the cockpit or an outside view, and plot a course on a NOAA-based chart.

**For simulation only.** Do not use this app for navigation. [Read about the controls, datasets and limitations](CHARTS.md).

## Sail

Use a browser with WebGL 2. On a phone, drag the scene to look around and tap the camera to change views. Drag the helm or hold Port or Stbd. Tap the round chart to plan a passage. The Radar panel controls weather and vessel sources independently.

On a keyboard, use A and D to steer, C for the camera, M for the chart, B for binoculars and V for radar. Space pauses the simulation.

The simulator starts with simulated weather and vessels. Current weather and AIS require internet access. The public AIS source has limited coverage. Live traffic mode never substitutes simulated vessels.

## Build and publish

Use Node.js 22.12 or newer. Run `npm ci` and `npm run dev` for local development.

GitHub Pages serves the root of the `gh-pages` branch. The source and a copy of the built site live on `main`. After changing the source, run `npm run pages`, test the build and commit the updated `docs/` directory along with the source. Push `main` first.

To publish the committed build from `main`, run the following in a POSIX shell. The publishing commit contains exactly the files from `docs/` and preserves the previous Pages history.

```sh
git fetch origin gh-pages &&
site=$(git rev-parse main:docs) &&
release=$(git commit-tree "$site" -p origin/gh-pages -m "Publish $(git rev-parse --short main)") &&
git push origin "$release:refs/heads/gh-pages"
```

Run `npm run offline` with Python 3 available to create a standalone HTML file. This packages the simulator, charts, textures, fonts and third-party notices together.

Run `python tools/test-pages.py` on Linux with Python Playwright and Chromium at `/usr/bin/chromium` to test the project path and chart on a mobile viewport.

[Third-party notices](public/THIRD_PARTY_NOTICES.txt)
