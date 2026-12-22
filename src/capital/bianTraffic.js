import {rainbowFerry} from './rainbowFerry.js'
import {rainbowFerryView} from './rainbowFerryView.js'
import {passengerService} from './bianPassenger.js'
import {punt} from './westLanding.js'
import {crossing,ferryService} from './westFerry.js'
import {scullingKit} from './boatman.js'
import {Group,Vector4} from 'three'
import {transitLength,departures,transitPose,schedule} from './bianCourse.js'
import {floatHull} from '../riverFlow.js'
import {freightBoat} from './freightBoat.js'
import {grainBarge,timberRaft,openFerry} from './bianVessels.js'

// The river supplies its architectural finishes through the grain carrier.
// Keep these references out of the scene's serialised userData.
const palettes=new WeakMap()

// The raised gangboard and cabin are part of the vessel. The quay
// mooring lines and the lowered shore board must stay at the berth.
export function grainCarrier(materials){
  const root=new Group(),hull=freightBoat(materials,true,true)
  hull.position.set(0,1.09,-2.98)
  root.add(hull)
  palettes.set(root,materials)
  root.userData={large:true,halfLength:5.64}
  root.name='汴水·下行运粮船'
  return root
}

// Bind the sculler before the city collects crew stations, then hide
// the whole group between journeys. Deck and rider share one pose.
function passengerView(scene,art,service,fitCrew){
  const hull=new Group(),body=punt(art),crew=new Group()
  hull.name='汴河·州桥客船'
  hull.visible=false
  body.name='州桥·平底客船'
  // The low crossing east of Zhou Bridge has diagonal braces.
  body.scale.set(1.08/crossing.beam,.7,2.45/crossing.half)
  body.rotation.y=Math.PI/2
  crew.rotation.y=-.28
  crew.position.set(-1.34,-.77,.45)
  crew.translateX(3.29)
  crew.translateZ(.1)
  const row=fitCrew(crew)
  hull.add(body,crew)
  hull.traverse(o=>{o.castShadow=false})
  scene.add(hull)
  return track=>{
    hull.visible=service.occupied
    if(!hull.visible)return
    const {pose:{x,y,z,u,v},throttle}=service
    hull.position.set(x,y,z)
    hull.rotation.y=-Math.atan2(v,u)
    row(service.stroke)
    if(throttle)track.set(x,z,u*throttle,v*throttle)
  }
}

export function bianTraffic(scene,water,models,low){
  const clock=schedule(),art=palettes.get(models[1])
  const ferry=ferryService(clock.westClear)
  const contacts=[],tracks=[new Vector4(),new Vector4()]
  const rigs=[0x544637,0x445056,0x836343,0x685141].map((tint,i)=>scullingKit(i===1,tint))
  const passage=rainbowFerry(),shuttle=rainbowFerryView(scene,art,low,passage,punt,rigs[2])
  const passenger=passengerService(),drawPassenger=passengerView(scene,art,passenger,rigs[2])
  // Eight departures span over two kilometres even across the tightest
  // bend. Each entry can service all five repeats without a visible swap.
  const cycle=[
    [models[0],'乌篷渡船',0],[models[1],'落桅粮船',1],
    [openFerry(art,!low),'敞舱客渡',2],[models[3],'载货舢板',3],
    [models[0].clone(),'乌篷渡船',0],[grainBarge(art,!low),'三舱漕船',1],
    [models[2],'布篷客船',2],[timberRaft(art,!low),'束竹木排',1]
  ]
  const boats=cycle.map(([boat,name,rig])=>{
    const large=rig===1
    Object.assign(boat.userData,{large,halfLength:large?5.64:4.2})
    boat.name='汴河行船·'+name
    boat.visible=false
    boat.traverse(o=>{o.castShadow=false})
    scene.add(boat)
    return boat
  })
  const crews=cycle.map(([boat,,rig])=>rigs[rig](boat))
  const slots=departures.map((a,i)=>{
    const j=i%boats.length,boat=boats[j]
    return {a,i,boat,stroke:crews[j],w:boat.userData.halfLength,d:boat.userData.large?1.24:1.11,
      axis:[1,0],x:0,z:0,h:1.53,min:-1.44}
  })
  const visible=[]
  const range=low?353:503
  function update(time,eye){
    const {run,speed,passing}=clock.advance(time,ferry.busy,passage)
    passage.observe(run,time)
    visible.length=contacts.length=0
    for(const boat of boats)boat.visible=false
    for(const slot of slots){
      const {x,z,u,v}=transitPose((slot.a+run)%transitLength)
      const r=(x-eye.x)**2+(z-eye.z)**2
      if(r>range*range)continue
      slot.x=x;slot.z=z;slot.axis[0]=u;slot.axis[1]=v;slot.r=r
      visible.push(slot)
    }
    visible.sort((a,b)=>a.r-b.r)
    for(const slot of visible){
      const {boat,x,z,axis:[u,v]}=slot
      boat.visible=true
      boat.position.set(x,-1,z)
      boat.rotation.y=-Math.atan2(v,u)
      floatHull(boat,water,boat.userData.large)
      slot.stroke(run*2.64+slot.i*2.1)
      if(slot.r<34**2)contacts.push(slot)
    }
    for(let i=0;i<tracks.length;i++){
      const slot=visible[i]
      if(!slot||speed===0)tracks[i].set(0,0,0,0)
      else tracks[i].set(slot.x,slot.z,slot.axis[0]*speed/1.2,slot.axis[1]*speed/1.2)
    }
    if(ferry.busy&&Math.hypot(eye.x-crossing.x,eye.z-crossing.z)<80){
      tracks[1].set(crossing.x,crossing.z+ferry.offset,0,ferry.speed/2.91)
    }
    shuttle.update(eye,tracks[1])
    drawPassenger(tracks[1])
    return {passing,nearest:visible[0]?.boat,speed}
  }
  return {ferry,passage,passenger,shuttle:shuttle.hull,setHour:clock.setHour,update,contacts,tracks,boats}
}
