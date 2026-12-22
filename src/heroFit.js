import {AnimationMixer,LoopOnce,Quaternion,MathUtils,Uint8BufferAttribute,Vector3} from 'three'

// Fit the uploaded hero once in bind space, before mounting or posing.
// His clips rotate these joints but never key their local translations.
export function fitHero({scene,animations}){
  if(scene.userData.heroFitted||!animations.some(clip=>clip.userData?.key==='idle'))return
  fitStance(scene,animations)
  const mesh=scene.getObjectByProperty('isSkinnedMesh',true)
  const neck=scene.getObjectByName('NeckTwist01')
  const {position}=mesh.geometry.attributes
  const origin=mesh.worldToLocal(neck.getWorldPosition(new Vector3()))
  // Keep the head rigid. Split the 15 mm drop across both neck links.
  for(const name of ['NeckTwist02','Head'])scene.getObjectByName(name).position.multiplyScalar(.82)

  // The city shadow maps exclude moving actors. Approximate soft occlusion
  // under the jaw and inside the collar, fading out before the mouth.
  const colors=new Uint8BufferAttribute(new Uint8Array(position.count*3).fill(255),3,true)
  const p=new Vector3(),smooth=MathUtils.smoothstep
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).sub(origin)
    if(p.y<-.028||p.y>.068||p.x<-.03||Math.abs(p.z)>.06)continue
    const center=1-smooth(Math.abs(p.z),.019,.052)
    const front=smooth(p.x,-.03,.012)
    const jaw=smooth(p.y,.004,.043)*(1-smooth(p.y,.048,.064))*(1-smooth(p.x,.031,.051))
    const collar=smooth(p.y,-.028,-.009)*(1-smooth(p.y,.003,.029))
    const shade=1-center*front*(jaw*.53+collar*.27)
    colors.setXYZ(i,shade,shade,shade)
  }
  mesh.geometry.setAttribute('color',colors)
  mesh.material.vertexColors=true
  scene.userData.heroFitted=true
}

// The rig's hip and neck pivots are off centre even in bind pose. Preserve
// that offset and a little weight transfer. Level the shoulders separately
// so a glance to the side doesn't tip the whole torso. Fit the two clips
// once, in the model's own frame, without changing the shared source tracks.
function balancedRest(scene,source,idle){
  const clip=source.clone()
  clip.userData=source.userData
  const bone=name=>scene.getObjectByName(name)
  const waist=bone('Waist'),chest=bone('Spine02'),neck=bone('NeckTwist01')
  const left=bone('L_Upperarm'),right=bone('R_Upperarm'),head=bone('Head')
  const eyeLine=new Vector3(0,0,1).applyQuaternion(scene.getWorldQuaternion(new Quaternion()))
    .applyQuaternion(head.getWorldQuaternion(new Quaternion()).invert())
  const pos=b=>scene.worldToLocal(b.getWorldPosition(new Vector3()))
  const offset=pos(neck).z-pos(waist).z
  const hip=bone('Hip')
  const tracks=new Map(clip.tracks.map(t=>[t.name,t]))
  const mixer=new AnimationMixer(scene)
  // Both standing clips begin from the same two-foot support. The source
  // shifts onto a single foot for several seconds. Keep a smaller sway by
  // swinging both thighs relative to fixed ankles and moving the hip with them.
  const origin=pos(hip),base=hip.parent.getWorldQuaternion(new Quaternion())
  const length=origin.y-pos(bone('L_Foot')).y
  const lowerBody=/^(Root|Hip|Pelvis|[LR]_(Thigh|Calf|ToeBase|Foot))/
  // Use the level soles and hip rotation of the bind pose instead of a
  // paused mid-step. Re-centre the stance over the gameplay origin.
  const start=hip.position.clone()
  const support=pos(bone('L_Foot')).lerp(pos(bone('R_Foot')),.5)
  const adjust=new Vector3(-(origin.x+support.x)*.5,.001,-support.z)
  start.add(adjust.applyQuaternion(scene.getWorldQuaternion(new Quaternion())).applyQuaternion(base.clone().invert()))
  for(const t of clip.tracks)if(lowerBody.test(t.name)){
    if(t.name==='Hip.position')continue
    const neutral=bone(t.name.split('.')[0]).quaternion
    for(let i=0;i<t.values.length;i+=4)neutral.toArray(t.values,i)
  }
  const legs=['L','R'].map(side=>[bone(side+'_Thigh'),bone(side+'_Foot')].map(j=>({
    joint:j,local:j.quaternion.clone(),axis:new Vector3(1,0,0).applyQuaternion(scene.getWorldQuaternion(new Quaternion()))
      .applyQuaternion(j.parent.getWorldQuaternion(new Quaternion()).invert()),values:tracks.get(j.name+'.quaternion').values
  })))
  const hipRotation=hip.getWorldQuaternion(new Quaternion()).invert()
  const centre=tracks.get('Hip.position').values
  mixer.clipAction(idle).play()
  mixer.update(0)
  const reference=pos(hip).z
  mixer.stopAllAction()
  const action=mixer.clipAction(source).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  const axis=new Vector3(),q=new Quaternion(),parent=new Quaternion()
  const forward=new Vector3(1,0,0).applyQuaternion(scene.getWorldQuaternion(q))
  const shift=new Vector3(0,0,1).applyQuaternion(scene.getWorldQuaternion(q)).applyQuaternion(base.invert())
  const lateral=new Vector3(0,0,1).applyQuaternion(scene.getWorldQuaternion(new Quaternion()))
  function roll(b,angle,frame,pitch=0){
    b.parent.getWorldQuaternion(parent).invert()
    axis.copy(forward).applyQuaternion(parent)
    q.setFromAxisAngle(axis,angle)
    if(pitch)q.multiply(new Quaternion().setFromAxisAngle(axis.copy(lateral).applyQuaternion(parent),pitch))
    // Retain the authored world-space movement above the planted hips.
    if(b===waist)q.premultiply(hipRotation.clone().multiply(hip.getWorldQuaternion(parent)))
    q.multiply(b.quaternion).toArray(tracks.get(b.name+'.quaternion').values,frame*4)
  }
  for(const [frame,time] of tracks.get('Waist.quaternion').times.entries()){
    mixer.setTime(time)
    const a=pos(waist),b=pos(chest),c=pos(neck),span=pos(right).sub(pos(left))
    const shoulders=MathUtils.clamp(.78*Math.atan2(span.y,Math.hypot(span.z,span.x)),-.165,.165)
    const sway=(offset-c.z+a.z)*.88
    const lower=MathUtils.clamp((sway-shoulders*(c.y-b.y))/(b.y-a.y),-.125,.125)
    // Keep the collar over the belt, allowing a small forward nod while
    // looking around. Ease the shoulders back without lifting the chin.
    const bow=MathUtils.clamp((c.x-a.x)/(c.y-a.y)*.6,-.07,.065)
    roll(waist,lower,frame,bow)
    roll(chest,shoulders-lower,frame,.069)
    const eyeTilt=axis.copy(eyeLine).applyQuaternion(head.getWorldQuaternion(q)).y
    roll(neck,.94*eyeTilt-shoulders,frame,-bow+.045)
    roll(head,0,frame,-.152)
    const swayAngle=MathUtils.clamp((pos(hip).z-reference)*.12/length,-.034,.034)
    axis.copy(start).addScaledVector(shift,length*Math.sin(swayAngle)).toArray(centre,frame*3)
    for(const leg of legs)for(const {joint,axis,local,values} of leg){
      q.setFromAxisAngle(axis,joint.name.endsWith('Foot')?-swayAngle:swayAngle).multiply(local).toArray(values,frame*4)
    }
  }
  mixer.stopAllAction()
  scene.updateMatrixWorld(true)
  return clip
}

// The shoulder panels hang lower on the right even with the upper-arm
// pivots level. Lift the right clavicle and lower the left by the same
// amount. Counter-rotate the arms to retain their reach and swing.
export function fitStance(scene,clips){
  const idle=clips.find(c=>c.userData?.key==='idle')
  const mixer=new AnimationMixer(scene)
  const arms=['L','R'].map(side=>['Clavicle','Upperarm','Forearm','Hand'].map(name=>scene.getObjectByName(side+'_'+name)))
  const parent=new Quaternion(),q=new Quaternion()
  const left=new Vector3(),right=new Vector3()
  const roll=new Quaternion(),upper=new Quaternion(),lower=new Quaternion()
  const up=new Vector3(0,1,0),shoulder=new Quaternion(),wrist=new Quaternion(),identity=new Quaternion()
  const facing=new Vector3(1,0,0).applyQuaternion(scene.getWorldQuaternion(q))
  const hip=scene.getObjectByName('Hip')
  // There are no finger joints. In the bind pose the glove axes run
  // along the model's Z axis, even though the wrist pivots are offset.
  const lateral=new Vector3(0,0,1).applyQuaternion(scene.getWorldQuaternion(q))
  const handAxes=arms.map(([,,,hand],i)=>lateral.clone().multiplyScalar(i===0?-1:1)
    .applyQuaternion(hand.getWorldQuaternion(q).invert()))
  const forward=new Vector3(),out=new Vector3(),from=new Vector3(),to=new Vector3()
  // Keep a little of the recorded swing on each side. The upper arm
  // clears the ribs while the forearm hangs closer to vertical.
  function hang(joint,end,upperArm,rotation,clearance){
    joint.getWorldPosition(from)
    end.getWorldPosition(to)
    from.subVectors(to,from).normalize()
    const spread=from.dot(out),reach=from.dot(forward)
    // Limit large excursions smoothly when the torso turns. These
    // components are fractions of the segment length, independent of scale.
    const side=upperArm
      ? Math.min(.369,.305+.015*Math.tanh((spread-.16)*6)+clearance)
      : -.014+.012*Math.tanh((spread-.21)*4)+clearance
    const swing=upperArm?.07+.10*Math.tanh((reach-.07)*7):.21+.085*Math.tanh((reach-.4)*6)
    // Let both segments trail the turning shoulder together.
    const front=swing-.29*out.dot(facing)
    to.copy(out).multiplyScalar(side).addScaledVector(forward,front)
    to.y=-Math.sqrt(1-side*side-front*front)
    rotation.setFromUnitVectors(from,to)
  }
  function writeRotation(b,delta,tracks,frame){
    b.parent.getWorldQuaternion(parent)
    q.copy(delta).multiply(parent).premultiply(parent.invert()).multiply(b.quaternion)
    q.toArray(tracks.get(b.name+'.quaternion').values,frame*4)
  }
  for(const [i,raw] of clips.entries()){
    const key=raw.userData?.key
    if(!['idle','lookAround','walk','run'].includes(key))continue
    const standing=key==='idle'||key==='lookAround'
    const source=standing?balancedRest(scene,raw,idle):raw
    const clip=clips[i]=source.clone()
    clip.userData=source.userData
    const tracks=new Map(clip.tracks.map(t=>[t.name,t]))
    const action=mixer.clipAction(source).setLoop(LoopOnce,1)
    action.clampWhenFinished=true
    action.play()
    for(const [frame,t] of tracks.get('L_Clavicle.quaternion').times.entries()){
      mixer.setTime(t)
      arms[0][1].getWorldPosition(left)
      arms[1][1].getWorldPosition(right)
      // The pouch sits at the right hip. Share its clearance across the
      // whole arm as the shoulders shift left, keeping the wrist relaxed.
      const drift=standing?hip.getWorldPosition(from).sub(to.lerpVectors(left,right,.5)).dot(lateral):0
      right.sub(left)
      const span=Math.hypot(right.x,right.z)
      // A centred shoulder line requires a 0.067 rise/span on this skin
      // (about 24 mm between pivots). Preserve alternating sprint effort.
      const angle=key==='run'?-.054:MathUtils.clamp((right.y/span-.067)*1.18,-.145,.08)
      forward.set(right.z/span,0,-right.x/span)
      roll.setFromAxisAngle(forward,angle)
      const arc=standing?.337:key==='walk'?.12:0
      for(const [i,[clavicle,arm,elbow,hand]] of arms.entries()){
        const sign=i===0?-1:1
        shoulder.setFromAxisAngle(up,sign*arc).multiply(roll)
        writeRotation(clavicle,shoulder,tracks,frame)
        upper.identity()
        if(standing){
          // Measure sideways reach in the turning torso's frame.
          out.set(right.x/span,0,right.z/span).multiplyScalar(sign)
          const clearance=i===0?0:.035+.027*MathUtils.smoothstep(drift/span,.063,.095)
          hang(arm,elbow,true,upper,clearance)
          hang(elbow,hand,false,lower,clearance)
        }
        // Each child inherits the parent's correction. Remove it before
        // applying the child's own world-space swing.
        writeRotation(arm,shoulder.invert().multiply(upper),tracks,frame)
        if(standing){
          writeRotation(elbow,upper.invert().multiply(lower),tracks,frame)
          // Preserve palm twist and a little of the animated wrist motion,
          // but let the fingers fall under the wrist rather than flare out.
          from.copy(handAxes[i]).applyQuaternion(hand.getWorldQuaternion(parent))
          to.copy(forward).multiplyScalar(.095).addScaledVector(up,-1).normalize()
          wrist.setFromUnitVectors(from,to).slerp(identity,.15)
          writeRotation(hand,lower.invert().multiply(wrist),tracks,frame)
        }
      }
    }
    mixer.stopAllAction()
  }
  scene.updateMatrixWorld(true)
}
