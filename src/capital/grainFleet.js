import {grainWakeScale,grainBounds} from './caiWash.js'
import {Vector4} from 'three'
import {grainBoatKit} from './grainFleetBoat.js'
import {grainPose,grainRoutes} from './grainFleetCourse.js'

export {grainPose,grainRoutes,grainViews} from './grainFleetCourse.js'

// Apply transitWake(p.xz * grainWakeScale, clock, tracks) inside these
// world bounds only. XY is scaled position and ZW is heading times gain.
export {grainWakeScale,grainBounds}

function float(boat,water,p){
  const {x,z,u,v,transfer,rig}=p
  const a=2.04,b=.73
  const h=(l,r)=>water.heightAt(x+l*u-r*v,z+l*v+r*u)
  const fl=h(a,-b),fr=h(a,b),bl=h(-a,-b),br=h(-a,b)
  // The lines take up most of the roll during transfer. An empty boat
  // rides eleven centimetres higher and trims slightly by the stern.
  const free=1-.94*rig,empty=transfer/3
  boat.position.set(x,(fl+fr+bl+br)*.25+.11*empty,z)
  boat.rotation.set(free*Math.atan2(fl+bl-fr-br,4*b),Math.atan2(-v,u),
    free*(Math.atan2(fl+fr-bl-br,4*a)+.021*empty),'YXZ')
}

export function grainFleet(scene,water,art,low=false){
  const build=grainBoatKit(art,!low),contacts=[],tracks=[new Vector4(),new Vector4()]
  const slots=grainRoutes.map(route=>{
    const {boat,cargo,stroke}=build()
    boat.name=route.id
    boat.visible=false
    scene.add(boat)
    return {boat,cargo,stroke,route,x:0,z:0,axis:[1,0],w:3.25,d:.92,h:.64,min:-1.58}
  })
  const uniforms=water.mesh?.material?.uniforms
  if(uniforms?.grainTracks)uniforms.grainTracks.value=tracks
  let time,previous,zoom=1,night=false,rate=1,clock=0
  let lastTime,lastX,lastZ
  function cull(eye,magnification=1){
    const k=Math.max(1,Math.min(2,magnification))
    if(k===zoom&&time===lastTime&&eye.x===lastX&&eye.z===lastZ)return
    lastTime=time;lastX=eye.x;lastZ=eye.z;zoom=k
    contacts.length=0
    for(const track of tracks)track.set(0,0,0,0)
    let index=0
    const range=(low?164:258)*zoom
    const {minX,maxX,minZ,maxZ}=grainBounds
    const remote=time===undefined||eye.x<minX-range||eye.x>maxX+range||
      eye.z<minZ-range||eye.z>maxZ+range
    for(const slot of slots){
      const {boat,route}=slot
      boat.visible=false
      if(remote)continue
      if(slot.clock!==clock){
        slot.clock=clock
        slot.pose=grainPose(route,clock)
      }
      const p=slot.pose,r=(eye.x-p.x)**2+(eye.z-p.z)**2
      if(r>range*range)continue
      boat.visible=true
      if(slot.drawTime!==time){
        slot.drawTime=time
        slot.x=p.x;slot.z=p.z
        slot.axis[0]=p.u;slot.axis[1]=p.v
        float(boat,water,p)
        slot.stroke(p.phase)
        slot.cargo(p,.039-boat.position.y)
      }
      if(r<34**2)contacts.push(slot)
      // At most one boat per direction within the local wake disc.
      if(r<64**2&&p.wake*rate>0){
        const f=Math.min(1,(64-Math.sqrt(r))/16)
        const gain=.84*rate*p.wake*f*f*(3-2*f)
        tracks[index++].set(p.x*grainWakeScale,p.z*grainWakeScale,p.u*gain,p.v*gain)
      }
    }
  }
  function update(seconds,eye){
    // Integrate a four-second coast analytically, even off camera. Keep
    // sampling swell on the live water clock when the fleet is at rest.
    if(previous===undefined||seconds<previous){
      clock=seconds
      rate=night?0:1
    }else{
      const dt=seconds-previous
      const next=night?Math.max(0,rate-dt/4):Math.min(1,rate+dt/4)
      clock+=dt*next+(rate-next)*Math.abs(next-rate)*2
      rate=next
    }
    previous=time=seconds
    cull(eye,zoom)
  }
  // The shore samples this same coasting clock, even after the boat
  // has left the contact disc or the player has skipped a whole voyage.
  const handoff={wood:art.wood,reed:art.reed,get clock(){return clock}}
  return {boats:slots.map(s=>s.boat),contacts,tracks,update,cull,handoff,setHour(hour){night=hour===3}}
}
