import {sweptContact} from '../simulation/spatial.js'
import {Vector3,MathUtils} from 'three'
import {datum} from '../capital/relief.js'

const up=new Vector3(0,1,0)

// Use the actual controller displacement, including braking and strafing.
// The camera heading can be different from the player's direction of travel.
export function contactPath(start,end,dt,ride){
  if(!start||dt<=0||dt>.2||ride&&ride.mode!=='riding')return null
  const dx=end.x-start.x,dz=end.z-start.z
  const distance=Math.hypot(dx,dz),speed=distance/dt
  if(speed<.45||speed>(ride?15:10))return null
  const x=dx/distance,z=dz/distance
  const y=start.y+datum(start.x,start.z),dy=end.y+datum(end.x,end.z)-y
  if(Math.abs(dy)>.55+distance*.5)return null
  // Cover the horse's chest ahead of the rider, not just the saddle.
  const reach=distance+(ride?.45:0)
  const radius=ride?.64:.57
  return {x:start.x,y,z:start.z,dt,dx:x*reach,dy,dz:z*reach,radius,speed,mounted:!!ride,
    impulse:new Vector3(x,.12,z).multiplyScalar(transfer(speed,!!ride,72))}
}

// Bounded change of velocity in the target frame. A rider and horse
// carry much more momentum, but the joint solver still limits peak speed.
function transfer(speed,mounted,mass){
  const source=mounted?450:78
  return Math.min(4.95,speed*source/(source+mass)*(mounted?.58:1.08))
}

export function residentImpact(path,from,to,avoid=0,mass=72){
  // A pedestrian already sidestepping the horse can clear it shoulder-first.
  const radius=path.radius-.16*avoid
  const contact=sweptContact(path,from,to,radius,.58)
  if(!contact)return null
  const {side,dy,along}=contact
  const grazing=MathUtils.smoothstep(Math.abs(side)/radius,.48,1)
  const speed=Math.max(0,path.speed-along)
  if(speed<.3)return null
  const strength=speed*(1-.85*grazing)*Math.sqrt(150/(78+mass))
  const kind=strength<.8?'brush':strength<2.25?'step':strength<4.5?'stagger':'fall'
  const impulse=path.impulse.clone().setLength(transfer(speed,path.mounted,mass)*(1-.68*grazing)).applyAxisAngle(up,-Math.sign(side)*grazing*.85)
  // Approximate the contact patch from the swept capsule, including
  // relative ground levels. A side clip loads the nearer shoulder first.
  const offset=MathUtils.clamp(side/radius,-1,1)
  const height=(path.mounted?1.28:1.07)+dy
  const normal=new Vector3(-path.dx,0,-path.dz).normalize()
  normal.applyAxisAngle(up,-Math.asin(offset))
  return {kind,impulse,strength,height,normal,tryStep:kind==='fall'&&!path.mounted}
}

export function hitsResident(...args){
  return !!residentImpact(...args)
}
