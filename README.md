# Sailing Sim

[![Test](https://github.com/nurkkala/sailing-sim/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/nurkkala/sailing-sim/actions/workflows/test.yml)

[**Launch the sailing simulator**](https://nurkkala.github.io/sailing-sim/)

[Changelog](CHANGELOG.md) · [Try the preview](https://nurkkala.github.io/sailing-sim/preview/) · [Roadmap](https://github.com/nurkkala/sailing-sim/issues/51)

Open **Settings** to see which build is running. Every tab shows the site and the first seven characters of the Git commit. On preview and production, tap the commit to open it on GitHub. The ID stays with the loaded copy, including a downloaded lake. On local and standalone builds, `+` marks uncommitted changes at build time and `unknown` means Git information was unavailable.

Choose any boat on any of four sailing areas. On a regular sail, tap the lake name or choose **Settings → Boat**, select a location and boat, then tap **Start new sail**. This clears the route and track for the selected lake and boat. Otherwise the simulator remembers your settings and, for each lake and boat, the sail in progress, so a reload picks up where you left off. Bookmark the resulting URL to return to the same combination.

| Quick start | Rig and controls |
| --- | --- |
| [Apostle Islands, Lake Superior](https://nurkkala.github.io/sailing-sim/) | **Joy**, an Island Packet 38 cutter with a wheel, main, jib and staysail |
| [Lake Harriet, Minneapolis](https://nurkkala.github.io/sailing-sim/?lake=harriet&boat=sloop) | 12-foot training sloop with a tiller, main and jib |
| [Dowling Lake, Douglas County, Wisconsin](https://nurkkala.github.io/sailing-sim/?lake=dowling&boat=sunfish) | Sunfish with a tiller and a single lateen sail |
| [Bayfield harbor, Apostle Islands](https://nurkkala.github.io/sailing-sim/) | Choose **Bayfield • off the City Dock** in the chart plotter for a regular sail. To try the final approach or start a walk, open [Adventures](#adventures). |
| [Hobie 16 on Lake Harriet](https://nurkkala.github.io/sailing-sim/?lake=harriet&boat=hobie) | Catamaran with a tiller, main and jib. Move the crew in, onto the hull or out on the trapeze with **Crew** or `T`. Too much wind for where they sit and the windward hull flies: ease the main or send them out |

[See the Minneapolis skyline from Lake Harriet](https://nurkkala.github.io/sailing-sim/?lake=harriet&boat=sunfish&view=skyline&weather=clear) or [start above the bandshell](https://nurkkala.github.io/sailing-sim/?lake=harriet&boat=sloop&view=shore). Tap **Skyline** in the binoculars or plotter to aim toward downtown. The south basin gives the clearest sightline.

[Explore Dowling Lake from above](https://nurkkala.github.io/sailing-sim/?lake=dowling&boat=sloop&view=shore). Tap the round chart and choose **Shore view** to see the roads, cabins and docks. Drag with one finger to look around. Spread two fingers to zoom in or pinch them together to zoom out. Tap the camera to return to the boat. [Map sources and limitations](CHARTS.md#dowling-lake-shore) explain which details are approximate.

Drag a tiller to the left to turn the bow right. Drag right to turn left. You can use the tiller in cockpit view or the one on the round dial. Port and Stbd indicate where the bow turns when moving forward. Steering reverses when backing up and fades as the boat stops. Release to center. Use the In and Out buttons to trim and ease each sail independently. The bar under each sail shows its power, and the shaded wedge on the round dial marks the no-go zone. Tap a sail's name to douse it or raise it again. The fan button starts a motor, which every boat here has, and shows its control. Ahead and Astern step the throttle from neutral to full either way. Choose wind speed in knots or by Beaufort force. Force 0 gives calm conditions. Each saved sail remembers its simulated wind speed and direction across reloads.

**For simulation only.** Do not use this app for navigation. [Read about the controls, datasets and limitations](CHARTS.md).

## Adventures

Open **Settings → Adventures** and choose a short trip aboard *Joy*. The simulator saves your regular sail before you leave. Tap the place name in the top left to **Replay**, pick another trip or **Return to sail**. Reloading starts the adventure again.

To switch boats or lakes during a trip, open **Settings → Boat**, pick a location and boat, then tap **Leave adventure and sail**. In docking practice the button says **Leave practice and sail**. You’ll resume the saved sail for that combination or start one if it’s new. You can switch while ashore.

| Trip | What to do |
| --- | --- |
| **Dock at Bayfield** | Start at Slow ahead with the sails down. Hold your course. At the prompt, tap **Astern** once for Neutral. When you slow to 1 kn or less alongside City Dock, tap **Tie up**. You can also go ashore from here. |
| **Dock at Bayfield and go ashore** | Start tied up. Tap **Go ashore** or press `O`. Walk straight up the pier toward Rittenhouse Avenue with the walking pad or `W A S D`. Drag to look around. **Back aboard** returns you from anywhere in town. |
| **Visit Raspberry Island Light** | Start tied to the west face of the island pier. Tap **Go ashore** and hold **Walk** or `W` to follow the path up the steps to the light. Turn or drag to explore freely. |
| **Sail past Raspberry Island Light** | Sail to **WP 1** off the south shore. Look to port. Open the binoculars and tap **Raspberry Island Light** to aim at the tower. The visit finishes offshore. |

At [Raspberry Island](CHARTS.md#raspberry-island-light-station), look for the loaded supply car climbing from the dock. To skip the walk, go ashore, open **M**, pick **Raspberry Island Light** or **Tramway steps**, and tap **Go here**. **Back aboard** returns you to the pier. To leave under power, **Cast off**, start the motor, and tap **Ahead**.

While walking, tap the round chart or press `M`. The **You** marker shows where you stand and its blue pointer shows which way you face. **Locate me** and **Locate boat** switch the chart between you and the boat without moving either.

To save a shortcut, bookmark the trip after launching it. To play offline, download **Apostle Islands** first. [Walking in Bayfield](CHARTS.md#walk-or-jump-to-a-landmark) uses local [OpenStreetMap](https://www.openstreetmap.org/copyright) streets and building outlines. Cycle **↻ 1×** through Run 3× and Sprint 9×, or hold Shift. Open the chart with **M**, pick a spot or **Old Rittenhouse Inn**, then tap **Go here**. **Back aboard** flies back to Joy. **Skip** returns immediately. On a regular Apostle Islands sail, add `&ashore=1` to an existing query to enable it at City Dock and the Raspberry Island pier.

## Sailing physics

**Read the rose.** Both arrows point toward the wind source. The solid orange arrow shows true wind. The hollow blue arrow shows apparent wind, the air moving past the boat. The reading above the dial gives its angle off the bow and speed. The arrows line up at rest. In calm air, motoring ahead creates an apparent headwind. A dash means there is no direction to show.

**Compare tacks.** The pink diamond on the rim points to the next waypoint. The two V marks show the closest headings where the sails get full flow, 52° off the wind on a monohull or 59° on the Hobie. The shaded no-go zone is narrower. Tap **Wind** for true bearings and the heading to aim for after a tack. The guides leave steering and autopilot alone.

**Watch for shifts.** Tap **Wind** to open or close the live display. TWS and TWA give true wind speed and angle. AWS and AWA give apparent wind speed and angle. The two plots show local true wind speed and direction over the last five simulated minutes of this sail. They pause with the simulator and clear when you restart or relocate.

Trim hints, automatic trim and heel respond to apparent wind, which changes as the boat moves. Expect a little sideways drift to leeward. A hard turn costs speed, so build up speed before tacking. If you stall head to wind, use the motor to regain steerage.

The speed label changes to **Astern** when the boat actually moves backward. Switching the throttle to reverse takes time to slow the hull first. The cutter models propeller wash over the rudder under forward power. All four boats use approximate performance curves for simulation.

The settings gear reopens your last tab during a session. **Boat** has the launch controls and sailing guide. **Adventures** starts a trip, replays it or returns you to your regular sail. **Sail** holds trim, reefing, passage speed and the shallow alarm. **Weather** includes wind and the local clock. **Display** holds graphics, night lighting and accessibility options. **Units** controls instrument measurements.

Tap the **ship’s clock** beside the barometer to set lake-local time. **SIM 5×** means five sailing seconds per second. Check **Settings → Sail → Passage speed** to change it. Steering, shallows or a nearby shore can temporarily bring it back to **SIM 1×**. Pausing freezes simulated time. **REAL** follows the current time at the lake, including when using current weather. Portage uses Eastern time and the other three waters use Central time.

The chart plotter shows the date and time. In Joy’s saloon, the brass clock to port of the forward passage keeps the same time as the helm.

On **Joy** and the **training sloop**, hold the Main label or open **Settings → Sail** to choose a reef. **Z** takes in one reef and **Shift+Z** shakes one out. Tap the label to douse or raise the sail without losing your selection. Joy carries 75%, 50% or 30% of full mainsail area at reefs 1–3. The sloop has the first two. Settings can suggest reefing after sustained heel above 20°.

Hold **Jib** on Joy to choose how much sail to expose in 25% steps, including fully furled. The staysail works independently. Sail area and balance are estimates that affect drive, heel, helm and target speed. The trim bar measures how well the remaining sail draws. Saved sails remember the selections.

Watch the red port and green starboard telltales on each sail. Both stream aft when the sail draws. Trim in if the windward yarn lifts, ease if the leeward one lifts. Turn on sound to hear the sail flutter, water against the hull and occasional local wildlife. In a thunderstorm, count the seconds from a flash to its thunder and divide by three for the distance in kilometres. Under bare poles in a breeze the halyards tap the mast, faster as the wind rises. A sheet hisses while it runs, and on the cutter the winch clicks as you grind one in. Both stop when the sheet reaches the end of its travel.

The wind setting describes exposed water. Land and trees shelter the boat and bend the local wind. Waves grow with wind duration and the distance over open water upwind. Reduced effects turns off spray and shortens the wake.

## Anchor or tie up

Slow to **1 kn or less**. Use **Drop anchor** above the instruments, on the chart, or press **K**. The plotter shows the rode length and swing circle. Watch for dragging in high winds. Choose **Weigh anchor** to leave.

Approach a modeled pier on Harriet or Dowling, or the City Dock at Bayfield, nearly parallel at the same low speed and choose **Tie up**. A hard impact stops the boat and delays tying up. **Cast off** before using sail or motor to leave. Your saved sail remembers an anchor or dock lines.

A lock on the propeller means the motor is unavailable. Tap it to see the next step. At a dock, choose **Back aboard** if you’re ashore, then **Cast off**. At anchor, choose **Weigh anchor**. Tap the propeller to start in **Neutral**, then **Ahead** or **Astern**.

## Sail

Use a browser with WebGL 2. On a phone, drag the scene to look around and tap the camera to change views. Drag the dashboard slider toward Port or Stbd. The center gives fine control and the ends give full rudder. Release to center. With the slider focused, hold an arrow key to build up rudder in one-degree steps. Tap the round chart, then tap blue water to add each waypoint. For finer control, select **Add waypoints**, drag the chart under the crosshair and press **Drop waypoint**. Choose **Back to helm** to keep sailing with the route. The Radar panel controls weather and vessel sources independently.

On a keyboard, use A and D to steer, C for the camera, M for the chart, B for binoculars and V for radar. Escape closes the binoculars or radar. 1, 2 and 3 douse or raise each sail. E and Q step the motor ahead and astern and X stops it. Space pauses the simulation. Press ? for the full list. Scroll over the chart to zoom.

The simulator starts with simulated weather and vessels. Current weather and AIS require internet access. The public AIS source has limited coverage. Live traffic mode never substitutes simulated vessels.

## Install on an iPhone

1. Open https://nurkkala.github.io/sailing-sim/ in Safari.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Launch **Sailing** from the home screen. It opens full screen without Safari's toolbars.

The installed app keeps its own saved sails and settings, separate from Safari's, so a sail in progress in Safari does not carry over. Download lakes inside the installed app before disconnecting. On Android, Chrome offers **Install app** from its menu.

Launching from the home screen reopens the last saved lake and boat for that installation. Links with an explicit lake or boat keep their own launch settings. Offline, download that lake first or the app will open an available lake instead.

To test an installation: add it to the home screen, start a sail, drop a waypoint, close the app from the app switcher and relaunch it. It should reopen inside the app, not Safari, with the sail resumed. Then choose another lake from the title menu and confirm it stays full screen.

## Download lakes for offline sailing

On the hosted site, open **Settings → Boat → Offline lakes** while connected. Download the lakes you want and wait for **Downloaded**. Each size is the uncompressed package, including the simulator, textures and fonts. Use **Update** to replace a package when online or **Remove** to free space without deleting saved sails. A failed update leaves the previous copy available. The browser can evict site data when storage runs low.

Relaunch from the home screen or a bookmark for a saved lake. If you launch without specifying a lake and the Apostles are unavailable, the app opens a downloaded lake. The location picker disables lakes you haven't downloaded while offline. Preview and stable downloads are separate.

Weather and AIS reports require a connection. With a live source selected the radar explains a service outage. Check the indicated weather source before using displayed conditions. The app remembers the selected vessel source and leaves unavailable AIS traffic empty. It never saves a custom feed URL. Select **Simulated vessels** explicitly to sail with simulated traffic again.


## Running aground

Aground, the boat stops and will not move toward shallower water or the shore. Hold the helm over and she pivots slowly where she lies, a dinghy faster than the cutter, until her bow points at deeper water and she can sail off. Or start the motor and back off the way you came. **Move boat** on the chart lifts her off outright.

## Shallow-water alarm

The depth readout flashes and, with sound on, pips when the water is shallower than the alarm depth. The status line shows how much water is left under the keel. Tap the depth readout to silence the alarm. With **Sail with chart open** active, the plotter shows the clearance and a **Silence** button. Pausing the chart also pauses the alarm. It stays marked **Shallow** until you reach clearly deeper water, then re-arms. Set the alarm depth, or turn it off, under **Shallow alarm** in Settings. The setting is kept separately for each lake. Where the chart has no soundings the readout says **No sounding** instead of warning.

## Guided first sail

A first visit offers **Take the first-sail lesson**. It walks through seven steps, one card at a time: steer, find the no-go zone, bear away to a reach, ease the main, trim for power, tack and gybe. Each step finishes only when you have done it and held it for a moment, shown by the bar on the card. **Skip step** moves on and **Leave lesson** ends it. The card says what is in the way if the sail is down, the motor is running, the boat is moored or there is too little wind. The offer appears once and never over a shore or skyline link. The lesson can be started again from **How to sail** (the ? key).

## Target speed and polar

Under sail the speed label reads **SPEED / 6.7**: the second number is the speed this boat should settle at on the present wind angle with the sails now set. Tap the speed readout for the polar: the curve of target speed against wind angle, your present speed as an orange dot, and the best angles for making ground upwind and downwind. The polar is worked out by running the simulator's own physics to a steady speed on each heading, so it changes with the wind and when a sail is doused. On the Hobie 16, the target and polar also change when you move the crew. The target is hidden under power and with no sail set.

## Captain's log

Pause, then **Captain's log**. The top box shows the sail in progress: time under way, distance, average and top speed, weather and wind. After at least one minute and 50 m, you can press **Log this sail**. Restarting or selecting **Start new sail** also logs a qualifying trip before replacing it. Starting a different boat or lake keeps the previous combination resumable. Time paused, at anchor or alongside is left out, and moving the boat adds no distance. Entries are kept in the browser across reloads, for every lake and boat together, and each can be deleted.

## Units

The **Units** tab in Settings lets you choose depth in feet or metres, speed and distance in knots and nautical miles, km/h and kilometres, or mph and miles, temperature in Fahrenheit or Celsius, and pressure in inches of mercury or hectopascals. The choice applies to the instruments, chart soundings, the shallow alarm and its depth list, waypoint and close-approach readouts and the guide, and is remembered. Radar range rings, the chart scale bar, anchor rode and the wind setting stay in nautical miles, metres and knots.

## Close approaches

When another vessel is converging and will pass close, the status line shows **Close approach** with her name, the closest point of approach (CPA) and the time until it. The radar rings her in orange. Close means inside 25 m within a minute and a half on the small lakes, and inside a cable (0.1 NM) within five minutes on Lake Superior. The warning clears once she has passed, opened out or dropped off the feed. Vessels running parallel or drawing away are not flagged. Simulated and live AIS vessels are judged separately, and a live report without course or speed cannot be judged.

## Navigation lights

From dusk to dawn, and in visibility under a mile, every vessel shows the lights the rules require and each can be seen only from its proper arc: red on the port side and green on the starboard from ahead to just abaft the beam, a white sternlight across the stern, a white masthead light as well when under power, and a single all-round white at anchor. Your own boat follows the same rules. Other vessels are given lights from their reported type and course only, so a live report with no course shows none. Cabin ports and windows glow after dark.

## Raindrops

Off by default. Turn on **Raindrops on the lens** in **Settings → Display** and, in rain, drops gather on the camera lens, more of them in heavier rain, and dry off when it stops. They sit under every control and never take a touch. **Reduce wake and spray** halves them. The **Reduce motion** setting keeps them few and still.

## Graphics quality

**Graphics** in **Settings → Display** chooses High, Balanced or Low. High draws up to two device pixels per point. Both cast the sun's shadow from the rig. High sharpens it and adds finer cloud, ripples and reflections. Low draws one pixel per point, drops the shadow and the finer cloud, redraws the water's reflection every third frame, draws half the shore trees on the inland lakes and halves wake, spray and lens drops. **Automatic**, the default, starts at Balanced and steps down to Low if frames stay slower than about 22 a second for four seconds. It says so once, remembers it for next time and never steps back up by itself. The note under the setting gives the present frame time, for comparing levels on a particular phone.

## Motion and vibration

In **Settings → Display**, turn on **Look around with motion** and allow access if prompted. Hold the phone upright and turn or tilt it in cockpit view or binoculars. Double-tap the scene to face forward again. The helm stays independent. Dragging works with or without motion. Motion access is requested only when you switch it on for the current session.

On browsers with vibration support, **Vibrate on tacks and grounding** gives one short pulse when the sail fills after a tack and a longer pulse on running aground. It starts off and remembers your choice. The visual cues work either way.

## Access

**Text size** in **Settings → Display** enlarges the panels and notices to 115% or 130% and they still fit the screen. With the system's reduced-motion setting on, interface transitions stop and the view no longer rocks with the waves. **Patterns as well as colour**, off by default, gives the starboard track and dial a dashed line, stripes the power bar when a sail is making little power and underlines the sheet to haul, for anyone who cannot rely on red, green and orange. Alarms always carry a label. Every control has a name for a screen reader.

## Night instruments

After dark the instruments, chart and radar switch to dim red so they do not drown out the stars. In Settings, **Instruments** forces day or night colours and **Night brightness** dims them further. Alarms that rely on colour by day, such as the shallow-water sounder, show as a solid block at night. Both choices are remembered.

## Waypoints and relocation

* **Next waypoint.** The tip of the pink **WP** diamond marks the waypoint on the water. Its label shows the distance from the boat, even as you move the camera. The diamond grows as you approach. The mini chart zooms in smoothly and shows a scale bar so you can see how much water remains between the bow and the mark. The full chart keeps its own zoom. A thin line connects it to the label when the instruments are in the way. An arrow shows which way to look when the waypoint is outside the view. Tap either to look toward it. You still steer. The helm shows true bearing, nautical miles and ETA. A second line gives cross-track error (**XTE**), how far you have slid to port or starboard of the straight line to the mark, and **VMG**, your speed toward it. ETA uses VMG, so it shows a dash while the mark is getting farther away.
* **Edit the route.** On the chart, tap a numbered mark to move or delete it. The other marks keep their order.
* **Saved routes.** Keep up to 30 named routes per lake. At the limit, choose an existing name to replace with confirmation, or delete a route first.
* **Move boat.** Pick a waypoint or tap open water, then confirm with **Move here**. Choosing a waypoint advances the route through it. Tapping water keeps your route. Both moves clear the old track and keep your heading.

## Practice and navigation

In **Settings → Sail**, use **Autopilot** to hold a true heading or follow an existing route. A helm input, grounding or the last mark disengages it. It warns when the target is into the wind. It cannot tack or avoid obstacles on its own. It starts off each time you launch.

On the cutter and training sloop, hoist the asymmetric spinnaker and adjust its sheet for a reach or run. The spinnaker has its own trim even with automatic trim selected. Your saved sail remembers the setting.

The same tab offers three exercises.

- **Capsize practice** is optional on the Sunfish and training sloop. Three continuous seconds at 22° heel or more on the same tack will put the boat on its side. Choose **Right boat** to resume at the same position with sheets eased. Trim in or re-enable automatic trim.
- **Drop recovery buoy** places a drifting target 14 m astern. Return within 5 m at 1.5 kn or slower. Open the chart for the orange track and results. The Sail tab offers retry and exit.
- **Practice a visual fix** hides electronic position cues. Sight landmarks through the binoculars. Tap your estimated position on the chart and select **Submit fix** to see the error. End practice to restore navigation.

For docking practice, choose **Settings → Boat → Dock under sail**. Start upwind or downwind of Bayfield City Dock aboard the cutter. Approach the outside face of the dock head and tie up within 30° of parallel at 1 kn or less. Contact scores zero. Replay starts a fresh attempt under the same conditions. Exit returns to your regular sail.

## Courses and races

On the chart, choose **Buoy race**. Tap the ends of a start line in open water, then select the side to leave each buoy on before tapping its position. Keep buoys at least 35 m apart. Gold marks show the line, red indicates port and green indicates starboard.

Start from your current side after the ten-second countdown. If early, return and cross again. Round each mark in order, sweeping at least 72° within 25 m on the chosen side. Finish across the original line toward the starting side. **Restart race** keeps the current layout until you end the course or reload.

With simulated traffic selected, **Race a fleet** adds opponents. Open the chart for standings, faults and finish times. Switching to AIS ends the fleet race. Choose open-water legs because the simulated boats have limited obstacle avoidance.

On the Apostle Islands chart, expand **Apostle Islands circuit** for a separate 21-gate voyage. See [the circuit guide](CHARTS.md#apostle-islands-circuit) for the order and progress rules.

## Instruments and scenery

Expand **Choose and arrange gauges** in **Settings → Display** to show, hide, reorder or reset Speed, Wind, Depth and Heel. Shallow alarms temporarily reveal a hidden depth reading until clear.

### Go below on Joy

Choose **Settings → Boat → Go below** to face forward from the companionway. Drag to look around. Use the upper-left menu or its arrows to move between viewpoints.

- **Saloon → V-berth → Forward head** follows the passage to port of the mast. The double berth is to starboard.
- **Portholes** looks out over the port side. The view moves with the hull. Try it sailing and again tied alongside.
- **Chart table** shows the live plotter, heading, speed and depth. Shallow alarms remain active as you look around.
- **Galley**, **Aft head** and **Aft cabin** look back around the companionway.

Both heads have solid teak doors. Selecting **Forward head** or **Aft head** opens just that door. It closes when you change views.

Choose **Back on deck**, tap the camera or press **C** to return. On a keyboard, **H** hides or restores the controls.

The [Island Packet 38 plan on printed page 22](https://www.kevinsworkbench.com/island_packet_38_manual/Island_Packet_38_Manual.pdf#page=25) sets the room arrangement. [Survey photographs of another IP38](https://gladdingmarinesurvey.com/wp-content/uploads/island-packet-38-1991.pdf#page=21) informed the fittings and upholstery. Dimensions and finishes are approximate. Joy has round bronze ports in this model. The [teak texture](https://polyhaven.com/a/teak_veneer) is by Jenelle van Heerden.

The simulated date changes the hardwood canopy. Pines remain green. Bottom tint varies with modeled depth and an approximate optical range for each lake. Use the sounder for modeled depth. A lack of tint can also indicate missing coverage.

## Layout

| Folder | Holds |
|---|---|
| `src/main.js`, `src/style.css` | The app's wiring and styles. `index.html` stays at the root, where Vite looks for it |
| `src/sim/` | Rules with no display: sailing physics, polars, collisions, routes, units, the lesson, quality levels |
| `src/boats/` | The fleet's models and rigs |
| `src/world/` | Scenery and conditions: water, sky, shoreline, weather, wake, lights, other vessels |
| `src/places/` | The waters themselves: geography, depths, the voyage set-up, Bayfield's plan, harbor and walking |
| `src/audio/` | Sound |
| `src/ui/` | Helm controls, instruments, chart plotter, radar, saved settings and logs |
| `data/` | Generated chart, depth and lake data. `tools/*.py` rebuild it |
| `public/` | Images and the home-screen manifest, copied as they are |
| `tools/` | Tests, data generators, [status report](tools/status.py) and publishing scripts |
| `docs/` | Local Pages output, ignored by Git |

## Portage Lake

Select **Portage Lake · Houghton–Hancock, MI** in Boat settings or open `?lake=portage&boat=cutter`. Start on the west approach and stay between the tower piers. Joy automatically requests a lift within 175 m. Wait for the green light before entering. The smaller boats fit at the middle position. The chart offers five starts and **Bridge view**. Portage uses Eastern time. See [chart sources and limitations](CHARTS.md#portage-lake).

## Build and publish

Use Node.js 22.12 or newer. Run `npm ci` and `npm run dev` for local development.

For the contributor commands, use GNU Make 4.3 or newer. On macOS, run `brew install make` and use `gmake` throughout. Plain `make` lists the commands.

With Python 3.9 or newer, run `make setup-status` once or use the full `make setup`. Run [`make status`](CONTRIBUTING.md#find-the-current-state) to compare branches and see what each site is waiting for. Use `make status BRIEF=1` for the current main test run and Pages build, or `make status OFFLINE=1` for cached Git data. Live checks use an authenticated GitHub CLI (`gh`).

GitHub Pages serves the root of the `gh-pages` branch. Run `npm run pages` to build the site locally into `docs/`. Commit the source changes on a branch. Generated output stays out of Git.

See the [development and release guide](CONTRIBUTING.md) for the branch diagram, test commands, deployment steps and recovery. Agents start with [AGENTS.md](AGENTS.md).

Merging into `main` runs tests and leaves both sites unchanged. The `preview` branch tracks [the test site](https://nurkkala.github.io/sailing-sim/preview/). The `production` branch tracks [the live site](https://nurkkala.github.io/sailing-sim/). The owner promotes a reviewed preview by its exact commit and assigns a version tag.

Run `make offline` to refresh `dist/Sailing-Adventures.html` in place. Keep that tab open and reload after each build. The Settings heading shows the revision. To create a standalone `Apostle-Islands.html` in the project root, run `npm run offline` with Python 3 available. This packages the simulator, charts, textures, fonts and third-party notices together. The hosted build downloads only the chosen lake's data. The standalone file carries all four.

Run [`make check`](CONTRIBUTING.md#choose-the-checks) to include the Python status report tests. `KIND=unit npm test` runs only the simulator logic tests. Pushes and pull requests run logic tests on GitHub. Run `make test` locally for browser coverage. On a local Mac, `gmake test` and `npm test` request the GPU and run navigation lights alone before using up to eight workers for the rest. Use `JOBS=1 gmake test` to run serially or `GPU=0 gmake test` for software rendering.

Run [`make preview`](CONTRIBUTING.md#publish-preview) from a clean checkout matching remote main. It runs the full suite locally and asks GitHub to build and check the preview files. GitHub runs the [full browser suite](CONTRIBUTING.md#where-rendering-runs) across eight machines nightly, for `tests-only`, for manual previews without a locally tested commit and for production.

A test may add `?warp=4` to the address to run the simulation clock four times faster while it waits for a boat to stop or a vessel to pass. No test depends on the live weather or vessel feeds. Run `npm test` with Python 3, Python Playwright and Chromium to run every `tools/test-*.mjs` and `tools/test-*.py`. It builds the simulator into a temporary directory and serves it on port 3000 for the browser tests. `tools/test-pages.py` serves that same temporary build under a Pages project path. Set `CHROMIUM` to the browser's path when it is not `/usr/bin/chromium`. Without one, Playwright's own Chromium is used. `npm test -- pages` runs only the tests whose names contain `pages`. The live weather and AIS feeds need network access.

[Third-party notices](public/THIRD_PARTY_NOTICES.txt)
