// NOAA US5MI6QC. Local x follows the channel, z runs along the deck toward Houghton.
export const skew=.153,halfOpening=38.1,middle=10.6,raised=31.3
const c=Math.cos(skew),s=Math.sin(skew)
export const gridPoint=(u,v)=>[u*c+v*s,v*c-u*s]
export function liftBridge(tall){
 const banks=[-1,1].flatMap(side=>[-11,0,11].map(u=>[...gridPoint(u,side*halfOpening),...gridPoint(u,side*220)]))
 const gate=[-11,0,11].map(u=>[...gridPoint(u,-halfOpening),...gridPoint(u,halfOpening)])
 const blocked=[...banks,...gate]
 let height=middle,request=false
 return {
  get height(){return height},
  banks,
  get lines(){return tall&&height<raised?blocked:banks},
  // Simulated tender. Request from either approach, hold until clear of the bridge.
  step(x,z,seconds,reset=false){
   const distance=Math.hypot(x,z)
   request=tall&&distance<(request&&!reset?240:175)
   if(reset)height=request&&distance<40?raised:middle
   const travel=Math.max(0,seconds)*.72
   height=request?Math.min(raised,height+travel):Math.max(middle,height-travel)
   return height
  },
  status(x,z){
   if(Math.hypot(x,z)>245)return ''
   if(!tall)return 'Lift bridge · 35 ft clearance'
   if(height===raised)return 'Span open · 103 ft clearance'
   if(request)return 'Bridge lifting · Wait for green'
   return 'Lift bridge · Auto request at 175 m'
  }
 }
}
