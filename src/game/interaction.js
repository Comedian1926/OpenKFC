import {Vector3} from 'three'
import {datum} from '../capital/relief.js'
import {actionFor} from './inventory.js'
import {counter} from './errand.js'

// Use foot positions, not the third-person camera, for range, facing and
// occlusion. Vision must clear the counter but cannot pass an enclosing wall.
export function reachable(state,x,y,z,range,height){
  const {p,yaw,ride,swimming,flight,ragdoll,air}=state
  if(ride||swimming||flight||ragdoll||air||state.onPunt)return false
  const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
  if(d>range||d<.08||dx*Math.sin(yaw)-dz*Math.cos(yaw)<d*.57)return false
  const foot=p.y+datum(p.x,p.z)
  if(Math.abs(y-foot)>.65)return false
  for(let s=.06;s<d-.06;s+=.08){
    const u=s/d,base=foot+(y-foot)*u
    if(height(p.x+dx*u,p.z+dz*u,base,.045,1.5)>base+1.32)return false
  }
  return true
}

export function interactionTargets(game,travel,actors,camera){
  const {state,worldHeight}=travel,cursor=new Vector3()
  const clerk=actors.find(a=>a.id==='clerk'),watch=actors.find(a=>a.id==='watchman')
  function visible(x,y,z,range){
    if(!reachable(state,x,y,z,range,worldHeight))return false
    cursor.set(x,y+1.35,z).project(camera)
    return Math.abs(cursor.x)<.85&&Math.abs(cursor.y)<.94&&Math.abs(cursor.z)<1
  }
  function bound(actor){
    return actor.root.visible&&actor.root.parent&&game.valid(actor.token)&&actor.token.model===actor.root
  }
  function offer(target,token){
    const inventory=game.inventory
    return {target,token,inventory,action:actionFor(inventory,target),instanceId:inventory.item?.instanceId}
  }
  return function candidate(){
    const p=state.p
    if(p.y>6){
      // East wall on the third storey, approached from inside the room.
      if(p.x< -202.43&&visible(-202.41,7.05,44.77,2.65))return offer('chart')
      return null
    }
    if(p.z>87&&p.z<90.8&&bound(clerk)&&visible(counter.x,counter.y,counter.z,2.7))
      return offer('counter',clerk.token)
    if(bound(watch)){
      const {x,y,z}=watch.root.position
      if(visible(x,y,z,2.75))return offer('watchman',watch.token)
    }
    return null
  }
}
