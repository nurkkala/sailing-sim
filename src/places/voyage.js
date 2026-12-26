import {homeSail} from '../ui/logbook.js'

// A launch is encoded in the URL so a chosen lake and vessel can be bookmarked.
export const waters={
 apostles:{name:'Apostle Islands',region:'Lake Superior',origin:[47.07945,-90.72804],scale:.0206,mini:.092,wind:13,defaultBoat:'cutter'},
 portage:{name:'Portage Lake',region:'Houghton–Hancock, MI',scale:.105,mini:.47,wind:12,defaultBoat:'cutter',
  bounds:[-4700,-2890,5050,2990],starts:[['Lift bridge · West approach',-208,35,81,175],['Lift bridge · East approach',270,-40,279,9],['Michigan Tech',2300,257,283,18],['West channel',-3000,-200,104,202],['East channel',4370,1050,295,35]],
  routes:[[-2070,55,235,46,11,2],[1490,13,205,52,7,3],[3030,570,235,90,14,1]],
  note:'NOAA Keweenaw Waterway · Interpolated depths. Steer between the towers. Joy triggers a simulated lift at 175 m. Wait for green. Smaller boats fit under the 35 ft span. Simulation only.'},
 harriet:{name:'Lake Harriet',region:'Minneapolis, MN',scale:.56,mini:.42,wind:9,defaultBoat:'sloop',
  bounds:[-730,-750,720,750],starts:[['Bandshell bay',-204,-490,112,205],['South basin',-180,390,15,110],['East shore',432,-210,213,307]],
  routes:[[80,30,255,345,15,.6],[-180,42,190,274,28,1.6],[68,-265,316,186,-20,3.6]],
  note:'USGS shore · Minneapolis streets and trails · FEMA/ORNL buildings · USDA imagery. Green dashes mark trails. Minnesota DNR depth estimates under 10 ft are light blue.'},
 dowling:{name:'Dowling Lake',region:'Douglas Co., WI',scale:.735,mini:.53,wind:8,defaultBoat:'sloop',
  bounds:[-420,-530,450,550],starts:[['East shore',212,-115,244,338],['South basin',-130,300,357,92],['North basin',48,-330,128,222]],
  routes:[[68,117,162,126,0,1.7],[-28,-305,159,64,0,4.1]],
  note:'USGS shore · FEMA/ORNL buildings · Census roads · USDA aerial imagery. Depths estimated from the 1971 Wisconsin DNR survey. Light blue marks depths under 4 ft.'}
}
// motor is the speed under power in knots. Every boat has one, even where the real boat would not.
export const fleet={
 cutter:{name:'Joy',model:'Island Packet 38',description:'38 ft cutter · Wheel · Main, jib and staysail',drive:[.51,.32,.17],draft:1.37,limit:8.3,motor:6.4,zoom:33.8,focus:6.38,eye:[0,2.82,5.73],size:1},
 sloop:{name:'Training sloop',description:'12 ft · Tiller · Main and jib',drive:[.69,.31],draft:.86,limit:5.6,motor:4.4,zoom:11.2,focus:2.02,eye:[.26,1.34,2.32],size:.324},
 // cat: pace is speed as a share of the wind, close how much wider her no-go zone is in degrees,
 // stiff the wind load that lifts the windward hull with the crew in, and crew how much their weight out adds to it.
 hobie:{name:'Hobie 16',description:'16 ft 7 in catamaran · Tiller · Main and jib · Trapeze',drive:[.73,.27],draft:.6,limit:17,motor:5,zoom:14.5,focus:2.3,eye:[.78,1.62,1.35],size:.435,
  cat:{pace:.8,close:7,stiff:128,crew:1.38}},
 sunfish:{name:'Sunfish',description:'13 ft 9 in · Tiller · One lateen sail',drive:[1],draft:.83,limit:6.4,motor:4,zoom:11.7,focus:1.87,eye:[.26,1.23,2.5],size:.36}
}
export const params=new URLSearchParams(location.search)
// The manifest starts without a query. An explicit bookmark always wins.
const fallback=params.get('offlineHome')==='1'
const last=!location.search||fallback?homeSail():null
if(last&&Object.hasOwn(waters,last.lake)&&Object.hasOwn(fleet,last.boat)){
 if(fallback&&last.lake!==params.get('lake')){
  // Downloaded lakes can come from different builds. Load the saved
  // lake's own HTML and chunks together, or keep the playable fallback.
  const base=new URL('./',location.href).href
  try{
   const directory=await caches.open('sailing-sim:offline:'+base)
   if(await directory.match(base+'saved/'+last.lake)){
    location.replace('?'+new URLSearchParams({lake:last.lake,boat:last.boat}))
    // Avoid starting a second sail during navigation. If navigation is
    // cancelled, let the available download start instead.
    await new Promise(done=>setTimeout(done,5000))
   }
  }catch{}
 }else{
  params.set('lake',last.lake)
  params.set('boat',last.boat)
 }
}
export const lakeId=Object.hasOwn(waters,params.get('lake'))?params.get('lake'):'apostles'
export const lake=waters[lakeId]
// Each location's survey data is a separate download, fetched only for the
// chosen lake. The offline build packs all of it into the single page.
const fetched=(...files)=>Promise.all(files).then(all=>all.map(file=>file.default))
const greatLake=lakeId==='apostles'
export const [coast,superior,bayfieldMap]=greatLake?await fetched(import('../../data/coast.json'),import('../../data/depth.json'),import('../../data/bayfield.json')):[]
const portage=lakeId==='portage'
const [lakes,scenery]=greatLake||portage?[]:await fetched(import('../../data/lakes.json'),lakeId==='harriet'?import('../../data/harriet.json'):import('../../data/dowling.json'))
// Vite serves JSON as JavaScript modules. Only direct Node tests need a JSON import attribute.
const loadPortage=()=>import.meta.env
 ?import('../../data/portage.json')
 :import('../../data/portage.json',{with:{type:'json'}})
export const inland=portage?(await loadPortage()).default:lakes?.[lakeId],shore=scenery||null
export const vesselId=Object.hasOwn(fleet,params.get('boat'))?params.get('boat'):lake.defaultBoat
export const vessel=fleet[vesselId],small=vesselId!=='cutter'
export const [lat0,lon0]=inland?.origin||lake.origin
export const feetWarning=lakeId==='dowling'?4:small?5:10
