import {riderOffset} from '../simulation/rider.js'
import {MathUtils} from 'three'
import {passAnimal} from '../simulation/passers.js'
import {traffic} from './avoidance.js'
import {socialPose} from './socialPose.js'

const socialPath={seconds:.85,width:1.45,height:1.5,behind:.75}
const {clamp,smoothstep}=MathUtils
const {sin,cos,hypot,atan2}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const turn=(angle)=>atan2(sin(angle),cos(angle))
const lines=[
  ['掌柜的，今日生意可好？','托福，刚开张。'],
  ['这几样都是新到的？','今早才到，您慢慢挑。'],
  ['能再便宜些么？','您是熟客，少算两文。']
]

const tradeLines=[
  [/饼|餅|食摊/,['这炉饼出锅了么？','刚出炉，当心烫手。']],
  [/布|绫|綾|絹/,['可有素净些的布？','这匹青的，裁春衫正好。']],
  [/茶/,['今日沏的什么茶？','新到的春茶，尝一盏？']],
  [/果/,['这果子甜不甜？','熟透了，挑两个尝尝。']],
  [/陶|瓷/,['这只碗还有一对么？','有呢，我给您包好。']],
  [/灯/,['这灯笼能照多久？','添一回油，够走到家了。']]
]

const familyLines=[
  [/饼|餅|食摊/,['那炉饼好香呀！','回去时捎两个，给阿婆也尝尝。']],
  [/布|绫|綾|絹/,['那匹布像水一样亮！','你看，风一吹就起波纹了。']],
  [/茶/,['那盏茶上怎么有白花？','那是茶沫，打出来的。']],
  [/果/,['那一筐都熟了么？','瞧，底下还有青的呢。']],
  [/陶|瓷/,['那只小碗，我一只手就能捧住！','可得两只手捧稳了。']],
  [/灯|燈/,['那盏灯，点起来是什么样？','等天黑了，咱们再来看。']],
  [/桥市摊主/,['船上的货也在这儿卖么？','嗯，天刚亮就有人来卸货了。']]
]
const outing=a=>['赶早市','结伴逛街'].includes(a.root.userData.routine)

function cancel(a){
  if(a.task?.pair)a.task.pair.cancelled=true
  a.task=null
  const data=a.root.userData
  delete data.social
  delete data.emotion
  delete data.saying
}

export function resetSocial(a){
  cancel(a)
  a.gesture?.restore()
  a.shiftX=a.shiftZ=a.twist=a.cooldown=a.nextLook=a.nextGreeting=0
  a.animalLook=null
  a.nextAnimalLook=0
  a.clock.blocked=false
  a.clock.rate=1
  a.clock.limit=1
  a.clock.space=a.clock.keepSide=0
}

// Inspect neighbours at a lower frequency than animation. All choices use
// the same last completed frame, not partially advanced positions.
export function streetLife(people,low,height){
  const seen=new WeakSet(),near=[]
  let nextScan=0,nextChat=1.2,nextOuting=1.2,exchange=0
  function clear(p,q,walking=false){
    if(Math.abs(p.y-q.y)>.6)return false
    if(!height)return true
    const steps=Math.max(2,Math.ceil(distance(p,q)/(walking?.27:.55)))
    for(let i=1;i<steps;i++){
      const u=i/steps,y=p.y+(q.y-p.y)*u
      const h=height(p.x+(q.x-p.x)*u,p.z+(q.z-p.z)*u,y,walking?.22:.04,walking?1.78:1.45)
      if(walking?Math.abs(h-y)>.24:h-y>1.3)return false
    }
    return true
  }

  function roomToHelp(a,victim,p){
    const q=a.root.position,dx=p.x-q.x,dz=p.z-q.z
    for(const b of near){
      if(b===a||b===victim)continue
      const r=b.root.position
      if(Math.abs(q.y-r.y)>.55)continue
      const t=clamp(((r.x-q.x)*dx+(r.z-q.z)*dz)/(dx*dx+dz*dz),0,1-.6/Math.max(.6,hypot(dx,dz)))
      if(hypot(r.x-q.x-t*dx,r.z-q.z-t*dz)<.52)return false
    }
    return clear(q,p,true)
  }
  function incident(now,fall,victim){
    if(seen.has(fall))return
    seen.add(fall)
    const p=fall.origin,list=[]
    for(const a of near){
      if(a===victim||a.reaction||a.task?.kind==='help')continue
      const q=a.root.position,d=distance(p,q)
      if(d>8||!clear(p,q))continue
      const family=a.clock===victim?.clock
      const facing=((p.x-q.x)*cos(a.root.rotation.y)-(p.z-q.z)*sin(a.root.rotation.y))/Math.max(.01,d)
      list.push({a,d,family,direct:family||d<3.3||d<5.8&&facing>-.18})
    }
    list.sort((a,b)=>Number(b.family)-Number(a.family)||a.d-b.d)
    let helper=false,count=0
    for(const {a,d,family,direct} of list){
      if(count>=(low?5:8))break
      // A neighbour further away hears a witness, never a cascading loop.
      if(!direct&&!list.some(r=>r.direct&&r.a.task?.fall===fall&&
          distance(r.a.root.position,a.root.position)<3.4))continue
      const q=a.root.position,child=a.root.userData.kind==='child'
      const canHelp=!helper&&direct&&!child&&d<2.65&&d>.43&&
        (family||a.visit&&!a.root.userData.neighbour||a.root.name.startsWith('顾客'))&&roomToHelp(a,victim,p)
      const kind=canHelp?'help':direct?'watch':'glance'
      const start=now+(direct?.06+.065*d:.68+.055*d)
      const end=family?now+2.98:canHelp?now+3.95:start+(direct?2.35+.22*(count%4):1.38)
      cancel(a)
      a.task={kind,start,end,fall,victim,family,from:fall.center??fall.origin,alarm:direct&&d<3.65,
        handSide:sin(a.root.rotation.y)*(p.x-q.x)+cos(a.root.rotation.y)*(p.z-q.z)>0?1:0}
      if(canHelp)helper=true
      count++
    }
    nextChat=Math.max(nextChat,now+5)
    nextOuting=nextChat
  }

  function canGreet(a,now){
    return a.visit?.activity==='walk'&&!a.task&&!a.reaction&&!a.rejoin&&!a.turning&&
      a.distance<9&&now>=a.nextGreeting&&a.clock.rate>.8&&!a.clock.clear
  }
  function greet(a,b,now){
    if(!canGreet(a,now)||!canGreet(b,now))return
    const first=a.root.userData.citizen,second=b.root.userData.citizen
    if(!first||!second||a.routeNow!==b.routeNow&&first.home.id!==second.home.id)return
    if(!clear(a.root.position,b.root.position))return
    const pair={}
    for(const walker of [a,b]){
      const reply=walker===b
      walker.task={kind:'greet',pair,other:reply?a:b,start:now+(reply?.22:0),end:now+1.08}
      walker.nextGreeting=now+18
    }
  }

  // Children follow their parent by one step. They can see a display
  // together only on the straight approach to their side of the street.
  function familyDisplay(parent,best){
    const child=parent.child
    if(!outing(parent)||!near.includes(child)||child.distance>=8||child.task||child.reaction||
       parent.turning||child.turning||parent.rejoin||child.rejoin)return
    const p=child.root.position,c=cos(child.laneYaw),s=sin(child.laneYaw)
    const outside=parent.routeNow[0]==='z'?-1:1
    let choice
    for(const vendor of near){
      if(!vendor.vendor||vendor.duty||vendor.reaction||vendor.rejoin||vendor.task||vendor.indoors)continue
      const shop=vendor.root.userData.citizen
      if(!shop.ferry&&parent.lotId!==vendor.lotId)continue
      const q=vendor.root.position,dx=q.x-p.x,dz=q.z-p.z
      const ahead=dx*c-dz*s,across=(dx*s+dz*c)*outside
      if(ahead<.45||ahead>2.45||across<.85||across>3.6)continue
      const score=.75+.48*child.distance+.26*Math.abs(ahead-1.2)
      if(score>=best)continue
      const dialogue=familyLines.find(([pattern])=>pattern.test(shop.occupation))?.[1]
      if(!dialogue||!clear(p,q)||!clear(parent.root.position,q))continue
      best=score
      choice={vendor,household:shop.household,lines:dialogue,hand:Number(outside>0),score}
    }
    return choice
  }

  function converse(now){
    let best=Infinity,customer,seller,display
    for(const a of near){
      if(a.task||a.reaction||a.cooldown>now||a.distance>10)continue
      if(a.child&&now>=nextOuting){
        const stall=familyDisplay(a,best)
        if(stall){
          display=stall
          customer=a.child;seller=a;best=stall.score
        }
      }
      if(now<nextChat)continue
      if(a.child&&a.root.userData.routine==='归家'&&near.includes(a.child)&&
          !a.child.task&&!a.child.reaction&&a.distance<6&&a.distance-1<best){
        display=null
        customer=a;seller=a.child;best=a.distance-1
      }
      if(!a.root.name.startsWith('顾客')&&a.visit?.activity!=='browse')continue
      for(const b of near){
        if(!b.vendor||b.duty||b.reaction||b.task||b.cooldown>now)continue
        const p=a.root.position,q=b.root.position,d=distance(p,q)
        const familiar=b.root.userData.citizen&&a.root.userData.citizen?.regularAt===b.root.userData.citizen.household
        const score=d+.52*a.distance-(familiar?.45:0)
        if(d<.78||d>2.95||score>=best||!clear(p,q))continue
        customer=a;seller=b;best=score;display=null
      }
    }
    if(now>=nextChat)nextChat=now+.65
    nextOuting=now+.35
    if(!customer)return
    const trade=seller.root.userData.citizen?.occupation
    const special=tradeLines.find(([pattern])=>pattern.test(trade))?.[1]
    const guest=customer.root.userData.citizen
    const shop=seller.root.userData.citizen
    let dialogue=lines[exchange%lines.length]
    if(display)dialogue=display.lines
    else if(customer.child===seller)dialogue=['天快黑了，咱们回家吧。','好，明日还来！']
    else if(special&&exchange%2===0)dialogue=special
    else if(guest&&shop&&guest.regularAt===shop.household)
      dialogue=[shop.name[0]+'掌柜，还照老样子。','早给你留了一份！']
    const pair={lines:dialogue,display}
    exchange++
    for(const a of [customer,seller]){
      const other=a===customer?seller:customer
      a.task={kind:'chat',pair,other,start:now,end:now+4,reply:a===seller}
      a.cooldown=now+24
    }
    nextChat=now+9
    // A family may pass the whole stand during the merchant cooldown.
    nextOuting=now+5
  }

  function advance(now,dt,viewer,quiet,ride,heroFall,path){
    near.length=0
    const scan=now>=nextScan||now<nextScan-.25
    const riding=ride?.mode==='riding'&&ride.speed>2.5
    for(const a of people){
      const q=a.reaction?.center??a.reaction?.origin??a.root.position
      a.distance=distance(q,viewer)
      if(a.root.visible&&a.lateral!==undefined&&a.distance<22){
        near.push(a)
        // Decide for both parties before either can commit to stopping.
        a.danger=riderOffset(ride,q.x-viewer.x,q.y-viewer.y,q.z-viewer.z,socialPath)!==null
      }
      else if(a.task)cancel(a)
      if(scan){
        if(now>=a.clock.keepSide)a.clock.space=0
        a.clock.limit=1
      }
      a.clock.hold=!!a.clock.arrived
      a.clock.clear=false
      a.stopped=!!a.clock.arrived
    }
    if(heroFall)incident(now,heroFall,null)
    for(const a of near){
      if(a.reaction?.center)incident(now,a.reaction,a)
      else if(a.root.userData.reaction==='stagger'&&!seen.has(a.reaction)){
        seen.add(a.reaction)
        for(const b of near){
          if(b===a||b.task||b.reaction||distance(a.root.position,b.root.position)>2.6)continue
          if(!clear(a.root.position,b.root.position))continue
          b.task={kind:'glance',from:a.reaction.origin,start:now+.18,end:now+1.36}
        }
      }
    }
    if(scan&&now>=Math.min(nextChat,nextOuting)&&!quiet&&!riding)converse(now)
    let looks=0
    for(const a of near){
      const {clock,task,danger}=a,p=a.root.position
      const dx=p.x-viewer.x,dz=p.z-viewer.z
      if(danger)clock.clear=true
      if(!task){
        if(scan&&path&&looks<2&&!a.reaction&&a.nextLook<now&&a.distance<2.8&&
           dx*path.dx+dz*path.dz>0&&clear(p,viewer)){
          a.task={kind:'notice',from:viewer,start:now,end:now+1.05}
          a.nextLook=now+5
          looks++
        }
        continue
      }
      if(task.kind==='notice')task.from=viewer
      const display=task.pair?.display
      if(task.kind==='greet'&&(a.visit.activity!=='walk'||task.other.visit.activity!=='walk'))task.pair.cancelled=true
      if(display){
        const b=display.vendor
        if(!outing(a)||!b.root.visible||b.indoors||b.reaction||b.root.userData.citizen.household!==display.household)
          task.pair.cancelled=true
      }
      const gone=task.fall&&task.fall!==(task.victim?task.victim.reaction:heroFall)
      if(a.reaction||now>=task.end||now<task.start-1.5||
         task.pair&&(quiet||danger||task.other.danger||task.pair.cancelled||task.other.reaction||task.other.task?.pair!==task.pair)||
         gone&&task.fall.recovery<.95){
        cancel(a)
        continue
      }
      if(now<task.start)continue
      task.danger=danger
      const pause=task.kind==='chat'||task.kind==='help'||task.kind==='watch'
      a.stopped=a.clock.arrived||!danger&&pause&&now<task.end-.36
      if(a.stopped)clock.hold=true
    }
    if(scan){
      traffic(near,now,!quiet&&!riding&&!heroFall?greet:null)
      for(const a of near)passAnimal(a,now,quiet||riding||heroFall)
      nextScan=now+.12
    }
    for(const a of people){
      const c=a.clock
      if(c.tick===now)continue
      c.tick=now
      const target=c.clear?1:c.hold||c.blocked?0:c.limit
      c.blocked=false
      if(c.paused)continue
      c.rate=c.clear||dt>.25?1:MathUtils.lerp(c.rate,target,1-Math.exp(-dt*(target<c.rate?16:9)))
      if(Math.abs(c.rate-target)<.003)c.rate=target
      c.delay+=dt*(1-c.rate)
    }
  }
  return {advance}
}

// Direct gaze, expression and gestures are driven by simulation time.
// Keep the base route yaw separate from the turn towards a speaker.
export function socialMotion(a,now,dt){
  const task=a.task,p=a.root.position
  const live=task&&now>=task.start
  const t=live?now-task.start:0
  const weight=live?smoothstep(t,0,.26)*smoothstep(task.end-now,0,.4):0
  const helping=live&&task.kind==='help'&&!task.danger
  const focus=live&&(task.other?.root.position??task.from)
  const display=live&&task.pair?.display
  const reply=display?smoothstep(t,1.48,2.15):0
  let x=0,z=0
  if(helping){
    const length=distance(p,focus)
    // Match the final approach to arm reach. Keep clearance while the
    // casualty is prone, closing the last few centimetres during the rise.
    const reach=clamp(a.root.scale.x/1.7,.82,1.12)
    const spacing=.55*reach-.075*smoothstep(task.fall.recovery,.08,.55)
    const step=clamp(length-spacing,0,2.12)*smoothstep(t,.12,1.43)*smoothstep(task.end-now,0,task.family?.48:1.2)
    if(length>.01){x=(focus.x-p.x)*step/length;z=(focus.z-p.z)*step/length}
  }
  const dx=x-a.shiftX,dz=z-a.shiftZ
  const move=Math.min(1,dt*1.86/Math.max(.0001,hypot(dx,dz)))
  a.shiftX+=dx*move
  a.shiftZ+=dz*move
  a.stepping=dt?Math.min(1,hypot(dx,dz)*move/dt):0
  p.x+=a.shiftX
  p.z+=a.shiftZ
  let yaw=0
  if(live){
    const previous=task.yaw??0
    let angle=atan2(p.z-focus.z,focus.x-p.x)-a.root.rotation.y
    if(display){
      const q=display.vendor.root.position
      const stall=atan2(p.z-q.z,q.x-p.x)-a.root.rotation.y
      angle=stall+reply*turn(angle-stall)
    }
    yaw=task.yaw=clamp(previous+turn(angle-previous),-Math.PI,Math.PI)
  }
  const greeting=live&&task.kind==='greet'
  const body=greeting?0:helping?1:!a.stopped?.08:a.vendor?.18:.64
  a.twist+=clamp(yaw*weight*body-a.twist,-dt*4.8,dt*4.8)
  a.root.rotation.y+=a.twist
  if(!live)return
  const data=a.root.userData
  const alarm=task.alarm?weight*(1-smoothstep(t,.27,.68)):0
  const chat=task.kind==='chat'
  const begin=task.reply?2:.22,end=task.reply?3.82:1.91
  const speak=chat&&t>=begin&&t<end
  const emphasis=chat?smoothstep(t,begin,begin+.26)*(1-smoothstep(t,end-.30,end))*weight:0
  const point=display&&!task.reply?smoothstep(t,.18,.67)*(1-smoothstep(t,1.32,1.87)):0
  data.social=task.alarm&&t<.6?'startle':chat?speak?'talk':'listen':task.danger?'glance':task.kind
  if(point>0)data.social='point'
  data.emotion=data.social==='startle'?'alarmed':chat||greeting?'friendly':helping?'concerned':'curious'
  if(speak)data.saying=task.pair.lines[Number(task.reply)]
  else if(helping&&t>.85&&t<2.65)data.saying='来，扶着我的手。'
  else delete data.saying
  const help=helping?(1-smoothstep(distance(p,focus),.72,1.23))*smoothstep(t,.92,1.57)*(1-smoothstep(task.fall.recovery,.69,.97)):0
  a.expression={
    yaw:clamp(turn(yaw-a.twist),-1.14,1.14)*weight,
    pitch:greeting?-.23*sin(Math.PI*smoothstep(t,.11,.65))*weight:task.fall?-.27*weight*(1-task.fall.recovery):chat?
      ((speak?.05:.095)*sin(7*t)+reply*(task.reply?-.29:.33))*weight:0,
    point,target:point?display.vendor.root.position:null,arm:display?.hand,
    listen:chat&&!speak?weight*(.5+.5*sin(t*4)):0,
    look:task.kind==='watch'?weight*(1-alarm):0,
    alarm,speechTime:t-begin,emphasis,
    gesture:display&&!task.reply?0:emphasis*(.65+.32*sin(t*7)),
    help,fall:task.fall,handSide:task.handSide
  }
}

export function showGesture(a){
  if(!a.expression)return
  a.gesture??=socialPose(a.root)
  a.gesture.apply(a.expression)
  a.expression=null
}
