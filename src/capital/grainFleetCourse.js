import {waters} from './survey.js'

// The two turning pools are inside the Yongshun gates, including the
// rudder sweep. Sources and destination are existing vacant jetties.
const north=-4855,south=-2235,store=-3174.48
const cruise=1.23,ramp=10,work=36,count=7
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const path=waters.find(w=>w.name==='五丈河').path.filter(([,z])=>z<=-750)
const slopes=path.slice(1).map(([x,z],i)=>(x-path[i][0])/(z-path[i][1]))

// Ease the surveyed corners across ten metres. Leave the final few
// metres beside each landing parallel to its actual timber edge.
function centre(z){
  let i=1
  while(path[i][1]<z-5)i++
  const [x,b]=path[i],d=z-b
  return x+d*slopes[i-1]+(d> -5?(slopes[i]-slopes[i-1])*(d+5)**2/20:0)
}

const legs=[]
let period=0
function leg(from,to,action,duration=work){
  const travel=Math.abs(to-from)/cruise+ramp
  legs.push({from,to,action,start:period,end:period+travel,duration,travel})
  period+=travel+duration
}
leg(north,-4678.8,'load')
leg(-4678.8,store,'unload')
leg(store,south,'turn',16)
leg(south,-2363,'load')
leg(-2363,store,'unload')
leg(store,north,'turn',46)

// Opposing boats meet where their times along the same stretch differ
// by an integral dispatch interval. The unequal turns keep all six
// encounters away from the four bridges and the occupied landings.
const interval=period/count
const meetings=[]
for(const down of legs.slice(0,3))for(const up of legs.slice(3)){
  for(let k=1;k<count;k++){
    const z=(up.from+down.from+cruise*(up.start-down.start-k*interval))/2
    if(z>Math.max(down.from,up.to)&&z<Math.min(down.to,up.from))meetings.push(z)
  }
}
function lane(z,dir){
  // Hold parallel until the trailing blade is beyond the last pile.
  const berth=b=>smooth((28-Math.abs(z-b))/20)
  let x=centre(z)+1.91*(berth(store)-berth(dir>0?-4678.8:-2363))
  for(const b of meetings)x-=dir*1.38*smooth((18-Math.abs(z-b))/12)
  return x
}

const start=legs[1].end-52/cruise-ramp/2
export const grainRoutes=Array.from({length:count},(_,i)=>({
  id:'五丈河·递粮舟'+(i+1),offset:start+i*interval,period,north,south
}))

// Absolute time keeps the same encounter and cargo state after a cull,
// camera jump or rewind. No simulation steps are needed for distant craft.
export function grainPose(route,time){
  const t=((time+route.offset)%period+period)%period
  const leg=legs.find(l=>t<l.end+l.duration)??legs[0]
  const {from,to,action,end,duration,travel}=leg
  const dir=Math.sign(to-from),elapsed=t-leg.start
  const wait=Math.max(0,t-end),q=Math.max(0,Math.min(elapsed,travel-elapsed)/ramp)
  const distance=cruise*ramp*(q<1?q**3*(1-.5*q):q-.5)
  const z=elapsed<travel/2?from+dir*distance:to-dir*distance
  const x=lane(z,dir),dx=(lane(z+.01,dir)-lane(z-.01,dir))*50
  const turn=action==='turn'?smooth(wait/duration):0
  const yaw=Math.atan2(dir*dx,dir)-Math.PI*turn
  const wake=smooth(q)
  // Complete whole strokes on each run. The hands settle against the
  // same grip at both ends, with the blade feathering through each beat.
  const progress=(z-from)/(to-from)
  const phase=2*Math.PI*Math.round((travel-ramp)/2.38)*progress
  // Reverse the same tackle motion when collecting a consignment.
  // Transfer runs from 0 (all aboard) to 3 (all ashore).
  const run=Math.max(0,Math.min(3,(wait-3)/10))
  const transfer=action==='unload'?run:action==='load'?3-run:3
  const busy=action!=='turn'&&t>=end
  return {x,z,u:Math.sin(yaw),v:Math.cos(yaw),dir,phase,
    speed:cruise*wake*Math.hypot(1,dx),wake,transfer,
    side:action==='unload'?-dir:dir,rig:busy?smooth(Math.min(wait,duration-wait)/3):0,
    action:t>=end?action:'sail'}
}

export const grainViews=[
  {name:'彩桥下·满载',time:0,eye:[-654.4,.86,-3231],target:[-660,-.41,-3226.48]},
  {name:'西绞楼·进埠',time:38,eye:[-653.7,1.57,-3170],target:[-658,-.3,-3176]},
  {name:'东埠·起吊',time:52/cruise+ramp/2+8,eye:[-654.4,1.48,-3171],target:[-657,.19,-3174.6]},
  {name:'空舱·离埠',time:94,eye:[-654.1,1.65,-3159],target:[-659,-.42,-3166]}
]
