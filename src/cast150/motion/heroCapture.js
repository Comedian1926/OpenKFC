import {AnimationClip,MathUtils,Quaternion,QuaternionKeyframeTrack,VectorKeyframeTrack} from 'three'
import heroBank from './heroMocap.json' with {type:'json'}

function decode(bank,key,name=key){
  const {id,count,tracks}=bank[key]
  const times=Float32Array.from({length:count+1},(_,i)=>i/30)
  const channels=Object.entries(tracks).map(([joint,data])=>{
    const pos=joint==='position'
    const Track=pos?VectorKeyframeTrack:QuaternionKeyframeTrack
    const values=Float32Array.from(data,x=>x/100000)
    // The idle take contains a large two-handed gesture. Keep the relaxed
    // opening stance with only a little of the captured upper-body motion.
    if(key==='idle'&&!pos&&data.length>4&&!/Thigh|Calf|Foot|Toe/.test(joint)){
      const rest=new Quaternion().fromArray(values).normalize(),sample=new Quaternion()
      const amount=/Head|Neck/.test(joint)?.25:.08
      for(let i=0;i<values.length;i+=4)
        sample.fromArray(values,i).normalize().slerp(rest,1-amount).toArray(values,i)
    }
    return new Track(pos?'Hip.position':joint+'.quaternion',data.length<=4?[0]:times,values)
  })
  const clip=new AnimationClip(name,count/30,channels)
  // The run cut starts at the left strike, like the walk cut.
  clip.userData={key,source:'CMU '+id,loop:true,cycles:key==='walk'?2:1,leftContact:0}
  return clip
}

export function capturedClips(clips,bank=heroBank){
  return clips.map(clip=>{
    const key=clip.userData?.key
    if(!bank[key]||!['idle','walk','run'].includes(key))return clip
    const capture=decode(bank,key,clip.name)
    // Distances scale with the hero's legs. The controller owns world travel.
    if(key==='walk'||key==='run')capture.userData.stride=clip.userData.stride
    return capture
  })
}

// The ground solver chooses which foot can be released. Layer the captured
// shoulders and arms over that step without moving the collision capsule.
export function captureTransitions(root,bank=heroBank){
  const poses={}
  for(const key of ['start','stop','left','right']){
    poses[key]=decode(bank,key).tracks.map(t=>({
      joint:root.getObjectByName(t.name.split('.')[0]),
      curve:t.createInterpolant(),base:new Quaternion()
    }))
  }
  const q=new Quaternion()
  let applied,elapsed=1,kind
  return {
    restore(){
      if(applied)for(const {joint,base} of applied)joint.quaternion.copy(base)
      applied=null
    },
    apply(dt,free,previous,speed,direction){
      const turn=direction?.pivot
      if(!free){kind=null;return}
      if(turn){
        kind=turn>0?'left':'right'
        elapsed=Math.abs(turn)
      }else if(previous<=.07&&speed>.07&&speed<1.5){kind='start';elapsed=0}
      else if(previous>.07&&speed<=.07){kind='stop';elapsed=0}
      else if(kind==='left'||kind==='right'||speed>1.5)kind=null
      if(!kind)return
      if(!turn)elapsed+=dt/(kind==='start'?.48:.56)
      if(elapsed>=1){kind=null;return}
      const weight=MathUtils.smoothstep(elapsed,0,.29)*(1-MathUtils.smoothstep(elapsed,.63,1))
      applied=poses[kind]
      for(const {joint,curve,base} of applied){
        base.copy(joint.quaternion)
        joint.quaternion.slerp(q.fromArray(curve.evaluate(elapsed*bank[kind].count/30)).normalize(),weight)
      }
    }
  }
}
