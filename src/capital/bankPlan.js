import {crossing,ferryBasin} from './westFerry.js'
import families from '../animals/addresses.json' with {type:'json'}
import {inMoat} from './moatPlan.js'
import {waterAnchor} from '../swimWake.js'
import {nearbyRoads} from './course.js'
import {rainbow,decks,landing,quayConflict,bankWork} from './bridgeMarket.js'
import {waters,contains,circuit,distance,nearWater,lake} from './plan.js'
import {addressKey} from './trades.js'
import {rng} from '../craft.js'

// Follow each polygon in winding order. The wet side is always (-v,u).
// Leave masonry at gates,  section joins and the lake approach.
const walls=circuit.map((p,i)=>[...p,...circuit[(i+1)%4]])
const runs=[],byEdge=new Map()
const depth=1.32
function rural(x,z,margin=10){
  return !contains(circuit,x,z)&&walls.every(l=>distance(x,z,l)>36)&&
    Math.hypot(x-lake.x,z-lake.z)>64&&nearbyRoads(x,z).every(l=>{
      const pad=l[4]/2+margin
      return x<Math.min(l[0],l[2])-pad||x>Math.max(l[0],l[2])+pad||
        z<Math.min(l[1],l[3])-pad||z>Math.max(l[1],l[3])+pad||distance(x,z,l)>pad
    })
}
export function pointAt(run,s,d=0){
  return [run.x+run.u*s-run.v*d,run.z+run.v*s+run.u*d]
}
function shore(a,b,w){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=Math.hypot(dx,dz)
  // The spline sampler emits a station every 40–70 m in a bend. These
  // shorter edges carry their own alluvial shelves and planting islands.
  if(len<27)return
  const bend=len<100
  const u=dx/len,v=dz/len,n=Math.ceil(len/2),step=len/n
  const edge={x,z,u,v,len},parts=[]
  let start=0,wet=0
  function finish(end){
    if(end<=start)return
    const length=(end-start)*step,[px,pz]=pointAt(edge,start*step)
    if(!wet||length<18){parts.push({x:px,z:pz,u,v,length});return}
    const rand=rng(addressKey(px,pz)),phase=rand()*6.28,width=[]
    for(let i=start;i<=end;i++){
      const s=i*step
      const bar=.49+.27*Math.sin(s*.043+phase)+.16*Math.cos(s*.127+2*phase)+.08*Math.sin(s*.48+phase)
      const taper=bend?Math.min(1,(i-start)*step/(3+phase),(end-i)*step/(9-phase)):
        Math.min(1,(i-start)*step/9,(end-i)*step/9)
      // Keep the navigation lane and the narrower side-channel flight
      // corridor open. A steeper outer bend has a thinner beach.
      const cut=bend?Math.min(w*.52,(.84+bar*w*.51+.35*rand())*(.93+.24*Math.sin(phase))):
        1.13+bar*w*.57+.35*rand()
      // Between towing road and channel only the waterside toe can
      // widen. Keep the existing road lip, tow lane and passing places.
      width.push(.14+taper*(wet===2?Math.min(3.81,cut*.72):cut))
    }
    const run={x:px,z:pz,u,v,length,step,width,bend,road:wet===2,halfWidth:w}
    runs.push(run)
    parts.push(run)
  }
  for(let i=0;i<n;i++){
    const [a,b]=pointAt(edge,(i+.5)*step)
    const clear=bend?i>0&&i<n-1&&!inMoat(a,b,2)&&
      !(a> -4340&&a< -3730&&b> -83&&b<25):i>1&&i<n-2
    const next=!clear?0:rural(a,b)?1:
      a< -4380&&b> -140&&b< -25&&rural(a,b,2.75)?2:0
    if(next!==wet){finish(i);wet=next;start=i}
  }
  finish(n)
  if(parts.some(p=>p.width))byEdge.set(a,parts)
}
for(const {polygon,sections,w} of waters){
  for(let i=0;i<polygon.length-1;i++)if(i!==sections.length-1)
    shore(polygon[i],polygon[i+1],w)
}
export const banks=runs
// Water queries run in the controller's substeps. A coarse index keeps
// their cost local even at confluences. Account for both diagonal toes.
const bankCells=new Map(),cell=(i,j)=>i*1024+j
for(const run of runs){
  const [a,b]=pointAt(run,run.length)
  for(let i=Math.floor((Math.min(run.x,a)-11)/64);i<=Math.floor((Math.max(run.x,a)+11)/64);i++)
    for(let j=Math.floor((Math.min(run.z,b)-11)/64);j<=Math.floor((Math.max(run.z,b)+11)/64);j++){
      const id=cell(i,j)
      if(!bankCells.has(id))bankCells.set(id,[])
      bankCells.get(id).push(run)
    }
}
export const bankParts=a=>byEdge.get(a)

// Retain the water pockets occupied before the short reaches were graded.
// Project the whole activity rectangle onto the bank, including both ends
// of the sampled triangle and a gently widening toe on either side.
const waterlife=new Set(['domestic-duck','domestic-goose','barn-swallow','lesser-glow-worm'])
for(const [type,x,z] of families){
  if(!waterlife.has(type))continue
  const radius=type==='barn-swallow'?6:2,across=Math.min(3,radius)
  const candidates=bankCells.get(cell(Math.floor(x/64),Math.floor(z/64)))
  if(!candidates)continue
  for(const run of candidates){
    if(!run.bend&&!run.road)continue
    const {u,v,step,width}=run
    const reach=Math.abs(u)*radius+Math.abs(v)*across
    const side=Math.abs(v)*radius+Math.abs(u)*across
    const s=(x-run.x)*u+(z-run.z)*v,d=(z-run.z)*u-(x-run.x)*v
    if(d< -side||d>side+9||s< -reach-10||s>run.length+reach+10)continue
    const maxToe=Math.max(.14,(d-side-.07)*depth/1.06)
    for(let i=0;i<width.length;i++){
      const gap=Math.max(0,Math.abs(s-i*step)-reach-step)
      width[i]=Math.min(width[i],maxToe+.57*gap)
    }
  }
}

// Barycentric depth on the same diagonal as the rendered triangles.
export function slopeHeight(run,s,d){
  const f=s/run.step,i=Math.min(run.width.length-2,Math.floor(f))
  const a=run.width[i],b=run.width[i+1],split=1-(f-i)
  const h=d<a*split?d/a:split+(d-a*split)/b
  return Math.max(-1.06,-depth*h)
}
export function bankHeight(x,z){
  let height=waterAnchor // Both banks can fall within the query radius of a narrow channel.
  const candidates=bankCells.get(cell(Math.floor(x/64),Math.floor(z/64)))
  if(!candidates)return height
  for(const run of candidates){
    const dx=x-run.x,dz=z-run.z,d=dz*run.u-dx*run.v
    if(d<0||d>11)continue
    const s=dx*run.u+dz*run.v
    if(s>=0&&s<=run.length)height=Math.max(height,slopeHeight(run,s,d))
  }
  return height
}

export const belts=[]
for(const run of runs){
  const rand=rng(addressKey(run.z,run.x))
  let next=0
  for(let j=0;j<run.width.length-1;j+=32){
    const end=Math.min(run.width.length-1,j+32),[x,z]=pointAt(run,(j+end)*run.step*.5)
    const belt={x,z,trees:[],clumps:[],run,j,end}
    belts.push(belt)
    for(let i=j;i<end;i++){
      const s=i*run.step
      if(s<5||run.length-s<5)continue
      const patch=Math.sin(s*.089+run.z)+.6*Math.cos(s*.237+run.x)
      if(s>=next&&patch>-.64){
        const setback=1.18+rand()*2.64
        const [a,b]=pointAt(run,s,-setback)
        if(!nearWater(a,b)&&rural(a,b)&&(!run.bend||!inMoat(a,b,2))){
          belt.trees.push({x:a,z:b,type:-1,setback,scale:.61+.54*rand()})
          next=s+4.2+rand()*6
        }
      }
      for(let k=0;k<3;k++){
        const t=s+rand()*run.step,d=run.width[i]*(.16+rand()*.52)
        const [a,b]=pointAt(run,t,d),y=slopeHeight(run,t,d)
        if(y<-.98)continue
        const reed=patch+rand()*.93>.32
        if(!reed&&rand()<.49)continue
        belt.clumps.push({x:a,z:b,y,reed,scale:.57+rand()*.75,angle:rand()*6.28})
      }
    }
  }
}
// Cut a berth into the silt shelf under each dock. Do this after the
// vegetation pass so the same RNG sequence supplies neighbouring belts.
function dredged(x,z){
  if(ferryBasin(x,z))return true
  const u=x-rainbow.x,v=z-rainbow.z
  return Math.abs(u)<144&&Math.abs(v)<24&&decks.some(p=>
    Math.sign(v)===Math.sign(p.z)&&Math.abs(u-p.x)<p.w/2+4.8)
}
for(const run of runs){
  for(let i=0;i<run.width.length;i++){
    const [x,z]=pointAt(run,i*run.step)
    if(dredged(x,z))run.width[i]=Math.min(.42,run.width[i])
  }
}
// Apply exclusions after the random sequence. Removing one tree must not
// shift a whole bank of willows or move the roots baked into other pages.
for(const belt of belts){
  const west=Math.hypot(belt.x-crossing.x,belt.z-crossing.z)<84
  if(!west&&Math.hypot(belt.x-rainbow.x,belt.z-rainbow.z)>215)continue
  belt.trees=belt.trees.filter(a=>!quayConflict(a.x,a.z)&&!ferryBasin(a.x,a.z))
  belt.clumps=belt.clumps.filter(a=>!landing(a.x,a.z)&&!bankWork(a.x,a.z)&&!dredged(a.x,a.z)&&Math.abs(bankHeight(a.x,a.z)-a.y)<1e-6)
}
export {depth}

// Horizontal projection from the surveyed top edge to the mean waterline.
// Invert the same two triangles as slopeHeight, including the dredged bays.
// For stone edges there is no beach between the coping and the current.
export function bankInset(parts,s){
  if(!parts)return 0
  for(const run of parts){
    if(s>run.length){s-=run.length;continue}
    if(!run.width)return 0
    const k=Math.max(0,s/run.step),i=Math.min(run.width.length-2,Math.floor(k))
    const split=1-(k-i),t=(-waterAnchor+.03-.032)/depth
    return run.width[i]*Math.min(t,split)+run.width[i+1]*Math.max(0,t-split)
  }
  return 0
}
