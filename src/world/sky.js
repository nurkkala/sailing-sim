// Low precision geocentric solar/lunar ephemerides, equatorial to local horizon.
// Time is UTC. Bearings clockwise from north. Local grid correction < 0.4°.
import {lat0,lon0} from '../places/voyage.js'
const {PI,sin,cos,asin,atan2,acos}=Math, r=PI/180
export const degrees=x=>(x%360+360)%360
export const bearing=x=>String(Math.round(degrees(x))%360).padStart(3,'0')+'°'
export function ll(x,z){
 const lat=lat0-z/111172
 const lon=x/(111508*cos(lat*r))
 return [lat-lon*lon*r*sin(lat*r)*cos(lat*r)/2,lon0+lon]
}
export function grid(lat,lon){
 const dl=(lon-lon0)*r
 return [dl*6389550*cos(lat*r),-(lat-lat0)*111172-dl*dl*3194775*sin(lat*r)*cos(lat*r)]
}
export function skyAt(timestamp,x,z){
 const [lat,lon]=ll(x,z),phi=lat*r
 const d=timestamp/86400000-10957.5
 const sidereal=(280.46061837+360.98564736629*d+lon)*r
 const eps=r*(23.4393-.0000003563*d)
 const gridAngle=(lon-lon0)*sin(phi)
 function position(l,b,moon=false){
  const ra=atan2(sin(l)*cos(eps)-Math.tan(b)*sin(eps),cos(l))
  const dec=asin(sin(b)*cos(eps)+cos(b)*sin(eps)*sin(l))
  const h=sidereal-ra
  const bearing=degrees(atan2(-sin(h),Math.tan(dec)*cos(phi)-cos(h)*sin(phi))/r)
  let alt=asin(sin(phi)*sin(dec)+cos(phi)*cos(dec)*cos(h))
  if(moon)alt-=.95*r*cos(alt)
  const az=(bearing-gridAngle)*r
  return {bearing,alt:alt/r,vector:[sin(az)*cos(alt),sin(alt),-cos(az)*cos(alt)]}
 }
 const m=(357.5291+.98560028*d)*r
 const sunLon=(280.46646+.98564736*d+1.9148*sin(m)+.02*sin(2*m))*r
 const l=(218.316+13.176396*d)*r,f=(93.272+13.22935*d)*r
 const a=(134.963+13.064993*d)*r,elong=(297.85+12.190749*d)*r
 const moonLon=l+r*(6.289*sin(a)+1.274*sin(2*elong-a)+.658*sin(2*elong)+.214*sin(2*a)-.186*sin(m)-.114*sin(2*f))
 const moonLat=r*(5.128*sin(f)+.28*sin(a+f)+.277*sin(a-f)+.173*sin(2*elong-f))
 const phase=(1-cos(moonLon-sunLon)*cos(moonLat))*.5
 return {sun:position(sunLon,0),moon:position(moonLon,moonLat,true),phase,gridAngle,sidereal,day:Math.max(0,Math.min(1,(sin(position(sunLon,0).alt*r)+.11)*3.45))}
}
