import {dwellingTypes} from './householdPlan.js'
import {wardCourtTypes} from './wardCourtPlan.js'
import {facing} from './bearing.js'

// Five authored infills. Coordinates below are offsets from the old 144 m
// page seams. The first three lead from an existing alley to the winding
// north road. The others connect two different surveyed alley mouths.
export const northWardTypes={
  receiving:{name:'双台收货门厅',w:8.2,d:3.6,h:4.24,bays:3},
  mats:{name:'隔寝编席户',w:7.2,d:4.6,h:3.18,bays:3}
}
export const northWardScreens={
  receiving:{half:2.22,setback:0,through:true},mats:{half:1.33,setback:0}
}
const plans=[
  {
    key:'rush',name:'苇席巷穿门上楼',x:-2736,z:-1872,
    lots:[
      ['rush','mats',-62,-4.45,0],['bed','chamber',-22,-7.65,0],
      ['gate','receiving',-9,-1.5,3],['school','school',4,-7.1,0],
      ['home','hall',.45,11.7,2],['loom','loom',22,-6.56,0],
      ['outer','receiving',51,1.7,1],['hall','loft',74,-7.25,0],
      ['east','mats',65,7.6,2],['kitchen','range',85,7.7,2]
    ],
    walls:[
      [-28,-11.5,-17,-11.5],[-28,-11.5,-28,-4.9],
      [-9,-5.6,-9,-10.8],[-9,-10.8,-3,-10.8],
      [-9,2.6,-9,10],[-7.6,17.7,9,17.7],[9,17.7,9,5.6],
      [9,5.6,19,5.6],[11,-10.68,29,-10.68],[29,-10.68,29,-4.7],
      [51,5.8,51,10.8],[51,10.8,59,10.8],[59,10.8,59,5],
      [62,-12,62,-4.5],[86,-12.9,90,-12.9],[90,-12.9,90,-3],[91,3.8,91,11.6],[91,11.6,78,11.6]
    ],
    racks:[['reed',-49,-3.3,0],['cloth',19,3.1,2],['silk',23,2.85,2],['stock',87,-6,0]],
    lane:[[-102,0],[-77,0],[-62,1,'rush'],[-37,-1.5],[-22,-1.5,'bed'],'gate',
      [.45,-1.5,'home'],[4,-1.5,'school'],[22,-1.5,'loom'],[39,1.7],'outer',
      [65,1.7,'east'],[74,1.7,'hall'],[85,1.7,'kitchen'],[94,0],[108.76595544,0]]
  },
  {
    key:'bolts',name:'匹帛双院看晾场',x:-2736,z:-1728,
    lots:[
      ['west','mats',-58,-5,0],['gate','receiving',-1,-2.4,3],
      ['home','loft',6,8.15,2],['loom','loom',32,-5.95,0],
      ['bed','chamber',32,8.35,2],['outer','receiving',43,-.8,1],
      ['school','school',56,-10,0],['east','mats',68,-5.8,0]
    ],
    walls:[
      [-65,-8.6,-53,-8.6],[-65,-8.6,-65,-3],
      [-1,-6.5,-1,-10.8],[-1,-10.8,3,-10.8],[-4,2.08,-1,2.08],
      [-4,2.08,-4,13.8],[-4,13.8,1,13.8],[15.87,13,15.87,5.6],
      [27,12.4,37,12.4],[37,12.4,37,6],[43,-4.9,43,-8.9],[43,-8.9,48,-8.9],
      [43,3.3,43,6.7],[43,6.7,48,6.7],[48,-14.6,63,-14.6],[48,-14.6,48,-9]
    ],
    racks:[['west',-44,-4,0],['cloth',18,-4,0],['silk',22,-4,0],['reed',58,6,2]],
    lane:[[-69,0],[-58,.9,'west'],[-32,.9],[-13,-2.4],[-5,-2.4],'gate',[3,-2.4],
      [6,-.8,'home'],[20,-.8],[32,-.8,'loom','bed'],'outer',[56,-.8,'school'],
      [68,-.8,'east'],[75,.5],[91.71491815,0]]
  },
  {
    key:'elm',name:'榆阴长巷过账台',x:-2736,z:-1584,
    lots:[
      ['gate','receiving',-89,0,3],['west','mats',-67,-7.7,0],
      ['kitchen','range',-46,-5.7,0],['outer','receiving',-23,0,3],
      ['home','loft',-9,-8.4,0],['bed','chamber',-11,11,2],
      ['east','mats',15,7.6,2],['loom','loom',28,8,2]
    ],
    walls:[
      [-89,4.1,-89,11.5],[-89,11.5,-96,11.5],[-96,11.5,-96,4],
      [-72,-11.5,-61,-11.5],[-72,-11.5,-72,-5.4],
      [-23,-4.1,-23,-14],[-23,-14,4,-14],[4,-14,4,-5.5],
      [-23,4.1,-23,7.5],[-23,7.5,-16,7.5],[-16,7.5,-16,8.3],
      [10.2,11.05,20,11.05],[20,11.05,20,12.2],[20,12.2,34,12.2],[34,12.2,34,5]
    ],
    racks:[['outside',-92.6,7,2],['inner',-18,4.4,2],['cloth',36,6,2]],
    lane:[[-99,0],'gate',[-67,0,'west'],[-46,0,'kitchen'],'outer',
      [-11,0,'bed'],[-9,0,'home'],[15,0,'east'],[28,0,'loom'],[48,0],[66,0],[80,.65],[101.25291756,0]]
  },
  {
    key:'deep',name:'西北深宅过茶堂',x:-2880,z:-1152,
    lots:[
      ['gate','receiving',-25,1.25,3],['west','mats',.45,-9.4,0],
      ['loom','loom',22,-11,0],['inner','teaHall',10,16,2],
      ['home','loft',10,37.1,2],['east','chamber',23.7,26.8,3],
      ['kitchen','range',68,11,2]
    ],
    walls:[
      [-4.5,-13.4,-4.5,-4],[-4.5,-13.4,5,-13.4],[14,-16,29,-16],[29,-16,29,-4.3],
      [-6,4,-6,15],[-6,15,5.4,15],[14.6,15,18.4,15],[18.4,15,18.4,10],
      [0,27,0,43],[0,43,20.5,43],[20.5,43,20.5,32],[20.5,32,27.8,32],
      [27.8,32,27.8,22],[63,6,63,22],[63,22,74,22],[74,22,74,14]
    ],
    racks:[['reed',-2,8,1],['cloth',17,-5,0],['inner',4,24,1],['east',71,4,2]],
    lane:[[-41,0],'gate',[.45,0,'west'],[10,0,'inner'],[22,0,'loom'],[38,-1.3],[53,-1.3],
      [68,0,'kitchen'],[80,0],[100,0]],
    inner:['east','home']
  },
  {
    key:'ledger',name:'北巷货院入家塾',x:-2160,z:-3456,
    lots:[
      ['gate','receiving',-33,-2.4,3],['home','loft',-18,-6.55,0],
      ['school','school',-21,9.3,2],['west','mats',-7,9.5,2],
      ['loom','loom',5.6,-6.15,0],['east','chamber',6,7.8,2],
      ['outer','receiving',41,0,1],['stall','mats',59,-8.85,0]
    ],
    walls:[
      [-33,-6.5,-33,-12.1],[-33,-12.1,-21,-12.1],[-27.3,4,-27.3,14],
      [-27.3,14,-1,14],[-1,14,-1,5.3],[3,-11,12,-11],[12,-11,12,-5],
      [41,-4.1,41,-5.8],[41,-5.8,53,-5.8],[41,4.1,41,9],[41,9,36,9],
      [54,-12.6,65,-12.6],[54,-12.6,54,-6],[65,-12.6,65,-7]
    ],
    racks:[['mat',-13,8,1],['cloth',13,8,1],['outside',52,3,2]],
    lane:[[-42,0],[-37,-2.4],'gate',[-29,-2.4],[-27,.5],[-21,.5,'school'],[-18,.5,'home'],
      [-7,.5,'west'],[5.6,.5,'loom'],[6,.5,'east'],[20,2.4],[33,2.4],'outer',[59,0,'stall'],[79,0]]
  }
]

// The stone paving stops at the plinth. Walks continue across those floors
// but their covered runs are excluded from the length of the street.
function compile(plan){
  const {key,name,x,z}=plan,id='north-ward/'+key
  const plots=Object.fromEntries(plan.lots.map(([label,use,u,v,side])=>[label,{
    ...(northWardTypes[use]??wardCourtTypes[use]??dwellingTypes[use]),
    use,side,id:id+'/'+label,x:x+u,z:z+v
  }]))
  const racks=plan.racks.map(([label,u,v,side])=>({id:id+'/rack/'+label,x:x+u,z:z+v,side}))
  function line(kind,a,b,c,d,width){
    const values=[x+a,z+b,x+c,z+d]
    if(width)values.push(width)
    return Object.assign(values,{id:id+'/'+kind+'/'+[a,b,c,d].join('/')})
  }
  const walls=plan.walls.map(args=>line('wall',...args)),paths=[],path=[]
  const pave=(a,b,c,d,width)=>paths.push(line('lane',a,b,c,d,width))
  const look=(u,v,a,b,pitch=.12,hold=0)=>path.push([x+u,z+v,x+a,z+b,pitch,0,hold])
  function visit(label,fromU,fromV){
    const lot=plots[label],u=lot.x-x,v=lot.z-z,[c,s]=facing(lot)
    const point=(a,b)=>[u+c*a+s*b,v-s*a+c*b]
    const pose=(a,b,i,j,pitch,hold)=>look(...point(a,b),...point(i,j),pitch,hold)
    look(fromU,fromV,u,v,lot.use==='loft'?.41:.18)
    pose(0,0,2.8,-.5,-.12,.32)
    if(lot.use==='loft'){
      pose(-6,0,-6,-2.46,.11)
      pose(-6,-2.46,1,-2.46,.4)
      pose(1.15,-2.46,1,3,.11)
      pose(1.15,2.8,0,12,-.23,1)
      pose(1.15,-2.46,-6,-2.46,-.4)
      pose(-6,-2.46,-6,0,-.12)
      pose(-6,0,0,0,0)
      pose(0,0,0,8,.06)
    }
    look(fromU,fromV,u,v,.16)
  }
  function threshold(lot,sign=1){
    const [c,s]=facing(lot),reach=sign*(lot.d/2+.27)
    return [lot.x-x+s*reach,lot.z-z+c*reach]
  }
  function spur(label,u,v){
    const lot=plots[label]
    const width=lot.use==='loft'?2.7:lot.use==='chamber'?1.64:2
    pave(u,v,...threshold(lot),width)
    visit(label,u,v)
  }
  // The deep house has its own second court. Reach the wing and stair
  // from the same landing, then return through the tea hall to the lane.
  function innerCourt(u,v){
    const {inner}=plots,[wing,home]=plan.inner
    const front=threshold(inner),back=threshold(inner,-1)
    const landing=[u,plots[wing].z-z]
    pave(u,v,...front,3)
    pave(...back,...landing,2.7)
    look(...front,...landing,.2)
    look(u,inner.z-z,u+4,inner.z-z,-.09,.65)
    spur(wing,...landing)
    spur(home,...landing)
    look(...back,u,v,.05)
    look(u,v,...front,.15)
  }
  const nodes=plan.lane.map(entry=>{
    if(Array.isArray(entry)){
      const [u,v,...visits]=entry
      return {u,v,visits,reach:0}
    }
    const gate=plots[entry]
    return {u:gate.x-x,v:gate.z-z,visits:[],reach:gate.d/2+.27}
  })
  for(const [i,{u,v,visits,reach}] of nodes.entries()){
    const next=nodes[i+1]??nodes[i-1]
    if(i){
      const prev=nodes[i-1]
      // Narrow only at existing shop returns. Inside the yards the cart
      // lane keeps its full width between the two loading platforms.
      const narrow=key==='elm'&&prev.u>=48||key==='bolts'&&prev.u>=68||key==='rush'&&prev.u< -77
      pave(prev.u+prev.reach,prev.v,u-reach,v,narrow?1.86:3.52)
    }
    if(!visits.length||visits[0]==='inner')look(u,v,next.u,next.v,reach?.05:.15,reach?.24:0)
    for(const label of visits){
      if(label==='inner')innerCourt(u,v)
      else spur(label,u,v)
    }
  }
  return {id,name,lots:Object.values(plots),racks,walls,paths,walk:{id:id+'/walk',courtId:id,name,path}}
}
export const northWards=plans.map(compile)
export const northWardLots=northWards.flatMap(c=>c.lots)
export const northWardWalls=northWards.flatMap(c=>c.walls)
export const northWardPaths=northWards.flatMap(c=>c.paths)
export const northWardWalks=northWards.map(c=>c.walk)
