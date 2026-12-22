import {Matrix4,Vector3} from 'three'
import {makeBird,makeSurface} from './anima/runtime.js'

const {sin,cos,PI,min,max}=Math

// Keep a single ground route through the wing change. The source samplers
// normally tour a display circle and a high flight orbit independently.
export function pigeonMotion(model,a,phase){
  const ground=makeSurface(),control={}
  const walk=makeBird({model,phase,ground,activity:'ground',wingControl:control})
  const fly=makeBird({model,phase,ground,activity:'flight'})
  const neck=new Vector3().fromArray(model.anchors.neck)
  const offset=new Vector3().fromArray(model.anchors.head).sub(neck)
  const head=new Vector3(),turn=new Matrix4()
  const shank=model.anchors.feet[1]-model.foot
  let peck=0,weight=0
  return input=>{
    const airborne=a.lift>.012
    const stride=a.distance/.14*2*PI
    const t=input.seconds*(.94+.12*a.variation)+phase
    const dip=a.activity==='forage'?max(0,sin(t*6.3+.52*sin(2*t)))**3:0
    const blend=1-Math.exp(-input.dt*19)
    peck+=(dip-peck)*blend
    weight+=(min(1,a.speed/.24)-weight)*blend
    if(airborne)weight=0
    control.nod=a.activity==='alert'?.12:0
    const pose=airborne?fly(input):walk(input)
    pose.position.set(a.x,a.y-model.foot+a.lift,a.z)
    pose.forward.set(cos(a.yaw),0,-sin(a.yaw))
    pose.across.set(sin(a.yaw),0,cos(a.yaw))
    if(airborne){
      const progress=1-Math.hypot(a.goal.x-a.x,a.goal.z-a.z)/a.trip
      pose.bank=-.025*a.turnRate
      pose.pitch=.19*cos(PI*progress)+.16*max(0,progress-.75)*4
      return pose
    }
    // A supporting toe travels backwards at street speed. Only the swing
    // foot lifts. Leave both feet planted during pecks and pauses.
    const m=pose.transforms
    for(const [i,leg] of m.feet.entries()){
      const p=stride+i*PI
      leg.elements[4]=-.14*weight*Math.asin(cos(p))/(2*PI*shank)
      leg.elements[0]=1
      leg.elements[1]=0
      leg.elements[5]=1-.22*weight*max(0,-sin(p))
    }
    m.neck.makeRotationZ(-1.24*peck+.11*weight*sin(2*stride)).setPosition(neck)
    head.copy(offset).applyMatrix4(m.neck)
    m.head.multiply(turn.makeRotationY(a.gaze)).multiply(turn.makeRotationZ(-1.33*peck)).setPosition(head)
    return pose
  }
}

// The goose has a long neck and a separate bill. Pivot around the centre of
// the throat, then solve the last part of the reach against the waterline.
function swimmingGoose({model,phase},water){
  const {anchors}=model
  const throat=new Vector3().fromArray(anchors.neck)
  const tail=new Vector3().fromArray(anchors.tail)
  const head=new Vector3().fromArray(anchors.head)
  const bill=new Vector3().fromArray(anchors.beak).sub(head)
  const reach=head.clone().sub(throat)
  const length=reach.length(),rest=Math.atan2(reach.x,reach.y)
  const joint=new Vector3(),tip=new Vector3()
  const turn=new Matrix4()
  return (pose,t)=>{
    const m=pose.transforms
    const cycle=t*.86+phase
    const feed=max(0,-cos(cycle))
    const dip=1-(1-feed**5)**2
    const sway=sin(1.43*t+phase)
    const glance=(.19*sin(.97*t+phase)+.12*sin(2.3*t))*(1-dip)
    const nod=.052*sin(2.24*t+phase)-.79*max(0,-cos(cycle+.09))**3
    const height=.043+.004*sin(t*3.18+phase)
    pose.position.y=water.frame.position.y+height
    pose.pitch=.008*sway-.092*dip
    pose.bank=.013*sin(t*2.41+phase)
    m.head.makeRotationY(glance).multiply(turn.makeRotationZ(nod))
    tip.copy(bill).applyMatrix4(m.head).add(throat)
    const y=height+tip.x*sin(pose.pitch)+tip.y*cos(pose.pitch)
    const contact=Math.acos(max(-1,min(1,(-.012-y)/length)))-rest+pose.pitch
    const lean=(.08+.075*sway)*(1-dip)+contact*dip
    m.neck.makeRotationZ(-lean)
    // Lead the glance with the head and let the base follow slightly.
    m.neck.elements[6]=-.08*glance
    m.neck.setPosition(throat)
    m.head.setPosition(joint.copy(reach).applyMatrix4(m.neck))
    // The folded wings and tail are authored in their swimming pose.
    m.tail.makeRotationY(.037*sway).multiply(turn.makeRotationZ(.025*sway))
      .setPosition(tail)
    pose.bill=tip.copy(bill).applyMatrix4(m.head)
    pose.action=dip>.4?'Dabbling':'Swimming'
  }
}

// Movement, head dips and paddling share the same continuous local clock.
// Paddling speeds up on approach and slows after dark.
export function waterMotion(options,water,patch){
  const swim=makeBird({...options,water})
  const {phase}=options
  const goose=options.model.key==='domestic-goose'?swimmingGoose(options,water):null
  const pace=.86+.11*cos(phase*1.37)
  let clock,paceScale=1
  return input=>{
    clock??=input.seconds*pace
    const t=clock+phase
    const paceFactor=patch.alert?1.42:patch.quiet?.44:1
    const target=paceFactor*(1+.19*sin(.83*t)+.14*sin(.39*t+.5))
    paceScale+=(target-paceScale)*(1-Math.exp(-input.dt*2.8))
    // Ease through the tight ends of the swimming ellipse.
    const glide=goose?(1-.36*sin(.61*clock+phase)**4)*(1-.34*max(0,-cos(.86*clock+phase))**6):1
    clock+=input.dt*pace*paceScale*glide
    const pose=swim({seconds:clock})
    if(goose)goose(pose,clock)
    pose.wake=min(1,paceScale*glide*.91)
    return pose
  }
}
