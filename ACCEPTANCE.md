# Preview acceptance

Use [preview](https://nurkkala.github.io/sailing-sim/preview/) in a fresh profile. Review one build at a time. Record the full source commit with `git fetch origin && git rev-parse origin/preview` and save the publication run link. If preview moves during review, repeat the affected checks on the new build.

| Review record | Fill in for this build |
| --- | --- |
| Preview SHA and Actions run | |
| Mac model, browser and version | |
| Phone model, OS and browser | |
| Failures, skipped checks and evidence | |

For each pass, try the scenarios first. Then check off only what you observed. Mark unsupported features as skipped and say why. Keep the record with the ticket or release review. Use a test sail, since starting over can clear a saved route.

## Checklist 1 · After publication

The person publishing confirms the build before handing it to the owner for review.

- [ ] The [main push and preview publication](https://github.com/nurkkala/sailing-sim/actions/workflows/test.yml) passed for the intended SHA. Record the full local result and GitHub smoke job for `make preview`, or all eight GitHub browser jobs for a manual preview.
- [ ] The recorded preview SHA matches the reviewed source. The Pages build matches `origin/gh-pages`.
- [ ] Production kept its previous SHA and root files. Compare the two Pages commits with `git diff OLD NEW -- . ':(exclude)preview'` using their actual IDs.
- [ ] Settings shows **Preview build** and links to the reviewed commit. Check the helm and chart, switch lakes and reload.
- [ ] The standalone HTML from `npm run offline` opens a lake and its chart while disconnected.

Record the preview result under [#55](https://github.com/nurkkala/sailing-sim/issues/55). Production publication requires separate approval.

## Checklist 2 · After a sail on each device

Run once on the Mac and again on the phone. Record separate results for both under [#53](https://github.com/nurkkala/sailing-sim/issues/53). Use simulated weather and vessels. Follow the linked criteria when investigating a discrepancy.

- [ ] In **Settings → Adventures**, choose **Visit Raspberry Island Light**. Confirm there is no waypoint. Go ashore and hold **Walk** to reach the light. Watch the cart, jump to the boathouse on the chart, return aboard and cast off. **Sail past Raspberry Island Light** should still offer an offshore waypoint.
- [ ] Save a waypoint on a regular sail. In an adventure, go ashore and open **Settings → Boat**. Confirm both selectors work. Choose the saved lake and boat and tap **Leave adventure and sail**. Check the waypoint returns. Repeat with another lake and boat, including in docking practice.
- [ ] Choose **Dock at Bayfield and go ashore**. Turn toward town and watch the windows as the boat moves. Go ashore and use **M → Old Rittenhouse Inn → Go here**. Check the corner porch and garden. Visit **Bayfield Carnegie Library** and walk up and down the steps from North Broad Street. Return with **Back aboard**.
- [ ] In open water choose **Settings → Sail → Passage speed → 5×**. Tap the helm clock, set a simulated time, and watch the seconds. Check the slower rate while steering, pause and resume, compare Joy’s brass clock and the chart time, then switch to real time.
- [ ] [#62](https://github.com/nurkkala/sailing-sim/issues/62) On the Apostle Islands cutter, choose **Settings → Boat → Go below**. Check that both head doors are closed from the saloon. Choose **V-berth** and check that the berth lies to starboard. Visit **Forward head** and return to the berth to check the door closes. Select **Portholes** and confirm the opening is round when viewed squarely, with weather and heel visible. Check the chart, heading, speed and depth at **Chart table**. Visit **Galley**, **Aft head** and **Aft cabin**. Set the shallow alarm above the current depth, confirm the warning below, then return with the camera button.
- [ ] [#1](https://github.com/nurkkala/sailing-sim/issues/1) and [#2](https://github.com/nurkkala/sailing-sim/issues/2) On both tacks, check telltales on the rigs with hints off. Ease, trim and douse. Watch airflow change and yarns disappear. Listen for luffing in sync with the cloth and silence when trimmed, still or muted.
- [ ] [#5](https://github.com/nurkkala/sailing-sim/issues/5) and [#6](https://github.com/nurkkala/sailing-sim/issues/6) Compare shelter and open water on the Apostles, Harriet and Dowling. Reverse the wind and check the lee shifts. Check sail and gauge response, wave direction, pitch, growth and decay after a storm.
- [ ] [#7](https://github.com/nurkkala/sailing-sim/issues/7) At 1 kn or less in known depth, drop anchor. Check rode, swing and reload. Test dragging in strong wind, then weigh anchor.
- [ ] [#8](https://github.com/nurkkala/sailing-sim/issues/8) Approach a pier slowly alongside. Tie up and cast off. Leave under sail and motor without crossing the pier. Check that a hard impact behaves differently.
- [ ] [#17](https://github.com/nurkkala/sailing-sim/issues/17) and [#21](https://github.com/nurkkala/sailing-sim/issues/21) With motor off, compare lapping, wash and impacts. Listen for loons on Dowling, gulls on Superior and distant horns in fog. Check mute, pause and clean resume.
- [ ] [#23](https://github.com/nurkkala/sailing-sim/issues/23) Compare bow wave and spray across hulls, speed and chop. Turn, reverse and relocate. The wake should curve, fade and leave no trail across a jump. Try reduced effects.

## Checklist 3 · After the physical phone pass

The owner confirms these on hardware. Use **Settings → Display** for motion, vibration and graphics. Restore the original settings afterward.

- [ ] [#29](https://github.com/nurkkala/sailing-sim/issues/29) Open preview in iPhone Safari. Choose **Share → Add to Home Screen**. Launch from the icon and confirm the app opens standalone.
- [ ] Inside the installed app, download Dowling via **Settings → Boat → Offline lakes**. Sail a Sunfish there, add a waypoint, quit, disconnect and relaunch. Confirm the lake, boat and waypoint survive. Reconnect.
- [ ] [#33](https://github.com/nurkkala/sailing-sim/issues/33) Enable motion. Check permission timing, cockpit and binocular views, double-tap recentering and independent steering. Deny permission in a fresh session and try dragging.
- [ ] [#34](https://github.com/nurkkala/sailing-sim/issues/34) On a supporting phone, opt in and feel one pulse per completed tack or grounding. Check the longer grounding pulse. On unsupported devices confirm visual cues remain.
- [ ] [#64](https://github.com/nurkkala/sailing-sim/issues/64) Use the same view on an older phone. Record the displayed frame time after settling at each level. High ___ ms · Balanced ___ ms · Low ___ ms. Check trees, reflections and effects. If Automatic encounters sustained slow frames, check for one notice and a remembered reduction.

Report failures with the device, steps, expected result and actual observation. Keep untested hardware and future cabin reuse on #35 explicit. The owner decides which tickets to close and whether to [promote the reviewed build](CONTRIBUTING.md#promote-to-production).
