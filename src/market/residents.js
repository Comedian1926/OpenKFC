import {streetLife} from './social.js'
import {residentSchedule} from './residentSchedule.js'
import {residentRecovery} from './residentRecovery.js'
import {lanePoint,routeTarget,moveResident,street} from './residentMotion.js'
import {residentPose} from './residentPose.js'
import {contactPath,residentImpact} from './contact.js'
import {datum} from '../capital/relief.js'
import {routine} from './population.js'
import * as T from 'three'
import {ground} from '../travel.js'
import {streetFrames} from '../simulation/streetFrame.js'
import {disposeCitizens,residentPool,pitches} from './residentPool.js'
import {residentView} from './residentView.js'

export {lanePoint}
export {dyeMaps,pitches,shoppers,routes} from './residentPool.js'

export function residents(scene,model,clips,maps,low,districts,visitors=[],worldHeight,structures=[],bodies=null){
  const {group,people,walk,shoes}=residentPool(scene,model,clips,maps,low,visitors)
  const view=residentView(people,worldHeight)
  let schedule=residentSchedule(people,districts,low,structures,lanePoint)
  let animate=residentPose({low,walk,shoes,worldHeight})
  const {react,advance}=residentRecovery(worldHeight??street,bodies)
  const before=new T.Vector3()
  let life=streetLife(people,low,worldHeight)
  const morningPitches=pitches.filter((_,i)=>routine(people[i].local,0,0)!=='在家')

  // Preserve the positional API used by standalone films and street replays.
  let replayFrame
  function update(now,position,zoom,quiet,camera,time,wet,ride,start,heroFall){
    replayFrame??=streetFrames()
    return update.step(replayFrame({now,position,zoom,quiet,camera,time,wet,ride,start,heroFall}))
  }
  let roster=maps.roster
  update.step=frame=>{
    if(!schedule)return
    return roster?.reassign?roster.reassign(step,frame):step(frame)
  }
  function step(streetFrame){
    const {now,dt,position,viewer,start,zoom,camera,time,wet,quiet,ride,events}=streetFrame
    view.begin(camera)
    const path=contactPath(start,position,dt,ride)
    const closed=quiet||time===3||wet>=.7
    const frame={now,dt,position,camera,time,wet,events,closed,
      range:(low?32:51)*Math.max(1,zoom),
      floor:events.rider?ground(position.x,position.z):0,
      displays:time===0?morningPitches:pitches}

    // All decisions read the last completed pose before anyone moves.
    const jobs=schedule(frame)
    life.advance(now,dt,viewer,closed,events.rider,events.heroFall,path)
    update.speaker=null
    for(const actor of people){
      if(actor.indoors){
        actor.suspendLook?.()
        continue
      }
      if(actor.reaction){
        advance(actor,frame)
        continue
      }
      const job=jobs?.get(actor)??actor
      const t=now-actor.clock.delay
      const point=routeTarget(actor,job,t,frame)
      const dx=point.x-position.x,dz=point.z-position.z,d2=dx*dx+dz*dz
      if(!bodies&&actor.inContact&&d2>(ride?1.27:.80)**2)actor.inContact=false
      const motion=view.sample(actor,job,frame,t,point,d2)
      if(!motion){
        // Keep rigs warm during a turn, but release a previous district
        // even if the new assignment happens to want the same costume.
        if(d2>(frame.range+10)**2)actor.suspendLook?.()
        continue
      }
      const {root}=actor
      if(actor.showLook&&!actor.showLook(job)){
        root.visible=actor.patch.visible=false
        continue
      }
      const testContact=!bodies&&path&&!actor.inContact&&d2<16
      if(testContact&&motion.continuous)before.copy(root.position)
      moveResident(actor,job,motion,frame)
      if(root.userData.saying&&actor.distance<10&&Math.abs(motion.y-position.y)<1.8&&
         (!update.speaker||actor.task?.kind==='help'))update.speaker=root
      animate(actor,job,motion,frame)
      if(testContact){
        const impact=residentImpact(path,motion.continuous?before:root.position,root.position,actor.visit?.avoid)
        if(impact)react(actor,impact)
      }
    }
    bodies?.resolve(people,start,dt,ride,path,react,events.heroFall)
    for(const a of people)if(a.rejoin&&a.root.visible){
      if(!a.rejoin.steps.apply(dt,a.rejoin.moving))a.rejoin=null
    }
    return jobs
  }
  update.roots=people.map(a=>a.root)
  update.dispose=()=>{
    // Ward assignments, the social scan and pose clips can outlive the
    // emptied people array through a retained replay or frame callback.
    schedule=life=animate=roster=null
    group.removeFromParent()
    disposeCitizens(people)
    update.roots.length=0
    update.speaker=null
  }
  update.focus=view.focus
  update.toppleNearest=position=>{
    const level=position.y+datum(position.x,position.z)
    let nearest,distance=4
    for(const actor of people){
      const {root}=actor
      if(!root.visible||actor.reaction||Math.abs(root.position.y-level)>1.5)continue
      const d=Math.hypot(root.position.x-position.x,root.position.z-position.z)
      if(d<distance){nearest=actor;distance=d}
    }
    if(!nearest)return false
    const impulse=nearest.root.position.clone().sub(position).setY(0)
    if(impulse.lengthSq()<.01)impulse.set(0,0,1)
    react(nearest,{kind:'fall',impulse:impulse.setLength(2.95).setY(.32)})
    return true
  }
  return update
}
