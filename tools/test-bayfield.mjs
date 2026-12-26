// Bayfield: the town stands on charted land, the harbor in charted water, and a boat can reach the dock.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as B from '../src/places/bayfield.js'
import {dockNear} from '../src/world/lake-effects.js'
const chart=JSON.parse(readFileSync(new URL('../data/coast.json',import.meta.url)))
const mainland=chart.land.find(area=>!area.name)
const onLand=(x,z)=>chart.land.some(({edge})=>{
 let inside=false
 for(let i=0,j=edge.length-1;i<edge.length;j=i++){
  const [u,v]=edge[i],[U,V]=edge[j]
  if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
 }
 return inside
})
// Distance to the nearest charted shore, for the 10 m the cutter must keep off it.
const shore=(x,z)=>{
 let best=Infinity
 for(const {edge} of chart.land)edge.forEach(([u,v],i)=>{
  const [U,V]=edge[(i+1)%edge.length],dx=U-u,dz=V-v,l=dx*dx+dz*dz
  if(Math.abs(u-x)>700||!l)return
  const f=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/l))
  best=Math.min(best,Math.hypot(x-u-dx*f,z-v-dz*f))
 })
 return best
}
const along=([a,b,c,d],n=40)=>Array.from({length:n+1},(_,i)=>[a+(c-a)*i/n,b+(d-b)*i/n])
// Published positions, as chart metres. Origin and scale as in geography.js.
const metres=(lat,lon)=>[(lon+90.72804)*111320*Math.cos(lat*Math.PI/180),(47.07945-lat)*111180]

// The grid. at() and place() are inverses, and the avenue points down the hill to the water.
const [s,v]=B.place(...B.at(-321,77));assert.ok(Math.abs(s+321)<1e-6&&Math.abs(v-77)<1e-6)
assert.ok(Math.abs(Math.hypot(...B.out)-1)<.002&&Math.abs(B.out[0]*B.along[0]+B.out[1]*B.along[1])<.002)
assert.ok(onLand(...B.at(-60,0))&&!onLand(...B.at(40,0)),'Rittenhouse meets the water at the dock')

// The town.
const map=JSON.parse(readFileSync(new URL('../data/bayfield.json',import.meta.url)))
const height=B.heightOn(mainland),{buildings,trees,roads,signs}=B.town(onLand,height,map)
assert.match(map.attribution,/OpenStreetMap/)
assert.ok(buildings.length>650&&buildings.length<=map.buildings.length,'buildings '+buildings.length)
assert.ok(trees.length>500)
for(const b of buildings){
 assert.ok(onLand(b.x,b.z)&&b.ring.every(p=>onLand(...p)),(b.name||b.kind)+' is in the water')
 assert.ok(b.y>=1.9&&b.y<130&&B.inTown(b.x,b.z))
 assert.ok(b.w>0&&b.d>0&&b.ring.length>=3)
}
assert.equal(new Set(buildings.map(b=>JSON.stringify(b.ring))).size,buildings.length)
for(const t of trees)assert.ok(onLand(t.x,t.z)&&buildings.every(b=>!B.nearBuilding(b,t.x,t.z,3)))
const top=Math.max(...buildings.map(b=>b.y)),low=Math.min(...buildings.map(b=>b.y))
assert.ok(low<4&&top>45,[low,top].join())
assert.ok(buildings.filter(b=>b.kind==='store'&&Math.abs(b.z-29843)<30).length>=10)
assert.ok(new Set(roads.map(r=>r.name).filter(Boolean)).size>=38)
assert.ok(roads.some(r=>r.name==='Front Street'&&r.points.length>5))
for(const name of ['Old Rittenhouse Inn','Holy Family Church','Christ Episcopal Church','Old Courthouse','Coast Guard station','Marina office','Bayfield Carnegie Library','St. James Social','Apostle Islands Booksellers'])assert.ok(buildings.some(b=>b.name===name),name)
for(const way of ['North','South']){
 const post=signs.find(p=>p.blades[0].name==='Rittenhouse Avenue'&&p.blades[1].name===way+' 3rd Street')
 assert.ok(post&&post.blades[0].x < -6900)
 assert.ok(Math.abs(post.blades[0].dx)>.99&&Math.abs(post.blades[1].dz)>.99)
 assert.equal(post.z<post.blades[0].z,way==='North')
}
// Christ Episcopal Church stands within a block of its National Register position, and the dock near its published one.
const church=buildings.find(b=>b.name==='Christ Episcopal Church'),listed=metres(46.8130,-90.8188)
assert.ok(Math.hypot(church.x-listed[0],church.z-listed[1])<110,'church '+Math.hypot(church.x-listed[0],church.z-listed[1]))
// The inn is on the north side of Rittenhouse, just west of North 3rd.
const inn=buildings.find(b=>b.name==='Old Rittenhouse Inn'),[up,off]=B.place(inn.x,inn.z)
assert.ok(Math.abs(up+443.7)<2&&Math.abs(off-36.2)<2,'inn '+[up,off])
assert.ok(buildings.every(b=>b===inn||Math.hypot(b.x-inn.x,b.z-inn.z)>18))
const guide=metres(46.81083,-90.8115),head=B.at(150,0)
assert.ok(Math.hypot(head[0]-guide[0],head[1]-guide[1])<200,'dock '+Math.hypot(head[0]-guide[0],head[1]-guide[1]))

// The harbor: everything afloat is in water that is dredged deep enough for the cutter.
const draft=1.37
for(const pier of [...B.piers.slice(1),...B.floats])for(const [x,z] of along([...pier.from,...pier.to]))assert.ok(!onLand(x,z),'pier on land')
assert.ok(onLand(...B.piers[0].from)&&!onLand(...B.piers[0].to),'the City Dock runs from the shore')
assert.ok(B.boats.length>=60,'boats '+B.boats.length)
for(const b of B.boats){
 assert.ok(!onLand(b.x,b.z)&&B.dredged(b.x,b.z)>draft)
 assert.ok(b.length>7&&b.length<12&&b.heading>=0&&b.heading<360)
}
B.boats.forEach((a,i)=>B.boats.slice(i+1).forEach(b=>assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>3.4,'boats share a slip')))
assert.ok(B.boats.some(b=>b.sail)&&B.boats.some(b=>!b.sail))
assert.ok(!onLand(...B.ferry.at)&&shore(...B.ferry.at)<B.ferry.length,'the ferry lies at the landing')
// Dredging stops at the harbor: none in the channel, none ashore that matters.
assert.equal(B.dredged(-5840,29960),0);assert.equal(B.dredged(0,0),0)
assert.ok(B.dredged(...B.at(100,30))>=3.5)
// Entrance lights: red and green either side of a gap the cutter can use.
assert.deepEqual(B.beacons.map(b=>b.color).sort(),['green','red'])
const gapWidth=Math.hypot(B.beacons[0].at[0]-B.beacons[1].at[0],B.beacons[0].at[1]-B.beacons[1].at[1])
assert.ok(gapWidth>45&&gapWidth<90,'entrance '+gapWidth)

// Lying alongside. Each berth has a long stretch the cutter can reach: 8 m off the line, 10 m clear of charted shore, deep water.
assert.ok(B.docks.every(d=>B.hazards.includes(d)))
for(const dock of B.docks){
 const [a,b,c,d]=dock,length=Math.hypot(c-a,d-b),nx=(d-b)/length,nz=-(c-a)/length
 const heading=Math.atan2(c-a,-(d-b))*180/Math.PI
 const reach=side=>along(dock,60).filter(([x,z])=>{
  const X=x+nx*8*side,Z=z+nz*8*side
  const others=B.hazards.filter(h=>h!==dock).every(([p,q,r,t])=>{
   const u=r-p,w=t-q,f=Math.max(0,Math.min(1,((X-p)*u+(Z-q)*w)/(u*u+w*w)))
   return Math.hypot(X-p-u*f,Z-q-w*f)>7
  })
  return others&&!onLand(X,Z)&&shore(X,Z)>12&&B.dredged(X,Z)>draft&&dockNear(B.docks,X,Z,heading,false)?.alongside
 }).length*length/60
 assert.ok(Math.max(reach(1),reach(-1))>55,'berth '+B.docks.indexOf(dock)+' reach '+Math.max(reach(1),reach(-1)))
}
// A clear approach from deep water reaches the head within 30° of parallel.
const starts=readFileSync(new URL('../src/places/geography.js',import.meta.url),'utf8').match(/\['Bayfield • off the City Dock',(-?\d+),(-?\d+),(\d+),(\d+)\]/).slice(1).map(Number)
const [sx,sz,sh]=starts,[ss,sv]=B.place(sx,sz)
assert.ok(sv>200&&!onLand(sx,sz),'start '+[ss,sv])
assert.ok(Math.abs(sh-180)<=30&&Math.abs(ss-(sv-40)*Math.tan(sh*Math.PI/180)-160.5)<.5)
// The shore's trees: untouched away from town, gone from the waterfront, thinned among the houses.
assert.equal(B.wooded(0,0),1);assert.equal(B.wooded(-6950,30290),0);assert.equal(B.wooded(-7780,30300),1);assert.equal(B.wooded(...B.at(-20,0)),0);assert.ok(B.wooded(...B.at(-400,0))<.3)

// A single accelerated step can traverse a whole berth. Test the actual Hobie
// approach at 60×, plus a pier end, reverse, and sailing out of the margin.
import {step} from '../src/sim/sailing.js'
import {obstructed} from '../src/sim/obstacles.js'
const hobie={drive:[.73,.27],draft:.6,limit:17,motor:5,small:true,maxTrim:[87,76,67],cat:{pace:.8,close:7,stiff:128,crew:1.38}}
const env={boat:hobie,wind:20,direction:90,inland:false,feetWarning:5,gap:shore,sound:B.dredged,inBounds:()=>true,docks:B.hazards,open:true}
const helm={rudder:0,manual:[0,0],auto:true,rate:60,raised:[true,true],crew:1}
const boat={x:-6500,z:30050,a:0,speed:16.74,heel:17,turn:0,rudder:0,depth:3.6,trims:[30,20],angles:[0,0],loose:[0,0],power:[0,0],hoist:[1,1],notice:'',relative:0}
const hit=step(boat,helm,env,.032)
assert.equal(hit.speed,0)
assert.equal(hit.z,boat.z)
assert.match(hit.notice,/Dock/)
assert.ok(obstructed(B.hazards,5,...B.ferry.at))
assert.ok(obstructed(B.hazards,5,-6500,30030))
assert.ok(!obstructed(B.hazards,12,sx,sz))
const line=[[0,0,0,50]]
assert.ok(obstructed(line,3,10,25,-10,25))
assert.ok(obstructed(line,3,-10,-2,10,-2))
assert.ok(!obstructed(line,3,-10,-4,10,-4))
assert.ok(!obstructed(line,3,2,25,5,25))
assert.ok(obstructed(line,3,2,25,-6,25))
console.log('Bayfield passed:',buildings.length,'buildings,',B.boats.length,'boats in slips,',B.docks.length,'berths')
