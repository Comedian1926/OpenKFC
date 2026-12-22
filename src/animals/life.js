import {rainbow} from '../capital/bridgeMarket.js'
import {ground} from '../travel.js'
import {datum} from '../capital/relief.js'
import {riderOffset} from '../simulation/rider.js'
import {noticeAnimal} from '../simulation/passers.js'
import {nearbyPairs} from '../simulation/spatial.js'

const {sin,cos,hypot,atan2,PI}=Math
const species={
  cat:{walk:.53,run:3.3,alert:2.5,scare:1.25,radius:.24,reach:3.4},
  dog:{walk:.74,run:3.6,alert:3.6,scare:1.08,radius:.39,reach:4},
  chick:{walk:.53,run:1.35,alert:1.2,scare:.85,radius:.08,reach:1.6},
  rooster:{walk:.42,run:2.1,alert:2,scare:1.5,radius:.24,reach:3},
  hen:{walk:.35,run:2.1,alert:2,scare:1.5,radius:.21,reach:2.8},
  'feral-pigeon':{flight:true,walk:.33,run:4.35,alert:3.1,scare:1.8,radius:.155,reach:4},
  sparrow:{flight:true,walk:.32,run:5,alert:2.7,scare:2.1,radius:.1,reach:4.8}
}
const warning={seconds:.94,width:1.6,height:1.3}
const floor=(x,z)=>ground(x,z)+datum(x,z)
const angle=x=>atan2(sin(x),cos(x))

// Distribute foraging patches along the quays, outside the freight lane.
// Each family retains its own home and phase when the camera leaves.
export const sites=[
  ['cat',18.1,20.98,1],['dog',28.3,18.07,1],['sparrow',11.6,19.56,5],
  ['cat',-29,21.55,1],['hen',-36,21.9,3],['sparrow',-23,18,5],
  ['dog',-42,19.8,1],['cat',-37,-21.2,1],
  ['hen',-3.55,42.9,3],['dog',3.55,48.4,1],['sparrow',-.2,35,5],
  ['cat',3.5,61.3,1],['sparrow',46.6,-32,6],
  ['dog',rainbow.x+2.8,rainbow.z+30.9,1],['hen',rainbow.x-2.6,rainbow.z+23,3],
  ['sparrow',rainbow.x,rainbow.z+27,5]
]

export function animal(type,x,z,id,flock=0){
  const traits=species[type]
  const variation=(id*.61803398875)%1
  return {type,id,flock,traits,x,z,y:floor(x,z),homeX:x,homeZ:z,
    yaw:angle(id*2.4),variation,turnRate:0,gaze:0,activity:'forage',until:1.5+id%4,seed:Math.imul(id+11,0x9e3779b1)>>>0,
    speed:0,distance:0,lift:0,poseClock:{},active:false}
}
function random(a){
  a.seed=(Math.imul(1664525,a.seed)+1013904223)>>>0
  return a.seed/4294967296
}

function clear(a,x,z,height){
  const d=hypot(x-a.x,z-a.z),steps=Math.max(1,Math.ceil(d/.24))
  for(let i=1;i<=steps;i++){
    const u=i/steps,q=a.x+(x-a.x)*u,r=a.z+(z-a.z)*u
    const y=ground(q,r)
    if(y<-.1||Math.abs(y+datum(q,r)-a.y)>.16)return false
    if(height(q,r,y,a.traits.radius,a.traits.flight?2.25:.75)>y+.045)return false
  }
  return true
}

function target(a,threat,height,viewer){
  const {reach}=a.traits
  const dx=a.homeX-a.x,dz=a.homeZ-a.z
  // Step across the predicted line of travel rather than racing a horse.
  const away=a.escapeAngle??threat?.sidestep??(threat?atan2(a.z-threat.z,a.x-threat.x):random(a)*2*PI)
  const sidestep=threat?.sidestep!==undefined
  const retreat=sidestep ? .82 : reach*.9
  const returning=!threat&&hypot(dx,dz)>1.3
  const spread=threat&&a.traits.flight&&a.escapeAngle===undefined?(a.variation-.5)*.58:0
  for(let i=0;i<12;i++){
    const turn=(i%2?1:-1)*Math.ceil(i/2)*.49
    const dir=(returning?atan2(dz,dx):away+spread)+turn
    const length=(threat?retreat:Math.min(returning?hypot(dx,dz):1.15,.52+random(a)*1.15))*(i>=7?.52:1)
    const x=a.x+cos(dir)*length,z=a.z+sin(dir)*length
    if(hypot(x-a.homeX,z-a.homeZ)>reach+.65)continue
    if(threat&&cos(dir-away)<.01)continue
    if((sidestep||threat?.type==='cat')&&Math.abs(viewer.y-a.y)<1.3&&hypot(x-viewer.x,z-viewer.z)<a.traits.scare+.25)continue
    if(!threat&&a.observer&&hypot(x-a.observer.x,z-a.observer.z)<a.traits.scare+.18)continue
    if(clear(a,x,z,height))return {x,z}
  }
  return null
}

function look(a,other,until){
  begin(a,'alert',until)
  a.focusX=other.x
  a.focusZ=other.z
  a.attentiveUntil=until
}

// Only consider neighbours in the current streamed set. Check the route
// when committing to a move, then let the normal gait and braking handle it.
function encounters(active,{now,time,wet},height){
  const quiet=time===3||wet>=.7
  const free=a=>!a.threat&&!a.watch&&a.activity!=='fly'&&a.activity!=='flee'
  const ready=a=>free(a)&&now>=(a.socialAt??0)&&now>=(a.retry??0)
  const insert=nearbyPairs(3.8,(a,b)=>{
    if(Math.abs(a.y-b.y)>.16)return
    const d=hypot(a.x-b.x,a.z-b.z)
    const cat=a.type==='cat'?a:b.type==='cat'?b:null
    if(cat){
      const bird=cat===a?b:a
      if(!bird.traits.flight||!free(cat)||!free(bird)||cat.activity==='rest'
          ||now<(bird.catSafeUntil??0)||now<(bird.retry??0))return
      if(cat.prey===bird)cat.inSight=true
      if(d<1.52&&clear(cat,bird.x,bird.z,height)){
        bird.threat=cat
      }else if(ready(cat)&&!cat.prey&&cat.activity==='forage'&&d<cat.gap){
        cat.neighbour=bird
        cat.gap=d
      }
    }else if(a.leader===b||b.leader===a){
      const hen=a.leader===b?b:a
      if(hen.activity==='walk'&&ready(hen)&&d>1.05&&(!hen.neighbour||d>hen.gap)){
        hen.neighbour=hen===a?b:a
        hen.gap=d
      }
    }else if(a.traits.flight&&a.flock===b.flock&&a.type===b.type){
      const scout=a.activity==='inspect'?a:b
      const feeding=scout===a?b:a
      if(scout.activity==='inspect'&&feeding.activity==='forage'&&ready(scout)&&free(feeding)
          &&feeding.until>now+.7&&d>.7&&d<1.55&&d<scout.gap){
        scout.neighbour=feeding
        scout.gap=d
      }
    }
  })
  for(const a of active){
    a.neighbour=null
    a.gap=Infinity
    a.inSight=false
    if(!quiet)insert(a)
  }
  for(const a of active){
    if(a.goal?.join&&(quiet||a.watch))begin(a,'alert',now+.35)
    if(a.prey){
      const bird=a.prey
      if(!a.inSight||bird.threat||now>=a.giveUp||a.activity==='forage'){
        a.prey=null
        if(free(a)&&a.inSight)look(a,bird,now+.85)
        else begin(a,'alert',now+.3)
      }else if(!a.goal&&now>=a.until){
        const d=hypot(bird.x-a.x,bird.z-a.z)
        const u=d>1.1?Math.min(2,d-1.1)/d:0
        const x=a.x+(bird.x-a.x)*u,z=a.z+(bird.z-a.z)*u
        if(u>0&&hypot(x-a.homeX,z-a.homeZ)<=a.traits.reach&&clear(a,x,z,height)){
          begin(a,'walk',now)
          a.goal={x,z,stalk:true}
        }else a.prey=null
      }
      continue
    }
    const other=a.neighbour
    a.neighbour=null
    if(!other||!ready(a)||other.threat)continue
    a.socialAt=now+2
    if(!clear(a,other.x,other.z,height))continue
    if(a.type==='cat'){
      a.prey=other
      a.giveUp=now+6.5
      a.socialAt=now+22+8*a.variation
      look(a,other,now+.65+.35*a.variation)
    }else if(a.type==='hen'){
      look(a,other,now+1.2+.5*a.variation)
      a.socialAt=now+5
    }else{
      // Leave room for the feeding bird and allow only one guest at a time.
      if(now<(other.guestUntil??0))continue
      const u=1-.46/a.gap
      const x=a.x+(other.x-a.x)*u,z=a.z+(other.z-a.z)*u
      if(hypot(x-a.homeX,z-a.homeZ)>a.traits.reach)continue
      begin(a,'walk',now)
      a.goal={x,z,join:true}
      other.guestUntil=now+4
      a.socialAt=now+8
    }
  }
}

// Follow one passer briefly. The same stream of feet cannot keep resetting
// the pause, and watching never cancels a flight or a family interaction.
function watchPasser(a,{now,time,wet}){
  const p=a.passer
  a.passer=null
  if(!p||a.threat||a.watch||a.prey||time===3||wet>=.7){
    a.watchingCitizen=null
    return
  }
  if(a.watchingCitizen!==p.citizen||now>=a.until){
    a.watchingCitizen=null
    if(now<(a.nextPasser??0)||!['forage','inspect'].includes(a.activity))return
    a.watchingCitizen=p.citizen
    a.nextPasser=now+5+4*a.variation
    look(a,p,now+(a.type==='dog'?1.65:.95)+.38*a.variation)
  }
  a.focusX=p.x
  a.focusZ=p.z
}

export function senseAnimals(active,frame,people,height=ground){
  const {viewer,events,now}=frame
  if(!active.length)return
  const insert=nearbyPairs(2.5,(p,a)=>{
    if(!p.root||Math.abs(p.y-a.y)>.45||a.activity==='fly')return
    const dx=a.x-p.x,dz=a.z-p.z,d=hypot(dx,dz)
    const ahead=dx*p.c-dz*p.s,across=dx*p.s+dz*p.c
    const approaching=p.walking&&ahead>0&&Math.abs(across)<.5
    const pet=a.type==='dog'||a.type==='cat'
    const scare=a.traits.flight?(approaching?1.24:.87):pet&&approaching?1.05:.57
    if(!p.walking&&d>=scare)return
    if(!clear(a,p.x,p.z,height))return
    if(p.walking&&ahead>-.25&&a.activity!=='flee')noticeAnimal(p.root,a,now,d)
    if(a.threat===viewer)return
    if(d<scare&&d<a.nearest){
      a.threat={x:p.x,y:p.y,z:p.z}
      if(pet&&p.walking)a.threat.sidestep=atan2(p.c,p.s)+(across<0?PI:0)
      a.nearest=d
    }else if(p.walking&&pet&&d<a.passerDistance){
      a.passer=p
      a.passerDistance=d
    }
  })
  const startled=new Map()
  for(const a of active){
    const dx=a.x-viewer.x,dz=a.z-viewer.z,dy=a.y-viewer.y
    a.threat=null
    const d=hypot(dx,dz)
    // A still onlooker becomes familiar. Crossing the inner radius remains
    // an unconditional threat, even after a long pause at the same spot.
    const inRange=Math.abs(dy)<1.3&&d<a.traits.alert+(a.observer?.38:0)
    if(!inRange)a.observer=null
    else if(!a.observer||hypot(viewer.x-a.observer.x,viewer.z-a.observer.z)>.36)
      a.observer={x:viewer.x,z:viewer.z,until:frame.now+1.4+1.5*a.variation}
    a.watch=inRange&&frame.now<a.observer.until
    a.nearest=Infinity
    a.passerDistance=a.type==='dog'?2.5:1.85
    const side=riderOffset(events.rider,dx,dy,dz,warning)
    a.escapeAngle=undefined
    if(side!==null){
      a.escapeAngle=events.rider.heading+(side<0?PI:0)
      a.threat=viewer
    }else if(inRange&&d<a.traits.scare){
      a.threat=viewer
      a.nearest=d
    }
    insert(a)
  }
  for(const root of people){
    if(!root.visible||!root.userData.citizen)continue
    const {x,y,z}=root.position
    const {citizen,reaction,activity}=root.userData
    const walking=!reaction&&(citizen.role==='行人'||citizen.role==='孩童')&&(!activity||activity==='walk')
    const yaw=root.rotation?.y??0
    insert({x,y,z,root,citizen,walking,c:cos(yaw),s:sin(yaw)},true)
  }
  for(const a of active)if(a.passer||a.watchingCitizen)watchPasser(a,frame)
  encounters(active,frame,height)
  for(const a of active)if(a.traits.flight&&a.threat)startled.set(a.flock,a.threat)
  for(const a of active){
    a.echo=a.traits.flight&&!a.threat&&startled.has(a.flock)
    if(a.echo)a.threat=startled.get(a.flock)
    // A flock landing near the same cat should settle before reacting again.
    if(a.threat?.type==='cat')a.catSafeUntil=frame.now+15
    const focus=a.threat||(a.watch?viewer:null)
    if(focus){
      a.focusX=focus.x
      a.focusZ=focus.z
      a.attentiveUntil=frame.now+(a.threat?2.5:.45)
    }
  }
}

function begin(a,activity,until){
  a.activity=activity
  a.until=until
  a.goal=null
  a.speed=0
  a.lift=0
}
// Limit yaw velocity, then steer the eyes through the remaining angle.
function turnTo(a,heading,dt,rate){
  const error=angle(heading-a.yaw)
  const change=Math.max(-rate*dt,Math.min(rate*dt,error*(1-Math.exp(-rate*2.1*dt))))
  a.yaw=angle(a.yaw+change)
  a.turnRate=dt?change/dt:0
  return error-change
}

export function stepAnimal(a,frame,height){
  const {dt,now,time,wet,viewer}=frame
  if(a.leader?.active){
    const hen=a.leader
    const trailing=hen.goal&&hen.speed>.06
    const phase=trailing?PI-hen.yaw+(a.variation-.5)*2.65:a.id*2.4
    const radius=trailing?.42+.32*a.variation:.43
    a.homeX=hen.x+radius*cos(phase)
    a.homeZ=hen.z+radius*sin(phase)
    const gap=hypot(a.x-a.homeX,a.z-a.homeZ)
    if(!a.threat&&a.activity!=='flee'&&gap>.43&&now>=(a.followAt??0)){
      a.followAt=now+.18+.13*a.variation
      if(clear(a,a.homeX,a.homeZ,height)){
        if(!a.goal)begin(a,'walk',now)
        a.goal={x:a.homeX,z:a.homeZ,follow:true}
      }
    }
  }
  const bird=a.traits.flight
  const fleeing=a.activity==='flee'||a.activity==='fly'
  const sidestep=a.threat?.sidestep!==undefined
  if(!fleeing&&a.threat&&!(sidestep&&a.goal?.sidestep)&&now>=(a.retry??0)){
    const goal=target(a,a.threat,height,viewer)
    if(goal){
      begin(a,bird?'fly':sidestep?'walk':'flee',now)
      if(sidestep)goal.sidestep=true
      a.goal=goal
      a.trip=hypot(goal.x-a.x,goal.z-a.z)
      // A nearby bird launches first. Alarmed neighbours follow in a ripple.
      a.launch=now+(a.echo?.07+.11*a.variation:0)
    }else{
      begin(a,'alert',now+.45)
      a.retry=now+.45
    }
  }else if(!fleeing&&!a.goal&&!a.prey&&now>=a.until){
    if(a.watch||a.threat)begin(a,'alert',now+.35)
    else if(time===3||wet>=.7)begin(a,'rest',now+2)
    else if(a.activity==='rest'&&(a.type==='cat'||a.type==='dog'))
      begin(a,a.type==='cat'?'groom':'stretch',now+2.6)
    else if(a.activity==='forage'&&random(a)<.32)
      begin(a,'inspect',now+.55+random(a)*1.1)
    else if(a.activity==='forage'||a.activity==='rest'){
      const goal=target(a,null,height)
      begin(a,goal?'walk':'rest',now+1)
      a.goal=goal
    }else begin(a,random(a)<.23?'rest':'forage',now+1.5+random(a)*3)
  }else if(!fleeing&&a.watch&&a.activity!=='alert'&&!a.goal){
    begin(a,'alert',now+.45)
  }
  if(!a.goal){
    const attentive=a.activity==='alert'&&(a.watch||a.attentiveUntil>now)
    const dir=attentive?atan2(a.z-(a.focusZ??viewer.z),(a.focusX??viewer.x)-a.x):a.yaw
    const error=turnTo(a,dir,dt,bird?7:3.6)
    const glance=a.activity==='inspect'?.44*sin(3.2*now+a.id):0
    a.gaze+=(Math.max(-.64,Math.min(.64,error))+glance-a.gaze)*(1-Math.exp(-dt*12))
    return
  }
  const dx=a.goal.x-a.x,dz=a.goal.z-a.z,d=hypot(dx,dz)
  const fleeingNow=a.activity!=='walk'
  const turn=turnTo(a,atan2(-dz,dx),dt,fleeingNow?13:5)
  a.gaze+=(Math.max(-.42,Math.min(.42,turn))-a.gaze)*(1-Math.exp(-dt*12))
  if(fleeingNow&&now<a.launch)return
  const cruise=a.traits.walk*(.86+.14*a.variation)*(a.goal.stalk?.72:1)
  const catchUp=a.goal.follow?Math.min(a.traits.run,cruise+Math.max(0,d-.45)*.8):cruise
  const speed=fleeingNow?a.traits.run:a.goal.sidestep?1.32:catchUp
  const accel=speed/(fleeingNow?.105:.26)
  const braking=Math.sqrt(2*accel*d)
  const desired=Math.min(braking,speed*Math.max(0,cos(turn))**3)
  const step=Math.min(d,dt*Math.min(desired,a.speed+accel*dt))
  a.speed=dt?step/dt:0
  if(d>0){
    a.x+=dx*step/d
    a.z+=dz*step/d
    a.y=floor(a.x,a.z)
    a.distance+=step
  }
  if(a.activity==='fly'){
    const progress=1-(d-step)/a.trip
    const arch=sin(PI*progress)
    a.lift=Math.min(1.6+.25*a.variation,a.trip*.48)*arch*(1+.13*cos(PI*progress))
  }
  if(d-step<.001){
    begin(a,fleeingNow?'alert':'forage',now+(fleeingNow?.85:1.6+random(a)*2))
    a.retry=now+(bird?2:.35)
  }
}
