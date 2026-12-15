# Fixed simulated tracks with a shoreline clearance check.
import json,math,random,re
from shapely.geometry import Polygon, LineString
from shapely import union_all
land=union_all([Polygon([(x,z) for x,z,h in item['edge']]).buffer(55) for item in json.load(open('data/coast.json'))['land']])
random.seed(408)
routes=[]
def add(x,z,major,minor,degree,phase):
 a=math.radians(degree)
 def at(t):return (x+math.cos(a)*major*math.cos(t)-math.sin(a)*minor*math.sin(t),z+math.sin(a)*major*math.cos(t)+math.cos(a)*minor*math.sin(t))
 track=LineString([at(i*.02) for i in range(316)])
 if land.intersects(track):return False
 routes.append([x,z,major,minor,degree,round(phase,3)])
 return True
add(-980,-745,1870,391,0,1.14)
add(2160,-380,1800,485,19,2.75)
add(-2000,-390,1510,310,-7,0)
for line in open('src/places/geography.js'):
 if not line.startswith(" ['"):continue
 _,x,z,_,_=eval(line.strip().rstrip(','))
 for d in ([1200,3400,6200] if x==240 else [480,1200,2200,4000]):
  for _ in range(200):
   a=random.random()*6.28;r=random.randint(500,1300);b=random.randrange(180)
   if add(round(x+d*math.sin(a)-r*math.cos(math.radians(b))),round(z+d*math.cos(a)-r*math.sin(math.radians(b))),r,random.randint(180,350),b,0):break
for _ in range(55):
 add(random.randrange(-26000,28000),random.randrange(1500,39000),random.randrange(1150,5000),random.randint(300,1050),random.randrange(180),random.random()*6)
print(len(routes),routes[:4])
json.dump(routes,open("data/routes.json","w"))
