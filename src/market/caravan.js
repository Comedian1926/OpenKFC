import * as T from 'three'
import {fitEquine} from './equine.js'

const {sin,cos,PI,abs}=Math
const west=16,east=58,straight=east-west,turn=4.65,half=straight+turn
const middle=-18.93
// Integrate the two ends of the axle path once. Ramp the steering in and
// out so the hitch doesn't jerk sideways at the ends of the straight.
const arc=[new T.Vector2()],N=180
function steer(u){
  const ramp=.19
  if(u>1-ramp)return PI-steer(1-u)
  return PI*(u<ramp?u*u/(2*ramp):u-ramp/2)/(1-ramp)
}
for(let i=0;i<N;i++){
  const a=steer((i+.5)/N)
  arc.push(arc[i].clone().addScaledVector(new T.Vector2(cos(a),-sin(a)),turn/N))
}
const radius=-arc[N].y/2
export function axle(distance){
  const d=distance%(2*half),s=d<half?1:-1,l=d%half
  const u=Math.max(0,l-straight)/turn
  const i=Math.min(N-1,Math.floor(u*N)),p=arc[i].clone().lerp(arc[i+1],u*N-i)
  return {x:(s===1?west:east)+s*(Math.min(straight,l)+p.x),z:middle+s*(radius+p.y),
    yaw:(s===1?.5:1.5)*PI+steer(u),u}
}

// Recover independent wheels from the two merged GLBs. Share the vertex
// buffers, but index the spokes, hubs and rims separately for each side.
function wheels(root,big,hub,at){
  const body=root.children[0].children[big?2:0],g=body.geometry,p=g.attributes.position
  const sets=[[],[],[]],idx=g.index?.array
  for(let i=0;i<(idx?.length??p.count);i+=3){
    const a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,c=idx?idx[i+2]:i+2
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3
    const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3
    // Retract the parking props, including their bottom faces.
    if(big?abs(z-1.26)<.057&&y<.716&&abs(abs(x)-.53)<.044:
      abs(z-.175)<.026&&y<.61&&abs(abs(x)-.4)<.026)continue
    const wheel=abs(x)>(big?.705:.528)
    sets[wheel?(x>0?1:2):0].push(a,b,c)
  }
  if(big)for(let i=0;i<p.count;i++)if(p.getZ(i)>2.71)p.setZ(i,2.71)
  g.setIndex(sets[0])
  return sets.slice(1).map((indices,i)=>{
    const geo=new T.BufferGeometry()
    for(const [key,attr] of Object.entries(g.attributes))geo.setAttribute(key,attr)
    geo.setIndex(indices)
    const mesh=new T.Mesh(geo,body.material),pivot=new T.Group()
    pivot.name=i?'wheel-left':'wheel-right'
    pivot.position.set(0,hub,at);mesh.position.copy(pivot.position).negate()
    mesh.castShadow=mesh.receiveShadow=true
    pivot.add(mesh);body.parent.add(pivot)
    return pivot
  })
}

const teams=[
  {animal:'draft-horse',vehicle:'covered-freight-wagon',start:21.37,hitch:2.94,at:-.105,hub:.615,span:.778},
  {animal:'donkey',vehicle:'laden-wooden-handcart',start:10.27,hitch:2.06,at:-.575,hub:.487,span:.577},
  {animal:'mule',start:4.13,hitch:0}
]
export const mobile=new Set(teams.flatMap(t=>[t.animal,t.vehicle]).filter(Boolean))
function collider(w,d,h){
  return {x:0,z:0,w,d,h,min:0,axis:[1,0]}
}
function move(box,x,z,yaw){
  box.x=x;box.z=z;box.axis[0]=cos(yaw);box.axis[1]=-sin(yaw)
}
function hitchStraps(cart,big){
  const leather=new T.MeshStandardMaterial({color:0x502c1c,roughness:.89})
  for(const s of [-1,1]){
    const a=big?new T.Vector3(.53*s,.69,2.55):new T.Vector3(.287*s,.87,1.06)
    const b=big?new T.Vector3(.32*s,1.235,2.57):new T.Vector3(.24*s,.99,1.36)
    const v=b.clone().sub(a)
    const strap=new T.Mesh(new T.BoxGeometry(.042,v.length(),.058),leather)
    strap.position.lerpVectors(a,b,.5)
    strap.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
    strap.castShadow=true;cart.add(strap)
  }
}
function team(spec,library,shade){
  const solids=[]
  const {animal,vehicle,start,hitch,at,hub,span}=spec
  const big=animal==='draft-horse',beast=library.get(animal).scene,cart=library.get(vehicle)?.scene
  const pose=fitEquine(beast,animal,start,shade)
  const body=collider(big?.42:.49,big?1.11:cart?.77:.91,big?2.04:cart?1.48:1.74)
  solids.push(body)
  const platform=big?collider(.86,1.44,2.1):collider(.65,.72,.98)
  const shafts=collider(big?.58:.4,big?.74:.52,.94)
  const bodyWidth=body.w,shaftWidth=shafts.w
  let pair
  if(cart){
    pair=wheels(cart,big,hub,at)
    hitchStraps(cart,big)
    solids.push(platform,shafts)
  }
  if(cart)for(const sign of [-1,1])shade(sign*span,at,.37,.79,cart)
  // Never leave an imprint in the cached directional maps. The contact
  // patches travel with the rig and the screen-space pass adds fine shadows.
  for(const root of [beast,cart])root?.traverse(o=>{o.castShadow=false})
  let footsteps=0,prevYaw=PI/2
  function place(total,step){
    const {x,z,yaw,u}=axle(start+total),dx=sin(yaw),dz=cos(yaw)
    const angle=yaw+Math.min(.56,Math.atan(hitch*PI/(turn*.81)*Math.min(1,u/.19,(1-u)/.19)))
    move(body,x+hitch*dx,z+hitch*dz,angle)
    if(cart){
      // Keep pedestrians outside the following wheels while passing a
      // narrower animal or drawbar. Use the articulated widths on bends.
      body.w=u===0?platform.w:bodyWidth
      shafts.w=u===0?platform.w:shaftWidth
      move(platform,x+(big?.105:.07)*dx,z+(big?.105:.07)*dz,yaw)
      const reach=big?2.15:1.22
      move(shafts,x+reach*dx,z+reach*dz,yaw)
    }
    if(step===undefined)return
    footsteps+=Math.hypot(body.x-beast.position.x,body.z-beast.position.z)
    beast.position.set(body.x,0,body.z);beast.rotation.y=angle
    if(cart){
      cart.position.set(x-at*dx,0,z-at*dz);cart.rotation.y=yaw
      const delta=yaw-prevYaw
      const turnAngle=Math.atan2(sin(delta),cos(delta))
      for(let i=0;i<2;i++)pair[i].rotation.x+=(step+(i?1:-1)*span*turnAngle)/hub
      prevYaw=yaw
    }
  }
  place(0,0);footsteps=0
  let progress=start,speed=0,pace=0
  function nearPlayer(p,ahead,margin){
    place(progress-start+ahead)
    // On a straight, a walker can already be resting against the side of
    // the moving box. Extra lateral braking clearance deadlocks both actors.
    // Keep the forward buffer and full swing clearance during either bend.
    const straightRun=progress%half+ahead<=straight
    return solids.some(o=>{
      if(p.y>o.h+.08)return false
      const x=p.x-o.x,z=p.z-o.z,[a,b]=o.axis
      return abs(x*a+z*b)<=o.w+(straightRun?.24:margin)&&abs(z*a-x*b)<o.d+margin
    })
  }
  return {solids,get progress(){return progress},
    advance(t,dt,player,gap,wind){
      const d=progress%half
      const cruise=big?1.19:cart?1.24:1.30
      const free=.47+(cruise-.47)*T.MathUtils.smoothstep(Math.min(d,straight-d),0,2.4)
      const clearance=gap-(big?8:cart?7.1:5.5)
      let target=Math.min(free,Math.max(0,clearance*.58))
      // Probe the entire swept hitch, not just the animal's nose.
      const nearby=player&&player.y<2.2&&abs(player.z-middle)<6
      if(nearby)for(const ahead of [.12,.38,.76]){
        if(nearPlayer(player,ahead,.37)){target=Math.min(target,Math.max(0,ahead-.19));break}
      }
      speed=T.MathUtils.clamp(target,speed-dt*1.9,speed+dt*.91)
      let step=Math.min(dt*speed,Math.max(0,clearance))
      if(nearby&&nearPlayer(player,step,.29))speed=step=0
      const before=footsteps
      progress+=step
      place(progress-start,step)
      if(dt>0)pace=(footsteps-before)/dt
      pose(t,footsteps,pace,wind)
    }}
}

export function caravan(library,shade){
  const crew=teams.map(spec=>team(spec,library,shade))
  const resting=['brown-horse','saddled-riding-horse'].map((id,i)=>fitEquine(library.get(id).scene,id,i*3.23))
  let last=0
  return {solids:crew.flatMap(c=>c.solids),update(t,player,wind){
    const dt=T.MathUtils.clamp(t-last,0,.1);last=t
    // Read all gaps before advancing so waiting for a pedestrian propagates
    // down the line without freezing animals on the other bank-side lane.
    const pos=crew.map(c=>c.progress)
    for(let i=0;i<crew.length;i++){
      const next=i?pos[i-1]:pos.at(-1)+2*half
      crew[i].advance(t,dt,player,next-pos[i],wind)
    }
    for(const pose of resting)pose(t,0,0,wind)
  }}
}
