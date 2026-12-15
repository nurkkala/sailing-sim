// Raindrops on the camera lens. Positions are fractions of the screen, so the page can draw them at any size.
// No DOM here. wet runs from 0 in dry air to 1 in a downpour.
export function droplets(random=Math.random,most=70){
 let drops=[],due=0
 return {
  get drops(){return drops},
  // Advance by dt seconds. few halves the count, for reduced effects.
  step(dt,wet,few=false){
   const cap=Math.round(most*(few?.5:1)*Math.min(1,wet*2.5))
   // Heavier rain lands drops faster. In dry air none arrive and those on the glass dry off sooner.
   due+=dt*wet*(few?15:30)
   while(due>=1){
    due-=1
    if(drops.length<cap)drops.push({x:random(),y:random(),r:.006+.016*random()**2*(.5+wet),age:0,life:3+5*random(),slide:random()<.25?(.01+.03*random()):0})
   }
   if(!wet)due=0
   for(const d of drops){
    d.age+=dt*(wet?1:2.5)
    // Big drops creep down the glass.
    d.y+=d.slide*dt*(1+d.r*40)
   }
   drops=drops.filter(d=>d.age<d.life&&d.y<1.05)
   return drops
  },
  clear(){drops=[];due=0}
 }
}
// How strongly to draw a drop: quick to appear, slow to dry.
export const strength=d=>Math.min(1,d.age*6)*Math.min(1,(d.life-d.age)/1.2)
