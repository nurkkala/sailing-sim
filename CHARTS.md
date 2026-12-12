# Apostle Islands sailing simulator

Run `npm ci` and `npm run dev` to work locally. Run `npm run offline` with Python 3 and Node 22.12 or later to produce the single-file HTML version. The simulator requires WebGL 2. No chart downloads are needed at runtime.

## Sources

This is an independent simulation. It is unsuitable for real navigation. The chart display and sounder are derived from static data. They omit hazards and aids, do not receive corrections, and do not account for waves, actual lake level or changing shoals.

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

The sounder reports interpolated water depth in feet relative to chart datum, from SOUNDG, DEPCNT and DEPARE records. The model triangulates spot depths, contour samples and shoreline vertices, then limits the estimate using local charted ranges. Close to charted spot depths, individual readings take priority. A dash means missing coverage. The simulated shoal warning begins at 10 ft. The grounding model uses a nominal 1.37 m draft and a shoreline collision margin. The cutter and its sail forces approximate a cruising yacht. No manufacturer performance data or measured hull lines are implied.

The chart opens north up. Zoom in twice to show spot depths in feet. The gold dots represent selected light locations. The lighter water highlights areas with a charted lower depth bound under 5.4 m. The optional passage multiplier speeds up travel in open water, returning to normal near shoals or when steering.

## Using the instruments

Tap the round chart or press M. The full plotter pauses sailing for planning. Select **Add waypoints**, tap open water for each mark and choose **Done**. Drag a zoomed chart to pan. **Locate** recenters the boat. **Resume sailing** keeps the chart open while sailing. The small chart and waypoint guidance also update at the helm. The cyan line records past positions and the pink line joins planned waypoints. Bearing is true and ETA assumes direct travel at current speed. Marks advance within 40 m. A route can cross land or shoals. It does not steer the boat. Restarting clears the track, route and bearing.

Use the binoculars or B, drag to scan and tap the magnification to cycle through 3×, 7× and 12×. **Mark** plots a line from that position along the sighted bearing. The sun and moon buttons aim at the computed positions when above the horizon. The settings panel accepts local Central time or the real clock. Solar and lunar positions and moon phase are approximate. The instrument strip reads air temperature in °F, relative humidity in percent, sea-level pressure in inches of mercury and local time.

## Weather and traffic

Open **Radar** or press V. In simulated weather the radar, rain, wind gusts and clouds sample moving weather patterns. The 10 and 30 minute previews move only the weather field. Tap a white target for range, bearing, course and speed. The simulated boats follow predefined routes and do not avoid collisions.

**Current weather** uses [Open-Meteo](https://open-meteo.com/) forecast model estimates under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The simulator sends the virtual boat's coordinates, refreshes roughly every ten minutes or after a move of 4 km, converts units and models gusts, waves and sky appearance locally. Observations from a physical boat may differ. The live precipitation layer uses the [Iowa Environmental Mesonet NEXRAD composite](https://mesonet.agron.iastate.edu/ogc/) refreshed every five minutes while displayed. Its timestamp indicates download time. Imagery can lag conditions and its alignment is approximate.

Weather mode and traffic mode are independent. Public AIS queries [SubTel Forum Current Ship Position](https://www.arcgis.com/home/item.html?id=9830bea4c96642c6978d853458492ca0), a limited fleet with sparse coverage on Lake Superior. The optional AISHub input expects a user-supplied HTTPS endpoint returning AISHub JSON with decoded units and browser access enabled. Live reports are polled every 65 seconds while running. Positions are last reported, expire after 15 minutes and use generic boat models. Neither live mode substitutes simulated traffic for missing or unavailable reports. Live services require internet access and can be blocked by browser or network restrictions.

For simulation only. Do not use the chart, depth estimates, weather, bearings or traffic display for real navigation.
