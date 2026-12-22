import {gaitFor} from '../motion/library.js'
import {registry,routine,homeStop} from './population.js'
import {bridgeNight} from './bridgeNight.js'
import {resetSocial} from './social.js'
import {marketVisitor} from './npcLife.js'

export function residentSchedule(people,districts,low,structures,lanePoint){
  const neighbourhood=districts&&bridgeNight(people,districts,low)
  // A family shares one lane clock. Pause both companions while either
  // is down, even when the pair was borrowed by another ward.
  const byName=new Map(people.map(a=>[a.root.name,a]))
  const register=registry(structures,districts,lanePoint)
  for(const [index,a] of people.entries()){
    a.index=index
    a.poseClock={}
    a.localInterest=a.visit?.id
    a.parent=byName.get(a.root.userData.companion)
    if(a.parent)a.parent.child=a
    a.clock=a.parent?.clock??{delay:0,paused:false}
    resetSocial(a)
  }
  for(const a of people){
    a.local=register(a,null,a.parent?.local)
    a.root.userData.citizen=a.local
    a.selectLook?.()
  }

  function assign(a,job){
    const data=a.root.userData
    a.assignment=job?.key
    a.assignedLook=job?.look
    a.assignedWork=job?.occupation
    a.lotId=job?.id
    data.citizen=job?register(a,job,a.parent?.root.userData.citizen):a.local
    a.shift=undefined
    a.inContact=false
    a.lateral=undefined
    a.reaction?.stop()
    a.rejoin=null
    a.feet?.restore()
    a.feet?.reset()
    a.stridePose?.reset()
    a.reaction=null
    a.pushSteps=null
    a.tray?.restore()
    resetSocial(a)
    a.vendor?.restore()
    a.worker?.restore()
    a.bearing?.restore()
    a.selectLook?.(job)
    a.animation?.start(a.routeNow?'walk':'idle',job?.phase??a.phase??0)
    a.resumeAt=undefined
    a.duty=undefined
    delete data.housework
    delete data.teaAction
    a.clock.delay=0
    a.last=0
    a.poseClock.at=undefined
    if(a.visit){
      a.visit=marketVisitor(job?data.citizen.seed:a.localInterest)
      data.activity='walk'
    }
  }

  return function schedule({position,closed,time,wet,now,dt}){
    const jobs=neighbourhood?.(position,closed,time,wet)
    const shift=time+(wet>=.7?4:0)
    for(const a of people){
      a.pushSteps?.restore()
      a.rejoin?.steps.restore()
      if(!a.reaction){
        a.gesture?.restore()
        a.feet?.restore()
        a.stridePose?.restore()
      }
      const job=jobs?.get(a)
      a.routeNow=(job??a).route
      const data=a.root.userData
      // Page refreshes recreate route arrays. Only a new address needs
      // a new household, visitor interests and animation state.
      if(a.assignment!==job?.key||a.assignedLook!==job?.look||a.assignedWork!==job?.occupation)assign(a,job)
      // A closing stall can keep the same address as its customer goes indoors.
      if(data.teaAction&&!job?.tasting){
        a.worker?.restore()
        delete data.teaAction
      }
      if(a.shift!==shift){
        a.shift=shift
        a.gait=gaitFor(data.citizen,data.neighbour,data.appearance)
        data.routine=job?.routine??routine(data.citizen,time,wet)
        if(!a.parent){
          a.clock.returnAt=data.routine==='归家'?
            homeStop(a.routeNow,(job??a).phase,data.citizen.home,now-a.clock.delay,lanePoint):Infinity
          a.clock.arrived=false
          a.clock.inside=false
        }
      }
      a.clock.paused=false
    }
    for(const a of people)if(a.reaction&&!a.clock.paused){
      a.clock.delay+=dt
      a.clock.paused=true
    }
    for(const a of people){
      const clock=a.clock
      if(!clock.paused&&now-clock.delay>=clock.returnAt){
        if(!clock.arrived){
          clock.arrived=true
          clock.enterAfter=now+4
        }
        // Finish the last leg indoors only after both companions are
        // outside the view and beyond the player's contact range.
        if(a.child&&now>=clock.enterAfter&&!a.task&&!a.child.task&&
           !a.observed&&!a.child.observed)clock.inside=true
        a.root.userData.routine=clock.inside?'在家':'等候家人'
      }
      a.observed=false
      a.indoors=a.root.userData.routine==='在家'&&!clock.paused
      if(a.indoors){
        a.animation?.interrupt()
        a.rejoin=null
        a.root.visible=a.patch.visible=false
        a.lateral=undefined
        a.inContact=false
        a.pushSteps=null
        a.poseClock.at=undefined
      }
    }
    // Keep the cached assignments intact so a late rig can join next tick.
    let blocked
    for(const [actor,job] of jobs??[]){
      if(job.exchange===undefined||!actor.showLook)continue
      if(actor.indoors||!actor.lookReady())
        (blocked??=new Set()).add(job.exchange)
    }
    if(blocked){
      const active=new Map(jobs)
      for(const [actor,job] of jobs)if(blocked.has(job.exchange))
        active.set(actor,{...job,exchange:undefined,tasting:false})
      return active
    }
    return jobs
  }
}
