import {at,place} from '../places/bayfield.js'
import {raspberry,quay,heading} from '../places/raspberry.js'

// IDs are bookmarks. Positions and marks are chart metres, independent of the
// plotter's numbered restart locations and the player's saved routes.
const joy={lake:'apostles',boat:'cutter'}
const bayfield={...joy,area:'Bayfield',heading:180,direction:266,wind:8,ashore:true}
export const adventures=[
 {...bayfield,id:'bayfield-dock',title:'Dock at Bayfield',icon:'anchor',
  brief:'Motor along City Dock. Shift to neutral alongside, then tie up.',
  start:at(160.5,62),yaw:-.59,mode:'motor',goal:'dock'},
 {...bayfield,id:'bayfield-ashore',title:'Dock at Bayfield and go ashore',icon:'footprints',
  brief:'Start tied up at City Dock. Step off Joy and walk up Rittenhouse Avenue.',
  start:at(160.5,0),yaw:-1.25,mode:'moored',goal:'ashore'},
 {...joy,id:'raspberry-light',title:'Visit Raspberry Island Light',icon:'footprints',area:'Raspberry Is.',
  brief:'Start at the pier. Go ashore and hold Walk to follow the tramway steps to the lighthouse.',
  start:quay(12,4.52),heading,direction:52,wind:7,yaw:2.65,elev:.18,mode:'moored',goal:'station',ashore:true,sight:raspberry},
 {...joy,id:'raspberry-sail',title:'Sail past Raspberry Island Light',icon:'binoculars',area:'Raspberry Is.',
  brief:'Sail to the mark off the south shore. Look to port for the lighthouse.',
  // Allow for leeway. The same course carries on clear of the island after the mark.
  start:[-6350,12260],heading:104,direction:185,wind:13,mode:'sail',goal:'visit',mark:[-5900,12340],
  sight:raspberry}
]

export const adventureFor=(id,lake,boat)=>adventures.find(item=>item.id===id&&item.lake===lake&&item.boat===boat)

// Reaching the destination counts even after editing the route. Skipping a mark never does.
export function reached(item,{x,z,mooring,walker}){
 if(item.goal==='visit')return Math.hypot(x-item.mark[0],z-item.mark[1])<40
 if(!mooring?.dock)return false
 if(item.goal==='station')return !!walker&&walker.y>=raspberry.base-.1&&Math.hypot(walker.x-raspberry.x,walker.z-raspberry.z)<18
 return item.goal==='dock'||!!walker
}

export function dockHint(x,z,berth,motor,ahead,units,slow){
 if(berth.dock){
  if(berth.ok)return 'Alongside · Tie up'
  if(motor&&ahead)return 'Tap Astern to reach neutral'
  return berth.hint
 }
 const [out,along]=place(x,z)
 if(along< -36)return 'Past City Dock · Turn back or replay'
 if(Math.abs(out-160.5)>1)return 'Come alongside the end of City Dock'
 if(!motor||!ahead)return 'Choose Slow ahead to reach City Dock'
 return 'City Dock in '+units.distance(Math.max(0,along-40))+' · Slow to '+slow+' alongside'
}
