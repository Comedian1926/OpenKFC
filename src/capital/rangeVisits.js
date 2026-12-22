import {facing} from './bearing.js'
import {roofs} from './compounds.js'
import {homeRanges} from './homeRanges.js'
import {homeRangeWalk} from './homeRangesWalk.js'
import {shopRanges} from './shopRangesPlan.js'
import {shopRangeWalk} from './shopRangesWalk.js'

// Only R39 has rear courts. Keep their surveyed dimensions here so opening
// the walk menu never has to generate the five pages or retain their lots.
const courts=new Map([
  [-249782,{plot:{offset:-.3121,depth:8.1941,range:20},service:{sign:-1}}],
  [-253535,{plot:{offset:-2.2049,depth:8.1173,range:14,wing:true},service:{sign:-1}}],
  [-257349,{plot:{offset:1.4832,depth:5.4069,range:21}}]
])
const gap=([x,z],[a,b])=>Math.hypot(x-a,z-b)

function shopVisit(lot,plan){
  const path=shopRangeWalk(lot),turn=path.length>>1
  const [c,s]=facing(lot),[x,z]=path[turn]
  // Pause facing the merchandise, the far room or the street below.
  function look(u,v,pitch,wait=1.25){
    path[turn]=[x,z,x+c*u+s*v,z-s*u+c*v,pitch,0,wait]
  }
  if(plan.loft){
    // Look ahead from the silk shops, back along the row from tea and lodging.
    look(plan.trade==='花絹'?7:-7,12,-.36,2)
    for(let i=1;i<=3;i++){
      path[turn-i][4]=.28
      path[turn+i][4]=-.32
    }
  }else if(lot.plot?.wing)look(-2.5,-1,-.2)
  else if(plan.through)look(0,-3,-.16)
  else look(-1.3,1.9,-.29)
  // Leave double-fronted shops by the other door. Join its return at
  // the foot of the stairs, or on the rear-door axis in the bamboo shop.
  if(plan.doors.length>1){
    const side=shopRangeWalk(lot,1)
    const exit=side.slice((side.length>>1)+(plan.through?1:0))
    let join=turn+1
    for(let i=join+1;i<path.length;i++)if(gap(path[i],exit[0])<gap(path[join],exit[0]))join=i
    path[join][2]=exit[0][0]
    path[join][3]=exit[0][1]
    path.splice(join+1,path.length,...exit)
  }
  // The two approach marks for centred doors are only a centimetre apart.
  return path.filter((p,i)=>!path[i+1]||gap(p,path[i+1])>.1)
}

function visit(key,name,budget,plans,side,bearing=0){
  const axis=[Math.cos(bearing),Math.sin(bearing)],path=[]
  for(const plan of plans){
    const {x,z,type,trade}=plan
    const lot={x:x/100,z:z/100,type,side,axis,roof:roofs[type],trade,
      group:trade?'street':'terrace',rearAccess:plan.through,...courts.get(x)}
    const steps=trade?shopVisit(lot,plan):homeRangeWalk(lot)
    if(path.length){
      // Look down the street until the last three metres before turning in.
      const last=path.at(-1),[a,b]=steps[0],dx=a-last[0],dz=b-last[1]
      const k=3/Math.hypot(dx,dz)
      last[2]=a;last[3]=b;last[4]=.04
      path.push([a-k*dx,b-k*dz,a+k*dx,b+k*dz,.04,0,0])
    }
    path.push(...steps.map(([x,z,a,b,pitch,,wait=0])=>[x,z,a,b,pitch,0,wait]))
  }
  return {id:'range/'+key,name,district:'里坊与宅院',path,budget}
}

const west=shopRanges.slice(13).concat(homeRanges.slice(5)).sort((a,b)=>b.x-a.x)
export const rangeVisits=[
  visit('inn','内城五铺·穿花果行到茶坊客店',105,shopRanges.slice(0,5),1),
  visit('gallery','东北横街·访香药铺登四处挑廊',180,shopRanges.slice(5,13),0),
  visit('court','西街六铺三宅·穿后院访藏书楼',255,west,2,-.08125514),
  visit('lane','北斜巷五户·过灶间访书斋织户',90,homeRanges.slice(0,5),1,-.12817388)
]
