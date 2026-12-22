import {MathUtils,Quaternion,Vector3} from 'three'
import {sampleMotion} from '../../motion/pose.js'

export const gestures={
  bow:{name:'Bow',plant:true,duration:2.55,enter:.32,exit:.4},
  guard:{name:'Guard',duration:1.65,enter:.29,exit:.38,plant:true},
  duck:{name:'Duck',duration:1.05,enter:.23,exit:.37,plant:true},
  parry:{name:'Parry',duration:1.18,enter:.25,exit:.39,plant:true},
  talk:{name:'Talk',duration:2.94,enter:.4,exit:.45,capture:true},
  present:{name:'Offer',duration:2.1,enter:.32,exit:.44,capture:true}
}

// Actor frame: X forward, Y up, Z right. Keep the live pelvis and gait
// underneath the social clips. The combat poses load both legs through IK.
export function heroGestures(root,sleeve=0,id='hero'){
  const formal=id==='emperor',soft=id==='singer'
  const bone=name=>root.getObjectByName(name)
  const hip=bone('Hip'),waist=bone('Waist'),head=bone('Head')
  const shoulders=[bone('L_Clavicle'),bone('R_Clavicle')]
  const arms=['L_','R_'].map(p=>['Upperarm','Forearm','Hand'].map(n=>bone(p+n)))
  const yaw=new Quaternion(),parent=new Quaternion(),turn=new Quaternion(),identity=new Quaternion()
  const a=new Vector3(),b=new Vector3(),direction=new Vector3()
  let points
  function rotate(joint,x,y,z,angle){
    joint.parent.getWorldQuaternion(parent).invert()
    direction.set(x,y,z).applyQuaternion(yaw).applyQuaternion(parent)
    joint.quaternion.premultiply(turn.setFromAxisAngle(direction,angle))
  }
  function aim(start,end,x,y,z,w){
    start.getWorldPosition(a)
    end.getWorldPosition(b)
    start.parent.getWorldQuaternion(parent).invert()
    a.subVectors(b,a).normalize().applyQuaternion(parent)
    direction.set(x,y,z).normalize().applyQuaternion(yaw).applyQuaternion(parent)
    turn.setFromUnitVectors(a,direction).slerp(identity,1-w)
    start.quaternion.premultiply(turn)
  }
  // Supinate around the forearm, leaving the wrist and elbow in place.
  function roll([,elbow,hand],angle){
    hand.getWorldPosition(a)
    elbow.getWorldPosition(b)
    elbow.parent.getWorldQuaternion(parent).invert()
    direction.subVectors(a,b).normalize().applyQuaternion(parent)
    elbow.quaternion.premultiply(turn.setFromAxisAngle(direction,angle))
  }
  return function pose(move,u,w,legs){
    root.getWorldQuaternion(yaw)
    const {key}=move
    const beat=(lo,high)=>MathUtils.smoothstep(u,lo,high)
    if(key==='bow'){
      // Gather before inclining, then release after the head rises.
      const gather=w*beat(0,.29)*(1-beat(.71,1))
      const dip=w*beat(.19,.46)*(1-beat(.54,.83))
      rotate(waist,0,0,1,-dip*(formal?.12:soft?.21:.90))
      rotate(head,0,0,1,-w*beat(.14,.42)*(1-beat(.5,.79))*(formal?.21:.14))
      if(!formal){
        hip.getWorldPosition(a)
        a.y-=(soft?.064:.046)*legs*dip
        hip.position.copy(hip.parent.worldToLocal(a))
      }
      for(const [i,[upper,elbow,hand]] of arms.entries()){
        const sign=i?1:-1
        if(formal){
          aim(upper,elbow,.09,-1,sign*.24,gather)
          aim(elbow,hand,.42,-.94,-sign*.18,gather)
        }else{
          aim(upper,elbow,soft?.33:.76-.35*dip,soft?-.94:-.74,sign*.16+(soft?.14:0),gather)
          aim(elbow,hand,soft?.48:.64,soft?-.46:.36-.61*dip,-sign*(soft?.66:.52),gather)
          roll(arms[i],sign*.28*gather)
        }
      }
      return
    }
    if(move.capture){
      const talk=key==='talk'
      const lead=beat(.07,.24)*(1-beat(.33,.55))
      const reply=beat(.40,.63)*(1-beat(.70,.91))
      // Give the open hand a short hold and a slower withdrawal.
      const phase=talk?u:u+.043*Math.sin(Math.PI*2*u)
      points=sampleMotion(key,phase,points)
      const reach=talk?0:beat(.08,.36)*(1-beat(.57,.88))
      const nod=beat(.19,.28)*(1-beat(.28,.42))
      rotate(waist,0,0,1,-w*(.025+.095*reach+.025*lead))
      const turn=w*(talk ? .083*(lead-reply) : -.115*reach)
      rotate(waist,0,1,0,turn)
      rotate(head,0,1,0,-turn*.8)
      rotate(head,0,0,1,w*(talk ? .024-.105*nod : .025-.082*reach))
      for(let side=0;side<2;side++){
        const arm=arms[side],accent=side?reply:lead
        const weight=w*(talk ? .64+.36*accent : side ? .24 : 1)
        rotate(shoulders[side],0,0,1,weight*(talk ? .065*accent : .10*reach))
        for(let k=0;k<2;k++){
          const i=side*6+3+k
          direction.subVectors(points[i+1],points[i])
          if(k===1)direction.y+=talk ? .055*accent : .021*reach
          // Route the elbows outside the robe as the hands come forward.
          const out=k===0?(side?1:-1)*sleeve*direction.length():0
          aim(arm[k],arm[k+1],direction.z,direction.y,out-direction.x,weight)
        }
        if(talk){
          roll(arm,(side?1:-1)*.44*accent*w)
          rotate(arm[2],0,0,1,.16*accent*w)
        }else if(!side){
          // Open after the elbow leads, then relax before the arm drops.
          const open=beat(.18,.40)*(1-beat(.58,.78))
          roll(arm,-1.65*w*open)
          rotate(arm[2],0,0,1,.07*w*open)
        }
      }
      return
    }
    const dip=key==='duck'?beat(.05,.35)*(1-beat(.48,.91)):0
    const parry=key==='parry'
    const sweep=parry?beat(.21,.44)*(1-beat(.55,.88)):0
    const drive=parry?beat(.12,.39)*(1-beat(.49,.82)):0
    const brace=key==='guard'?beat(.1,.29)*(1-beat(.59,.85)):0
    const breath=Math.sin(2*Math.PI*u)
    const load=.018*brace+.043*drive
    const side=dip*(1-2*beat(.29,.73))
    hip.getWorldPosition(a)
    b.set(-.055-.10*dip+.068*drive,-.092-.185*dip-load,.095*side+.085*drive-.028*brace).applyQuaternion(yaw)
    hip.position.copy(hip.parent.worldToLocal(a.addScaledVector(b,w*legs)))
    rotate(hip,0,1,0,-w*legs*.23*drive)
    rotate(waist,0,0,1,-w*(.13+.51*dip+.044*brace))
    rotate(waist,1,0,0,w*(side*.34+.10*drive))
    rotate(waist,0,1,0,w*(.16-.49*sweep))
    rotate(head,0,0,1,w*(.06+.33*dip))
    rotate(head,0,1,0,w*(-.12+.34*sweep+.16*drive))
    const [left,right]=arms
    const lift=brace*(.035+.02*breath)
    rotate(shoulders[0],0,0,1,w*(lift+.04*drive))
    rotate(shoulders[1],0,0,1,w*(lift*.76+.13*sweep))
    aim(left[0],left[1],.81+.055*breath+.14*brace,-.74-.18*dip+.14*brace,-.17+.13*brace-sleeve,w)
    aim(left[1],left[2],.36-.13*brace,.89+.05*breath,.34+.13*dip+.12*brace,w)
    aim(right[0],right[1],.47+.55*sweep+.07*brace,-.9+.6*sweep,.19+.62*sweep-.14*brace+sleeve,w)
    aim(right[1],right[2],.36+.49*sweep,1-.28*sweep,-.46+.92*sweep,w)
    rotate(left[2],0,0,1,w*(.18*brace+.09*dip))
    rotate(right[2],0,0,1,w*(.14*brace+.25*sweep))
    roll(left,(-1.45+.36*brace)*w)
    roll(right,(1.45-.25*brace-.38*sweep)*w)
  }
}
