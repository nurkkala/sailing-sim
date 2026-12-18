"""Build Portage Lake from NOAA ENC, Terrarium and TIGER/Line. See CHARTS.md."""
import sys,json,math
from pathlib import Path
import fiona,shapely as s,numpy as np
from shapely.geometry import shape
from pyproj import Transformer
from scipy.spatial import Delaunay
from PIL import Image
cache=Path(sys.argv[1])
def get(layer):
 for cell in ['US5MI6QB','US5MI6QC','US5MI6PC']:
  p=cache/'ENC_ROOT'/cell/(cell+'.000')
  if layer not in fiona.listlayers(p):continue
  with fiona.open(p,layer=layer) as features:
   for f in features:
    if f.geometry:yield f.properties,shape(f.geometry)
bridge=next(g for a,g in get('BRIDGE') if '4' in a['CATBRG'])
lat,lon=bridge.centroid.y,bridge.centroid.x
project=Transformer.from_crs(4326,f'+proj=tmerc +lat_0={lat} +lon_0={lon} +ellps=WGS84',always_xy=True)
def local(g):return s.transform(g,lambda a:np.column_stack(project.transform(a[:,0],a[:,1]))*[1,-1])
area=s.box(-5150,-3000,5150,3100)
def parts(name):
 for a,g in get(name):
  g=local(g).intersection(area)
  if not g.is_empty:yield a,g
channel=s.union_all([g for a,g in parts('DRGARE')],grid_size=.1)
water=s.union_all([channel]+[g for a,g in parts('DEPARE') if g.area],grid_size=.1).buffer(1).buffer(-1)
water=s.orient_polygons(max(s.get_parts(water),key=lambda g:g.area).simplify(1.8))
shore=water.boundary
def coords(g):return np.round(g.coords,1).tolist()
def rings(g):return [coords(r) for r in [g.exterior,*g.interiors]]
samples={}
def add(g,d):
 for line in s.get_parts(g):
  if line.geom_type=='LineString':
   for x,z in line.segmentize(45).coords:samples[round(x,1),round(z,1)]=d
for a,g in parts('DEPCNT'):
 if a['VALDCO']:add(g.intersection(water),a['VALDCO'])
for ring in [water.exterior,*water.interiors]:add(s.LineString(ring),0)
for g in s.get_parts(channel):
 add(g.exterior.intersection(water),7.6)
for x in range(-4350,5100,80):
 for z in range(-2950,3050,80):
  if channel.contains(s.Point(x,z)):samples[x,z]=7.6
points=[]
for a,g in get('SOUNDG'):
 for p in g.geoms:
  x,y=project.transform(p.x,p.y)
  x,z=round(x,1),round(-y,1)
  if water.contains(s.Point(x,z)) and p.z>0:
   samples[x,z]=round(p.z,2)
   points.append([x,z,samples[x,z]])
nodes=np.array([[x,z,d] for (x,z),d in samples.items()])
tri=Delaunay(nodes[:,:2]).simplices
mid=nodes[tri,:2].mean(axis=1)
tri=tri[s.contains_xy(water,*mid.T)]
shoals=[rings(g) for g in s.get_parts(water.intersection(s.union_all([g for a,g in parts('DEPARE') if (a['DRVAL1'] or 0)<1.8],grid_size=.1)).difference(channel).simplify(4)) if g.area>100]
tiles={}
def height(x,z):
 u,v=project.transform(x,-z,direction='INVERSE')
 X,Y=int((u+180)/360*1048576),int((1-math.asinh(math.tan(math.radians(v)))/math.pi)*524288)
 key=X//256,Y//256
 if key not in tiles:tiles[key]=Image.open(cache/('%s-%s.png'%key))
 r,g,b=tiles[key].getpixel((X%256,Y%256))[:3]
 return round(max(1.3,min(r*256+g+b/256-32768-183,1.3+.38*shore.distance(s.Point(x,z)))),1)
land=[]
for i,ring in enumerate([water.exterior,*water.interiors]):
 edge=[[x,z,1.3] for x,z in coords(ring)[:-1]]
 polygon=s.Polygon(ring) if i else s.box(-6000,-3850,6000,3850).difference(s.Polygon(ring))
 verts=[];faces=[];idx={}
 for x in range(-6000,6000,600):
  for z in range(-3900,3900,600):
   for part in s.get_parts(polygon.intersection(s.box(x,z,x+600,z+600))):
    if not part.area:continue
    part=part.segmentize(100)
    xy=list(part.exterior.coords)[:-1]
    for hole in part.interiors:xy.extend(list(hole.coords)[:-1])
    step=50 if abs(x)<3000 and abs(z)<1800 else 120
    xy.extend((u,v) for u in range(x+step,x+600,step) for v in range(z+step,z+600,step) if part.contains(s.Point(u,v)))
    xy=np.array(xy)
    for t in Delaunay(xy).simplices:
     if not part.covers(s.Point(xy[t].mean(axis=0))):continue
     for a,b in xy[t[::-1]]:
      k=round(float(a),1),round(float(b),1)
      if k not in idx:
       idx[k]=len(verts);verts.append([*k,height(*k)])
      faces.append(idx[k])
 land.append(dict(surround=i==0,edge=edge,verts=verts,faces=faces,name='',label=[-99999,-99999]))
roads=[];blocks=[]
with fiona.open('zip://'+str((cache/'roads.zip').resolve())) as features:
 for f in features.filter(bbox=(-88.64,47.102,-88.52,47.15)):
  if f.properties['MTFCC'] not in ('S1100','S1200','S1400'):continue
  for g in s.get_parts(local(shape(f.geometry)).intersection(s.box(-3600,-1700,3400,1800)).difference(water.buffer(6))):
   if g.length<30:continue
   roads.append([[x,z,height(x,z)] for x,z in coords(g.simplify(4).segmentize(50))])
   for d in np.arange(20,g.length,47):
    p=g.interpolate(d);q=g.interpolate(d+2)
    angle=math.atan2(q.y-p.y,q.x-p.x)
    x,z=round(p.x-19*math.sin(angle)),round(p.y+19*math.cos(angle))
    if abs(x)<38 or shore.distance(s.Point(x,z))<22 or water.contains(s.Point(x,z)):continue
    blocks.append([x,z,height(x,z),round(angle,3)])
data=dict(origin=[lat,lon],land=land,lights=[],shoals=shoals,roads=roads,blocks=blocks,depth=dict(nodes=nodes.tolist(),points=points,triangles=tri.flatten().tolist(),bands=[[0,50,rings(water)]]))
print(len(points),len(nodes),len(roads),len(blocks),len(land[0]['verts']))
Path('data/portage.json').write_text(json.dumps(data,separators=(',',':')))
