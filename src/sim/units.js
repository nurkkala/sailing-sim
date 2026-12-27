// Display units. The simulation works in metres, knots, degrees Celsius and hectopascals. Only readouts convert.
export const choices={
 depth:[['ft','Feet'],['m','Metres']],
 distance:[['nautical','Knots and nautical miles'],['metric','km/h and kilometres'],['statute','mph and miles']],
 temperature:[['F','Fahrenheit'],['C','Celsius']],
 pressure:[['inHg','Inches of mercury'],['hPa','Hectopascals']]
}
export const defaults={depth:'ft',distance:'nautical',temperature:'F',pressure:'inHg'}
// Keeps only known choices, so a damaged setting falls back to the default.
export function clean(saved){
 const out={...defaults}
 for(const k in choices)if(choices[k].some(([v])=>v===saved?.[k]))out[k]=saved[k]
 return out
}
const long={nautical:[1852,'NM'],metric:[1000,'km'],statute:[1609.344,'mi']}
const fast={nautical:[1,'kn'],metric:[1.852,'km/h'],statute:[1.150779,'mph']}
export function units(choice=defaults){
 const [span,far]=long[choice.distance],[rate,pace]=fast[choice.distance]
 const feet=choice.depth==='ft'
 const [short,near]=choice.distance==='statute'?[.3048,'ft']:[1,'m']
 return {
  depthUnit:feet?'ft':'m',speedUnit:pace,distanceUnit:far,
  // Depth from metres, as a bare number for a readout that shows its unit separately.
  depth:(m,digits=1)=>(feet?m/.3048:m).toFixed(digits),
  // A chart sounding: whole feet, or metres with a decimal in shoal water where it matters.
  sounding:m=>feet?String(Math.round(m/.3048)):m<10?m.toFixed(1):String(Math.round(m)),
  // Alarm depths on offer, as [metres, label].
  alarms:()=>(feet?[3,4,5,6,8,10,12,15,20,25,30,40,50]:[1,1.5,2,2.5,3,4,5,6,8,10,12,15]).map(v=>[feet?v*.3048:v,v+(feet?' ft':' m')]),
  // Speed from knots, as a bare number.
  speed:(kn,digits=1)=>(kn*rate).toFixed(digits),
  // A distance from metres with its unit. Short ones stay in metres, or feet for statute miles.
  distance(m,digits=2){
   return m<185?Math.round(m/short)+' '+near:(m/span).toFixed(digits)+' '+far
  },
  // Use round lengths so the bar changes size instead of counting down like a range.
  scaleBar(max){
   const [scale,suffix]=max>=span/10?[span,far]:[short,near]
   const limit=max/scale,step=10**Math.floor(Math.log10(limit))
   const n=limit>=5*step?5*step:limit>=2*step?2*step:step
   return {metres:n*scale,label:n+' '+suffix}
  },
  // Always in the long unit, for ranges read off a chart.
  range:(m,digits=2)=>(m/span).toFixed(digits)+' '+far,
  temperature:c=>choice.temperature==='F'?Math.round(c*1.8+32)+'°F':Math.round(c)+'°C',
  pressure:hPa=>choice.pressure==='inHg'?(hPa*.029529983).toFixed(2)+' inHg':Math.round(hPa)+' hPa'
 }
}
// The formatters in use, shared by every module that draws a readout. setUnits swaps them in place.
export const display=units()
export function setUnits(choice){Object.assign(display,units(clean(choice)))}
