import {citizenFactory,disposeCitizens} from '../market/residentPool.js'
import {Group,MathUtils,Quaternion,Vector3} from 'three'
import {bindShoes,footing} from '../footing.js'
import {ferryQueue} from '../market/ferryQueue.js'
import {motionController} from '../motion/controller.js'
import {sampleDelta} from '../simulation/cadence.js'
import {rainbow} from './bridgeMarket.js'
import {puntSize,boardLevel} from './rainbowFerry.js'

const {smoothstep,clamp}=MathUtils
const {PI}=Math
const straight={angle:0,leftAngle:0,rightAngle:0,leftLift:0,rightLift:0}

// Use the actual board pitch for both shoes. The controller's broad support
// includes raised guards and (when travelling empty) the bridge overhead.
function ground(stop,x,z){
  if(!stop)return puntSize.deck
  if((x-stop.x)*stop.dir<5.49)return 0
  return boardLevel(stop.lane,(z-stop.z)*stop.dir)
}

// Tickets use permanent library entries. A passing walker may be changing
// jobs, waiting for a model or have just returned their last lease.
function passenger(factory,id){
  const {root,patch,walk,idle}=factory.make('行人',id*3,id?'man':'woman',27+id)
  root.name='虹桥行旅·'+id
  root.traverse(o=>{if(o.name.endsWith('随身物件'))o.visible=false})
  patch.scale.set(.91/1.13,.71/.87,1)
  const shoes=bindShoes(root)
  const animation=motionController(root,[walk,idle])
  const {cycles=1,leftContact=0,stride=.72}=walk.userData??{}
  const gait={stride:stride*root.scale.y*.93,scale:root.scale.y/1.86,side:0,back:0}
  let stop
  const feet=footing(root,(x,z)=>ground(stop,x,z),null,shoes)
  const clock={},head=root.getObjectByName('Head')
  const rest=new Quaternion(),axis=new Vector3(),turn=new Quaternion()
  let looking=false
  function pose(p,now,dt,d2,continuous){
    stop=p.stop
    root.position.set(p.x,p.y,p.z)
    root.rotation.y=p.yaw
    patch.position.copy(root.position)
    patch.position.y+=.024
    patch.rotation.x=-PI/2+Math.atan((ground(stop,p.x,p.z+.1)-ground(stop,p.x,p.z-.1))*5)
    const changed=root.userData.activity!==p.activity
    root.userData.activity=p.activity
    const elapsed=sampleDelta(clock,now,dt,d2>324?8:d2>100?15:0,id*.37,continuous,changed)
    if(elapsed===null||!elapsed&&continuous)return
    feet.restore()
    if(looking)head.quaternion.copy(rest)
    if(!continuous){
      feet.reset()
      animation.interrupt()
    }
    const phase=p.distance/gait.stride
    gait.phase=phase%1
    gait.weight=smoothstep(p.speed,.04,.95)
    animation.blend('idle',gait.weight)
    animation.actions.walk.time=(phase/cycles+leftContact)%1*walk.duration
    animation.actions.idle.time=(now*.86+id*2.14)%idle.duration
    animation.advance(0)
    if(d2<144){
      feet.apply(continuous?elapsed:0,straight,p.speed,0,gait)
      const waiting=p.activity==='waiting'
      animation.upper(waiting?'wait':'relaxed',now+id, (1-gait.weight)*(waiting?.73:.45),continuous?elapsed:.3)
    }else{
      feet.reset()
      animation.interrupt()
    }
    const tilt=p.activity==='sailing'?.23*(1-smoothstep(Math.abs(p.x-rainbow.x),2,16)):0
    looking=tilt>0
    if(looking){
      rest.copy(head.quaternion)
      head.parent.getWorldQuaternion(turn).invert()
      axis.set(0,0,1).applyQuaternion(root.quaternion).applyQuaternion(turn)
      head.quaternion.premultiply(turn.setFromAxisAngle(axis,tilt))
    }
  }
  return {root,patch,pose,mixer:animation.mixer}
}

// After city.update, in the same street frame as the existing residents.
// Keep the three tickets independent of the expensive, lazily created rigs.
export function ferryPassengers(scene,service,model,clips,residents,low,library){
  const group=new Group(),pool=[]
  group.name='虹桥·候渡行旅'
  group.visible=false
  scene.add(group)
  let queue,factory,last,clock=0
  function release(actor){
    if(actor?.root.parent)group.remove(actor.root,actor.patch)
  }
  function update({position,now,dt,zoom=1,time},paused=false){
    const range=(low?29:44)*clamp(zoom,1,1.5)
    const near=Math.abs(position.x-rainbow.x)<125+range&&Math.abs(position.z-rainbow.z)<20+range
    service.busyPier=null
    const night=time===3
    if(!near||night&&!queue){
      if(group.visible)pool.forEach(release)
      group.visible=false
      if(!service.busy)queue=null
      last=undefined
      return
    }
    queue??=ferryQueue(service,position)
    const delta=paused||now===last?0:clamp(dt,0,.1)
    last=now
    clock+=delta
    const people=queue.update(delta,position,residents,night)
    for(const p of people){
      const d2=(p.x-position.x)**2+(p.z-position.z)**2
      if(d2>range*range||night&&p.activity==='waiting'&&!p.speed){
        release(pool[p.id])
        continue
      }
      if(service.docked&&(p.activity==='alighting'||p.activity==='boarding'))service.busyPier=service.docked
      factory??=citizenFactory(model,clips,library)
      const a=pool[p.id]??=passenger(factory,p.id)
      const continuous=!!a.root.parent
      if(!continuous)group.add(a.root,a.patch)
      a.pose(p,clock,delta,d2,continuous)
    }
    group.visible=!!group.children.length
  }
  function dispose(){
    service.busyPier=null
    group.removeFromParent()
    disposeCitizens(pool)
  }
  return {group,update,dispose}
}
