import {crossing} from './westFerry.js'
import {waters,portals} from './survey.js'
import {rainbow} from './bridgeMarket.js'

// One lane downriver. Round each mitre with a quadratic using symmetric
// tangent points. Store arc length on a sub-metre polyline so a turn
// through the north-south reach has the same speed as a straight.
const axis=waters.find(w=>w.name==='汴河').path
const path=[],arc=[]
const smooth=f=>f<=0?0:f>=1?1:f*f*(3-2*f)
// The two lower crossings either side of Zhou Bridge carry bracing
// below their parapets. Return towards the crown before each crossing.
export function transitBias(x){
  const approach=smooth((Math.abs(Math.abs(x)-82)-11)/24)
  return smooth((214-Math.abs(x))/74)*(.34+1.66*approach)-
    smooth((360-Math.abs(x-rainbow.x))/109)*1.23
}
function push(x,z){
  const bias=transitBias(x)
  const p=path.at(-1)
  const ds=p?Math.hypot(x-p[0],z+bias-p[1]):0
  if(p&&ds<1e-6)return
  path.push([x,z+bias])
  arc.push((arc.at(-1)??0)+ds)
}
function line(x,z){
  const p=path.at(-1)
  if(!p)return push(x,z)
  const u=p[0]
  // Sample the bias between the bridge approaches as well as at bends.
  const a=axisZ
  const n=Math.max(1,Math.ceil(Math.hypot(x-u,z-a)/(Math.abs(x)<250?.5:4)))
  for(let j=1;j<=n;j++)push(u+(x-u)*j/n,a+(z-a)*j/n)
}
let axisZ=axis[0][1]
push(...axis[0])
for(let i=1;i<axis.length-1;i++){
  const [x,z]=axis[i],[a,b]=axis[i-1],[c,d]=axis[i+1]
  const l=Math.hypot(x-a,z-b),r=Math.hypot(c-x,d-z),t=Math.min(12,.44*l,.44*r)
  const u=(a-x)*t/l,v=(b-z)*t/l,p=(c-x)*t/r,q=(d-z)*t/r
  line(x+u,z+v)
  const count=Math.ceil(4*t)
  for(let j=1;j<=count;j++){
    const k=j/count
    push(x+(1-k)**2*u+k*k*p,z+(1-k)**2*v+k*k*q)
  }
  axisZ=z+q
}
line(...axis.at(-1))
export const transitLength=arc.at(-1)
export const atX=x=>{
  const j=path.findIndex(p=>p[0]>=x),a=path[j-1][0],b=path[j][0]
  return arc[j-1]+(x-a)*(arc[j]-arc[j-1])/(b-a)
}
function point(s){
  let l=0,r=arc.length-1
  while(r-l>1){
    const m=(r+l)>>1
    if(arc[m]<=s)l=m
    else r=m
  }
  const [x,z]=path[l],[a,b]=path[r],t=(s-arc[l])/(arc[r]-arc[l])
  return [x+(a-x)*t,z+(b-z)*t]
}
export function transitPose(s){
  const [x,z]=point(s),[a,b]=point(s-2.7),[c,d]=point(s+2.7)
  const r=Math.hypot(c-a,d-b)
  return {x,z,u:(c-a)/r,v:(d-b)/r}
}
const east=portals.find(p=>p.name==='东水门')
export const gateStation=atX(east.x)
const westStation=atX(crossing.x)
const first=atX(-13),second=atX(rainbow.x-2)
// Stagger the flotillas, retaining the two original starting places.
export const departures=[]
for(const [a,b,count] of [[first,second,16],[second,first+transitLength,24]]){
  for(let i=0;i<count;i++){
    const s=a+(b-a)*i/count+(i?Math.sin(i*2.34)*43:0)
    departures.push(s%transitLength)
  }
}

// The grating cannot close through a hull. At curfew, finish clearing
// the moving leaf and coast to rest. Restart from the same chainage.
export function schedule(){
  let night=false,previous=0,run=0,speed=1.2
  function occupied(){
    return departures.some(a=>Math.abs((a+run)%transitLength-gateStation)<11)
  }
  // A westbound passenger crossing needs a clear lane for one complete
  // crossing. At curfew the last approaching hull must clear both ports.
  function westClear(before=20){
    return !departures.some(a=>{
      const gap=(a+run)%transitLength-westStation
      return gap> -before&&gap<10.5
    })
  }
  return {
    westClear,
    setHour(phase){night=phase===3},
    advance(time,crossingActive=false,passage){
      if(time<previous){run=1.2*time;speed=1.2}
      const dt=Math.max(0,time-previous)
      previous=time
      // While a menu is open the boat controller pauses. Hold the convoy
      // at its upstream clearance if a player pauses in mid-channel.
      if(crossingActive&&!westClear(11.5)||passage?.holdTraffic(run,dt))return {run,speed:0,passing:occupied()||night&&speed>0}
      const cruise=!night||occupied()||!westClear()||passage?.clearLane(run)
      const target=cruise?1.2:0
      const next=speed+Math.max(-dt*.3,Math.min(dt*.3,target-speed))
      const ramp=Math.abs(next-speed)/.3
      run=(run+next*dt+(speed-next)*ramp*.5)%transitLength
      speed=next
      return {run,speed,passing:occupied()||night&&speed>0}
    }
  }
}
