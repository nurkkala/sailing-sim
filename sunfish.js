// ISCA spar plan (inches), with sail cut and rig angles estimated from the
// measurement diagram. The projected flat cloth area is 75 square feet.
const inch=.0254,rad=Math.PI/180
export const sparLength=164*inch,mastLength=120.25*inch
const opening=66*rad,boom=13*rad,yard=boom+opening
const footLength=Math.sqrt(2*75*144*inch**2/Math.sin(opening)/1.02)
const luffLength=footLength*1.02
const along=(p,d,a)=>[p[0]+d*Math.cos(a),p[1]+d*Math.sin(a)]
// Coordinates [aft of mast, above water]. The yard crosses just below the masthead.
export const joint=[-.46,.465]
export const boomEnd=along(joint,sparLength,boom),yardEnd=along(joint,sparLength,yard)
export const tack=along(joint,.115,boom+opening/2)
export const clew=along(tack,footLength,boom),peak=along(tack,luffLength,yard)
export const halyard=along(joint,-joint[0]/Math.cos(yard),yard)
export function sailPoint(s,t){
 const b=s*(1-t),a=1-b-t
 const y=a*tack[1]+b*clew[1]+t*peak[1],z=a*tack[0]+b*clew[0]+t*peak[0]
 // Broadseam draft falls to zero along all three edges. Strips run diagonally.
 const draft=8.1*a*b*t
 return [draft,y,z,.02+.96*a,.5+.5*(t-b),.96-.14*b+.06*Math.cos(6*a)]
}
