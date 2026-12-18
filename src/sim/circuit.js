// Simulation chart metres. Cross each gate toward the next leg.
export const circuit=[
 ['Bayfield start',-5300,29400],
 ['Basswood west',-3150,24900],
 ['East Channel',-1020,20700],
 ['Oak west',-2760,17700],
 ['Raspberry Channel',-3600,13600],
 ['York south',-8100,12100],
 ['Sand southeast',-13600,11500],
 ['Sand Passage',-16000,14950],
 ['Sand west',-21000,13400],
 ['Sand north',-21100,6900],
 ['Devils northwest',-1600,-850],
 ['Devils northeast',2000,-850],
 ['North Twin north',11100,-850],
 ['Outer north',25900,-850],
 ['Outer east',27500,3500],
 ['Gull east',26000,19000],
 ['Michigan south',22400,26200],
 ['Madeline southeast',10000,35200],
 ['Long Island channel',-1800,37500],
 ['Madeline southwest',-6300,36900],
 ['Bayfield finish',-5700,30400]
]
export const gates=circuit.map(([name,x,z],i)=>{
 const [,a,b]=circuit[i?i-1:1],sign=i?1:-1
 const length=Math.hypot(x-a,z-b),dx=sign*(x-a)/length,dz=sign*(z-b)/length
 const left=[x+dz*160,z-dx*160],right=[x-dz*160,z+dx*160]
 return {name,x,z,dx,dz,left,right}
})
export function passage(saved){
 const {next,metres,seconds,jumps}=saved||{}
 if(Number.isInteger(next)&&next>=0&&next<=gates.length&&Number.isInteger(jumps)&&jumps>=0&&
  Number.isFinite(metres)&&metres>=0&&Number.isFinite(seconds)&&seconds>=0)return {next,metres,seconds,jumps}
 return {next:0,metres:0,seconds:0,jumps:0}
}
export function sailLeg(p,x,z,u,v,dt){
 const gate=gates[p.next]
 if(!gate)return false
 const distance=Math.hypot(u-x,v-z)
 if(dt<0||distance>dt*25+1){
  if(p.next)p.jumps++
  return false
 }
 if(p.next){p.seconds+=dt;p.metres+=distance}
 const {x:a,z:b,dx,dz}=gate
 const from=(x-a)*dx+(z-b)*dz,to=(u-a)*dx+(v-b)*dz
 if(from>=0||to<0)return false
 const f=-from/(to-from)
 if(Math.abs((x-a+(u-x)*f)*dz-(z-b+(v-z)*f)*dx)>160)return false
 p.next++
 return true
}
