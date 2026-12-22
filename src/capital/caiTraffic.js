import {caiWakeScale} from './caiWash.js'
import {Group,Vector4} from 'three'
import {waters} from './survey.js'
import {scullingKit} from './boatman.js'
import {marketSkiff,vegetableRaft} from './caiTrafficVessels.js'

const path=waters.find(w=>w.name==='蔡河').path
const radius=.69,ramp=7
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const tau=Math.PI*2

// Keep the two banks of the U separate. Round each change of slope over
// 14 m with a quadratic tangent to the surveyed straights on both ends.
function channel(west){
  const points=path.filter(([x,z])=>z>=218&&(x<0)===west)
  if(west)points.reverse()
  const slopes=points.slice(1).map(([x,z],i)=>(x-points[i][0])/(z-points[i][1]))
  return z=>{
    let x=points[0][0]+slopes[0]*(z-points[0][1])
    for(let i=1;i<slopes.length;i++){
      const d=z-points[i][1]
      if(d<=-7)break
      x+=(slopes[i]-slopes[i-1])*(d>=7?d:(d+7)**2/28)
    }
    return x
  }
}
const west=channel(true),east=channel(false)

function run(id,centre,raft,north,south,speed,start,turn){
  const travel=(south-north)/speed+ramp,half=travel+turn
  return {id,centre,raft,north,south,speed,travel,half,period:half*2,
    offset:(start-north)/speed+ramp/2,strokes:Math.round(half*2/(raft?2.68:2.2))}
}

// Both western trestles have a pile on the centreline. Leave the
// approaches clear, including the sweeps at the outside of each turn.
export const caiRoutes=[
  run('广利·市桥',west,false,402,538,1.07,489,12),
  run('广利·南弯',west,true,571,1111,.86,575,15),
  run('普济·双桥',east,true,407,627,.91,542,14),
  run('普济·长汊',east,false,659,1186,1.16,854,12)
]

export function caiPose(route,time){
  const {north,south,centre,offset,travel,half,period,speed,strokes}=route
  const cycle=((time+offset)%period+period)%period
  const dir=cycle<half?1:-1,t=cycle<half?cycle:cycle-half
  const start=dir>0?north:south,end=dir>0?south:north
  const beat=tau*strokes*(cycle/period)+offset
  const phase=beat+.16*Math.sin(2*beat)+.24*Math.sin(tau*7*cycle/period)
  if(t>=travel){
    const f=(t-travel)/(half-travel),a=Math.PI*smooth(f)
    const u=-dir*Math.sin(a),v=dir*Math.cos(a)
    return {x:centre(end)+radius*v,z:end-radius*u,u,v,phase,
      speed:radius*Math.PI*6*f*(1-f)/(half-travel),wake:0}
  }
  // Smoothstep speed and its integral, mirrored on the final approach.
  const early=t<travel/2,q=Math.min(t,travel-t)/ramp
  const distance=speed*ramp*(q<1?q**3*(1-.5*q):q-.5)
  const z=early?start+dir*distance:end-dir*distance
  const lane=b=>centre(b)+dir*radius*(1-smooth(Math.min(b-north,south-b)/10))
  const dx=(lane(z+.01)-lane(z-.01))*50,v=dir/Math.hypot(1,dx)
  const drive=smooth(q)
  return {x:lane(z),z,u:dx*v,v,phase,speed:speed*drive*Math.hypot(1,dx),wake:drive}
}

// Each branch gets its own sculler. Only the outer part of the new kit's
// sweep is shorter, preserving its original pin, grips, IK and feather.
function fitCrew(){
  const fit=scullingKit(false,0x395666)
  let sweep
  return (boat,raft)=>{
    const crew=new Group(),scale=raft?.93:.95
    crew.position.set(3.7*scale-2.02,(raft?.132:.12)-.77*scale,0)
    crew.scale.setScalar(scale)
    crew.name='蔡河·艄公'
    boat.add(crew)
    const stroke=fit(crew)
    for(const mesh of crew.children){
      mesh.name=crew.name
      const g=mesh.geometry
      if(!g.boundingBox)g.computeBoundingBox()
      if(!sweep&&g.boundingBox.min.y< -2){
        sweep=g
        const p=g.attributes.position
        for(let j=0;j<p.count;j++)if(p.getY(j)< -2)p.setY(j,p.getY(j)+1.17)
        g.computeBoundingBox()
        g.computeVertexNormals()
      }
      if(g===sweep)mesh.name='蔡河·短橹'
    }
    return stroke
  }
}

// Like riverFlow.floatHull, fit one rigid plane to four water samples.
// The Bian's standard 8.4 and 13 m hulls would probe beyond these bows.
function float(boat,water,{x,z,u,v},raft){
  const a=1.61,b=raft?.694:.524
  const h=(l,r)=>water.heightAt(x+l*u-r*v,z+l*v+r*u)
  const fl=h(a,-b),fr=h(a,b),bl=h(-a,-b),br=h(-a,b)
  boat.position.set(x,(fl+fr+bl+br)*.25,z)
  boat.rotation.set(Math.atan2(fl+bl-fr-br,4*b),Math.atan2(-v,u),
    Math.atan2(fl+fr-bl-br,4*a),'YXZ')
}

// Uniform coordinates and fragment coordinates scale together so a
// half-length craft can share the established transit wake profile.
export {caiWakeScale}

export function caiTraffic(scene,water,art,low=false){
  const fit=fitCrew(),contacts=[],tracks=[new Vector4(),new Vector4()]
  const uniforms=water.mesh?.material?.uniforms
  if(uniforms?.caiTracks)uniforms.caiTracks.value=tracks
  const skiff=marketSkiff(art,!low),raft=vegetableRaft(art,!low)
  const slots=caiRoutes.map(route=>{
    const boat=(route.raft?raft:skiff).clone()
    boat.visible=false
    boat.name+='·'+route.id
    boat.traverse(o=>{o.castShadow=false})
    const stroke=fit(boat,route.raft)
    scene.add(boat)
    return {route,boat,stroke,axis:[1,0],x:0,z:0,w:2.31,d:route.raft?.87:.8,h:.68,min:-1.49}
  })
  let zoom=1,time,lastTime,lastX,lastZ
  function cull(eye,magnification=1){
    // City.update and City.cull share the usual walking eye and clock.
    // A zoom change, separate camera or teleport still needs a fresh selection.
    const k=Math.max(1,Math.min(2,magnification))
    if(k===zoom&&time===lastTime&&eye.x===lastX&&eye.z===lastZ)return
    lastTime=time;lastX=eye.x;lastZ=eye.z;zoom=k
    const range=(low?158:244)*zoom
    contacts.length=0
    for(const track of tracks)track.set(0,0,0,0)
    let index=0
    for(const slot of slots){
      const {boat,stroke,route}=slot
      boat.visible=false
      if(time===undefined||eye.z<route.north-range-1||eye.z>route.south+range+1||
        eye.x< -110-range||eye.x>72+range)continue
      if(slot.time!==time){
        slot.time=time
        slot.pose=caiPose(route,time)
      }
      const p=slot.pose,r=(eye.x-p.x)**2+(eye.z-p.z)**2
      if(r>range*range)continue
      boat.visible=true
      if(slot.drawTime!==time){
        slot.drawTime=time
        slot.x=p.x;slot.z=p.z
        slot.axis[0]=p.u;slot.axis[1]=p.v
        float(boat,water,p,route.raft)
        stroke(p.phase)
      }
      if(r<34**2)contacts.push(slot)
      // Opposite branches are more than 130 m apart. At most two
      // voyages can overlap the local wake disc, even at a turn.
      if(r<64**2&&p.wake>0){
        const gain=p.wake*route.speed*.68*smooth((64-Math.sqrt(r))/16)
        tracks[index++].set(p.x*caiWakeScale,p.z*caiWakeScale,p.u*gain,p.v*gain)
      }
    }
  }
  function update(seconds,eye){
    time=seconds
    cull(eye,zoom)
  }
  return {boats:slots.map(s=>s.boat),contacts,tracks,update,cull}
}

export const caiViews=[
  {name:'广利·采买脚船入桥',time:0,eye:[-81.1,1.42,494],target:[-85,-.56,489]},
  {name:'广利·蔬筏出廊',time:14,eye:[-88,1.51,592],target:[-85,-.48,587]},
  {name:'普济·蔬筏过彩桥',time:14,eye:[65.6,.48,546],target:[62,-.53,555]},
  {name:'普济·河弯回望',time:12,eye:[66.6,1.68,873],target:[71,-.52,868]}
]
