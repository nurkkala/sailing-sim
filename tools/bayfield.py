"""Convert a local OpenStreetMap .osm extract to the Apostles grid. See CHARTS.md."""
from pathlib import Path
import json,sys
from xml.etree import ElementTree
from pyproj import Transformer
from shapely.geometry import box,LineString,Polygon
from shapely import get_parts

# Same projection as geography.py. Only the vertical axis is reversed.
project=Transformer.from_crs(4326,'+proj=tmerc +lon_0=-90.72804 +lat_0=47.07945 +ellps=WGS84',always_xy=True)
extent=box(-7660,29000,-6210,30650)
landmarks={504917781:'mansion',672148072:'chapel',672148175:'steeple',672148470:'courthouse',
 356858530:'inn',672148431:'booth',510553418:'shed',510553423:'station',
 672148417:'library',357023814:'social',672148648:'books'}
widths={'primary':9,'primary_link':7,'unclassified':7,'tertiary':7,'residential':6.6,
 'living_street':5,'pedestrian':3,'footway':1.6,'path':1.5,'steps':1.6}

def grid(node):
 x,y=project.transform(float(node.get('lon')),float(node.get('lat')))
 return x,-y

# Decimetres in the chart grid. Keep only geometry, public street names and classes.
def points(coords):
 return [[round(x*10),round(z*10)] for x,z in coords]

def use(tags,polygon):
 building=tags['building']
 if building in ('garage','garages','shed','barn'):return 'garage'
 if tags.get('amenity')=='place_of_worship':return 'church'
 if tags.get('tourism')=='museum':return 'museum'
 if 'shop' in tags or tags.get('amenity') in ('bar','cafe','restaurant','pub','bank','post_office') or building in ('commercial','retail'):return 'store'
 # The street-level shops on Rittenhouse often have apartments above them.
 x,z=polygon.centroid.coords[0]
 if -6800<x<-6510 and abs(z-29843)<23 and polygon.area>65:return 'store'
 if tags.get('tourism') in ('hotel','motel') or building=='apartments':return 'lodging'
 if tags.get('tourism')=='guest_house':return 'guest'
 if building=='school' or 'amenity' in tags:return 'public'
 return 'house'

def extract(file):
 osm=ElementTree.parse(file)
 nodes={n.get('id'):grid(n) for n in osm.findall('node')}
 roads=[];buildings=[]
 for way in sorted(osm.findall('way'),key=lambda w:int(w.get('id'))):
  tags={t.get('k'):t.get('v') for t in way.findall('tag')}
  refs=[n.get('ref') for n in way.findall('nd')]
  if len(refs)<2 or not all(n in nodes for n in refs):continue
  line=[nodes[n] for n in refs]
  building=tags.get('building')
  road=tags.get('highway')
  if building and building not in ('no','roof') and refs[0]==refs[-1] and len(line)>3:
   polygon=Polygon(line)
   if not polygon.is_valid or polygon.area<8 or not extent.contains(polygon):continue
   ring=polygon.simplify(.22)
   kind=landmarks.get(int(way.get('id'))) or use(tags,polygon)
   levels=tags.get('building:levels','')
   buildings.append([kind,min(4,int(levels)) if levels.isdigit() else 0,points(list(ring.exterior.coords)[:-1])])
  elif road in widths and tags.get('access') not in ('no','private') and 'ice_road' not in tags:
   name=tags.get('name','') if widths[road]>3 else ''
   if 'Ice Road' in name or 'Windsled' in name or name=='City Dock':continue
   for part in get_parts(LineString(line).intersection(extent)):
    if part.geom_type=='LineString' and part.length>1:
     # Keep shared intersection nodes on the named streets for signposts.
     roads.append([name,widths[road],points((part if name else part.simplify(.25)).coords)])
 missing=set(landmarks.values())-{b[0] for b in buildings}
 if missing:raise ValueError('Check the source extent or changed landmark ways: '+str(missing))
 return {'attribution':'© OpenStreetMap contributors · https://www.openstreetmap.org/copyright',
  'license':'ODbL 1.0 · https://opendatacommons.org/licenses/odbl/1-0/',
  'bounds':list(map(int,extent.bounds)),'roads':roads,'buildings':buildings}

if __name__=='__main__':
 data=extract(Path(sys.argv[1]))
 print(json.dumps(data,separators=(',',':'),ensure_ascii=False))
