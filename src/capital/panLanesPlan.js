import {facing} from './bearing.js'
import {slantStreetTypes,slantStreetVisit} from './slantStreetPlan.js'
import {stoneLaneTypes,stoneLaneVisit} from './stoneLanePlan.js'

// Local +Z is the shop front. Retain the source prototype when using a
// complete furnished bay, independently of the address and the tour name.
const trades={}
for(const use of ['tea','paint','grind'])
  trades[use]={...slantStreetTypes[use],frame:'slant',prototype:'slant/'+use}
// The short shelter between the two existing road ends needs a shallower
// roof than the freestanding mill. Retain the millstone and working width.
Object.assign(trades.grind,{d:3.6,h:3.92,rise:1.54,prototype:'pan/grind'})
for(const use of ['cord','reel','measure','pack','loom','dry'])
  trades[use]={...stoneLaneTypes[use],frame:'silk',prototype:'silk/'+use}
for(const [use,name,w,d,h,rise,hip,wing] of [
  ['pearl','珠行选珠铺',7.8,4.8,4.36,2.14,.54,.45],
  ['drill','穿珠作',7.2,4.2,3.71,1.86,0,0],
  ['spice','香药合香堂',8.4,5,4.22,2.31,.78,.61]
])trades[use]={use,name,w,d,h,rise,hip,wing,levels:1,bays:3,over:.72,width:w/3-.32,frame:'silk',prototype:'pan/'+use}

export const panLanesLots=[],panLanesPaths=[],panLanesWalls=[]
const addresses=new Map()
function line(list,width,points){
  for(let i=1;i<points.length;i++){
    const l=[...points[i-1],...points[i]]
    for(let j=0;j<4;j++)l[j]=+l[j].toFixed(3)
    l.id='pan-lanes/'+(width?'path':'wall')+'/'+l.join('/')
    if(width)l.push(width)
    list.push(l)
  }
}
const way=(width,...points)=>line(panLanesPaths,width,points)
const wall=(...points)=>line(panLanesWalls,0,points)

// A stop is the transverse lane or road margin on that side of the room.
// The doorway, step, tour and daylight all use the same central bay.
function shop(key,use,x,z,side,front,back){
  const spec=trades[use],lot={...spec,id:'pan-lanes/'+key,name:'潘楼背街·'+spec.name,x,z,side}
  const [c,s]=facing(lot)
  lot.deck=lot.frame==='slant'?(lot.levels===2?[.14,3.34]:[.14]):[.16]
  lot.doors=[]
  for(const [sign,stop] of [[1,front],[-1,back]]){
    lot.doors.push({id:lot.id+(sign===1?'/front':'/rear'),x:x+s*sign*lot.d/2,z:z+c*sign*lot.d/2,
      c:c*sign,s:s*sign,width:lot.width})
    const k=sign*(lot.d/2+(lot.frame==='slant' ? .53 : .49))
    way(Math.min(2.24,lot.width-.35),[x+s*k,z+c*k],s?[stop,z]:[x,stop])
  }
  if(use==='pack'||use==='dry')for(const t of [1,-1])
    lot.doors.push({id:lot.id+(t===1?'/right':'/left'),x:x+t*c*lot.w/2,z:z-t*s*lot.w/2,
      c:-t*s,s:t*c,width:lot.d-(use==='pack'?2.27:1.8),side:true})
  panLanesLots.push(lot)
  addresses.set(key,lot)
}

// From the old street end at (121,-151) turn behind the pearl counter.
// The crooked return skirts the tree at (132.20,-161.33). The two east
// alleys pass between existing shops and leave their front steps clear.
shop('beads','pearl',131.65,-153.2,3,127,136.6)
shop('bow','drill',136.6,-170,0,-164.9,-175.2)
shop('tea','tea',123,-179.95,0,-172.7,-185.6)
way(2,[121,-151],[127,-151],[127,-172.7])
way(1.84,[136.6,-153.2],[136.6,-164.9])
way(1.84,[136.6,-175.2],[130.2,-175.2],[130.2,-172.7],[97.5,-172.7])
way(1.78,[97.5,-185.6],[127.8,-185.6],[127.8,-198.6],[109,-198.6])
wall([128.48,-158.48],[128.48,-166.8],[130.6,-166.8])
wall([129.5,-177.7],[129.5,-183.5])

// Two sides of the old z=-211 cross street. The northern silk court
// opens onto z=-236 on either side of the old tree. On the south the
// carrier lane turns just east of the existing stall at (123,-192).
shop('bleach','dry',109,-204.6,2,-208,-198.6)
shop('web','loom',121.55,-203.7,2,-208,-198.6)
shop('spice','spice',109.6,-218,0,-214,-223.2)
shop('braid','cord',121.85,-217.95,0,-214,-223.2)
shop('silk','reel',122.65,-228.3,0,-223.2,-232.5)
way(1.78,[109.6,-232.5],[109.6,-223.2],[122.65,-223.2])
wall([101.3,-206.7],[101.3,-202.6])
wall([127.85,-207],[127.85,-200.6])
wall([103.8,-215],[103.8,-221.7],[105.6,-221.7])
wall([116.1,-215.4],[116.1,-220.8])

// The shop backs in front of the earlier inn and kitchens are staggered.
// The old x=32 passage runs into the grinding shed, clear of x=34 road.
shop('scent','spice',81,-204,2,-208,-199)
shop('knot','cord',68.75,-204,2,-208,-199)
shop('cut','measure',56.8,-203.7,2,-208,-198.35)
shop('bundles','pack',56.8,-194.7,2,-198.35,-191.25)
shop('ink','paint',22.25,-202.4,2,-208,-196.65)
shop('colour','grind',35.4,-194.27,0,-190.98,-198.32)
way(1.62,[88.5,-199],[63.6,-199],[63.6,-198.35],[50.6,-198.35],[50.6,-195.4],
  [42,-195.4],[42,-191.25],[56.8,-191.25])
way(1.82,[42,-195.4],[42,-198.32],[30.2,-198.32],[30.2,-196.65],[22.25,-196.65])
way(1.6,[35.4,-190.98],[33.65,-190.98])
wall([15.32,-206.8],[15.32,-196.9],[18.3,-196.9])
wall([40.45,-194.5],[40.45,-190.5])
way(1.54,[50.6,-195.4],[50.6,-194.7],[53.23,-194.7])
wall([62.1,-196.6],[62.1,-192.6],[65.35,-192.6])
wall([74.7,-207],[74.7,-201.4])

export function panLanesDaylight(field){
  for(const lot of panLanesLots)for(const {x,z,c,s,width,side} of lot.doors){
    const half=(side?lot.d:lot.w)/2
    field.opening(x,z,c,s,width,-half,half)
  }
}

const clearings=panLanesLots.map(({x,z,side,w,d,over})=>
  [x,z,(side%2?d:w)/2+over+.4,(side%2?w:d)/2+over+.4])
for(const [x,z,a,b,w=.64] of [...panLanesPaths,...panLanesWalls])
  clearings.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2+.42,(Math.abs(z-b)+w)/2+.42])
export function panLanesClearing(x,z){
  if(x<14||x>143||z< -234||z> -146)return false
  return clearings.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}

export function panLanesVisit(lot){
  return lot.frame==='slant'?slantStreetVisit(lot):stoneLaneVisit(lot)
}

// A leading minus enters through the delivery door. Stop at the counter
// and turn toward the work, including the second visit on the upper floor.
function tour(key,name,steps){
  const points=[],rooms=[]
  for(const step of steps){
    if(Array.isArray(step)){points.push(step);continue}
    const reverse=step.startsWith('-'),lot=addresses.get(reverse?step.slice(1):step)
    const [c,s]=facing(lot),visit=panLanesVisit(lot)
    rooms.push(lot.id)
    for(const [x,z] of reverse?visit.reverse():visit){
      points.push(x===lot.x&&z===lot.z?[x,z,x-c*2.5,z+s*2.5,-.16,0,.68]:[x,z])
    }
  }
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    const n=Math.ceil(Math.hypot(a-x,b-z)/20)
    path.push(p.length>2?p:[x,z,a,b,.09])
    if(i<points.length-1)for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.09])
  }
  return {id:'pan-lanes/walk/'+key,name,rooms,path}
}
export const panLanesWalks=[
  tour('pearl','潘楼东行看穿珠，回巷登茶楼',[
    [82,-117,82,-132,.32],[93,-117],[93,-151],[127,-151],[127,-153.2],'beads',
    [136.6,-153.2],[136.6,-164.9],'bow',[136.6,-175.2],
    [130.2,-175.2],[130.2,-172.7],[123,-172.7],'tea',[123,-185.6],[93,-185.6]
  ]),
  tour('silk','沿茶巷入花机作，穿绦带肆看缫丝',[
    [93,-172.7],[123,-172.7],'tea',[123,-185.6],[127.8,-185.6],[127.8,-198.6],
    [121.55,-198.6],'-web',[121.55,-211],[121.85,-211],'braid',[121.85,-223.2],
    [122.65,-223.2],'silk',[122.65,-236]
  ]),
  tour('spice','北街穿合香堂，过晒绫廊回潘楼街',[
    [109.6,-236],[109.6,-223.2],'-spice',[109.6,-211],[109,-211],'bleach',
    [109,-198.6],[127.8,-198.6],[127.8,-185.6],[93,-185.6],[93,-151]
  ]),
  tour('cloth','横街过香药铺、绦带肆，穿量裁堂进货棚',[
    [93,-211],[81,-211],'scent',[81,-199],[68.75,-199],'-knot',[68.75,-211],
    [56.8,-211],'cut',[56.8,-198.35],'bundles',[56.8,-191.25],[42,-191.25],
    [42,-198.32],[35.4,-198.32],'-colour',[35.4,-190.98],[32,-190.98],[32,-177]
  ]),
  tour('paint','潘楼西街过研色院，登丹青楼',[
    [32,-177],[32,-190.98],[35.4,-190.98],'colour',[35.4,-198.32],[30.2,-198.32],
    [30.2,-196.65],[22.25,-196.65],'-ink',[22.25,-211],[34,-211]
  ])
]
