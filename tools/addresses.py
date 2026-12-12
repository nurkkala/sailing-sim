"""Build offline shoreline address points, streets and depth-aware route grids.
Run after lakes.py, dowling.py and harriet.py. Same packages as dowling.py.
"""
import json, sys, re
from pathlib import Path
import requests, shapefile, numpy as np, shapely as sh
from pyproj import Transformer
from scipy.spatial import cKDTree

cache=Path(sys.argv[1] if len(sys.argv)>1 else '.lake-cache/addresses')
cache.mkdir(exist_ok=True,parents=True)
boxes={'dowling':'-92.054,46.467,-92.036,46.481','harriet':'-93.318,44.912,-93.292,44.932','apostles':'-91.11,46.69,-90.32,47.096'}
nad='https://services.arcgis.com/xOi1kZaI0eWDREZv/ArcGIS/rest/services/Address_Points_from_National_Address_Database_view/FeatureServer/0/query'
def source(name,url,**params):
    path=cache/name
    if not path.exists():
        r=requests.get(url,params=params,timeout=90)
        r.raise_for_status()
        path.write_bytes(r.content)
    return path

def points(lake):
    for i in range(50):
        page=source(f'{lake}{i}.json',nad,f='geojson',geometry=boxes[lake],geometryType='esriGeometryEnvelope',
                    inSR=4326,outSR=4326,outFields='AddNo_Full,StNam_Full,Post_City,Zip_Code',
                    returnGeometry='true',orderByFields='OBJECTID',resultOffset=i*1000,resultRecordCount=1000)
        records=json.loads(page.read_text())['features']
        yield from records
        if len(records)<1000:break

def read(file):return json.loads(Path(file+'.json').read_text())
lakes=read('lakes')
def road_lines(project,clip):
    lines=[]
    sh.prepare(clip)
    for county in ['55007','55003']:
        src=source(county+'.zip',f'https://www2.census.gov/geo/tiger/TIGER2025/ROADS/tl_2025_{county}_roads.zip')
        with shapefile.Reader(str(src)) as shp:
            for f in shp.iterShapeRecords(bbox=list(map(float,boxes['apostles'].split(',')))):
                if f.record.MTFCC not in ['S1100','S1200','S1400','S1630','S1740']:continue
                g=sh.transform(sh.geometry.shape(f.shape.__geo_interface__),project,interleaved=False)
                if not clip.intersects(g):continue
                for line in sh.get_parts(g.intersection(clip)):
                    if line.length<10:continue
                    lines.append([f.record.FULLNAME or '',np.rint(line.simplify(3).coords).astype(int).tolist()])
    return lines

def navigation(lake,water,depth,docks):
    # Keep a compact run-length mask for each draft. Erode land and shallow
    # margins before sampling so a grid cell represents more than its center.
    big=lake=='apostles'
    step=60 if big else 5
    x0,z0,x1,z1={'apostles':(-28300,-1620,30500,42900),'harriet':(-730,-750,720,750),'dowling':(-420,-530,450,550)}[lake]
    X,Z=np.meshgrid(np.arange(x0+step,x1,step),np.arange(z0+step,z1,step))
    if big:
        coverage=sh.union_all([sh.make_valid(sh.Polygon(r[0],r[1:])) for a,b,r in depth['bands'] if a>=1.8])
        water=water.intersection(coverage)
    else:
        for x,z,u,v in docks:
            water=water.difference(sh.LineString([(x,z),(u,v)]).buffer(8))
    nodes=np.array(depth['nodes'])
    faces=nodes[np.array(depth['triangles']).reshape(-1,3)]
    masks=[]
    for draft in [1.08,1.6]:
        if big:
            # The simulator constrains soundings to NOAA depth areas except
            # immediately beside measured spots.
            shallow=sh.MultiPoint([(x,z) for x,z,d in depth['points'] if d<draft]).buffer(28)
        else:
            polys=[]
            for tri in faces[faces[:,:,2].min(1)<draft]:
                pts=[]
                for a,b in zip(tri,np.roll(tri,1,axis=0)):
                    if a[2]<draft:pts.append(a[:2])
                    if (a[2]<draft)!=(b[2]<draft):
                        pts.append((a+(b-a)*(draft-a[2])/(b[2]-a[2]))[:2])
                if len(pts)>=3:polys.append(sh.Polygon(pts).convex_hull)
            shallow=sh.union_all(polys,grid_size=.05)
        navigable=water.difference(shallow).buffer(-step*.8)
        if not big:navigable=navigable.intersection(water.buffer(-14))
        sh.prepare(navigable)
        ok=sh.contains_xy(navigable,X,Z)
        edges=np.diff(np.pad(ok.astype(int),((0,0),(1,1))))
        masks.append(np.flatnonzero(edges).tolist())
    return dict(x=int(X[0,0]),z=int(Z[0,0]),step=step,width=X.shape[1],height=X.shape[0],edges=masks)

def build(lake):
    big=lake=='apostles'
    data=read('coast') if big else lakes[lake]
    lat,lon=data.get('origin',[47.07945,-90.72804])
    t=Transformer.from_crs(4326,f'+proj=tmerc +lat_0={lat} +lon_0={lon} +ellps=WGS84',always_xy=True)
    def project(x,y):
        u,v=t.transform(x,y)
        return u,-v
    polygons=[sh.make_valid(sh.Polygon(np.array(i['edge'])[:,:2])) for i in data['land']]
    if big:
        water=sh.box(-28300,-1620,30500,42900).difference(sh.union_all(polygons))
        shore=sh.intersection(sh.union_all(polygons).boundary,sh.box(-28300,-1620,30500,42900))
        terrain=[v for item in data['land'] for v in item['verts']]
        roads=road_lines(project,shore.buffer(1050).difference(water))
        docks=[]
    else:
        water=polygons[0].difference(sh.union_all(polygons[1:]))
        shore=water.boundary
        model=read(lake)
        terrain=model['terrain']['verts']
        docks=model['docks']
        roads=[]
        if lake=='harriet':
            src=source('PW_Street_Centerline.geo','https://services.arcgis.com/afSMGVsC7QlRK1kZ/arcgis/rest/services/PW_Street_Centerline/FeatureServer/0/query',
                       geometry=boxes[lake],geometryType='esriGeometryEnvelope',inSR=4326,outSR=4326,returnGeometry='true',outFields='*',f='geojson')
            for item in json.loads(src.read_text())['features']:
                name=item['properties']['STREET_O_NAME'].title()
                g=sh.transform(sh.geometry.shape(item['geometry']),project,interleaved=False)
                for line in sh.get_parts(g):
                    if line.length>45:roads.append([name,np.rint(line.simplify(3).coords).astype(int).tolist()])
    tree=cKDTree(np.array(terrain)[:,:2])
    area=shore.buffer(800 if big else 300)
    sh.prepare(area)
    addresses={}
    for feature in points(lake):
        r=feature['properties']
        num,street=r['AddNo_Full'],r['StNam_Full']
        if not num or not street or not feature['geometry']:continue
        x,z=project(*feature['geometry']['coordinates'][:2])
        if not area.contains(sh.Point(x,z)):continue
        town='Minneapolis' if lake=='harriet' else (r['Post_City'] or '').title()
        postal=r['Zip_Code'] or ''
        street=re.sub(' +',' ',street.strip()).title()
        y=terrain[tree.query([x,z])[1]][2]
        addresses[(str(num).strip(),street,town,str(postal))]=[round(x),round(z),round(y)]
    rows=[list(k)+v for k,v in sorted(addresses.items())]
    print(lake,len(rows),'addresses,',len(roads),'road segments',flush=True)
    assert rows
    return dict(sites=rows,roads=roads,grid=navigation(lake,water,read('depth') if big else data['depth'],docks))
if __name__=='__main__':
    result={name:build(name) for name in boxes}
    Path('addresses.json').write_text(json.dumps(result,separators=(',',':')))
