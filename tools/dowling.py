"""Rebuild the Dowling shoreline scenery. Dependencies as in lakes.py plus Pillow and pyshp.
Pass a cache directory as argv[1]. Inputs are geodata only. No property records are used.
"""
import json, math, sys
from pathlib import Path
import requests, shapefile, numpy as np, shapely as sh
from shapely.geometry import shape, Polygon, LineString, Point
from shapely.ops import nearest_points
from scipy.spatial import Delaunay
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
from pyproj import Transformer

cache=Path(sys.argv[1] if len(sys.argv)>1 else '.lake-cache')
cache.mkdir(exist_ok=True)
area='-92.054,46.467,-92.036,46.481'
bbox=list(map(float,area.split(',')))
def source(name,url,**params):
    path=cache/name
    if not path.exists():
        response=requests.get(url,params=params,timeout=90)
        response.raise_for_status()
        path.write_bytes(response.content)
    return path

footprints=source('buildings.geojson','https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/USA_Structures_View/FeatureServer/0/query',
                   geometry=area,geometryType='esriGeometryEnvelope',inSR=4326,outSR=4326,returnGeometry='true',outFields='OBJECTID',f='geojson')
roads=source('roads.zip','https://www2.census.gov/geo/tiger/TIGER2025/ROADS/tl_2025_55031_roads.zip')
rgb=source('naipCrop.jpg',f'https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/{area}/1500x1700.jpg',
           collection='naip',item='wi_m_4609240_ne_15_060_20240909',assets='image',asset_bidx='image|1,2,3')
dem=source('height.tif','https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage',
           bbox=area,bboxSR=4326,imageSR=4326,size='460,520',format='tiff',pixelType='F32',f='image',adjustAspectRatio='false')
photo=np.asarray(Image.open(rgb),float)
height=np.asarray(Image.open(dem),float)
assert photo.shape==(1700,1500,3) and height.shape==(520,460)
lake=json.loads(Path('data/lakes.json').read_text())['dowling']
lat,lon=lake['origin']
project=Transformer.from_crs(4326,f'+proj=tmerc +lat_0={lat} +lon_0={lon} +ellps=WGS84',always_xy=True)
def local(x,y):
    u,v=project.transform(x,y)
    return np.array([u,-v])
def pixel(x,z):
    u,v=project.transform(x,-z,direction='INVERSE')
    return [(bbox[3]-v)/.014,(u-bbox[0])/.018]
def sample(data,positions):
    row,col=pixel(*positions.T)
    return map_coordinates(data,[row*data.shape[0]-.5,col*data.shape[1]-.5],order=1,mode='nearest')

bank=np.array(lake['land'][0]['edge'])[:,:2]
basin=Polygon(bank)
# TIGER names and topology, retraced to the visible road surface using the Wisconsin
# DNR leaf-off export (1800 x 2000, WGS84, area above). Remove duplicate route aliases.
def spring(x,y):return local(bbox[0]+x*.00001,bbox[3]-y*.000007)
west=[(384,0),(385,324),(384,717),(380,940),(372,1312),(371,1384),(378,1433),(393,1477),(432,1543),(478,1606),(508,1637),(529,1653),(598,1691),(689,1723),(749,1736),(843,1748),(893,1748),(926,1741),(967,1723),(1021,1679)]
east=[(1459,548),(1450,716),(1446,854),(1452,876),(1464,896),(1490,912),(1500,929),(1499,996),(1494,1114),(1482,1214),(1462,1249),(1397,1326),(1321,1403),(1288,1434),(1245,1464),(1155,1523),(1097,1578),(1021,1679)]
north=[(385,324),(443,327),(538,334),(612,351),(658,359),(705,360),(751,353),(822,337),(890,326),(975,311),(1023,306),(1073,311),(1126,319),(1207,342),(1285,361),(1306,378),(1340,427),(1374,481),(1407,517),(1459,548),(1559,613),(1642,665),(1684,679),(1742,684),(1800,683)]
traces={'S Dowling Lake Rd W':west[1:],'S Dowling Lake Rd E':east,'Tri Lakes Rd':north,
        'S Dowling Lake Rd':west[:2],'S Finn Point Rd':[(385,324),(305,380),(258,443),(205,543),(145,604),(0,755)],
        '':[(432,1543),(407,1598),(403,1718),(395,1792),(378,1819),(300,1843),(246,1851),(155,1865)]}
names={rec.record[1] for rec in shapefile.Reader(str(roads)).iterShapeRecords(bbox=bbox)}
assert traces.keys()-{''}<=names
# Only identify the three unambiguous perimeter roads. Lesser lanes use no label.
def trace(points):
    line=LineString([spring(x,y) for x,y in points])
    return np.round(line.coords,1).tolist()
roadList=[dict(name=name if i<3 else '',line=trace(line),width=[5.7,5.7,6.4,6,4,3.8][i]) for i,(name,line) in enumerate(traces.items())]
network=sh.union_all([LineString(r['line']) for r in roadList])
assert network.distance(basin)>5

# Fit rectangles to mapped building polygons, retaining area and long-axis bearing.
nearby=[]
for item in json.loads(footprints.read_text())['features']:
    geom=sh.transform(shape(item['geometry']),lambda a:local(*a.T).T)
    if geom.distance(basin)>145:continue
    rect=geom.minimum_rotated_rectangle
    u,v=rect.centroid.coords[0]
    a,b,c=list(rect.exterior.coords)[:3]
    vec=max([np.subtract(a,b),np.subtract(b,c)],key=np.linalg.norm)
    w=np.linalg.norm(vec)*math.sqrt(geom.area/rect.area)
    d=geom.area/w
    yaw=math.atan2(-vec[1],vec[0])
    toward=np.subtract(nearest_points(rect.centroid,basin)[1].coords[0],[u,v])
    if np.dot(toward,[math.sin(yaw),math.cos(yaw)])<0:yaw+=math.pi
    # Omit structures that overlap the modeled shoreline or roadbed.
    if rect.distance(basin)<1 or rect.distance(network)<3.5:continue
    nearby.append((u,v,w,d,yaw,rect))
nearby.sort(key=lambda h:h[0])
lots=sh.union_all([h[-1] for h in nearby])

# Preserve the exact water boundary, sampling a denser elevation mesh near cabins.
def grid(extent,spacing):
    return np.mgrid[-extent:extent+1:spacing,-extent:extent+1:spacing].reshape(2,-1).T
points=grid(700,20)
fine=grid(660,10)
fine=fine[sh.distance(sh.points(fine),basin.boundary)<115]
points=np.unique(np.concatenate((points,fine,grid(2500,500))),axis=0)
points=points[~sh.contains_xy(basin.buffer(6),*points.T)]
coords=np.concatenate((bank,points))
relief=sample(gaussian_filter(height,1),coords)-np.median(height[250:270,220:240])
elev=np.maximum(.82,relief+.35)
elev[:len(bank)]=.8
elev+=np.maximum(0,np.max(abs(coords),axis=1)-700)*.018
mesh=Delaunay(coords)
faces=mesh.simplices
faces=faces[~sh.contains_xy(basin,*coords[faces].mean(1).T)]
surface=LinearNDInterpolator(mesh,elev)
terrain=dict(verts=np.column_stack((coords,elev)).round(2).tolist(),faces=faces[:,::-1].flatten().tolist())
error=sh.union_all(sh.polygons(coords[faces])).intersection(basin).area
assert error<1, error

# Sample roof tones, and classify open vs. wooded ground from USDA NAIP brightness
# and local texture. No remote images or parcel attributes ship in the simulator.
buildings=[]
for x,z,w,d,yaw,rect in nearby:
    y=float(np.max(surface(np.array(rect.exterior.coords))))
    i,j=pixel(x,z)
    i,j=round(i*1700),round(j*1500)
    r,g,b=np.median(photo[i-2:i+3,j-2:j+3,:],axis=(0,1))
    roof=1 if r>g*1.25 else 2 if g>r*1.15 and b>r else 3 if r>160 else 0
    buildings.append([round(x,1),round(z,1),round(y,2),round(w,1),round(d,1),round(yaw,3),roof])
rng=np.random.default_rng(2858300)
points=grid(657,9)
points=points+rng.uniform(-3.3,3.3,size=points.shape)
points=points[~sh.contains_xy(basin.buffer(2),*points.T)]
p=sh.points(points)
points=points[(sh.distance(p,network)>7)&(sh.distance(p,lots)>5)]
gray=photo[:,:,:3].mean(2)
avg=gaussian_filter(gray,5)
texture=np.sqrt(np.maximum(0,gaussian_filter(gray**2,5)-avg**2))
canopy=(sample(texture,points)>18)&(sample(avg,points)<117)
dist=sh.distance(sh.points(points),basin)
keep=rng.random(len(points))<np.where(dist<125,np.where(canopy,.86,.15),np.where(canopy,.45,.12))
points=points[keep]
trees=np.column_stack([points,surface(points),rng.uniform(8,22,len(points))]).round(1).tolist()
# Dock tips digitized from the 2024 aerial. Snap the landward end to the USGS bank.
docks=[]
for i,j in [(530,382),(673,356),(703,348),(738,340),(800,325),(854,329),(917,337),(987,355),(1013,389),(1080,450),(1095,464),(1124,531),(1062,625),(1146,733),(1144,822),(1150,846),(1168,864),(1178,888),(1185,944),(1166,992),(1138,1069),(935,1250),(883,1302),(664,1383),(570,1366),(507,1321),(482,1297),(405,1076),(423,1002),(451,907),(424,800),(416,769),(397,692),(387,636),(446,526)]:
    tip=Point(local(bbox[0]+i*.018/1500,bbox[3]-j*.014/1700))
    base=nearest_points(tip,basin.exterior)[1]
    if not basin.contains(tip) or tip.distance(base)<2:continue
    docks.append([round(v,1) for v in [base.x,base.y,tip.x,tip.y]])
result=dict(roads=roadList,buildings=buildings,docks=docks,trees=trees,terrain=terrain)
Path('data/dowling.json').write_text(json.dumps(result,separators=(',',':'),allow_nan=False))
print(len(buildings),'buildings,',len(trees),'trees,',len(docks),'docks,',len(faces),'triangles')
print('Min. building clearance from water and road center',lots.distance(basin),lots.distance(network))
