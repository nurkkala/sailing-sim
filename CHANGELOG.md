# Sailing Sim changelog

[Published releases](https://github.com/nurkkala/sailing-sim/releases) · [Roadmap](https://github.com/nurkkala/sailing-sim/issues/51) · [Release procedure](CONTRIBUTING.md#promote-to-production)

## [v1.2.0](https://github.com/nurkkala/sailing-sim/releases/tag/v1.2.0) · 2026-12-25

[Sail now](https://nurkkala.github.io/sailing-sim/) · [Changes since v1.1.0](https://github.com/nurkkala/sailing-sim/compare/v1.1.0...v1.2.0)

Sail at sunrise or dusk to see the sky, haze and water change together. Sunlight catches the sails, the rig casts shadows, and wind leaves ripples and whitecaps on the water. The new surface detail leaves boat handling unchanged.

- Choose **Settings → Display → Graphics**. **High** adds finer clouds, ripples and reflections. **Balanced** draws fewer layers and uses a smaller reflection image. **Low** turns off rig shadows.
- Open **Settings** on any tab to see the site and the running build ID. Tap the ID on production or preview to open the source commit on GitHub. A downloaded copy keeps its own build ID.

### Development and testing

- [`make preview`](CONTRIBUTING.md#publish-preview) runs the full suite locally. GitHub checks the commit, runs logic and tests the exact Pages files before publishing. Production and nightly runs still use eight browser groups. See the [Test workflow diagram](diagrams/test-workflow.svg).
- The mooring test now samples movement in simulated time. The reefing test holds the sail label until the menu appears. Both retain their checks on slow renderers.

### Release verification

All 94 local tests and the [preview checks](https://github.com/nurkkala/sailing-sim/actions/runs/51861963991) passed for [`db9388a`](https://github.com/nurkkala/sailing-sim/commit/db9388ab085a5b4e80132567ad9536a1f67ed096). The [owner confirmed phone and audio results](https://github.com/nurkkala/sailing-sim/issues/53#issuecomment-8078845826).

The [production run](https://github.com/nurkkala/sailing-sim/actions/runs/51863205465) passed all eight browser groups and published the reviewed preview files unchanged. The annotated `v1.2.0` tag points to `db9388a`. A downloaded Dowling Lake upgraded from v1.1.0 and reopened offline with the saved Sunfish and its waypoint.

## [v1.1.0](https://github.com/nurkkala/sailing-sim/releases/tag/v1.1.0) · 2026-12-21

Sail *Joy* through the lift bridge between Houghton and Hancock, race a fleet around your own buoys, or take a downloaded lake offline.

[Sail now](https://nurkkala.github.io/sailing-sim/) · [Released source `54acb0b`](https://github.com/nurkkala/sailing-sim/commit/54acb0bf810de47dcbb0dd99cdfdae86c7e8a1ae) · [Changes since v1.0](https://github.com/nurkkala/sailing-sim/compare/v1.0...v1.1.0)

### New in v1.1.0

The [29 commits since the previous production build](https://github.com/nurkkala/sailing-sim/compare/e0aa477879f6747e98558aef4cb2fbaaf7911a77...v1.1.0) add a fourth sailing area, new ways to practice and offline lake downloads.

| Try a sail | Where to start |
| --- | --- |
| **Portage Lake** | Choose the cutter on the west approach. *Joy* requests a lift within 175 m. Wait for green, then steer between the towers. The smaller boats fit under the middle span. |
| **Apostle Islands circuit** | Open the chart, expand **Apostle Islands circuit** and choose **Show circuit**. Cross the start northbound at Bayfield and follow 21 gates over about 86 nautical miles. |
| **Buoy racing** | Choose **Buoy race** on the chart. Set a starting line and a rounding side for each mark. Race the clock or select **Race a fleet** with simulated traffic. |
| **Docking under sail** | Choose **Settings → Boat → Dock under sail**. Start upwind or downwind of Bayfield City Dock. Replay the approach without disturbing your regular sail. |

### Boat handling and navigation

- Fly an asymmetric spinnaker on the cutter or training sloop. Trim its sheet independently, even with automatic trim on.
- Set the autopilot to hold a true heading or follow a route. Move the helm to take over. The pilot cannot tack or avoid obstacles.
- Practice righting a capsized Sunfish or training sloop, recovering a drifting buoy, or finding your position from landmarks with electronic position cues hidden.
- Go below on *Joy* to see the chart, heading, speed and depth at the cabin table. The shallow alarm stays active. Tap the camera to return to the deck.

### Mobile and offline sailing

- Download individual lakes under **Settings → Boat → Offline lakes**. Wait for **Downloaded** before disconnecting. Updating a package preserves the previous copy if the download fails.
- A home-screen launch resumes the last saved lake and boat when available. Download lakes inside the installed app. Safari and the installed app keep separate saves, and preview and production have separate downloads. Live weather and AIS still need a connection.
- Arrange or hide gauges under **Settings → Display**. A shallow alarm brings depth back into view. Landscape controls leave more room for the horizon.
- On supported devices, opt into motion controls for the cockpit and binoculars, or vibration for tacks and groundings. Double-tap to recenter the view.

### Scenery and rendering

Hardwoods change colour with the simulated season. Water tint varies with modeled depth and lake clarity. Use the sounder to check simulated depth. Bayfield walking remains experimental and requires `ashore=1` in the URL.

### Earlier updates between v1.0 and v1.1.0

The [six commits through `e0aa477`](https://github.com/nurkkala/sailing-sim/compare/v1.0...e0aa477879f6747e98558aef4cb2fbaaf7911a77) introduced stepped mainsail reefs, *Joy*’s roller furler, proportional steering and five settings tabs. They also corrected harbor collisions, shallow alarms, trip storage and Hobie target speeds, cleared trees from charted piers and made lens raindrops opt-in.

### Development and testing

- The source is organized by simulator, boats, world, places, audio and UI. The lake generator and its checks support new inland charts.
- Local Mac GPU runs isolate the navigation-lights test, then use up to eight workers. On the M5 Pro, the full suite dropped from 5m 14s with three workers to 2m 36s with the new schedule. Use `JOBS=1 gmake test` to investigate timing failures.
- GitHub runs logic checks on pushes and pull requests. Nightly and manual runs, including publication, add eight browser groups. The publisher preserves the selected preview source while tests run and promotes the reviewed files only after owner approval.

### Release review

The [preview run](https://github.com/nurkkala/sailing-sim/actions/runs/50692784471) and [18 targeted checks](https://github.com/nurkkala/sailing-sim/issues/53#issuecomment-7896735269) passed. The [production run](https://github.com/nurkkala/sailing-sim/actions/runs/50696103004) passed all eight browser groups and published the reviewed files unchanged. The annotated `v1.1.0` tag points to `54acb0b`.

The phone and listening checks were deferred at release. The owner [confirmed phone and audio results](https://github.com/nurkkala/sailing-sim/issues/53#issuecomment-8078845826) on the v1.2.0 preview.

## [v1.0](https://github.com/nurkkala/sailing-sim/releases/tag/v1.0) · 2026-12-14

The [v1.0 source](https://github.com/nurkkala/sailing-sim/tree/v1.0) includes the town of Bayfield and its harbor in the Apostle Islands.
