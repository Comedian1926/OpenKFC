import {facing,yawOf} from './bearing.js'
import {westResidencesLots,westPoint,westFlight} from './westResidencesPlan.js'
import {bambooWardLots} from './bambooWardPlan.js'

export const westCrossWardLots=[],westCrossWardPaths=[],westCrossWardWalls=[],westCrossWardWalks=[]

// Carry over only the timber schedules. In particular, neither the original
// address nor the yaw of the street it stood on belongs to a new parcel.
const frames=new Map()
for(const l of [...westResidencesLots,...bambooWardLots]){
  const {prototype,use,name,w,d,h,rise,roof,over,posts,bays,front,rear,upper,
    entry,exit,through,rooms,levels,deck,stair}=l
  frames.set(use,{prototype,use,name,w,d,h,rise,roof,over,posts,bays,front,rear,upper,
    entry,exit,through,rooms,levels,deck,stair})
}

function line(a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return
  const edge=[...a,...b]
  edge.id='west-cross-ward/'+(width?'lane/':'wall/')+edge.join('/')
  if(width)edge.push(width)
  const lines=width?westCrossWardPaths:westCrossWardWalls
  if(!lines.some(l=>l[0]===b[0]&&l[1]===b[1]&&l[2]===a[0]&&l[3]===a[1]))lines.push(edge)
}
function wall(...pins){
  for(let i=1;i<pins.length;i++)line(pins[i-1],pins[i])
}

// Centreline marks are for the controller only. The first and last paved
// marks lie beyond the old shoulders. No ground strip under a timber floor.
function lane(key,name,start,end,...steps){
  const points=[start]
  let junction,width=1.54
  function pave(p){
    if(junction)line(junction,p,width)
    junction=p
  }
  for(const step of steps){
    if(typeof step==='number'){width=step;continue}
    if(typeof step[0]==='number'){
      pave(step)
      points.push(step)
      continue
    }
    const [use,x,z,side=0]=step
    const lot={...frames.get(use),id:'west-cross-ward/'+key+'/'+use,x,z,side,yaw:yawOf({side})}
    westCrossWardLots.push(lot)
    const {entry,exit,d,rooms,w}=lot,at=(u,v)=>westPoint(lot,u,v)
    const front=at(entry,d/2+.94),mid=at(entry,0),prev=junction
    function look(i){
      const left=rooms[i][0]&&rooms[i][0]!=='-'
      return [...mid,...at((left?-1:1)*(w/2-1.32),0),-.23,0,i?.92:.68]
    }
    pave(at(entry,d/2+.66))
    points.push(front,look(0))
    if(lot.stair){
      const climb=westFlight(lot).path.slice(0,-1).map(p=>at(...p))
      points.push(...climb,look(1),...climb.reverse(),mid)
    }
    if(lot.through){
      if(entry!==exit)points.push(at(exit,0))
      points.push(at(exit,-d/2-.94))
      junction=at(exit,-d/2-.66)
    }else{
      points.push(front,prev)
      junction=prev
    }
  }
  points.push(end)
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=points[i+1]??points[i-1]
    return [...p,x,z,.04]
  })
  westCrossWardWalks.push({id:'west-cross-ward/walk/'+key,name,district:'西南横街',path,budget:180})
}

// The narrow gap between the two shop plots on the north of 横街 opens
// into a pair of staggered courts. Leave the north-east tree in the turn.
lane('cloth','横街过布行，绕灯门入绣院',[-1008.4,334],[-1025.8,248.9],
  [-1008.4,328.8],[-1008.4,304],1.8,['bale',-1010,296],
  [-1010,285.4],[-1024,285.4],['weft',-1024,280.5],
  [-1035,285.4],['quilt',-1035,280.5],['light',-1043,285.4,1],
  [-1049,285.4],[-1049,290.3],[-1043,290.3],['loft',-1043,295,2],[-1049,290.3],[-1049,285.4],
  [-1049,281.3],['cook',-1053,281.3,1],
  [-1049,277.8],[-1040,277.8],[-1040,273],['supper',-1030,273,3],
  [-1019,273],['sleep',-1016,280,2],[-1006,274],
  ['ledger',-1006,263],[-1007,255],1.34,[-1025.6,255],[-1025.6,252.4])
wall([-1057,278],[-1057,292],[-1050,292])
wall([-1039.5,287],[-1039.5,289.5])
wall([-1020,269.5],[-1010,269.5])
wall([-1001,270],[-1001,280])

// A second, independent crossing of the shop row. The old canopy and
// the wall of the western yard leave a short pinch before the first door.
lane('mat','从横街穿晒编廊，过赁屋到东西巷',[-866,334],[-865.6,219.24],
  [-866,328.8],[-866,303],1.22,[-865.38,301.5],[-865.38,289],[-866,284],1.62,
  ['hemp',-864.7,280],[-865.36,272],['basket',-858.8,270,3],
  ['weave',-864.4,264],[-864.4,258],['lease',-864.8,253],
  [-863.5,248],['bind',-865,244],[-865,238],1.42,[-865.6,232],[-865.6,222])
wall([-869,269],[-869,275])
wall([-859,257],[-859,264])
wall([-870,244],[-870,251])

// At the same junction a third passage goes north through the tea and
// lodging yards. The old tree rows west of the gate dictate the two bends.
lane('inn','茶寮后穿卷帘楼，沿旧树行归西巷',[-865.6,219.24],[-946,159],
  [-865.6,216],['court',-867,210],[-869.5,201],[-869.5,197.7],['tea',-865.7,197.7,3],
  [-869.5,192.4],[-862,192.4],['shade',-861.9,182],
  [-861.5,175],['wash',-872.5,171,1],[-861.5,164],
  ['home',-870.5,162,1],['cot',-854,164,3],['supper',-862,155],
  [-862,150],['mill',-854,148,3],['steam',-860,140],
  ['weave',-871,149,1],[-875.5,149],[-875,141.85],
  1.18,[-894,141.85],[-910,142.1],[-914,145.5],[-932,145.5],[-946,145.5],[-946,156.2])
wall([-856.4,187],[-856.4,193])
wall([-877,165],[-877,151])
wall([-849,151],[-849,144])

// Two ends of the crooked eastern alley. The rear lane runs between
// the existing gables and is entered through the meal hall at the bend.
lane('supper','从汤面铺到夹院，穿食廊回东巷',[-722,197.32],[-672.2,161.6],
  [-722,194.8],[-722,180],[-722,175.2],['soup',-726.6,174,1],[-722,180],
  ['keep',-718,170],[-718,163],['sleep',-725.5,161,1],
  ['supper',-718,154],[-718,148],[-732,148],['quilt',-743,147,1],
  ['cook',-735,141],[-718,148],[-710,148],['loft',-709,134],
  ['weft',-701,141,3],[-696,149],['light',-688,146,3],[-679,146],[-679,158],[-675,159])
wall([-728.5,149.3],[-728.5,156])
wall([-714,129],[-703,129],[-703,136])
wall([-684.5,141],[-694,141])

export function westCrossWardDaylight(field){
  for(const l of westCrossWardLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++)if('DCR'.includes(row[i])){
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...westPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

const plots=westCrossWardLots.map(({x,z,roof:{hw,hd},side})=>
  [x,z,(side%2?hd:hw)+.25,(side%2?hw:hd)+.25])
const edges=[...westCrossWardPaths,...westCrossWardWalls].map(([x,z,a,b,width=.68])=>
  [x,z,a-x,b-z,1/((x-a)**2+(z-b)**2),(width/2+.12)**2])
export function westCrossWardClearing(x,z){
  if(plots.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))return true
  return edges.some(([a,b,u,v,k,r])=>{
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)*k))
    return (x-a-u*t)**2+(z-b-v*t)**2<r
  })
}
