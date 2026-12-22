import {MathUtils} from 'three'
import {grainPose,grainRoutes} from './grainFleetCourse.js'

const {PI,cos,sin,atan2,hypot}=Math
const {smoothstep:ease,lerp,euclideanModulo:mod}=MathUtils
const angle=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t

// Recover the two actual release times from the course, once. Every other
// boat runs exactly the same course, with a different dispatch offset.
const lead=grainRoutes[0],calls=[]
for(let t=0;t<lead.period;t+=15){
  const p=grainPose(lead,t)
  if(p.action!=='unload'||p.transfer<=0||p.transfer>=3||calls.some(c=>c.dir===p.dir))continue
  const release=t+(.87-p.transfer)*10
  for(const route of grainRoutes)calls.push({
    route,dir:p.dir,x:p.x+2.11,z:p.z,release:mod(release+lead.offset-route.offset,lead.period)
  })
}
calls.sort((a,b)=>a.release-b.release)
export const grainCalls=calls

// One axle trace, with a tangent at each end of every straight. Integrate
// the inside and outside wheel distances separately through each bend.
function road(x,z,yaw){
  const pieces=[]
  let distance=0,turn=0
  function point(p,d){
    const a=p.yaw+p.curve*d,r=p.curve
    return {x:p.x+(r?(sin(a)-sin(p.yaw))/r:cos(a)*d),
      z:p.z+(r?(cos(a)-cos(p.yaw))/r:-sin(a)*d),
      yaw:a,distance:p.distance+d,turn:p.turn+r*d}
  }
  function add(length,curve=0){
    const p={x,z,yaw,distance,turn,curve,length}
    pieces.push(p)
    const end=point(p,length)
    x=end.x;z=end.z;yaw=end.yaw;distance=end.distance;turn=end.turn
    return path
  }
  const path={
    line:add,bend:(radius,quarters)=>add(Math.abs(quarters)*PI/2*radius,Math.sign(quarters)/radius),
    get length(){return distance},
    at(d){
      const p=pieces.find(p=>d<p.distance+p.length)??pieces.at(-1)
      return point(p,Math.max(0,Math.min(p.length,d-p.distance)))
    }
  }
  return path
}

// Keep the through lane open at the windlass. Turn outside the assay
// steps, and finish the empty return on the inland side of the towpath.
const loaded=road(-648.05,-3171.15,-PI/2).line(.45).bend(1.8,1).line(26.45).bend(1.8,-1).line(7.1)
const empty=road(-618,-3160,-PI/2).bend(1.8,2).line(5.3).bend(1.8,1)
  .line(26.45).bend(1.8,-1).line(2.25).bend(1.8,2)
const yard=road(-581,-3424.2,PI/2).line(5.8).bend(2,-1).line(18.8).bend(2,-1)
  .line(6.4).bend(2,-1).line(18.8).bend(2,-1).line(.6)

// Constant speed between short acceleration and braking ramps.
function travel(t,seconds,ramp=.42){
  t=Math.max(0,Math.min(seconds,t))
  const s=Math.min(t,seconds-t)
  const d=(s<ramp?s*s/(2*ramp):s-ramp/2)/(seconds-ramp)
  return t>seconds/2?1-d:d
}
const loadTime=22,unloadTime=11,leave=6*loadTime,arrive=leave+43,back=arrive+6*unloadTime,home=back+46
function cartAt(t){
  const out=travel(t-leave,arrive-leave,1.4),ret=travel(t-back,home-back,1.4)
  if(!ret)return loaded.at(out*loaded.length)
  const p=empty.at(ret*empty.length)
  p.distance+=loaded.length
  return p
}

export function yardCart(clock){
  const t=mod(clock,72)
  return yard.at(yard.length*travel(t,64,1.5))
}

function driver(cart,activity,grip){
  const {x,z,yaw,distance}=cart
  return {x:x-1.68*cos(yaw),z:z+1.68*sin(yaw),yaw,distance,activity,grip,cart}
}

export function yardShift(clock){
  const t=mod(clock,72)
  return driver(yardCart(clock),t<64?'return':'wait',1-ease(t,64,65)+ease(t,71,72))
}

// A porter clears the next sling by backing into the narrow aisle before
// pivoting. Both directions pass through the same gap beside the old chest.
function dockWalk(t,from,to){
  const a={x:-655.01,z:-3173.83},b={x:-653.55,z:-3173.83}
  const swivel=atan2(b.z-to.z,to.x-b.x)
  if(t<3.6){
    const dx=a.x-from.x,dz=a.z-from.z
    const d=travel(t-1.43,1.73,.25)*(dx+Math.abs(dz))
    return {x:from.x+Math.min(d,dx),z:from.z+Math.sign(dz)*Math.max(0,d-dx),
      yaw:PI*(1-ease(t,2.78,3.6)),distance:d,pivot:ease(t,2.78,3.6)}
  }
  const l=hypot(to.x-b.x,to.z-b.z),d=(l+b.x-a.x)*travel(t-3.6,5.68)
  const u=Math.max(0,(d-b.x+a.x)/l)
  return {x:u?lerp(b.x,to.x,u):a.x+d,z:lerp(b.z,to.z,u),
    yaw:swivel*(ease(d,1.08,2.08)-ease(d,l+.56,l+b.x-a.x)),distance:d+a.x-from.x+Math.abs(a.z-from.z)}
}

function courtWalk(t,from,to,out){
  const u=travel(t-2.1,2.21),a=atan2(from.z-to.z,to.x-from.x)+(out?0:PI)
  const yaw=out?angle(angle(0,a,ease(t,1.32,2.16)),PI,ease(t,3.72,4.44)):
    angle(angle(0,a,ease(t,1.25,1.98)),PI,ease(t,4.31,5.38))
  return {x:lerp(from.x,to.x,u),z:lerp(from.z,to.z,u),yaw,
    distance:u*hypot(to.x-from.x,to.z-from.z),pivot:ease(t,1.25,2.1)}
}

function carry(t,period,walk,from,to,start,end,index,next){
  const out=t<=period/2,s=out?t:period-t
  const p=walk(s,out?from:next,to,out)
  if(!out&&walk===dockWalk){
    p.yaw=s<3.6?PI:p.yaw+PI*(1-ease(s,9.32,10.56))
    p.pivot=ease(s,9.32,10.56)
  }
  const set=period/2-.45
  p.reach=(out&&t<1.5?start:end)===.74?.70:.54
  const grip=ease(t,.04,.56)-ease(t,set,set+.43)
  const lift=ease(t,.56,1.43)-ease(t,set-.65,set)
  const held=t>=.56&&t<set
  return {...p,index,grip,lift,held,base:out&&t<1.5?start:end,
    activity:!out?'return':t<1.43?'pickup':t<set-.65?'carry':'setDown'}
}

// On the far side of the bed the driver takes the first sack of
// each pair, then feeds it back across when the near side is clear.
function assist(p,t,duration,unloading){
  const {cart}=p
  const s=Math.min(t,duration-t)
  const along=unloading?.62*(1-ease(t,14,17)-ease(t,36,39)):
    .62*(ease(t,16,20)+ease(t,60,64)-1)
  const step=ease(s,1,2.5)
  const turn=ease(s,2.35,5.35)
  const beat=unloading?9.3:11.19,cycle=unloading?22:44
  const delta=mod(t-beat+cycle/2,cycle)-cycle/2
  const reach=ease(delta,-.91,-.33)-ease(delta,.28,.94)
  p.x+=step*.98
  p.z=lerp(p.z,cart.z+along,turn)
  p.yaw-=ease(s,1,2.32)*PI/2
  p.activity=reach?'relay':s<5.35?'walk':'wait'
  p.relay=true
  p.grip=reach
}

export function grainShift(clock){
  const phase=mod(clock,lead.period)
  const call=calls.findLast(c=>c.release<=phase)??calls.at(-1)
  const t=mod(phase-call.release,lead.period),cart=cartAt(t)
  const sacks=[],trays=[]
  const next=calls[(calls.indexOf(call)+1)%calls.length]
  const until=mod(next.release-phase,lead.period)
  const stand={x:-655.01,z:-3173.83},waiting={x:-620.02,z:-3160}
  function pickup(i,c=call){
    return {x:c.x+(i%2?-1:1)*.395*.77+.54,z:c.z+c.dir*(-.351+(i>>1)*.71)}
  }
  const unload=i=>({x:-619.01,z:-3160+((i>>1)-1)*.62})
  function wait(a,b,t,yaw){
    const u=travel(t,2.1)
    return {x:lerp(a.x,b.x,u),z:lerp(a.z,b.z,u),yaw,distance:u*hypot(b.x-a.x,b.z-a.z),activity:'wait',grip:0}
  }
  let porter=wait(stand,pickup(0,next),2.1-until,PI)
  let receiver=wait(waiting,unload(5),t-arrive+2.1,0)
  if(t>=back)receiver=wait(waiting,waiting,0,0)
  for(let i=0;i<6;i++){
    const row=i>>1,outer=i%2
    const z=call.z+call.dir*(-.351+row*.71)
    const x=call.x+(outer?-1:1)*.395*.77
    const a=t-i*loadTime,b=t-arrive-(5-i)*unloadTime
    const along=(row-1)*.62,near=.31,far=-.31
    const slide=outer?0:ease(a,10.55,11.25)-ease(b,-.74,0)
    const across=lerp(near,far,slide)
    const stock={x:-621.06,z:-3161.75+i*.69}
    if(a>=0&&a<loadTime){
      porter=carry(a,loadTime,dockWalk,pickup(i),{x:-649.06,z:-3171.15+along},.052,.74,i,i===5?stand:pickup(i+1))
    }
    if(b>=0&&b<unloadTime){
      receiver=carry(b,unloadTime,courtWalk,unload(i),{x:stock.x+.54,z:stock.z},.74,0,i,i?unload(i-1):waiting)
    }
    if(t<row*10)continue
    if(!outer)trays.push({x:call.x,z})
    if(a<.56)sacks.push({i,x,z,y:.039+.067*.77,state:'jetty'})
    else if(a<10.55)sacks.push({i,state:'porter'})
    else if(b<.56)sacks.push({i,x:cart.x+along*cos(cart.yaw)+across*sin(cart.yaw),
      z:cart.z-along*sin(cart.yaw)+across*cos(cart.yaw),state:'cart'})
    else if(b<5.05)sacks.push({i,state:'receiver'})
    else sacks.push({i,...stock,state:'stored'})
  }
  const grip=ease(t,leave-1,leave)-ease(t,arrive,arrive+1)+ease(t,back-1,back)-ease(t,home,home+1)
  const carter=driver(cart,t<leave||t>=home?'wait':t<arrive?'transport':t<back?'check':'return',grip)
  if(t<leave-1)assist(carter,t,leave-1,false)
  if(t>=arrive+1&&t<back-1)assist(carter,t-arrive-1,back-arrive-2,true)
  return {t,call,cart,carter,porter,receiver,sacks,trays}
}
