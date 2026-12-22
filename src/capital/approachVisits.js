import {localPlan} from './alleys.js'
import {avenueApproach,southRow,xunApproach} from './avenueApproach.js'
import {facing} from './bearing.js'
import {forms} from './compounds.js'
import {eastApproach} from './eastApproach.js'
import {homeEntry,homeStations,stairBay,threshold} from './familyRooms.js'
import {westApproach} from './westApproach.js'

// Use the same hand-set addresses as the parcel generator. Only the kitchen
// south of Zhuque Gate is turned with its page, about its own centre.
const lots=new Map()
function add(x,z,type,side){
  lots.set(x+'/'+z,{x,z,type,side})
}
for(const row of [avenueApproach,southRow,xunApproach])for(const p of row)add(...p)
for(const j of [-1,0]){
  westApproach(-3,j,add)
  for(const i of [1,2])eastApproach(i,j,add)
}
lots.get('-26/1516').axis=localPlan(-1,10).frame.axis

// Aim at the book shelf, hanging warp, stove lip, balance beam or bedding,
// from the open side of the screen. Local +Z points out through the door.
const focus={study:1.27,loom:1.32,oven:.89,scales:1.41,bed:.64,chest:.78,table:.78}
function home(x,z){
  const lot=lots.get(x+'/'+z),[c,s]=facing(lot),form=forms[lot.type]
  const [w,d,f]=form,door=homeEntry(lot.type,w)
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const path=[at(door,d/2+1.65)]
  const stations=homeStations(lot,form)
  function look(u,v,[kind,a,,b]){
    const pitch=Math.atan2(focus[kind]-1.67,Math.hypot(a-u,b-v))
    path.push([...at(u,v),...at(a,b),pitch,0,1.4])
  }
  if(f===2){
    const {cut,landing,z:flight}=stairBay(w,d),aisle=cut+.89
    const [main,other]=stations,upper=stations.filter(p=>p[2]>threshold)
    // Walk around the screen to the work bay. When both floors have
    // beds, turn to the opposite loom or the upstairs clothes chest.
    const work=main[0]==='bed'&&other[0]==='loom'?other:main
    path.push(at(door,aisle))
    look(work[1]<0?-landing:work[1],aisle,work)
    const upstairs=work[0]==='bed'&&upper.length>1?upper[1]:upper[0]
    if(work[1]>0)path.push(at(-landing,aisle))
    path.push(at(-landing,flight),
      [...at(landing,flight),...at(landing+1,flight),.36])
    if(upstairs[1]<0||w<8)path.push(at(landing,aisle))
    look(w<8?1.1:upstairs[1],aisle,upstairs)
    if(upstairs[1]<0||w<8)path.push(at(landing,aisle))
    path.push(at(landing,flight),[...at(-landing,flight),...at(-landing-1,flight),-.42],
      at(-landing,aisle),at(door,aisle))
  }else if(w===14||w===10){
    // The wide hall has a second, transverse screen behind the side bay.
    const aisle=w===14?-.34:-2.79
    path.push(at(door,aisle))
    look(-.36,aisle,stations[1])
    look(stations[0][1],aisle,stations[0])
    path.push(at(door,aisle))
  }else{
    path.push(at(door,-.48))
    look(lot.type===19?2.12:0,-.48,stations[0])
    path.push(at(door,-.48))
  }
  path.push(at(door,d/2+1.65))
  return path
}

function visit(key,name,district,steps,budget=120){
  const points=steps.flatMap(p=>Array.isArray(p[0])?p:[p])
  const path=points.map((p,i)=>{
    if(p.length===7)return p
    if(p.length===5)return [...p,0,0]
    const [x,z]=p,[a,b]=points[i?i-1:1]
    const k=(i?2:-2)/Math.hypot(x-a,z-b)
    return [x,z,x+(x-a)*k,z+(z-b)*k,.03,0,0]
  })
  return {id:'approach/'+key,name,district,path,budget}
}

const avenue='御街两侧',west='西街里巷',east='东街里巷'
export const approachVisits=[
  visit('ink','御街西巷过灶间、登织楼、访书斋',avenue,[
    [0,-371],[-22,-371],home(-29,-378),home(-46,-377),[-54,-371.5],home(-61,-379),
    [-54,-371.5],[-54,-357],[-28,-356],[0,-356]
  ]),
  visit('screens','御街西巷绕屏看织机与卧榻',avenue,[
    [0,-354],[-23,-354],home(-34,-346),home(-29,-366),home(-44,-365),home(-60,-366),
    [-40,-358],[-20,-358],[0,-358]
  ]),
  visit('oven','御街东巷访双灶、登楼寻书香',avenue,[
    [0,-357],[30,-357],home(24,-339),home(47,-343),home(46,-362),
    [40,-370],[54,-370],home(61,-363),home(61,-377),[32,-370],[0,-370]
  ]),

  // The cart lane runs north and south between the western shop rows.
  visit('west-study','西街北巷从书楼到灶下',west,[
    [-322,2],home(-337,-10),[-345,-2],home(-355,-9),[-347,-2],[-347,-21],
    home(-355,-28),home(-337,-29),[-322,-22]
  ]),
  visit('west-loom','西街两座织楼与巷尾书房',west,[
    [-322,-2],home(-309,-9),[-300,-3],home(-295,-11),[-300,-21],home(-310,-29),
    [-301,-22],home(-296,-28),[-301,-37],[-328,-37],[-350,-37],home(-360,-46),
    [-349,-40],[-322,-40]
  ]),
  visit('west-kitchen','西街南口两家织户夹一间灶房',west,[
    [-322,19],[-322,40],home(-310,49),home(-340,48),home(-357,48),[-342,39],[-322,39]
  ]),
  visit('west-books','西街南巷四邻的书案与灶火',west,[
    [-322,55],[-344,55],home(-336,67),[-345,74],home(-355,66),
    home(-353,86),home(-336,85),[-341,76],[-322,76]
  ]),
  visit('west-cloth','西街南巷访织户、登双楼',west,[
    [-322,57],[-306,59],home(-297,65),[-304,59],home(-312,67),
    [-304,76],[-316,76],[-316,92],home(-306,86),[-322,93]
  ]),

  // The eastern cross lane opens onto the trade street at (330,-19).
  // Three staircases and the cross-page return take 126.5 s at 10 Hz, 123.05 s at 60 Hz.
  visit('east-weavers','东街北巷连登三座小楼',east,[
    [330,-40],[330,-62],[307,-62],home(314,-51),[306,-59],home(297,-51),
    home(278,-52),[282,-63],home(278,-73),[286,-63],[306,-63],[330,-63]
  ],150),
  visit('east-loft','东街北巷从堂前灶火到楼上卧榻',east,[
    [330,-19],[330,-40],[350,-40],home(343,-52),home(357,-54),
    home(357,-73),home(342,-71),[350,-62],[330,-62]
  ]),
  visit('east-north','东街北口的书斋与三家灶房',east,[
    [330,-64],[311,-63],home(317,-70),[310,-84],[322,-84],[322,-101],
    home(313,-94),home(298,-92),[320,-103],home(344,-95),home(358,-95),[341,-105],[330,-114]
  ]),
  visit('east-stoves','东街南巷过三家灶间访织楼',east,[
    [330,8],home(315,12),[319,17],[308,17],home(298,10),home(277,10),
    [278,18],home(277,28),[299,22],[316,21],[330,21]
  ]),
  visit('east-books','东街南巷访两家书斋登寝楼',east,[
    [330,-4],home(344,12),[337,3],[350,3],home(355,11),home(355,31),home(343,33),[330,25]
  ]),
  visit('east-table','东街两家织堂的长案与隔壁寝楼',east,[
    [330,23],home(314,31),[303,23],home(296,30),[303,39],
    home(299,50),[308,42],home(316,49),[308,39],[330,39]
  ]),
  visit('east-warp','东街南口从寝间到织户',east,[
    [330,58],[305,58],[284,58],home(277,49),[284,60],[285,75],
    home(275,69),[286,75],[287,61],[306,61],[330,61]
  ]),
  visit('east-desks','东街南口访织户与对门两家书斋',east,[
    [330,59],home(316,69),[330,59.5],[351,59.5],home(360,70),[352,71],home(346,73),[352,79.5],[330,79.5]
  ]),

  visit('south','朱雀门南循米行后巷看双灶','御街南段',[
    [0,1508],[-8,1521],[-21,1521],home(-26,1516),[-24,1533],[-9,1533],[0,1541]
  ]),
  visit('xun','南薰门外过茶坊后灶、访秤房与书斋','南薰门外',[
    [0,2742],[-8,2749],[-22,2749],home(-27,2742),[-22,2752],[0,2752],
    [21,2753],home(26,2747),[21,2754],[10,2754],home(17,2760),[0,2766]
  ])
]
