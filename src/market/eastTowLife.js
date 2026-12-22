import {MathUtils} from 'three'
import {eastTowSites} from '../capital/eastTowPlan.js'
import {addressKey} from '../capital/trades.js'
import {onDuty} from './housework.js'
import {exchangePhase} from './residentActions.js'

// The road starts at -2.5, the deck at -.6. Residents stand on grade,
// outside the centre spur, even while inspecting a raised or wet stage.
// Hash a fixture rather than the feet (registry mixes the latter into id).
const columns=new Map()
const column=x=>Math.floor(x/48)
function post(house,details){
  const {x,z}=details.point??details,k=column(x)
  if(!columns.has(k))columns.set(k,[])
  columns.get(k).push({house,x,z,...details})
}
function at(house,s,t,angle){
  const [x,z]=house.point(s,t)
  return {x,z,yaw:house.yaw+angle}
}
const address=(house,s)=>6*2**32+addressKey(...house.point(s,0))
function tend(house,s,t,occupation,tool,h,shift){
  // wardRoutes binds workers before counters. Start one slot later at
  // this jar rack to leave the B31 agent in the same clothes across banks.
  const id=address(house,s)+(house.x===2417?1:0),point=at(house,s,t,-Math.PI/2)
  post(house,{id,point,occupation,work:{id:tool,h,seed:id*10+shift,sign:1}})
}

// The two hands of the transaction share wardRoutes' exchange clock.
// Keep the entire pair on the same wing, with their backs off the road.
function exchange(house,s,trade,occupation,client){
  const id=address(house,s)
  const point=at(house,s-.72,-1.39,0),guest=at(house,s+.72,-1.39,Math.PI)
  if(house.kind==='sling')point.towLoad=eastTowLoad
  post(house,{id,point,guest,trade,occupation,client})
}

// Optional residentPose branch, after restore and before the vendor pose.
// Hold the same wrapped sample throughout. Present it for the buyer's reach
// at 3.28 s, then draw it back to the chest. No independent prop clock.
export function eastTowLoad(actor,job,now,resume=1){
  if(job.point?.towLoad!==eastTowLoad||!job.exchange||!actor.worker)return false
  if(actor.task||actor.reaction||actor.rejoin||actor.pushSteps||actor.danger||resume<1)return false
  const t=exchangePhase(now,job.exchange)
  const show=MathUtils.smoothstep(t,1.28,2.8)-MathUtils.smoothstep(t,4.6,5.9)
  actor.worker.carry({grip:1,lift:1-show,loaded:true},resume)
  return true
}

// A porter checks the opposite stack, stops to look on the riverward leg
// and gives way using the normal visitor clock. Both turns stay on land.
function inspect(house,a,b,occupation,fixture){
  const mid=(a+b)/2,[x,z]=house.point(mid,-1.57),id=address(house,mid)
  const frame={x,z,axis:house.axis,bearing:-house.yaw}
  const route=['x',x+a-mid,x+b-mid,z,.22,1,.86+.017*(id%12),frame]
  const pitches=[[...house.point(fixture,.16),0,id%11]]
  post(house,{x,z,id,route,pitches,occupation})
}

for(const house of eastTowSites){
  if(!house.width)continue
  const side=house.x%2?1:-1
  switch(house.kind){
    case 'lines':
      exchange(house,side*2.56,'缆行','收缆人','交缆船工')
      break
    case 'sling':
      exchange(house,3.58,'水脚行','验包人','托运货商')
      inspect(house,-6.68,-2.2,'查索船工',-5.28)
      break
    case 'rest':
      tend(house,side*2.56,-1.06,'整担纤夫',0,1.47,1)
      break
    // B27 and B29 already occupy both low-detail handwork slots here.
    // Use the free counter roles at the tub and first row of sealed jars.
    case 'draw':
      if(house.x===1989)exchange(house,2.56,'水铺','供水人','取水船工')
      else tend(house,-2.39,-1.37,'桔槔水夫',1,1.43,4)
      break
    case 'jars':
      if(house.x===1969)exchange(house,3.03,'瓮行','验封人','运瓮船工')
      else tend(house,side*3.03,-1.36,'净瓮工',1,.87,5)
      break
    case 'poles':
      tend(house,4.78,-1.08,'理篙船工',0,1.43,6)
      inspect(house,-5.39,-2.2,'点篙脚夫',-3.51)
      break
  }
}

function open(row,time,wet,season){
  const kind=row.house.kind
  if(wet>.2&&kind!=='rest'&&kind!=='lines')return false
  if(kind==='draw'&&season==='winter')return false
  if(row.work)return onDuty(row.work,time,wet)
  if(row.route)return time===1||time===0&&season!=='winter'
  return time!==2||kind==='lines'||season==='summer'
}

// Append these distance-ordered candidates AFTER the ordinary district
// rows so a newly visible quay cannot take a workshop's last adult slot.
export function eastTowLife(p,low,time,wet,season='autumn'){
  const rows=[]
  if(time===3||wet>=.7||p.x<1500||p.x>3240)return rows
  const range=low?24:39
  for(let i=column(p.x-range);i<=column(p.x+range);i++){
    const local=columns.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d<=range*range&&open(row,time,wet,season))rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r)
}
