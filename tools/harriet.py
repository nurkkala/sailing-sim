"""Rebuild the Lake Harriet shoreline scenery. Dependencies as in lakes.py plus Pillow.
Pass a cache directory as argv[1]. Inputs are geodata only. No property records are used.
"""
import json, math, sys
from pathlib import Path
import requests, numpy as np, shapely as sh
from shapely.geometry import shape, Polygon, LineString, Point
from shapely.ops import nearest_points
from scipy.spatial import Delaunay
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
from pyproj import Transformer

cache=Path(sys.argv[1] if len(sys.argv)>1 else '.lake-cache/harriet')
cache.mkdir(exist_ok=True,parents=True)
area='-93.318,44.912,-93.292,44.932'
bbox=list(map(float,area.split(',')))
def source(name,url,**params):
    path=cache/name
    if not path.exists():
        response=requests.get(url,params=params,timeout=90)
        response.raise_for_status()
        path.write_bytes(response.content)
    return path

params=dict(geometry=area,geometryType='esriGeometryEnvelope',inSR=4326,outSR=4326,returnGeometry='true',f='geojson')
def query(filename,url,**kwargs):
    result=json.loads(source(filename,url,**params,**kwargs).read_text())
    return result['features']

buildingsURL='https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/USA_Structures_View/FeatureServer/0/query'
footprints=[]
while True:
    page=query('homes%d.geo'%(len(footprints)//2000),buildingsURL,where='SQMETERS>32',
               outFields='OBJECTID,HEIGHT,H_ADJ_ELEV',orderByFields='OBJECTID',resultOffset=len(footprints))
    footprints+=page
    if len(page)<2000:break
def city(layer):
    return query(layer+'.geo','https://services.arcgis.com/afSMGVsC7QlRK1kZ/arcgis/rest/services/'+layer+'/FeatureServer/0/query',outFields='*')

# Same-day NAIP tiles meet inside their overlap. East image coordinates are
# also used below for the bandshell, docks, beaches and gardens.
def aerial(tile,box,width):
    url=f'https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/{box}/{width}x2048.jpg'
    path=source(tile+'.jpg',url,collection='naip',item=f'mn_m_4409306_{tile}_15_060_20250916',assets='image',asset_bidx='image|1,2,3')
    return np.asarray(Image.open(path),np.float32)
photo=np.concatenate([aerial('sw','-93.318,44.912,-93.3125,44.932',440),
                      aerial('se','-93.3125,44.912,-93.292,44.932',1640)],axis=1)
dem=source('dem.tif','https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage',
           bbox=area,bboxSR=4326,imageSR=4326,size='615,666',format='tiff',pixelType='F32',f='image',adjustAspectRatio='false')
height=np.asarray(Image.open(dem),float)
assert photo.shape==(2048,2080,3) and height.shape==(666,615)
lake=json.loads(Path('data/lakes.json').read_text())['harriet']
lat,lon=lake['origin']
project=Transformer.from_crs(4326,f'+proj=tmerc +lat_0={lat} +lon_0={lon} +ellps=WGS84',always_xy=True)
def local(x,y):
    u,v=project.transform(x,y)
    return np.array([u,-v])
def pixel(x,z):
    u,v=project.transform(x,-z,direction='INVERSE')
    return [(bbox[3]-v)/.020,(u-bbox[0])/.026]
def sample(data,positions):
    row,col=pixel(*positions.T)
    return map_coordinates(data,[row*data.shape[0]-.5,col*data.shape[1]-.5],order=1,mode='nearest')

bank=np.array(lake['land'][0]['edge'])[:,:2]
basin=Polygon(bank)
bank=np.array(basin.segmentize(8).exterior.coords)[:-1]
def east(i,j):
    return local(-93.3125+i/80000,44.932-j/102400)
def xy(i,j):
    return east(i,j).round(1).tolist()

# Clip the city networks to the scenery and move any paths inside the simplified
# water polygon onto the bank. Retain separate walking and cycling loops.
roadList=[]
trails=[]
clip=sh.box(-985,-1010,985,1010).intersection(basin.buffer(300))
def lines(layer,walking):
    for item in city(layer):
        name=item['properties']['PKWY_NAME' if walking else 'STREET_O_NAME'].title()
        geom=sh.transform(shape(item['geometry']),lambda a:local(*a.T).T)
        width=2.7 if walking else 7 if 'Pkwy' in name else 9
        safe=basin.buffer(width/2+1)
        for edge in sh.get_parts(geom.intersection(clip)):
            if edge.length<4:continue
            if edge.intersects(safe):
                pts=[nearest_points(p,safe.exterior)[1] if safe.contains(p) else p for p in map(Point,edge.segmentize(3).coords)]
                edge=LineString(pts)
            line=np.round(edge.simplify(.54).coords,1).tolist()
            if walking:trails.append(line)
            else:roadList.append(dict(line=line,width=width))
lines('PW_Street_Centerline',False)
lines('trails',True)
network=sh.union_all([LineString(r['line']) for r in roadList])
paths=sh.union_all([LineString(line) for line in trails])
assert network.distance(basin)>2 and paths.distance(basin)>1
pavilion=Point(east(380,390))
# Fit rectangles to mapped building polygons, retaining area and long-axis bearing.
nearby=[]
for item in footprints:
    geom=sh.transform(shape(item['geometry']),lambda a:local(*a.T).T)
    if geom.distance(basin)>175 or geom.distance(pavilion)<14:continue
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
    if rect.distance(basin)<1 or rect.distance(network)<4 or rect.distance(paths)<1:continue
    nearby.append((u,v,w,d,yaw,rect))
nearby.sort(key=lambda h:h[0])
lots=sh.union_all([h[-1] for h in nearby])

# Preserve the exact water boundary, sampling a denser elevation mesh near cabins.
def grid(extent,spacing):
    return np.mgrid[-extent:extent+1:spacing,-extent:extent+1:spacing].reshape(2,-1).T
points=grid(1000,25)
fine=grid(850,10)
fine=fine[sh.distance(sh.points(fine),basin.boundary)<85]
points=np.unique(np.concatenate((points,fine,grid(2500,500))),axis=0)
points=points[~sh.contains_xy(basin.buffer(6),*points.T)]
coords=np.concatenate((bank,points))
relief=sample(gaussian_filter(height,1),coords)-np.median(height[300:320,300:320])
elev=np.maximum(.82,relief+.35)
elev[:len(bank)]=.8
elev=np.where(np.max(abs(coords),axis=1)>1050,8,elev)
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
    i,j=round(i*2048),round(j*2080)
    r,g,b=np.median(photo[i-2:i+3,j-2:j+3,:],axis=(0,1))
    roof=1 if r>g*1.25 else 2 if g>r*1.15 and b>r else 3 if r>160 else 0
    buildings.append([round(x,1),round(z,1),round(y,2),round(w,1),round(d,1),round(yaw,3),roof])
rng=np.random.default_rng(27001600)
points=grid(945,9)
points=points+rng.uniform(-3.3,3.3,size=points.shape)
points=points[~sh.contains_xy(basin.buffer(2),*points.T)]
p=sh.points(points)
points=points[(sh.distance(p,pavilion)>23)&(sh.distance(p,paths)>2.7)&(sh.distance(p,network)>6)&(sh.distance(p,lots)>3)]
gray=photo[:,:,:3].mean(2)
avg=gaussian_filter(gray,5)
texture=np.sqrt(np.maximum(0,gaussian_filter(gray**2,5)-avg**2))
canopy=(sample(texture,points)>11)&(sample(avg,points)<115)
dist=sh.distance(sh.points(points),basin)
keep=rng.random(len(points))<np.where(dist<145,np.where(canopy,.87,.045),np.where(canopy,.44,.02))
points=points[keep]
trees=np.column_stack([points,surface(points),rng.uniform(7,19,len(points))]).round(1).tolist()
# Public docks and landmarks digitized on the east photo.
docks=[]
for i,j in [(446,435),(508,400),(144,892)]:
    tip=Point(east(i,j))
    base=nearest_points(tip,basin.exterior)[1]
    if basin.contains(tip):docks.append([round(v,1) for v in [base.x,base.y,tip.x,tip.y]])
def feature(points):return [xy(*p) for p in points]
beaches=[feature([(626,363),(675,363),(753,375)]),feature([(901,1563),(951,1533),(979,1514)])]
garden=feature([(1302,468),(1337,423),(1371,445),(1336,490),(1302,468)])
bandshell=[*xy(380,390),round(float(surface(east(380,390)).item()),2)]
result=dict(roads=roadList,trails=trails,buildings=buildings,docks=docks,trees=trees,terrain=terrain,
            bandshell=bandshell,beaches=beaches,garden=garden)
print('Bandshell, docks',bandshell,docks)
print('Mapped roads and paths (km)',network.length/1000,paths.length/1000)
Path('data/harriet.json').write_text(json.dumps(result,separators=(',',':'),allow_nan=False))
print(len(buildings),'buildings,',len(trees),'trees,',len(docks),'docks,',len(faces),'triangles')
print('Min. building clearance from water and road center',lots.distance(basin),lots.distance(network))
