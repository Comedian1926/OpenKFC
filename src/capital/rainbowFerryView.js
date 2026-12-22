import {Group} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {crossing} from './westFerry.js'
import {rainbowStops,boardLevel,landingRails,puntSize} from './rainbowFerry.js'

const {deck,half,beam}=puntSize
const elm=0xaa7349,oak=0x77492e,tar=0x4c3023,jade=0x405d58
function landing(art,stop){
  const {lane,x,z,dir}=stop,m=meshWriter(art)
  const y=v=>boardLevel(lane,v)
  const plank=(v,w,d,tint)=>m.box(5.5+w/2,y(v)-.071,v,w,.142,d,tint)
  for(let i=0;i<5;i++)plank(lane-.8+i*.32,2.9,.313,i%2?oak:elm)
  const step=(6.4-lane-.8)/10
  for(let i=0;i<10;i++)plank(lane+.8+(i+.5)*step,1.4,step-.006,i%3?elm:oak)
  const posts=new Set()
  for(const [a,b,c,d] of landingRails(stop)){
    for(const [u,v] of [[a,b],[c,d]]){
      const key=u+','+v
      if(!posts.has(key))m.box(u,y(v)-.16,v,.121,2.39,.121,tar)
      posts.add(key)
    }
    for(const h of [-.22,.45,.91])m.beam([a,y(b)+h,b],[c,y(d)+h,d],.112,.11,h>0?jade:tar,'wood',true)
  }
  m.box(5.56,1.11,5.02,.138,3.45,.138,oak)
  m.box(5.28,2.76,5.02,.95,.123,.131,tar)
  silkLamp(m,4.96,2.72,5.02,.88)
  const pier=m.finish(stop.name+'·转角跳板')
  pier.position.set(x,0,z)
  pier.rotation.y=dir>0?0:Math.PI
  const b=meshWriter(art)
  b.box(0,0,.94,.11,.14,1.88,tar)
  for(let i=0;i<6;i++)b.box(0,0,.17+i*.3,.123,.154,.125,0xd2ab68)
  const bar=b.finish('候渡横木')
  bar.position.set(8.16,deck+.81,lane-.94)
  pier.add(bar)
  pier.traverse(o=>{o.castShadow=false})
  return {pier,bar,stop}
}

// Share the west hull builder and the existing small-boat crew kit. One
// rigid parent supplies the exact heading for deck, rider and hull wake.
export function rainbowFerryView(scene,art,low,service,punt,fitCrew){
  const hull=new Group(),body=punt(art),crew=new Group()
  hull.name='虹桥·穿桥客渡'
  hull.userData.halfLength=half
  body.name='虹桥·双头客船'
  body.scale.set(beam/crossing.beam,1,half/crossing.half)
  body.rotation.y=Math.PI/2
  crew.rotation.y=-.31
  crew.position.set(0,-.77,1.04)
  crew.translateX(3.29)
  crew.translateZ(.1)
  const row=fitCrew(crew)
  hull.add(body,crew)
  hull.traverse(o=>{o.castShadow=false})
  const boards=rainbowStops.map(stop=>landing(art,stop))
  scene.add(hull,...boards.map(b=>b.pier))
  const range=low?147:223
  function update(eye,track){
    for(const {pier,bar,stop} of boards){
      pier.visible=Math.abs(eye.x-stop.x)<range&&Math.abs(eye.z-stop.z)<range
      if(pier.visible)bar.rotation.x=service.docked===stop?-Math.PI/2:0
    }
    const {x,z,u,v}=service.pose
    const r=(x-eye.x)**2+(z-eye.z)**2
    hull.visible=r<range*range
    if(!hull.visible)return
    hull.position.set(x,deck,z)
    hull.rotation.y=-Math.atan2(v,u)
    crew.visible=r<(low?60:90)**2
    if(crew.visible)row(service.stroke)
    if(service.speed&&r<80**2){
      const throttle=service.throttle
      track.set(x,z,u*throttle,v*throttle)
    }
  }
  return {hull,update}
}
