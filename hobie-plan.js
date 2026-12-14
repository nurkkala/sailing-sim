// The Hobie 16's measurements and sail plan, apart from the 3D model so they can be checked without a browser.
const {sin,cos,PI}=Math,rad=PI/180
// Class figures, in metres and square metres. Hull spacing is the overall beam less one hull's width.
export const length=5.05,beam=2.41,mastLength=8.08,mainArea=13.77,jibArea=5.12,hullWidth=.37
export const spacing=beam-hullWidth,half=length/2,side=spacing/2
// The frame the trampoline is laced to, and the mast step on its front beam.
export const deck=.64,front=-.92,rear=1.12,step=[0,deck+.03,front]
// The mast rakes aft, as the class sets it up.
export const rake=5.2*rad,top=[0,step[1]+mastLength*cos(rake),front+mastLength*sin(rake)]
export const up=f=>[0,step[1]+(top[1]-step[1])*f,front+(top[2]-front)*f]
// Mainsail: luff up the mast, a long foot on the boom, and the full roach its battens hold out.
export const tackUp=.085,luff=7.45,foot=2.62,roach=.43
export const chord=t=>foot*(1-t)**roach
// Jib: tacked to the bridle between the bows, hoisted to the hounds.
export const hounds=up(.66),jibTack=[0,deck+.28,-half+.42],jibFoot=2.02
export function sailAreas(n=400){
 let main=0
 for(let i=0;i<n;i++)main+=chord((i+.5)/n)*luff/n
 const rise=hounds[1]-jibTack[1],run=hounds[2]-jibTack[2]
 return {main,jib:.5*jibFoot*Math.hypot(rise,run)*sin(Math.atan2(rise,run))}
}
