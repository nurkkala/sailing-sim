// Chart metres. Treat each pier as a segment padded by the hull clearance.
// The closest point between two segments is either a crossing or an endpoint
// projected onto the other segment. Check the full path even at passage speed.
function distance2(x,z,a,b,c,d){
 const u=c-a,v=d-b
 const f=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
 return (x-a-u*f)**2+(z-b-v*f)**2
}
export function obstructed(lines,r,x,z,X=x,Z=z){
 if(!lines)return false
 const left=Math.min(x,X)-r,right=Math.max(x,X)+r,top=Math.min(z,Z)-r,bottom=Math.max(z,Z)+r
 const dx=X-x,dz=Z-z
 for(const [a,b,c,d] of lines){
  if(a<left&&c<left||a>right&&c>right||b<top&&d<top||b>bottom&&d>bottom)continue
  const start=distance2(x,z,a,b,c,d)
  if(!dx&&!dz){if(start<r*r)return true;continue}
  // Permit a boat already inside the margin to move parallel or away.
  if(start<r*r){
   const u=c-a,v=d-b
   const f=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
   if((x-a-u*f)*dx+(z-b-v*f)*dz < -1e-9)return true
   continue
  }
  if(distance2(X,Z,a,b,c,d)<r*r||distance2(a,b,x,z,X,Z)<r*r||distance2(c,d,x,z,X,Z)<r*r)return true
  const det=dx*(d-b)-dz*(c-a)
  if(!det)continue
  const t=((a-x)*(d-b)-(b-z)*(c-a))/det,s=((a-x)*dz-(b-z)*dx)/det
  if(t>=0&&t<=1&&s>=0&&s<=1)return true
 }
 return false
}
