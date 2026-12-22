import {poseChain} from '../../market/castMotionBudget.js'
import {streetWork} from './streetWork.js'
import {MathUtils,Quaternion,Vector3} from 'three'
import {animateHero} from '../heroAnimation.js'
import {footing} from '../footing.js'
import {capturedClips} from './heroCapture.js'
import {heroGestures} from './heroGestures.js'
import {spring,bindShapes} from './secondary.js'

const {smoothstep:step}=MathUtils
const social={talk:{key:'talk',capture:true},present:{key:'present',capture:true}}
const clips=[
  ()=>import('./r0Mocap.json',{with:{type:'json'}}),
  ()=>import('./r1Mocap.json',{with:{type:'json'}}),
  ()=>import('./r2Mocap.json',{with:{type:'json'}})
]
export const residentBank=i=>clips[i]().then(m=>m.default)

// The three garments have different hem lines. Leave the boots and inner
// legs in the skeleton's control, including when the skirt crosses a knee.
function hem(root,i){
  const [bottom,belt,radius]=[[.33,.51,.086],[.184,.53,.093],[.052,.50,.081]][i]
  let cloth=root.getObjectByProperty('isSkinnedMesh',true)
  if(i===2)root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='衬裙')cloth=o})
  const set=bindShapes(root,{shapes({attributes:{position:p}}){
    const sway=new Float32Array(3*p.count),trail=new Float32Array(3*p.count)
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
      const w=step(y,bottom,bottom+.035)*(1-step(y,bottom+.04,belt))*step(Math.hypot(x,z),radius-.013,radius+.012)
      sway[k*3+2]=w*[.009,.015,.026][i]
      trail[k*3]=-w*[.011,.018,.035][i]*(1-step(x,.005,.065))
      trail[k*3+1]=w*.011
      // The lower folds of the wide sleeves share the robe's two
      // channels. Fade to zero before the wrist, elbow and upper sleeve.
      if(i===1){
        const cuff=step(Math.abs(z),.223,.31)*(1-step(Math.abs(z),.332,.37))*
          step(y,.52,.62)*(1-step(y,.676,.755))
        sway[k*3]+=Math.sign(z)*cuff*.012
        trail[k*3+1]+=cuff*.007
      }
    }
    return {sway,trail}
  }},cloth)
  const side=spring([16,12,10][i],.61),back=spring([17,13,11][i],.57)
  let elapsed=0,prior=0,clock=0
  return (dt,speed,turn,phase,distance)=>{
    elapsed+=dt
    // Visibility already stops the entire controller beyond the street.
    // Accumulate time so distant updates do not slow the springs down.
    if(distance>12&&elapsed<(distance>23?.12:.066))return
    const reset=elapsed>.22
    const change=MathUtils.clamp((speed-prior)/Math.max(.001,elapsed),-4,4)
    prior=speed
    clock+=elapsed
    const stepWave=Math.sin(phase*2*Math.PI)
    const drift=.058*Math.sin(clock*1.83+root.position.x*.6)
    const lateral=.32*turn+.45*speed*stepWave+drift
    const drag=.81*speed+.14*change+.12*Math.abs(turn)
    set('sway',side(MathUtils.clamp(lateral,-1,1),elapsed,reset))
    set('trail',back(MathUtils.clamp(drag,-.28,1.17),elapsed,reset))
    elapsed=0
  }
}

// Scale the shared capture without moving either planted shoe.
const styles={
  civilian:{length:1,lift:1,lean:0,swing:1},
  young:{length:1.045,lift:1.08,lean:.012,swing:1.12},
  middle:{length:.96,lift:.94,lean:.025,swing:.86},
  elder:{length:.84,lift:.78,lean:.156,swing:.52},
  guard:{length:1.035,lift:1.04,lean:-.026,swing:.74},
  official:{length:.93,lift:.91,lean:-.014,swing:.46}
}

// Carrying a load limits shoulder travel even when the free hand is idle.
// Keep the contact solver last so neither the breath nor the turn breaks a grip.
const loads=new Set(['赤缨枪兵','掌旗兵','城门盾卫','卖饼人','竹编匠','花贩','琵琶乐师','腰鼓手','舞狮人',
  '背包旅人','异乡商人','赴考书生','樵夫','挑夫','脚夫','药铺伙计','传令兵','弩手',
  '买菜妇人','提篮女子','洗衣妇','鱼贩','卖藕娘','茶水娘','果贩','面摊老板','卖肉郎','卖蜜饯娘','卖糕点娘'])
const quick=new Set(['驿使','捕快','酒坊伙计','行脚客','采药人'])
function carriage(name,i,style){
  const base=styles[style],loaded=loads.has(name),brisk=quick.has(name)
  const formal=style==='official',guard=style==='guard',female=i===2
  const poise=formal?.46:loaded?.52:guard?.68:style==='elder'?.63:1
  return {
    ...base,poise,
    length:base.length*(loaded?.945:1),
    lift:base.lift*(loaded?.92:female?.96:1),
    swing:base.swing*(loaded?.78:brisk?1.07:female?.91:1),
    breath:(female?1.62:1.46)*(brisk?1.08:formal?.89:1),
    gesture:formal?.69:loaded?.66:guard?.76:style==='elder'?.74:female?.86:1
  }
}

function socialPose(root,i,style,index,profile){
  const bone=name=>root.getObjectByName(name)
  const pose=heroGestures(root,[.07,.14,.08][i])
  const head=bone('Head'),neck=bone('NeckTwist01'),chest=bone('Spine02')
  const arms=['L','R'].map(s=>['Upperarm','Forearm','Hand'].map(n=>bone(s+'_'+n)))
  const v=new Vector3(),a=new Vector3(),b=new Vector3(),q=new Quaternion(),parent=new Quaternion(),identity=new Quaternion()
  const chain=poseChain(root)
  function axis(j,x,y,z){
    return v.set(x,y,z).applyQuaternion(root.quaternion).applyQuaternion(chain.beforeTurn(j,parent).invert())
  }
  function tilt(j,x,y,z,t){j.quaternion.premultiply(q.setFromAxisAngle(axis(j,x,y,z),t))}
  function aim(j,end,x,y,z,w){
    chain.position(end,a).sub(chain.position(j,b)).normalize()
    const goal=axis(j,x,y,z).normalize()
    a.applyQuaternion(parent)
    j.quaternion.premultiply(q.setFromUnitVectors(a,goal).slerp(identity,1-w))
  }
  const shoulders=['L','R'].map(s=>bone(s+'_Clavicle'))
  const waist=bone('Waist')
  const {lean,swing,poise}=profile
  const guard=style==='guard',formal=style==='official',female=i===2
  let clock=index*1.71,walking=0,lead=0,bank=0
  return (key,t,w,look,dt,stride,listen,detail,acting)=>{
    // X forward, Y up. The rib cage counter-rotates with the leading
    // foot. Delay the shoulder and wrist slightly down the same chain.
    chain.begin()
    clock+=dt*profile.breath
    // Look through a corner first, then settle the chest over the support leg.
    lead=MathUtils.damp(lead,stride.turn*poise*(1-step(Math.abs(look),.24,.68)),13,dt)
    bank=MathUtils.damp(bank,lead,7,dt)
    const pitch=stride.load*poise*acting
    tilt(waist,0,0,1,-.014*pitch)
    tilt(chest,1,0,0,-.025*bank*acting)
    tilt(neck,0,0,1,.01*pitch)
    tilt(head,0,1,0,.067*lead*acting)
    walking=MathUtils.damp(walking,(stride.weight??0)*stride.startBlend,14,dt)
    const phase=2*Math.PI*(stride.phase??0)
    const breath=Math.sin(clock-.17*Math.sin(clock))*(1-.7*walking)*detail
    const settle=Math.sin(clock*.48)*(1-walking)*detail*poise
    const twist=Math.cos(phase-.16)*walking*swing*.054*acting
    tilt(waist,0,0,1,-lean*.63*acting)
    tilt(chest,0,0,1,-lean*.37*acting+.012*breath)
    tilt(neck,0,0,1,lean*.66*acting-.008*breath)
    tilt(chest,0,1,0,twist+.018*settle)
    tilt(head,0,1,0,-.72*twist)
    // Preserve authored hand contacts and leave the nod entirely hands-down.
    const free=acting*(key==='talk'||key==='present'||key==='cuff'||key==='greet'?1-w:1)
    for(let j=0;j<2;j++){
      const sign=j?1:-1
      const [arm,elbow,hand]=arms[j]
      const drive=sign*walking*Math.cos(phase-.31)*swing
      tilt(shoulders[j],0,1,0,free*(.022*drive*sign+sign*(guard?-.052:.008*breath)))
      tilt(shoulders[j],1,0,0,sign*free*(.013*breath+(guard?.052:0)))
      const rest=1-walking
      // Keep the guard's arms clear of the belt. Long court sleeves
      // hang from flexed elbows, with the hands forward and apart.
      const reach=formal?.26:female?.092:guard?.015:.025
      const spread=guard?.34:female?.215:.245
      const weight=free*(rest*.73+walking*(1-.82*Math.min(1,swing)))
      aim(arm,elbow,reach+.22*drive,-1,spread*sign,weight)
      const bend=formal?.94:guard?.31:female?.46:.29
      aim(elbow,hand,bend+.15*drive+.05*sign*settle,-1,sign*(formal?-.22:female?-.075:.01),weight)
      tilt(arm,0,0,1,.03*drive*free)
      if(detail)tilt(hand,0,0,1,detail*free*(sign*.061*Math.cos(phase-.64)*walking*swing-(female?.092:.04)*rest-.022*sign*breath))
    }
    tilt(chest,0,1,0,.31*look)
    tilt(neck,0,1,0,.29*look)
    tilt(head,0,1,0,.40*look)
    // Acknowledge the speaker with a small dip, without disturbing a scripted nod.
    if(key!=='nod')tilt(head,0,0,1,-.094*listen)
    if(key==='idle')tilt(head,0,1,0,.16*w*Math.sin(clock*.73)*(1-step(Math.abs(look),0,.4)))
    if(!w)return
    if(key==='talk'||key==='present'){
      // A gentler preparation and return, retaining the centre of the gesture.
      const phase=t-.034*Math.sin(2*Math.PI*t)
      return pose(social[key],phase,w*profile.gesture,0)
    }
    const [upper,elbow,hand]=arms[1]
    if(key==='nod'){
      // Let the gaze settle first. Leave both arms on the captured idle.
      const dip=acting*step(t,.16,.43)*(1-step(t,.47,.84))*(formal?.85:guard?.78:1)
      // Pitch about the turned face's lateral axis to avoid a sideways tilt.
      const x=Math.sin(look),z=Math.cos(look)
      tilt(chest,0,0,1,-.035*dip)
      tilt(neck,x,0,z,-.05*dip)
      tilt(head,x,0,z,-.095*dip)
    }else if(key==='greet'){
      w*=profile.gesture
      const wave=.68*Math.sin(4*Math.PI*t)*step(t,.2,.35)*(1-step(t,.63,.8))
      tilt(chest,0,1,0,-.09*w)
      tilt(head,0,0,1,-.1*w*Math.sin(Math.PI*t))
      // The bind pose runs down local +Y. Flex around the elbow hinge
      // instead of steering the forearm independently through the sleeve.
      aim(upper,elbow,.57,-.55,.62,w)
      upper.rotateY(.60*w)
      elbow.quaternion.slerp(q.setFromAxisAngle(v.set(1,0,0),1.43),w)
      hand.quaternion.slerp(identity,w)
      hand.rotateY(.5*w)
      hand.rotateZ(.18*wave*w)
    }else if(key==='cuff'){
      w*=.82+.18*profile.gesture
      const [l,e]=arms[0],brush=Math.sin(Math.PI*t)
      tilt(chest,0,0,1,-.10*w)
      tilt(head,0,0,1,-.26*w)
      aim(l,e,.4,-.86,-.15,w)
      aim(e,arms[0][2],.65,.25,.71,w)
      aim(upper,elbow,.6,-.7,.1,w)
      aim(elbow,hand,.38,.47,-.76-.3*brush,w)
    }else if(key==='look'){
      tilt(chest,0,1,0,.16*w)
      tilt(head,0,1,0,.34*w)
    }
  }
}

export function residentMotion(root,animations,bank,i,height,style='civilian',index=0){
  const profile=carriage(root.name,i,style)
  const animate=animateHero(root,capturedClips(animations,bank),{
    captured:true,profile:{bank},walkLength:[.76,.72,.69][i]*profile.length
  })
  const feet=footing(root,height),gesture=socialPose(root,i,style,index,profile),cloth=hem(root,i)
  // Begin on the planted left foot with the right boot passing it.
  const stride={startPhase:.25,hipSetback:[.104,.009,.041][i],stanceWidth:[.113,.116,.063][i],side:0,back:0,captured:true,walkWidth:[.087,.10,.071][i],walkLift:[.048,.043,.041][i]*profile.lift,
    legAlignment:{pole:i===2?.82:.62}}
  const state={jumpId:0}
  const stepPose={angle:0,leftAngle:0,rightAngle:0,leftLift:0,rightLift:0}
  // Restore before the next mixer tick, including constant tracks.
  const upper=['Waist','Spine02','NeckTwist01','Head',...['L','R'].flatMap(s=>
    ['Clavicle','Upperarm','Forearm','Hand'].map(n=>s+'_'+n))]
    .map(name=>({joint:root.getObjectByName(name),saved:new Quaternion()}))
  const work=streetWork(root)
  const focus=['琵琶乐师','扇舞伎','腰鼓手','花贩','卖饼人','竹编匠','针线娘','染坊女工'].includes(root.name)
  let time=0,listen=0,detail,acting
  let prior=0,gaze=0,first=true,corner=0,load=0,elapsed=0
  return (dt,speed,turn,activity,u,look,reply=0,distance=0)=>{
    // Suppress small wrist and breathing offsets first. Cross-fade
    // larger social gestures before switching to the distant walk loop.
    const fine=1-step(distance,5,10),social=1-step(distance,18,25)
    detail=first?fine:MathUtils.damp(detail,fine,18,dt)
    acting=first?social:MathUtils.damp(acting,social,18,dt)
    if(detail<.002)detail=0
    if(acting<.002)acting=0
    feet.restore()
    if(!first)for(const b of upper)b.joint.quaternion.copy(b.saved)
    // Keep stepping through a tight corner even as travel slows down.
    corner=MathUtils.damp(corner,step(Math.abs(turn),.45,2.4),13,dt)
    stride.approach=1-.5*corner
    stride.corner=corner
    stride.gather=prior>.52&&speed<=.52&&corner<.15
    const acceleration=(speed-prior)/Math.max(.001,dt)
    load=MathUtils.damp(load,MathUtils.clamp(acceleration,-4,4),10,dt)
    stride.weightShift=load*.004
    stride.turn=MathUtils.clamp(turn,-2.45,2.45)
    stride.load=load
    state.action=animate(dt,state,speed,first,turn,0,stride)
    elapsed=stride.weight?elapsed+dt:0
    stride.startBlend=step(elapsed,0,.24)
    first=false
    for(const b of upper)b.saved.copy(b.joint.quaternion)
    if(activity==='nod')look*=1-step(u,.7,.98)
    // Releasing a glance and turning the root can otherwise add up in one frame.
    const nextGaze=MathUtils.damp(gaze,focus?look*.22:look,6,dt)
    const limit=(5.2-1.05*Math.abs(stride.turn))*dt
    gaze+=MathUtils.clamp(nextGaze-gaze,-limit,limit)
    const w=step(u,0,.24)*(1-step(u,.73,1))
    time+=dt
    listen=MathUtils.damp(listen,reply,12,dt)
    if(acting)gesture(activity,u,w*acting*(1-.8*listen),gaze*acting,dt,stride,listen*acting,detail,acting)
    stride.flatGround=distance>=25
    feet.apply(dt,stepPose,speed,Math.abs(load)*.003,stride)
    work?.(time,w*acting,turn,step(speed,0,.8),detail,dt)
    cloth(dt,speed,turn,stride.phase??0,distance)
    prior=speed
    root.userData.activity=w>.01?activity:state.action
  }
}
