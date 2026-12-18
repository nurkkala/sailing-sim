const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function kite(settings){
 const trim=settings?.trim
 return {up:settings?.up===true,trim:Number.isFinite(trim)&&trim>=20&&trim<=90?trim:58}
}
export function fillKite(previous,control,dt,trueAngle,apparent,wind){
 const {up,trim}=control
 const hoist=clamp((previous?.hoist||0)+(up?1:-1)*dt/2,0,1)
 const angle=Math.abs(apparent.angle)
 const ideal=clamp(angle*.54,20,90),error=trim-ideal
 const reach=clamp((trueAngle-75)/15,0,1)*clamp((angle-55)/15,0,1)
 const flow=reach*Math.min(1,wind,apparent.speed)*Math.exp(-((error/32)**2))
 const loose=hoist*(1-flow)*Math.min(1,apparent.speed/8,wind)
 const sheet=-Math.sign(apparent.angle)*trim*Math.PI/180
 const turn=previous?.turn??sheet
 return {hoist,flow,loose,error,turn:turn+(sheet-turn)*Math.min(1,dt*3),drive:flow*hoist*.32,collapsed:!reach}
}
