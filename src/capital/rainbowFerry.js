import {rainbow,passengerPiers} from './bridgeMarket.js'
import {crossing} from './westFerry.js'
import {atX,transitPose,departures,transitLength} from './bianCourse.js'

// A narrower version of the double-ended west punt. Leave both moored
// passenger boats on their lines. Board end-on from the inside
// corner of each shelter, clear of the six existing swimming steps.
export const puntSize={half:crossing.half*.85,beam:crossing.beam*.7,deck:crossing.deck}
const {half,beam,deck}=puntSize
const lip=8.4
export const rainbowStops=passengerPiers.map(p=>{
  const dir=Math.sign(p.z),x=rainbow.x+p.x,z=rainbow.z
  const lane=dir>0?3.16:1.52
  const point=(u,v)=>[x+dir*u,z+dir*v]
  return {dir,x,z,lane,point,berth:x+dir*(lip+half),name:dir>0?'虹桥西埠':'虹桥东栈'}
})
const [west,east]=rainbowStops

// Reverse these points for the upstream trip. The penultimate board on
// either end is before the automatic catch. Aim straight for the other
// end from there, so held movement walks the passenger off at arrival.
export const rainbowPassage=rainbowStops.flatMap(({dir,lane,point})=>{
  const path=[[4.92,13.4],[4.92,5.99],[6.19,5.99],[6.19,lane],[9.2,lane]]
  if(dir<0)path.reverse()
  return path.map(([u,v])=>point(u,v))
})

// Keep south of both the downriver traffic and the low north-side film
// track. Ease to a stop before the only shared water, just past the raft
// berths. The upstream trip runs the same two legs in reverse.
export const passingPoint=rainbow.x+86
const hold=passingPoint,cruise=4.6
const lane=x=>transitPose(atX(x)).z
const knots=[
  [west.berth,west.z+west.lane,0],
  [rainbow.x-77,lane(rainbow.x-77)+4.43,.041],
  [rainbow.x+60,lane(rainbow.x+60)+4.13,.02],
  [hold,lane(hold)+4.02,0],
  [east.berth,east.z-east.lane,0]
]
export function riverPoint(x,out={}){
  let i=1
  while(i<knots.length-1&&x>knots[i][0])i++
  const [a,z,m]=knots[i-1],[b,y,n]=knots[i]
  const t=(x-a)/(b-a),rise=(y-z)/(b-a)
  const k=3*rise-2*m-n,l=m+n-2*rise
  out.x=x
  out.z=z+(x-a)*(m+t*(k+t*l))
  const slope=m+t*(2*k+3*t*l)
  out.u=1/Math.hypot(1,slope)
  out.v=slope*out.u
  return out
}
const from=atX(hold)-12,to=atX(east.berth)+12
// 2 s linear acceleration and braking per leg. Allow one extra frame
// for the traffic clock, which runs after the 90 Hz passenger controller.
const windowSeconds=(east.berth-hold)/cruise+2.2
function clear(run,seconds){
  const first=from-1.2*seconds
  for(const departure of departures){
    const s=(departure+run)%transitLength
    if(s>=first&&s<=to)return false
  }
  return true
}

// The two short return boards have a rail round the outside and a hinged
// bar over the opening. Coordinates are in the reflected pier frame.
export function boardLevel(lane,v){
  return deck*Math.min(1,Math.max(0,(6.02-v)/(6.02-lane)))
}
export function landingRails({lane}){
  return [
    [5.56,lane-.94,5.56,5.02],[5.56,lane-.94,8.33,lane-.94],
    [8.33,lane+.94,6.84,lane+.94],[6.84,lane+.94,6.84,6.36],
    [6.84,6.36,5.56,6.36]
  ]
}
const rails=rainbowStops.map(landingRails)

export function rainbowFerry(){
  const pose=riverPoint(west.berth)
  let home=west,underway=false,aboard=false,landed=false
  let origin,target,elapsed,duration,run=0,waiting=false
  let along,across,stroke=0,speed=0,queued=false,stepped=false,previous=0
  function leg(end){
    origin=pose.x
    target=end
    elapsed=0
    duration=Math.abs(target-origin)/cruise+2
    waiting=origin===east.berth||target===east.berth
  }
  function sail(dt){
    if(waiting&&!clear(run,windowSeconds))return
    waiting=false
    elapsed=Math.min(duration,elapsed+dt)
    const t=elapsed,r=duration-t
    const distance=cruise*(t<2?t*t/4:r<2?duration-2-r*r/4:t-1)
    speed=home.dir*cruise*Math.min(1,t/2,r/2)
    const x=r===0?target:origin+home.dir*distance
    const dx=x-pose.x,z=pose.z
    riverPoint(x,pose)
    stroke+=Math.hypot(dx,pose.z-z)*1.24
    if(r>0)return
    if(target===hold)return leg(home===west?east.berth:west.berth)
    home=home===west?east:west
    underway=false
    landed=aboard
    aboard=false
  }
  return {
    pose,
    get speed(){return speed},
    get stroke(){return stroke},
    get throttle(){return speed/cruise},
    get docked(){return underway?null:home},
    get busy(){return underway},
    get occupied(){return aboard},
    get waiting(){return waiting||queued},
    // Called by the common river clock. A paused passenger holds only
    // the last approach, never a convoy on the long parallel leg.
    holdTraffic(s,dt){
      return underway&&!waiting&&(origin===east.berth||target===east.berth)&&!clear(s,dt)
    },
    clearLane(s){return (waiting||queued)&&!clear(s,windowSeconds)},
    observe(s,time){
      run=s
      // A destination change or the river film relinquishes the passenger.
      // Finish the empty trip even while the travel controller is asleep.
      if(!stepped&&underway&&!aboard&&time>previous)sail(Math.min(.1,time-previous))
      stepped=false
      previous=time
    },
    release(){aboard=landed=queued=false},
    support(x,z,radius=.24,body=1.84){
      const dx=x-pose.x,dz=z-pose.z
      if(Math.abs(dx)<5&&Math.abs(dz)<5){
        const a=Math.abs(dx*pose.u+dz*pose.v),b=Math.abs(dz*pose.u-dx*pose.v)
        if(a<=half+.02&&b<=beam){
          if(body>2.1||b+radius>.86)return deck+.94
          return deck
        }
      }
      const i=x<rainbow.x?0:1,stop=rainbowStops[i]
      const u=(x-stop.x)*stop.dir,v=(z-stop.z)*stop.dir
      if(u<5||u>9||v<0||v>7)return
      const pad=.06+radius
      for(const [a,b,c,d] of rails[i]){
        if(u>=Math.min(a,c)-pad&&u<=Math.max(a,c)+pad&&
           v>=Math.min(b,d)-pad&&v<=Math.max(b,d)+pad)return .89
      }
      const side=Math.abs(v-stop.lane)
      if((underway||home!==stop)&&Math.abs(u-8.16)<pad&&side<1+radius)return .87
      if(u>=5.49&&u<=6.9&&v>=stop.lane-.99&&v<=6.41||
         u>=6.9&&u<=lip+.01&&side<=.99){
        if(body>2.1)return .89
        return boardLevel(stop.lane,v)
      }
    },
    step(dt,state,velocity,walkX){
      stepped=true
      queued=false
      const {p}=state
      const stop=p.x<rainbow.x?west:east
      const u=(p.x-stop.x)*stop.dir,v=(p.z-stop.z)*stop.dir
      const foot=!state.air&&!state.flight&&!state.ragdoll&&!state.swimming
      const near=foot&&u>3.9&&u<15&&v>.4&&v<14.5&&Math.abs(p.y)<.46
      const onDeck=near&&!state.ride&&home===stop&&u>=lip&&
        Math.abs(v-stop.lane)<.63&&Math.abs(p.y-deck)<.04
      if(!underway){
        if(!onDeck)landed=false
        const board=onDeck&&!landed&&Math.abs(p.x-home.berth)<.56&&walkX*home.dir>.04
        const call=near&&!state.ride&&home!==stop&&u>5.6&&u<lip&&v<6.42
        // Until the east entrance opens the ramp remains down. Backing
        // off or cancelling a tour must return control immediately.
        if(board&&home===east&&!clear(run,windowSeconds)){
          queued=true
          velocity.setScalar(0)
          state.ferry='候渡 · 等行船驶过，可原路退回'
          return true
        }
        if(board||call){
          if(board){
            along=p.x-pose.x
            across=p.z-pose.z
          }
          underway=true
          aboard=board
          leg(hold)
        }
      }
      if(aboard&&(!foot||state.ride||Math.hypot(p.x-pose.x,p.z-pose.z)>1.25))aboard=false
      const carry=aboard
      if(underway)sail(dt)
      if(carry){
        p.set(pose.x+along*pose.u-across*pose.v,deck,pose.z+along*pose.v+across*pose.u)
        velocity.setScalar(0)
        state.ferry=landed?'已靠岸 · 沿跳板下船':waiting?'候渡 · 礼让汴河行船':
          home===west?'穿虹桥 · 往东栈':'穿虹桥 · 往西埠'
        return true
      }
      if(near)state.ferry=state.ride?'请在岸边下马后登船':underway?'候渡 · 客船正在驶来':
        home!==stop?'走上侧面跳板唤船':landed?'已靠岸 · 沿跳板下船':'虹桥客渡 · 沿跳板走到船中'
      return false
    }
  }
}
