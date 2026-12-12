// A launch is encoded in the URL so a chosen lake and vessel can be bookmarked.
export const waters={
 apostles:{name:'Apostle Islands',region:'Lake Superior',origin:[47.07945,-90.72804],scale:.0206,mini:.092,wind:13,defaultBoat:'cutter'},
 harriet:{name:'Lake Harriet',region:'Minneapolis, MN',scale:.56,mini:.42,wind:9,defaultBoat:'sloop',
  bounds:[-730,-750,720,750],starts:[['Bandshell bay',-204,-490,112,205],['South basin',-180,390,15,110],['East shore',432,-210,213,307]],
  routes:[[80,30,255,345,15,.6],[-180,42,190,274,28,1.6],[68,-265,316,186,-20,3.6]],
  note:'USGS shore · Minneapolis streets and trails · FEMA/ORNL buildings · USDA imagery. Green dashes mark trails. Minnesota DNR depth estimates under 10 ft are light blue.'},
 dowling:{name:'Dowling Lake',region:'Douglas Co., WI',scale:.735,mini:.53,wind:8,defaultBoat:'sloop',
  bounds:[-420,-530,450,550],starts:[['East shore',212,-115,244,338],['South basin',-130,300,357,92],['North basin',48,-330,128,222]],
  routes:[[68,117,162,126,0,1.7],[-28,-305,159,64,0,4.1]],
  // Named buildings on the chart. Each is matched to the nearest modeled footprint.
  // The address is located from Census address ranges, so the match is approximate.
  // look replaces the random finish of the 3D model.
  places:[{name:'Cabin',at:[397.4,-227.4],side:1,address:'7949 S Dowling Lake East Rd',look:{wall:0x7a4b2c,roof:0x4b3222,trim:0x3b2616,lakeWindows:true}},
   {name:'Sauna',at:[340.5,-229.5],side:-1,address:'7949 S Dowling Lake East Rd',look:{wall:0xf6f3ec,roof:0x17181a,trim:0xfbfaf5}}],
  note:'USGS shore · FEMA/ORNL buildings · Census roads · USDA aerial imagery. Depths estimated from the 1971 Wisconsin DNR survey. Light blue marks depths under 4 ft.'}
}
// motor is the speed under power in knots. Every boat has one, even where the real boat would not.
export const fleet={
 cutter:{name:'Island Packet 38',description:'38 ft cutter · Wheel · Main, jib and staysail',drive:[.51,.32,.17],draft:1.37,limit:8.3,motor:6.4,zoom:33.8,focus:6.38,eye:[0,2.82,5.73],size:1},
 sloop:{name:'Training sloop',description:'12 ft · Tiller · Main and jib',drive:[.69,.31],draft:.86,limit:5.6,motor:4.4,zoom:11.2,focus:2.02,eye:[.26,1.34,2.32],size:.324},
 sunfish:{name:'Sunfish',description:'13 ft 9 in · Tiller · One lateen sail',drive:[1],draft:.83,limit:6.4,motor:4,zoom:11.7,focus:1.87,eye:[.26,1.23,2.5],size:.36}
}
export const params=new URLSearchParams(location.search)
export const lakeId=Object.hasOwn(waters,params.get('lake'))?params.get('lake'):'apostles'
export const lake=waters[lakeId]
// Each location's survey data is a separate download, fetched only for the
// chosen lake. The offline build packs all of it into the single page.
const fetched=(...files)=>Promise.all(files).then(all=>all.map(file=>file.default))
const greatLake=lakeId==='apostles'
export const [coast,superior]=greatLake?await fetched(import('./coast.json'),import('./depth.json')):[]
const [lakes,scenery]=greatLake?[]:await fetched(import('./lakes.json'),lakeId==='harriet'?import('./harriet.json'):import('./dowling.json'))
export const inland=lakes?.[lakeId],shore=scenery||null
export const vesselId=Object.hasOwn(fleet,params.get('boat'))?params.get('boat'):lake.defaultBoat
export const vessel=fleet[vesselId],small=vesselId!=='cutter'
export const [lat0,lon0]=inland?.origin||lake.origin
export const feetWarning=lakeId==='dowling'?4:small?5:10
