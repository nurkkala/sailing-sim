# Sailing Sim · Charts and instruments

Run `npm ci` and `npm run dev` to work locally. Run `npm run offline` with Python 3 and Node 22.12 or later to produce the single-file HTML version. The simulator requires WebGL 2. No chart downloads are needed at runtime.

## Data sources

This is an independent simulation. It is unsuitable for real navigation. The chart display and sounder are derived from static data. They omit hazards and aids, do not receive corrections, and do not account for waves, actual lake level or changing shoals.

### Inland lakes

The [USGS National Hydrography Dataset](https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/12) supplies the shoreline polygons for Lake Harriet (permanent ID 34131552) and Dowling Lake (permanent ID 111727325), including the small island on Dowling. Each has its own local projection, chart scale, weather coordinates and sky position. Launch positions are illustrative.

* **Lake Harriet, Minneapolis, MN** uses [Minnesota DNR bathymetric contours](https://enterprise.gisdata.mn.gov/aghost/rest/services/us_mn_state_dnr/water_lake_bathymetry/MapServer/0) for lake 27001600. Shallow shading extends to 10 ft.
* **Dowling Lake, Douglas County, WI** uses [Wisconsin DNR lake 2858300](https://apps.dnr.wi.gov/lakes/lakepages/LakeDetail.aspx?wbic=2858300&page=facts). Key contours were traced by hand from the [July 1971 survey](https://apps.dnr.wi.gov/swims/Documents/DownloadDocument?id=29818361) and aligned approximately to the newer shoreline. The shallow northeast shoal and eastern deep basin are represented. Intermediate depths in the broad western basin are modeled. Shallow shading extends to 4 ft.

Depths on both lakes are estimates interpolated from the shoreline and sampled contour lines. Small changes in the mapped shore and actual water levels can substantially affect shallow depths. Inland traffic is limited to small simulated sailboats unless an AIS feed is selected. Expect few or no AIS reports. Passage acceleration is limited to 5× on these lakes.

Run `python tools/lakes.py` to rebuild `lakes.json` with requests, shapely 2.1+, numpy, scipy and pyproj. The script caches the public source geometry in `.lake-cache/`.

### Lake Harriet shore

[Shore view](https://nurkkala.github.io/sailing-sim/?lake=harriet&boat=sloop&view=shore) overlooks the bandshell from the north bay. For [the Minneapolis skyline](https://nurkkala.github.io/sailing-sim/?lake=harriet&boat=sunfish&view=skyline&weather=clear), start in the south basin. Tap **Skyline** in the chart plotter or binoculars to aim toward downtown from your current position. Trees and weather can obscure the view, particularly near the north shore.

* The City of Minneapolis supplies the [street centerlines](https://www.arcgis.com/home/item.html?id=ec28f7083c9346bf8a9fe44f8546c055) and [pedestrian and bicycle trails](https://www.arcgis.com/home/item.html?id=8d110c659d614474839c9c0642d8974a) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The app clips and simplifies the paths and aligns them to the USGS shore. Green dashes on the chart mark trails.
* The 457 modeled buildings use [USA Structures](https://www.arcgis.com/home/item.html?id=0ec8512ad21e4bb987d7e848d14e7e24) by Oak Ridge National Laboratory and the FEMA Geospatial Response Office under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The model simplifies nearby footprints into oriented rectangles, including homes and outbuildings. Heights and architectural details are illustrative.
* September 16, 2025 [USDA NAIP imagery](https://planetarycomputer.microsoft.com/dataset/naip) informed the vegetation, roof colors, bandshell position, beaches, docks and Lyndale Park Rose Garden. Trees are simulated based on canopy patterns. Terrain interpolates [USGS 3DEP elevations](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer) relative to the lake and blends into a simplified background.
* Coordinates and heights for 41 towers come from the [list of tallest buildings in Minneapolis](https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Minneapolis). Tower shapes, widths and rooftop details are approximate. Bearings and angular size change as the boat moves.

Run `python tools/harriet.py` after generating `lakes.json` to rebuild `harriet.json`. It also requires Pillow. Mapping data are processed ahead of time, so sailing does not require an imagery connection.

### Dowling Lake shore

[Open Shore view](https://nurkkala.github.io/sailing-sim/?lake=dowling&boat=sloop&view=shore) or tap the round chart and choose **Shore view**. Drag to look around. Tap the camera to return to the boat.

* The 129 structures are based on [USA Structures](https://www.arcgis.com/home/item.html?id=0ec8512ad21e4bb987d7e848d14e7e24) by Oak Ridge National Laboratory and the FEMA Geospatial Response Office, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Nearby footprints were filtered, projected and simplified to rectangles with approximately the same area and orientation. They include outbuildings. Roof shapes, heights, siding, windows and porches are illustrative.
* The [2025 Census TIGER/Line roads for Douglas County](https://www2.census.gov/geo/tiger/TIGER2025/ROADS/tl_2025_55031_roads.zip) provided road names and connections. Road paths were traced against [Wisconsin DNR leaf-off imagery](https://dnrmaps.wi.gov/arcgis_image/rest/services/DW_Imagery/EN_Image_Basemap_Latest_Leaf_Off/ImageServer). Widths are approximate.
* [USDA NAIP](https://planetarycomputer.microsoft.com/dataset/naip) imagery from September 9, 2024 (tile `wi_m_4609240_ne_15_060_20240909`) informed roof colors, tree cover and 31 dock locations. Dock ends were aligned to the mapped bank. Individual trees are simulated. Docks can move seasonally and others may be missing.
* The terrain interpolates [USGS 3DEP elevations](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer) relative to the lake surface and smooths the transition to the shoreline.

Run `python tools/dowling.py` after generating `lakes.json` to rebuild `dowling.json`. This step also requires Pillow and pyshp. The app uses the processed geometry locally.

### Apostle Islands

[NOAA electronic navigational chart catalog](https://www.charts.noaa.gov/ENCs/ENCProdCat.xml) provides the following 1:45,000 Lake Superior cells. These links point to NOAA's evolving datasets. Editions and update numbers below identify the input to this build.

| Cell | Edition | Update |
| --- | --- | --- |
| [US4WI1PE](https://www.charts.noaa.gov/ENCs/US4WI1PE.zip) | 2 | 1 |
| [US4WI1PF](https://www.charts.noaa.gov/ENCs/US4WI1PF.zip) | 5 | 5 |
| [US4WI1PG](https://www.charts.noaa.gov/ENCs/US4WI1PG.zip) | 2 | 0 |
| [US4WI1QE](https://www.charts.noaa.gov/ENCs/US4WI1QE.zip) | 4 | 2 |
| [US4WI1QF](https://www.charts.noaa.gov/ENCs/US4WI1QF.zip) | 4 | 4 |
| [US4WI1QG](https://www.charts.noaa.gov/ENCs/US4WI1QG.zip) | 4 | 0 |

USGS 3D Elevation Program (3DEP) one-arc-second DEM tiles supply the land elevations. The tiles are [n47w091](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n47w091/USGS_1_n47w091.tif), [n48w091](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n48w091/USGS_1_n48w091.tif) and [n47w092](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n47w092/USGS_1_n47w092.tif).

## Processing and limitations

Extract all six chart archives and place the three TIFFs in a common directory. Install fiona, rasterio, shapely 2.1 or later, pyproj and numpy. Run `python tools/geography.py /path/to/data` from the project root to regenerate coast.json and depth.json.

The origin is near Devils Island Light at 47.07945° N, 90.72804° W. Coordinates use a local WGS84 transverse Mercator projection with metre units. One simulation unit equals a metre. North is grid north. The land mesh samples a 210 m interior grid plus the shoreline, using an approximate lake surface of 183.5 m for land relief. Shore faces have a minimum height for rendering. Trees, caves and light structures are illustrative. Long Island is a labeled region of the mainland shoreline.

The sounder reports interpolated water depth in feet relative to chart datum, from SOUNDG, DEPCNT and DEPARE records. The model triangulates spot depths, contour samples and shoreline vertices, then limits the estimate using local charted ranges. Close to charted spot depths, individual readings take priority. A dash means missing coverage. The shoal warning begins at 10 ft on the cutter and 5 ft on the dinghies, or 4 ft on Dowling Lake. The model uses a shoreline margin and nominal drafts of 1.37 m for the cutter, 0.86 m for the sloop and 0.83 m for the Sunfish. At full ahead the cutter makes 6.4 kn, the sloop 4.4 kn and the Sunfish 4 kn. Full astern is half that. The dinghies' motors are a convenience, not a feature of the real boats. The cutter and its sail forces approximate a cruising yacht. No manufacturer performance data or measured hull lines are implied.

The chart opens north up. Zoom in twice to show spot depths in feet. The gold dots represent selected light locations. The lighter water highlights areas with a charted lower depth bound under 5.4 m. The optional passage multiplier speeds up travel in open water, returning to normal near shoals or when steering.

## Sunfish rig

The [International Sunfish Class Association measurement diagrams](https://www.sunfishclass.org/assets/06670/85482c0cd3550fa3bb7490edb1f6503f) show spar and mast lengths on page 5 and the lateen sail plan on page 6. The model uses two 13 ft 8 in spars, a 10 ft ¼ in mast including the buried section, and a flat sail area of [75 sq ft](https://sailboatdata.com/sailboat/sunfish/). The opening angle, sail cut, gooseneck setting and cloth curvature are approximations. Run `node tools/test-sunfish.mjs` to check dimensions and the sail edges.

## Using the instruments

Tap the round chart or press M. The full plotter pauses sailing for planning. Tap blue water once per waypoint. Each point appears as a numbered pink circle. The count below the chart confirms how many points remain. For precise placement, select **Add waypoints**, drag the chart until the crosshair is over your destination and press **Drop waypoint**. Repeat for additional marks. **Done** hides the crosshair. **Undo** removes the last point. Tap a numbered mark to select it. **Move** lets you tap a new position, shows the changed legs as dashed lines and waits for **Move here**. Land and water too close to shore are refused, and **Cancel** leaves the route as it was. **Delete** removes the mark and closes up the numbers after it. Tap elsewhere or **Done** to put the mark's actions away without adding a point. **Back to helm** closes the chart and keeps the route. **Restart here** starts a new sail and clears the route. Drag the chart to pan. Scroll or pinch to zoom toward the pointer, or use the minus and plus buttons. **Locate** recenters the boat. **Resume sailing** keeps the chart open while sailing. The small chart and waypoint guidance also update at the helm. **Saved routes** lists the routes kept for this lake. **Save this route** stores the working route under a name. **Load** shows a saved route dashed on the chart and waits for **Use route** before it replaces the working one. **Rename** and **Delete** change one saved route and leave the rest alone. Saved routes are separate from the sail in progress: changing or clearing the working route does not touch them. The cyan line records past positions and the pink line joins planned waypoints. Bearing is true. Cross-track error is measured from the line joining the last mark passed, or the place the leg began, to the next one. VMG is speed over the ground toward the next mark, and ETA is range divided by VMG. Marks advance within 40 m on Lake Superior and 12 m on the inland lakes. A route can cross land or shoals. It does not steer the boat. Restarting clears the track, route and bearing.

Use the binoculars or B, drag to scan and tap the magnification to cycle through 3×, 7× and 12×. **Mark** plots a line from that position along the sighted bearing. The sun and moon buttons aim at the computed positions when above the horizon. The settings panel accepts local Central time or the real clock. Solar and lunar positions and moon phase are approximate. The instrument strip reads air temperature in °F, relative humidity in percent, sea-level pressure in inches of mercury and local time.

## Weather and traffic

Open **Radar** or press V. In simulated weather the radar, rain, wind gusts and clouds sample moving weather patterns. The 10 and 30 minute previews move only the weather field. Tap a white target for range, bearing, course and speed. The simulated boats follow predefined routes and do not avoid collisions.

**Current weather** uses [Open-Meteo](https://open-meteo.com/) forecast model estimates under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The simulator sends the virtual boat's coordinates, refreshes roughly every ten minutes or after a move of 4 km, converts units and models gusts, waves and sky appearance locally. Observations from a physical boat may differ. The live precipitation layer uses the [Iowa Environmental Mesonet NEXRAD composite](https://mesonet.agron.iastate.edu/ogc/) refreshed every five minutes while displayed. Its timestamp indicates download time. Imagery can lag conditions and its alignment is approximate.

Weather mode and traffic mode are independent. Public AIS queries [SubTel Forum Current Ship Position](https://www.arcgis.com/home/item.html?id=9830bea4c96642c6978d853458492ca0), a limited fleet with sparse coverage on Lake Superior. The optional AISHub input expects a user-supplied HTTPS endpoint returning AISHub JSON with decoded units and browser access enabled. Live reports are polled every 65 seconds while running. Positions are last reported, expire after 15 minutes and use generic boat models. Neither live mode substitutes simulated traffic for missing or unavailable reports. Live services require internet access and can be blocked by browser or network restrictions.

For simulation only. Do not use the chart, depth estimates, weather, bearings or traffic display for real navigation.

## Local conditions, mooring and sound

Five upwind rays estimate fetch and shelter using the chart shoreline. Inland heights use the terrain and tree points. Superior uses shoreline elevations and a representative 9 m canopy. Wind deflection, wave growth and decay, and the three waves used for hull motion are approximations, including in current weather mode.

The simulator uses a 5 to 1 anchor scope including bow height and a simplified swinging circle. Dragging starts above 23 kn on the small boats or 30 kn on the cutter. Bottom type and actual anchor holding power are unknown. Docking uses the pier segments in the two inland lake models.

All new sounds are original Web Audio synthesis for Sailing Sim. Filtered noise produces the water and sail sounds. Oscillators approximate Dowling loons, Superior gulls and horns near charted Superior lights in poor visibility. These are scenic effects and do not identify actual operating aids to navigation.

## Raspberry Island Light Station

[Visit Raspberry Island Light](https://nurkkala.github.io/sailing-sim/preview/?lake=apostles&boat=cutter&adventure=raspberry-light) starts alongside the pier. **Go ashore** puts you on the deck. Hold **Walk** or `W` to follow the bend in the pier, climb the steps, pass the fog signal building and stop looking at the tower. Turn, reverse, drag or choose another landmark to leave the guided path. The chart can also take you straight to the steps, the light or six nearby buildings. The walk is outdoors. **Sail past Raspberry Island Light** keeps the original offshore waypoint and binocular view.

The [National Park Service site plan, figure 52](https://www.npshistory.com/publications/apis/clr-ea-raspberry-island-ls.pdf#page=90) informed the relative positions of the keeper’s duplex, outbuildings, paths and angled pier. [Figures 55–67](https://www.npshistory.com/publications/apis/clr-ea-raspberry-island-ls.pdf#page=93) and the [NPS station tour](https://www.nps.gov/articles/000/a-visit-to-raspberry-island-lighthouse.htm) informed the clapboard siding, porches, brick fog signal house, garden and inclined tram. The [Coast Guard history](https://www.history.uscg.mil/Browse-by-Topic/Assets/Land/All/Article/1983269/raspberry-island-lighthouse/) describes the supply tram and the separate beacon mast. All models are original approximations. The view combines features from several periods.

The simulator keeps the chart’s coastline and raises the bluff around the station. In the historic layout the rails flanked the steps. In the simulation the 76 steps sit beside the rails to keep walkers clear of the moving cart. The tram’s timing and cargo are illustrative. The [NPS dock table](https://www.nps.gov/apis/planyourvisit/boating.htm) gives a 5–6 ft range on the west side. A small adjustment there blends into the surrounding interpolated depths. Joy’s default shallow-water warning remains visible at the berth. Use the simulator for practice only.

The shared plan is in `src/places/raspberry.js`. The buildings, yard, and pier are drawn by `light-station.js`, `station-grounds.js`, and `tramway.js`. After a change run `npm test -- raspberry adventures berth depths.py ashore`. Check the walking route at all three speeds and confirm the loaded car reaches the upper landing and returns empty.

## Bayfield

### Walk or jump to a landmark

On **Dock at Bayfield and go ashore**, tap **Go ashore** or press `O`. The round chart follows you. Use the arrow keys, `W A S D` or the walking pad. Drag to look around. The speed button cycles through Walk 1×, Run 3× and Sprint 9×. Hold Shift for a temporary boost. Turning speed stays constant.

Press `M` to open the plotter. The blue **You** marker shows your position and heading. The orange boat stays at the dock. Tap open ground or pick a landmark, check the orange cross, then choose **Go here**. You arrive outside a landmark facing it. Closing the chart cancels the move. The picker rejects water, ordinary buildings and places outside the walking area. The boat's route stays intact.

**Locate boat** and **Locate me** recenter the chart without moving you. **Back aboard** restores the helm's chart view. From more than 25 metres away it also shows a short flight back to the boat. Use **Skip** for an immediate return. Reduced motion skips the flight automatically.

### Map sources and limits

Bayfield streets, paths, crossings, building outlines and selected harbor features are derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). [The local dataset](data/bayfield.json) is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The game loads this extract with the Apostle Islands package and can use it offline. Walking, the chart and the town share the same projected coordinates. Signs follow the mapped direction of each street.

The NOAA shoreline and USGS terrain remain the base. Eight of the 709 extracted footprints extend across the simulated shore and are omitted. Building uses and floor counts come from mapped tags where available. Road widths, trees, facades, missing heights and the slope under each building are estimates. The landmark models simplify the outlines. The camera and collision tests use the ground plan.

City Dock is a simplified T at the foot of Rittenhouse Avenue. The layout also draws on the Great Lakes Sailing harbor guide and the Waterway Guide and Marinas.com listings. The north side and the outside face of the head accept visiting boats. After a slow, parallel approach the boat settles alongside with 26 cm for fenders. Bow and stern lines follow the boat to fixed dock cleats. Floats, slips, the breakwater, ferry, lights and depths are simplified for play. General chart depths of 0 to 6 ft would ground the cutter, so the simulation gives both basins and their approaches about 12 ft. Never use this model for navigation.

### Maintain the town

For a refresh, take a current local OSM XML export covering the [Bayfield area](https://www.openstreetmap.org/#map=15/46.8115/-90.8160). The original export bounds were `-90.8300,46.8018,-90.8020,46.8215` in west, south, east, north order. Keep the raw export outside the repository. It contains unrelated tags and contributor information.

```sh
# Use an environment with pyproj and Shapely 2 installed.
python3 tools/bayfield.py /path/to/bayfield.osm > /tmp/bayfield.json
# After the generator succeeds, review the extract and copy it into data/.
cp /tmp/bayfield.json data/bayfield.json
npm test -- bayfield berth ashore adventures docking depths.py offline.py
```

The generator projects onto the same grid as `tools/geography.py`. Bounds use metres. Road and outline vertices use integer decimetres. Only public road names, feature classes, floor counts and geometry survive extraction. Review changed ways and coastal conflicts before committing. Update the mapped way IDs in `tools/bayfield.py`, names and entrances in `src/places/bayfield.js` and the matching scenery together. Verify each destination and its street sign from the ground and on the plotter. Check the standalone build and use `ENGINE=webkit npm test -- ashore.py` with Playwright WebKit installed to test real mouse presses across frames.

### Street-level models

The simulator builds the landmarks from original geometry and procedural materials. Photos guide the shapes and colors. The proportions, vegetation and window layouts are estimates. The photos are not included in the game.

- The [Old Rittenhouse Inn](https://www.openstreetmap.org/way/504917781) stands on the north side of Rittenhouse just west of North 3rd. The [inn's exterior](https://www.rittenhouseinn.com/wp-content/uploads/2020/02/rittenhouse-inn-exterior-gallery.jpg), [garden](https://www.rittenhouseinn.com/wp-content/uploads/2020/02/rittenhouse-garden-view.jpg) and [street photographs](https://www.miles2gobeforeisleep.com/blog/2021/10/3/snapshots-bayfield-gateway-to-the-apostles) informed its corner bay, dormers, chimney, veranda and retaining wall.
- The [Bayfield Carnegie Library](https://www.openstreetmap.org/way/672148417) faces North Broad Street. Walk west from the arrival point to climb the stairs. The [library history](https://bayfieldlibrary.org/library-history-2/) and [exterior and column photographs](https://nextliferetired.com/2022/03/01/carnegie-library-bayfield-wisconsin/) informed the brickwork, portico and window details.
- On Rittenhouse Avenue, [St. James Social](https://www.stjamessocial.com/) has pale siding and a dark canopy. [Apostle Islands Booksellers](https://theindiebobspot.blogspot.com/2022/05/apostle-islands-booksellers-bayfield-wi.html) has a hanging sign, display windows and three upstairs sashes.
- The [Old Courthouse](https://sah-archipedia.org/buildings/WI-01-BA4) has a projecting central gable and raised entrance. Compare the [Holy Family Church](https://www.wisconsinhistory.org/Records/Property/HI1146) stone tower with the white siding and gingerbread trim of [Christ Episcopal Church](https://christchurchbayfield.org/history/).
- The [Bayfield Inn gallery](https://bayfieldinn.com/gallery/) shows its terrace facing the park. A [station photograph](https://commons.wikimedia.org/wiki/File:US_Coast_Guard_Station_Bayfield_Wisconsin.jpg) informed the Coast Guard building. The two small buildings by the ferry and marina use illustrative finishes.

To model a new landmark, keep the mapped footprint for collision and charting. Use its local frame with positive Z toward the entrance. Set its orientation and any exterior stair dimensions in `bayfield.js`. Register its drawing function in `harbor.js`. See `civic.js`, `shops.js` and `waterfront.js` for examples. For a tall or angled building, set an arrival point in `ashore.js` that fits the entrance and roofline. The ashore browser test checks that a ray from each arrival point hits its intended building. The helper in `architecture.js` groups geometry by finish, omits fine details beyond walking range and shares the night lighting. Ordinary windows use openings in the walls. Overlapping panes and solid walls at centimetre offsets can flash as the boat moves.

## Portage Lake

The local chart covers the Houghton–Hancock reach of the Keweenaw Waterway, extending roughly three miles each way from the lift span. The ends are simulation boundaries. The origin is the centroid of NOAA's movable bridge polygon, approximately 47.123848° N, 88.574090° W.

- [NOAA ENC](https://www.charts.noaa.gov/ENCs/ENCs.shtml) cells US5MI6QB, US5MI6QC and US5MI6PC supply depth areas, contours, the dredged channel, 152 soundings and bridge geometry. Water is the connected union of depth and channel areas. The simulator interpolates soundings, contours and synthetic channel samples at the charted 7.6 m project depth. Actual water levels, shoaling and survey detail differ. Light blue indicates generalized shallow areas. Do not use this simulation for navigation.
- Houghton's BRIDGE object lists 76.2 m horizontal clearance and 2.1, 10.6 and 31.3 m vertical clearances. The simulation uses the middle and raised positions. The tower and double-deck truss details are approximations. The automated tender, signal timing and simulated traffic are fictional. Real opening rules are published in [33 CFR 117.635](https://www.law.cornell.edu/cfr/text/33/117.635).
- [Census TIGER/Line roads](https://www2.census.gov/geo/tiger/TIGER2024/ROADS/tl_2024_26061_roads.zip) guide the streets and illustrative building placement. Building shapes and heights are procedural. Terrain uses [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) in Terrarium format, elevation data from USGS, adjusted at the waterfront.

To regenerate, unpack the three NOAA zip files from https://www.charts.noaa.gov/ENCs/ into a cache retaining ENC_ROOT. Save the Census zip as roads.zip. Download https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{x}/{y}.png for x 1039–1041 and y 1437–1439 as {x}-{y}.png. Run `python tools/portage.py /path/to/cache` with Fiona (S-57 support), Shapely 2.1+, NumPy, SciPy, Pillow and pyproj installed. Chart editions can change.

## Preparing another inland lake

Run `npm ci` first. The generator uses the project's Three.js triangulator and writes one candidate package to standard output. It does not edit the fleet, lake registry or bundled charts.

```sh
mkdir -p .lake-cache
node tools/generate-lake.mjs tools/fixtures/bde-maka-ska.geojson --id='Bde Maka Ska' > .lake-cache/sample.json
node tools/generate-lake.mjs tools/fixtures/bde-maka-ska.geojson --at=-93.311,44.942 --launch=-93.311,44.942 --draft=1.37 > .lake-cache/check.json
node tools/test-lake-mesh.mjs
```

Supply a WGS84 GeoJSON FeatureCollection. Coordinates are **longitude, latitude**. Use a public point in open water. Select one polygon by feature ID, Permanent_Identifier or GNIS_NAME. For multipart lakes use a point inside the desired basin. Include island holes. The local grid follows the simulator's regional approximation for small lakes in the upper Midwest. The 20 km limit from the origin excludes large regional charts.

- **Shoreline required.** Export a waterbody polygon from [USGS National Hydrography Dataset layer 12](https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/12/query) with output spatial reference 4326, GeoJSON format and only the identifier or public lake name. The sample in `tools/fixtures/` is the USGS Bde Maka Ska waterbody selected at the point above, with GNIS_NAME as the sole property. Do not include parcel, address or personal location data.
- **Terrain.** Use [USGS 3DEP](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer) elevations relative to the lake surface. Append sparse Point features with numeric `height_m` above the lake, in metres. Each accepted inland height splits a terrain triangle. The bank is 0.8 m high and the distant rim is schematic. Check `terrainSamples` for the count used. Without samples the generator warns and produces schematic terrain.
- **Depth.** Use public state survey bathymetry, such as [Minnesota DNR lake bathymetry](https://enterprise.gisdata.mn.gov/aghost/rest/services/us_mn_state_dnr/water_lake_bathymetry/MapServer). Convert the survey to non-overlapping triangular Polygon features with a closed ring and a `depths_m` array giving positive depths in metres at the first three vertices, in order. Leave gaps outside the survey. Triangles must lie entirely in water. No nominal depth is inferred from the shoreline.

The package contains `chart` for the sounder and chart, `shore` for scenery, a triangulated `water` surface, bounds and a launch report. Launch checks require water at least 12 m from shore and islands, and depth at least 0.1 m beyond the selected draft. The default draft is 1.37 m. Without an explicit launch the tool checks the selected point and triangle centres, preferring surveyed water. Supply a specific launch if those candidates miss a suitable spot.

**A null depth means no sounding.** An unsurveyed candidate has `verified: false` and an empty `starts` list. Review actual survey coverage, chart bounds, shore relief and route clearances before registering a new lake. This is simulation data only.

## Apostle Islands circuit

Open the Apostle Islands chart, expand **Apostle Islands circuit** and select **Show circuit**. Start south of the Bayfield start and cross northbound. Each numbered gate is 320 m wide. Cross from the previous gate's side. The marked route is about 86 nautical miles in the simulator.

1. Bayfield start
2. Basswood west
3. East Channel
4. Oak west
5. Raspberry Channel
6. York south
7. Sand southeast
8. Sand Passage
9. Sand west
10. Sand north
11. Devils northwest
12. Devils northeast
13. North Twin north
14. Outer north
15. Outer east
16. Gull east
17. Michigan south
18. Madeline southeast
19. Long Island channel
20. Madeline southwest
21. Bayfield finish

The active sail stores gate progress. Using **Move boat** after the start flags a jump and earns no gate or distance credit. The finish shows the gate count, simulated sailing time, distance and any jumps.

The browser test samples the simulated depth and shore clearance every 10 m along each gate and at most every 25 m along each connecting leg. These checks use the game's approximate chart. This course is for the simulator only.
