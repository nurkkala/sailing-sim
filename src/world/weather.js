// All positions in metres, x east / z south. Reflectivity, sky and local
// conditions sample a single advected field in along-wind coordinates.
import {strikeDistance} from '../audio/acoustics.js'
const {sin,cos,PI,max,min,exp}=Math
const rad=PI/180
const clamp=n=>max(0,min(1,n))
const ramp=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const scenarios={
 showers:'Passing showers',clear:'Fair weather',rain:'Steady rain',storm:'Thunderstorms',fog:'Lake fog'
}
const noise=new Float32Array(256*256)
let seed=14973
for(let i=0;i<noise.length;i++){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 noise[i]=seed/2147483648-1
}
export function valueNoise(x,z){
 const u=Math.floor(x),v=Math.floor(z)
 const a=ramp(0,1,x-u),b=ramp(0,1,z-v)
 const i=u&255,j=(u+1)&255,k=(v&255)<<8,l=((v+1)&255)<<8
 return (1-b)*((1-a)*noise[k+i]+a*noise[k+j])+b*((1-a)*noise[l+i]+a*noise[l+j])
}
export class Weather {
 constructor(mode,x,z,direction,base){
  this.mode=mode;this.x=x;this.z=z;this.time=0;this.driftX=this.driftZ=0
  this.axis=direction*rad
  this.gusts=[];this.advance(0,x,z,direction,base)
 }
 // Forecast positions use current steering winds. Pattern detail evolves in place.
 frame(ahead=0){
  const x0=this.x+this.driftX+ahead*this.vx,z0=this.z+this.driftZ+ahead*this.vz
  const m=this.mode,s=sin(this.axis),c=cos(this.axis),time=(this.time+ahead)/420
  if(m==='clear'||m==='fog')return ()=>0
  return (x,z)=>{
   const u=((x-x0)*c+(z-z0)*s)*.001
   const v=(-(x-x0)*s+(z-z0)*c)*.001+(m==='showers'?4.65:0)
   const n=valueNoise(u*.44+5,v*.61+1+time*.25)
   const p=valueNoise(u*1.02+31-time*.18,v*1.14+13)
   const q=valueNoise(u*3.5,v*3.5+time*.4)
   const line=v-1.2*sin(u*.51+time*.19)-u*.14-.86*n
   const front=line-17*Math.round(line/17)
   const core=exp(-front*front*.21)
   const cells=valueNoise(u*.21+time*.08,v*.19+9)
   const texture=9*n+6*p+3*q+2*valueNoise(u*10+1,v*10)
   if(m==='rain')return max(9,min(43,23+6*cells+texture*.63+10*core))
   const band=core*(m==='storm'?45:36)+13*cells+texture
   const shower=38*exp(-.5*((u-5.5)**2/5+(v-4.2)**2/3))+texture*.75
   return clamp((max(band,shower)+1)/56)*(m==='storm'?56:48)
  }
 }
 advance(dt,x,z,direction,base){
  this.time+=dt
  const t=this.time,dir=direction*rad
  this.vx=-sin(dir)*(.51444*base+3.1)
  this.vz=cos(dir)*(.51444*base+3.1)
  this.driftX+=dt*this.vx;this.driftZ+=dt*this.vz
  const field=this.frame()
  this.dbz=field(x,z)
  const rain=this.dbz>=10?Math.pow(Math.pow(10,this.dbz/10)/200,1/1.6):0
  this.mm=rain
  this.wet=clamp(Math.log(1+rain)/3.9)
  const gust=ramp(20,51,field(x-this.vx*45,z-this.vz*45))
  const variation=sin(.24*t)*.38+sin(.77*t)*.17+valueNoise(.085*t,3)*.7
  const squall=this.mode==='storm'
  this.direction=(360+direction+3.4*variation+5*sin(t*.018)+gust*(squall?26:13)+sin(t*.06)*gust*8)%360
  this.wind=base===0?0:max(0,base*(1+.1*variation)+gust*(squall?15:6)+this.wet*(squall?7:3))
  this.gusts.push([t,this.wind])
  while(this.gusts[0][0]<t-60)this.gusts.shift()
  this.gust=this.gusts.reduce((peak,item)=>max(peak,item[1]),0)
  const cloud={clear:.05,showers:.29,rain:.86,storm:.74,fog:.82,live:.3}[this.mode]
  this.cover=clamp(cloud+ramp(8,41,this.dbz)*.58)
  this.dark=clamp(.39*this.cover+.43*this.wet+(squall?.24:0))
  this.visibility=this.mode==='fog'?.22+.11*cos(t*.023):max(.24,13*exp(-.94*this.cover-2.55*this.wet))
  this.condition=this.mode==='fog'?'Fog':squall&&this.dbz>38?'Thunderstorm':rain>7?'Heavy rain':rain>2?'Rain':rain>0?'Light rain':this.cover>.7?'Overcast':this.cover>.22?'Partly cloudy':'Fair'
  this.temperature=20-4*this.cover-4*this.wet-5*(this.mode==="fog")+1.2*sin(t*.001)
  this.pressure=1018-7*this.cover-4*this.wet-4*gust+2*sin(.0009*t)
  this.humidity=this.mode==="fog"?99:min(100,54+24*this.cover+32*this.wet+4*sin(t*.002))
  this.flash=0;this.strike=null
  if(squall&&this.dbz>32){
   const phase=(t+12)%17,id=Math.floor((t+12)/17)
   // Each strike has a distance, so the flash can be dimmer and its thunder later when it is far off.
   const distance=strikeDistance(id,this.dbz)
   this.strike={id,distance}
   this.flash=exp(-phase*5)*.34*max(.3,min(1,1.12-distance/11000))
  }
 }
}

// Current model estimates, not radar observations. Convert precipitation
// accumulation to equivalent reflectivity using Z = 200 R^1.6.
export function liveWeather(data,x,z){
 const c=data.current
 const values=['wind_speed_10m','wind_direction_10m','wind_gusts_10m','temperature_2m','relative_humidity_2m','pressure_msl','precipitation','cloud_cover','time']
 if(!values.every(k=>Number.isFinite(c?.[k]))||Math.abs(Date.now()-1000*c.time)>3600000)throw Error('No recent model data')
 const weather=new Weather('live',x,z,c.wind_direction_10m,c.wind_speed_10m)
 const snow=c.snowfall>0||[71,73,75,77,85,86].includes(c.weather_code)
 const rate=c.precipitation*3600/(c.interval||900)
 const code=c.weather_code
 const dbz=rate>0?max(10,min(58,10*Math.log10(200*rate**1.6))):0
 weather.frame=()=>()=>0
 weather.observed=1000*c.time
 weather.advance=function(dt){
  this.time+=dt
  this.driftX+=this.vx*dt;this.driftZ+=this.vz*dt
  const surge=max(0,sin(this.time*.24)*.65+sin(this.time*.4)*.35)**3
  this.wind=c.wind_speed_10m+surge*max(0,c.wind_gusts_10m-c.wind_speed_10m)
  this.gust=max(c.wind_gusts_10m,c.wind_speed_10m)
  this.direction=degrees(c.wind_direction_10m+surge*4)
  this.mm=rate;this.dbz=dbz;this.snow=snow;this.wet=clamp(Math.log(1+rate)/3.9)
  this.cover=c.cloud_cover/100;this.dark=clamp(.51*this.cover+.46*this.wet)
  this.visibility=max(.08,(c.visibility??15000)/1852)
  this.condition=snow?'Snow':code>=95?'Thunderstorm':rate>0?'Rain':code===45||code===48?'Fog':this.cover>.7?'Overcast':this.cover>.2?'Partly cloudy':'Fair'
  this.temperature=c.temperature_2m;this.humidity=c.relative_humidity_2m;this.pressure=c.pressure_msl;this.flash=0
 }
 weather.advance(0)
 return weather
}
import {degrees,ll} from './sky.js'
export async function getCurrentWeather(x,z,signal){
 const [lat,lon]=ll(x,z)
 const params=new URLSearchParams({latitude:lat.toFixed(4),longitude:lon.toFixed(4),current:'wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,precipitation,snowfall,cloud_cover,temperature_2m,relative_humidity_2m,pressure_msl,visibility',wind_speed_unit:'kn',timeformat:'unixtime'})
 const res=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal})
 if(!res.ok)throw Error('Weather unavailable')
 return liveWeather(await res.json(),x,z)
}
