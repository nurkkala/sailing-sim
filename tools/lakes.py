"""Generate the inland chart meshes. Python, requests, shapely >=2.1, pyproj, numpy, scipy.
Optional first argument is a directory to cache the public source geometry.
"""
import json, sys, requests
from pathlib import Path
import numpy as np
import shapely as sh
from shapely.geometry import shape, box, LineString, Polygon
from scipy.spatial import Delaunay
from pyproj import Transformer

folder=Path(sys.argv[1] if len(sys.argv)>1 else '.lake-cache')
folder.mkdir(exist_ok=True)
def source(file,url,geometry):
 path=folder/file
 if not path.exists():
  req=requests.get(url+'/query',params=dict(geometry=geometry,geometryType='esriGeometryPoint' if geometry.count(',')==1 else 'esriGeometryEnvelope',inSR=4326,outSR=4326,outFields='*',f='geojson'),timeout=50)
  req.raise_for_status()
  path.write_bytes(req.content)
 return json.loads(path.read_text())['features']

# Manually sampled from Wisconsin DNR's July 1971 survey, document 29818361.
# Page one rendered at 1450 px wide. Register to current shoreline and island.
dowling=[
(5,[(453,395),(486,352),(505,286),(536,250),(675,199),(758,182),(820,193),(903,248),(972,278),(994,318),(945,402),(964,439),(1014,478),(976,513),(981,554),(1048,610),(1040,656),(1015,700),(994,773),(919,821),(840,907),(762,970),(638,950),(565,963),(488,805),(540,760),(504,642),(518,591),(455,430),(453,395)]),
(3,[(816,376),(861,355),(869,322),(884,343),(834,405),(816,376)]),
(5,[(780,359),(833,341),(871,314),(891,344),(882,386),(792,424),(811,397),(780,359)]),
(5,[(622,430),(661,438),(703,445),(680,479),(646,480),(622,430)]),
(10,[(750,512),(841,483),(866,470),(904,488),(932,563),(976,610),(970,672),(922,743),(949,769),(883,830),(868,838),(874,788),(817,747),(810,663),(750,535),(750,512)]),
(13,[(855,495),(866,479),(894,512),(896,564),(929,579),(912,600),(906,644),(874,580),(855,495)]),
(8,[(565,335),(717,322),(749,452),(678,555),(578,583),(639,790),(641,899),(787,890)]),
(8,[(603,530),(679,603),(702,724),(746,848)])]

def make(key,lon,lat):
 src=source(key+'.geojson','https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/12',f'{lon},{lat}')[0]
 project=Transformer.from_crs(4326,f'+proj=tmerc +lat_0={lat} +lon_0={lon} +ellps=WGS84',always_xy=True)
 def local(g):
  return sh.transform(g,lambda a:np.column_stack(project.transform(a[:,0],a[:,1]))*[1,-1])
 water=sh.orient_polygons(local(shape(src['geometry'])).simplify(1))
 land=[];samples=[]
 def add(line,ft):
  for x,z in line.simplify(1).segmentize(12).coords:
   if not ft or water.contains(sh.Point(x,z)) and sh.Point(x,z).distance(water.boundary)>4:
    samples.append([round(x,1),round(z,1),round(ft*.3048,3)])
 for i,ring in enumerate([water.exterior,*water.interiors]):
  add(ring,0)
  polygon=Polygon(ring) if i else box(-2600,-2600,2600,2600).difference(Polygon(ring))
  edge=[[round(x,1),round(z,1),.8] for x,z in list(ring.coords)[:-1]]
  verts=[];faces=[];indices={}
  for tri in sh.constrained_delaunay_triangles(polygon).geoms:
   for x,z in list(tri.exterior.coords)[:3]:
    if (x,z) not in indices:
     indices[x,z]=len(verts)
     verts.append([round(x,1),round(z,1),.8 if max(abs(x),abs(z))<2500 else 70])
    faces.append(indices[x,z])
  land.append(dict(edge=edge,verts=verts,faces=faces,surround=not i,label=[-98,-181] if i else ([-227,-756] if key=='harriet' else [370,-215]),name='Island' if i else ('Bandshell' if key=='harriet' else 'East shore')))
 if key=='harriet':
  for d in source('hdepth.json','https://enterprise.gisdata.mn.gov/aghost/rest/services/us_mn_state_dnr/water_lake_bathymetry/MapServer/0','-93.314,44.915,-93.296,44.929'):
   p=d['properties']
   if p['dowlknum']=='27001600' and p['abs_depth']:
    for g in sh.get_parts(local(shape(d['geometry']))):add(g,p['abs_depth'])
 else:
  for depth,pts in dowling:
   add(LineString([((x-737)*1.18-(y-583)*.038,(y-583)*1.18+(x-737)*.038) for x,y in pts]),depth)
 nodes=np.unique(samples,axis=0)
 dt=Delaunay(nodes[:,:2]); faces=dt.simplices
 mid=nodes[faces,:2].mean(axis=1)
 faces=faces[sh.contains_xy(water,mid[:,0],mid[:,1])]
 # Sparse chart labels sampled from the same triangles as the sounder.
 points=[]
 for x in range(-675,700,45):
  for z in range(-720,735,45):
   if not water.contains(sh.Point(x,z)):continue
   k=dt.find_simplex([x,z]); a=dt.transform[k]; b=a[:2].dot([x,z]-a[2])
   dep=np.r_[b,1-b.sum()].dot(nodes[dt.simplices[k],2])
   if dep>.3:points.append([x,z,round(dep,2)])
 shallow=[]
 for tri in nodes[faces]:
  level=1.22 if key=='dowling' else 3.048
  if min(tri[:,2])>=level:continue
  pts=[]
  for a,b in zip(tri,np.roll(tri,1,axis=0)):
   if a[2]<level:pts.append(a[:2])
   if (a[2]<level)!=(b[2]<level):pts.append((a+(b-a)*(level-a[2])/(b[2]-a[2]))[:2])
  if len(pts)>=3: shallow.append(Polygon(pts).convex_hull)
 def rings(g):return [np.array(r.coords).round(1).tolist() for r in [g.exterior,*g.interiors]]
 shoals=[rings(g) for g in sh.get_parts(sh.union_all(shallow,grid_size=.1).simplify(2)) if g.area>20]
 print(key,src['properties']['GNIS_NAME'],water.area,len(nodes),len(land),max(nodes[:,2]))
 return dict(origin=[lat,lon],land=land,lights=[],shoals=shoals,depth=dict(nodes=nodes.tolist(),points=points,triangles=faces.flatten().tolist(),bands=[[0,30,rings(water)]]))
Path('data/lakes.json').write_text(json.dumps(dict(harriet=make('harriet',-93.30487,44.92183),dowling=make('dowling',-92.04488,46.47406)),separators=(',',':')))
