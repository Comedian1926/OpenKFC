import {atX,transitPose} from './bianCourse.js'

// The course continues off the map for traffic, but both ends of the
// film stay inside the playable bounds. The chapter list only sets the
// point of entry. Motion and sight lines continue across each handoff.
const start=atX(-4900),end=atX(4900)
export const voyageSections=[
  ['汴河全程',-4900],['金明池与西水门',-4310],['上水门',-1620],
  ['金梁桥至州桥',-273],['下土桥与东埠桥',135],['下水门',1380],
  ['东水门',3140],['虹桥两岸',4260]
].map(([name,x])=>({name,station:atX(x)}))

// Optical height, look azimuth relative to the tangent, down angle.
// Approach the bridges on the unoccupied side. Pass above the eastern
// water gate to clear both positions of its hinged night grating.
const keys=[
  [-4900,18,0,-.21],[-4530,6,.17,-.11],[-4330,14,.28,-.19],
  [-4230,21,.61,-.26],[-4150,23,1.02,-.32],[-4035,17,.83,-.27],
  [-3920,14,.7,-.24],[-3780,8,.06,-.16],[-3710,2.3,0,-.032],
  [-3676,1.46,0,.027],[-3632,1.46,0,.01],[-3490,15,-.25,-.235],
  [-2870,7,.31,-.14],[-2390,29,-.27,-.29],[-1810,5,.23,-.083],
  [-1600,9,0,-.14],[-1533,1.42,0,.012],[-1483,1.42,0,.018],
  [-1410,6,.27,-.14],[-1180,19,.19,-.231],[-770,4,-.17,-.09],
  [-460,14,.25,-.22],[-290,8,.16,-.16],[-215,.61,0,.021],[-180,.61,0,0],
  [-143,2.95,.05,-.052],[-120,1.47,0,.042],[-98,.53,0,.026],
  [-66,.53,0,.037],[-26,.47,.109,.092],[15,.51,-.12,.072],
  [54,.58,-.12,.058],[98,.51,0,.01],[140,3.54,.05,-.07],
  [178,.68,0,.026],[208,.68,0,.02],[224,9,.26,-.18],[270,6.5,.06,-.13],
  [302,.81,0,.012],[332,.81,0,.054],[416,12,.2,-.21],
  [818,4,-.25,-.11],[1210,16,.4,-.242],[1430,4,0,-.05],
  [1476,1.3,0,.014],[1524,1.3,0,.04],[1592,11,-.26,-.17],
  [2170,5,.08,-.098],[2660,26,.37,-.31],[3020,8,-.11,-.147],
  [3180,12,0,-.143],[3275,41,-.12,-.49],[3322,41,.12,-.44],
  [3470,8,0,-.16],[3930,15,-.21,-.24],[4260,5,.1,-.08],
  [4370,15,.12,-.19],[4420,13,.04,-.17],[4450,7,.06,-.09],
  [4476,.87,.052,.045],[4504,.87,-.04,.053],[4546,12,-.42,-.26],
  [4630,20,-.79,-.29],[4700,16,-.22,-.18],[4900,6,0,-.09]
].map(([x,...values])=>[atX(x),...values])

const smooth=k=>(k=Math.max(0,Math.min(1,k)),k*k*(3-2*k))
export function voyagePose(s){
  const i=Math.max(1,keys.findIndex(k=>k[0]>=Math.min(s,end)))
  const a=keys[i-1],b=keys[i],f=smooth((s-a[0])/(b[0]-a[0]))
  const mix=j=>a[j]+(b[j]-a[j])*f
  const centre=transitPose(s)
  const right=transitPose(s+14),left=transitPose(s-6)
  const offset=-3.53-.74*smooth((116-Math.abs(centre.x))/48)
  const x=centre.x-offset*centre.v,z=centre.z+offset*centre.u
  const yaw=Math.atan2(right.x-left.x,left.z-right.z)+mix(2)
  const turn=centre.u*right.v-centre.v*right.u
  return {x,z,y:mix(1),yaw,pitch:mix(3),zoom:1.04,roll:-turn*.026}
}

// A distance table slows at the city and bridge approaches. Sampling
// by absolute film time keeps the camera on course on long frames.
const timeline=[0],step=2
for(let s=start;s<end;s+=step){
  const {x}=transitPose(s)
  const slow=Math.max(smooth((520-Math.abs(x))/255),smooth((273-Math.abs(x-4490))/131),
    smooth((430-Math.abs(x+4080))/205),...[-3658,-1500,1500,3291].map(a=>smooth((180-Math.abs(x-a))/136)))
  timeline.push(timeline.at(-1)+Math.min(step,end-s)/(13-8.7*slow))
}
for(const part of voyageSections){
  const f=(part.station-start)/step,i=Math.floor(f)
  part.time=timeline[i]+(timeline[i+1]-timeline[i])*(f-i)
  part.duration=timeline.at(-1)-part.time
}
export function voyageAt(time){
  let l=0,r=timeline.length-1
  while(r-l>1){
    const m=(l+r)>>1
    if(timeline[m]<=time)l=m
    else r=m
  }
  const k=smoothTime(time,timeline[l],timeline[r])
  const a=start+l*step
  return voyagePose(a+Math.min(step,end-a)*k)
}
function smoothTime(t,a,b){return Math.min(1,Math.max(0,(t-a)/(b-a)))}
