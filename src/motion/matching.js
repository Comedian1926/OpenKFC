import {MathUtils,Quaternion,Vector3} from 'three'
import {limbJoints} from '../impactPose.js'
import {sampleMotion} from './pose.js'
import {motions,strideNames} from './library.js'
import {sampleRate} from './sources.js'

const {clamp,damp,smoothstep}=MathUtils
const vec=()=>new Vector3()

// Search the small bank in local metres. Compare foot separation instead
// of absolute positions so the same poses work on children and adults.
const candidates=[]
for(const name of strideNames){
  const rows=motions[name].frames,last=rows.length-1
  const speed=(rows[last][2]-rows[0][2])*.001*sampleRate/last
  for(let i=0;i<last;i+=2){
    const p=rows[i],q=rows[Math.min(i+3,last)]
    const advance=(q[2]-p[2])*.001/(Math.min(3,last-i)/sampleRate)
    candidates.push({name,phase:i/last,speed,advance,
      spread:(p[8]-p[26])*.001,rise:(p[7]-p[25])*.001})
  }
}

export function matchStride(speed,spread,rise,clearance,previous,loaded=false,prefer){
  let best=Infinity,chosen
  for(const c of candidates){
    // Do not commit to a long step into a counter or an approaching walker.
    const reach=Math.max(0,c.advance*.24+Math.abs(c.spread)*.5-clearance)
    const cargo=c.name==='carry'
    const stylePenalty=prefer&&prefer!==c.name ? .064 : 0
    const cost=stylePenalty+(cargo&&!loaded?.07:0)+(spread-c.spread)**2+1.6*(rise-c.rise)**2+
      .085*(speed-c.speed)**2+4*reach*reach+
      (previous&&previous!==c.name ? .035 : 0)
    if(cost<best){best=cost;chosen=c}
  }
  return chosen
}

// Retain the native clip as the timing reference, then use motion matching
// for stride shape and arm swing. Foot IK gets the last say over stance.
export function strideLayer(root,height){
  const [l,r]=limbJoints(root)
  const bones=l.concat(r)
  if(bones.some(b=>!b))return null
  const joints=[0,1,3,4,6,7,9,10].map(i=>({i,base:new Quaternion(),correction:new Quaternion()}))
  const legLength=bones[0].getWorldPosition(vec()).distanceTo(bones[1].getWorldPosition(vec()))+
    bones[1].getWorldPosition(vec()).distanceTo(bones[2].getWorldPosition(vec()))
  const scale=clamp(legLength/.9,.5,1.35)
  const left=vec(),right=vec(),forward=vec(),from=vec(),to=vec(),dir=vec()
  const inv=new Quaternion(),q=new Quaternion(),identity=new Quaternion()
  let enabled=false,choice,phase=0,wait=0,blend=0,frame,space=Infinity
  function restore(){
    if(enabled)for(const {i,base} of joints)bones[i].quaternion.copy(base)
    enabled=false
  }
  function reset(){
    restore()
    choice=null
    wait=blend=0
    for(const joint of joints)joint.correction.identity()
    delete root.userData.strideClip
  }
  function apply(dt,speed,obstructed=false,gait){
    if(dt<=0||dt>.2||speed<.065){reset();return}
    const normalSpeed=speed/scale
    forward.set(1,0,0).applyQuaternion(root.quaternion)
    wait-=dt
    if(wait<=0){
      bones[2].getWorldPosition(left)
      bones[8].getWorldPosition(right)
      const rise=(left.y-right.y)/scale
      const spread=left.sub(right).dot(forward)/scale
      space=obstructed?.38:Infinity
      if(height){
        const p=root.position
        for(const d of [.38,.78]){
          const h=height(p.x+forward.x*d,p.z+forward.z*d,p.y,.16,1.5)
          if(Math.abs(h-p.y)>.27){space=Math.min(space,d/scale);break}
        }
      }
      choice=matchStride(normalSpeed,spread,rise,space,choice?.name,root.userData.neighbour==='han-basket',gait?.prefer)
      phase=choice.phase
      root.userData.strideClip=choice.name
      wait=.115
    }else{
      const duration=motions[choice.name].duration
      phase=(phase+dt*clamp(normalSpeed/Math.max(.25,choice.speed),.52,1.45)/duration)%1
    }
    frame=sampleMotion(choice.name,phase,frame)
    enabled=true
    blend=damp(blend,smoothstep(speed,.065,.52),14,dt)
    for(const joint of joints){
      const {i,base,correction}=joint,bone=bones[i]
      base.copy(bone.quaternion)
      const leg=i%6<2
      const free=smoothstep(frame[i<6?2:8].y,.12,.23)
      // Borrow the shorter steps without miming a load in empty hands.
      const armWeight=choice.name==='carry'&&root.userData.neighbour!=='han-basket'?0:.36*(gait?.swing??1)
      const weight=blend*(leg?.23*free:armWeight)
      if(weight>.001){
        bone.getWorldPosition(from)
        bones[i+1].getWorldPosition(to)
        bone.parent.getWorldQuaternion(inv).invert()
        from.subVectors(to,from).normalize().applyQuaternion(inv)
        dir.subVectors(frame[i+1],frame[i])
        to.set(dir.z*(leg&&space<.5?.65:1),dir.y,-dir.x)
          .normalize().applyQuaternion(root.quaternion).applyQuaternion(inv)
        q.setFromUnitVectors(from,to).slerp(identity,1-weight)
      }else q.identity()
      // Filter the additive offset, never delay the underlying stride.
      correction.slerp(q,1-Math.exp(-dt*24))
      bone.quaternion.premultiply(correction)
    }
  }
  return {apply,restore,reset}
}
