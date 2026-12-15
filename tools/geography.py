"""Build compact local chart and terrain data for the simulator, never for navigation.
Requires fiona, shapely>=2.1, numpy, pyproj and rasterio. Pass a data directory
as argv[1] containing extracted NOAA cells and USGS elevation TIFFs.
"""
from pathlib import Path
import sys, json, glob
import fiona, shapely as sh, numpy as np, rasterio
from shapely.geometry import shape, Polygon, box
from pyproj import Transformer

folder=Path(sys.argv[1])
origin=(-90.72804,47.07945)
projection=Transformer.from_crs(4326,'+proj=tmerc +lon_0=-90.72804 +lat_0=47.07945 +ellps=WGS84',always_xy=True)
def projected(g):
 return sh.transform(g,projection.transform,interleaved=False)
dem=[]
for filename in folder.rglob('*.tif'):
 if any(t in filename.name for t in ['n47','n48']):
  with rasterio.open(filename) as f: dem.append((~f.transform,f.read(1)))
def height(coords):
 x,y=np.array(coords).T
 lon,lat=projection.transform(x,y,direction='INVERSE')
 out=np.zeros(len(x))
 for affine,values in dem:
  i,j=[v.astype(int) for v in affine*(lon,lat)]
  ok=(i>=0)&(j>=0)&(i<values.shape[1])&(j<values.shape[0])
  out[ok]=np.maximum(out[ok],values[j[ok],i[ok]]-183.5)
 return np.clip(out,0,400)
def parts(g):
 return [i for i in sh.get_parts(g) if i.geom_type=='Polygon' and i.area>300]
land,names,shoals,lights=[],{},[],[]
clip=box(-91.11,46.691,-90.31,47.095)
sources=[]
points,contours,bands=[],[],[]
for code in ['US4WI1'+r+c for r in 'PQ' for c in 'EFG']:
 path=next(folder.rglob(code+'.000'))
 with fiona.open(path,layer='DSID') as ds:
  meta=next(iter(ds)).properties
  sources.append([code,meta.get('DSID_EDTN'),meta.get('DSID_UPDN')])
 for layer in ['LNDARE','LIGHTS','DEPARE','LNDRGN','SOUNDG','DEPCNT']:
  if layer not in fiona.listlayers(path):continue
  with fiona.open(path,layer=layer) as ds:
   for obj in ds:
    p=obj.properties; g=shape(obj.geometry)
    if not g.intersects(clip):continue
    if layer=='SOUNDG':
     for lon,lat,depth in sh.get_coordinates(g,include_z=True):
      if depth<0 or depth>=500:continue
      x,y=projection.transform(lon,lat)
      points.append([round(x),-round(y),round(depth,1)])
     continue
    if layer=='DEPCNT':
     depth=p['VALDCO']
     if depth:
      line=projected(g).simplify(6).segmentize(130)
      contours.extend([[round(x),-round(y),depth] for x,y in sh.get_coordinates(line)])
     continue
    if layer=='LNDRGN':
     if p['OBJNAM']=='Long Island': names['Long']=[g]
     continue
    if layer=='LIGHTS':
     if (p['HEIGHT'] or 0)>=16: lights.append(list(projected(g).coords)[0])
     continue
    if g.geom_type!='Polygon':continue
    if layer=='LNDARE':
     # Eliminate inland lakes. Merge land in geographic coordinates across cell seams.
     part=Polygon(g.exterior).intersection(clip)
     land.append(part)
     if p['OBJNAM'] and p['OBJNAM'].endswith(' Island'):
      names.setdefault(p['OBJNAM'].removesuffix(' Island'),[]).append(part)
    elif p['DRVAL1'] is not None:
     bands.append((p['DRVAL1'],p['DRVAL2'],g.intersection(clip)))
     if p['DRVAL1']<5.4:shoals.append(g.intersection(clip))
print(sources)
labels={n:projected(sh.union_all(ps)).representative_point() for n,ps in names.items()}
def coords(ring):
 return [[round(x),-round(y)] for x,y in ring.coords[:-1]]
# Join sub-metre digitization gaps along chart sheet boundaries.
polygons=parts(sh.set_precision(projected(sh.union_all(land).buffer(.000001).buffer(-.000001)),1).simplify(3))
data={'sources':sources,'land':[],'shoals':[],'lights':[]}
for g in sorted(polygons,key=lambda g:-g.area):
 g=sh.orient_polygons(g)
 name=next((n for n,pt in labels.items() if g.contains(pt)),'')
 tag=labels.get(name,g.representative_point())
 ring=coords(g.exterior)
 # Terrain mesh follows concave shore and samples the DEM at interior nodes.
 # Intersect with cells before triangulation for stable coast edges.
 bounds=g.bounds
 xx,yy=np.meshgrid(np.arange(bounds[0],bounds[2],210),np.arange(bounds[1],bounds[3],210))
 tiles=sh.box(xx,yy,xx+210,yy+210).ravel()
 cells=sh.intersection(tiles[sh.intersects(tiles,g)],g)
 triangles=sh.get_parts(sh.constrained_delaunay_triangles(cells))
 coords3=sh.get_coordinates(triangles).reshape(-1,4,2)[:,:3].reshape(-1,2)
 verts,faces=np.unique(coords3.round(),axis=0,return_inverse=True)
 heights=height(verts)
 v=[[int(x),-int(y),max(2,round(h))] for (x,y),h in zip(verts,heights)]
 # A cliff face at the northern end of Devils Island is smaller than a DEM cell.
 def coast(x,z,h):
  return max(10,h) if name=='Devils' and z<400 else max(2,min(h,19))
 heights=height([(x,-z) for x,z in ring])
 edge=[[x,z,coast(x,z,round(h))] for (x,z),h in zip(ring,heights)]
 for i,(x,z,h) in enumerate(v):
  if name=='Devils' and z<400:v[i][2]=max(10,h)
 data['land'].append(dict(name=name,label=[round(tag.x),-round(tag.y)],edge=edge,verts=v,faces=faces.ravel().tolist()))
 print(name,round(g.area/1e6,3),len(edge),len(v),max(heights),data['land'][-1]['label'])
for poly in parts(projected(sh.union_all(shoals)).simplify(16)):
 data['shoals'].append([coords(poly.exterior)]+[coords(h) for h in poly.interiors])
for x,y in lights:
 d,g=min([(sh.Point(x,y).distance(g),g) for g in polygons],key=lambda pair:pair[0])
 if d<30:
  print('light',round(x),-round(y),d)
  data['lights'].append([round(x),-round(y),max(3,round(height([(x,y)])[0]))])
assert len(set(i['name'] for i in data['land'] if i['name']))==22
Path('data/coast.json').write_text(json.dumps(data,separators=(',',':')))

samples={}
for a in data['land']:
 for x,z,h in a['edge']:
  if -28600<x<30900 and -1640<z<43000:samples[x,z]=0
for x,z,d in contours+points:samples[x,z]=d
nodes=np.array([[x,z] for x,z in samples])
index={tuple(pt):i for i,pt in enumerate(nodes)}
tri=sh.get_parts(sh.delaunay_triangles(sh.multipoints(nodes)))
cells=sh.get_coordinates(tri).reshape(-1,4,2)[:,:3,:]
bathy={'points':points,'bands':[],'nodes':[[x,z,v] for (x,z),v in samples.items()],'triangles':[index[tuple(pt)] for pt in cells.reshape(-1,2)]}
for low,high,g in bands:
 for poly in parts(projected(g).simplify(3)):
  bathy['bands'].append([low,high,[coords(poly.exterior)]+[coords(h) for h in poly.interiors]])
Path('data/depth.json').write_text(json.dumps(bathy,separators=(',',':')))
print(len(points),'soundings',len(contours),'contour samples')
