// Clear-air light: how sunlight colours the sky, the haze and itself on the way down. No DOM or WebGL here.
// The shader source below repeats airlight() so the dome, the water and the fog agree on one horizon.
const {exp,pow,max,min}=Math
// Vertical optical depth of clean air at red, green and blue wavelengths, and of haze.
export const rayleigh=[.038,.098,.262],aerosol=.045
const smooth=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Air passed through on a line at this height above the horizon, in vertical atmospheres.
export const airmass=y=>{const h=max(0,y);return 1/(h+.15*pow(h*57.3+3.885,-1.253))}
const depth=mist=>rayleigh.map(r=>r+aerosol+.22*mist)
// The share of each colour of sunlight that reaches the ground.
export const sunlight=(y,mist=0)=>depth(mist).map(k=>exp(-k*airmass(y)*.8))
// Radiance of clear sky. d and s are unit vectors toward the view and the sun; light is 0 at night to 1 by day.
export function airlight(d,s,mist,light){
 const mu=d[0]*s[0]+d[1]*s[1]+d[2]*s[2],k=depth(mist),haze=aerosol+.22*mist
 const m=airmass(d[1]),ms=airmass(s[1]),g=.72
 const ray=.75*(1+mu*mu),mie=.42*(1-g*g)/pow(1+g*g-2*g*mu,1.5)
 // Low sun lights the far side of the sky less.
 const low=1-smooth(.02,.34,s[1]),side=1-.45*low*(.5-.5*mu)
 return k.map((t,i)=>{
  const seen=1-exp(-t*m)
  const direct=(rayleigh[i]*ray+haze*mie)/t*seen*exp(-t*ms*.34)
  const spread=[.1,.19,.36][i]*(1-exp(-t*m*.55))
  return (direct*.92*side+spread)*light
 })
}
export const airShader=`
 float airmass(float y){float h=max(0.,y);return 1./(h+.15*pow(h*57.3+3.885,-1.253));}
 vec3 airlight(vec3 d,vec3 s,float mist,float light){
  float mu=dot(d,s),haze=${aerosol}+.22*mist,m=airmass(d.y),ms=airmass(s.y);
  vec3 clean=vec3(${rayleigh}),t=clean+haze;
  float ray=.75*(1.+mu*mu),mie=.42*.4816/pow(1.5184-1.44*mu,1.5);
  float low=1.-smoothstep(.02,.34,s.y),side=1.-.45*low*(.5-.5*mu);
  vec3 seen=1.-exp(-t*m);
  vec3 direct=(clean*ray+haze*mie)/t*seen*exp(-t*ms*.34);
  vec3 spread=vec3(.1,.19,.36)*(1.-exp(-t*m*.55));
  return (direct*.92*side+spread)*light;
 }`
