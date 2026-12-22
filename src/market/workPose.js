import {rhythm} from './workRhythm.js'
import * as T from 'three'
import {meshWriter} from '../architecture/mesh.js'

const {sin,cos}=Math
const lengths=[.55,.36,.37,.34]
const implementsByTrade=[]
function implement(id){
  if(!implementsByTrade[id]){
    const material=new T.MeshStandardMaterial({name:'巷居·手作',vertexColors:true,roughness:.81})
    const m=meshWriter({wood:material}),l=lengths[id]
    const blades=[]
    const cane=0xc89b5a,cord=0x663f26
    if(id===5){
      m.lathe(0,0,0,[[.044,0],[.045,.014],[.086,.086],[.082,.094],[.075,.09],[.068,.071]],0xa7c8b8,'wood',14)
      m.lathe(0,0,0,[[.071,.072],[0,.072]],0x81421f,'wood',14)
      m.lathe(0,0,0,[[.086,.081],[.087,.087]],0xe3bb78,'wood',14)
    }else if(id===4){
      m.box(0,0,0,.32,.23,.404,0xb18251)
      for(const sign of [-1,1])m.box(0,0,sign*.118,.334,.245,.022,cord)
      m.box(0,0,0,.024,.25,.417,cord)
    }else{
      m.box((l-.17)/2,0,0,l-.01,.023,.023,cane)
      for(let i=0;i<4;i++)m.box(-.067+.022*i,0,0,.012,.028,.028,cord)
      if(id===0){
        for(const s of [-1,1])m.beam([l-.12,0,0],[l,.056*s,0],.019,.019,cane)
      }else if(id===1){
        m.box(l-.053,0,0,.124,.028,.109,cord)
        for(let i=-4;i<=4;i++)m.box(l-.048,-.037,.012*i,.104,.058,.011,0xd8c383)
      }else if(id===2){
        for(const s of [-1,1]){
          const half=meshWriter({wood:material})
          half.box(.06,0,.005*s,.124,.014,.009,0x777877)
          half.beam([0,0,.005*s],[-.12,-.02*s,.005*s],.016,.019,cord)
          const blade=half.finish('剪刃')
          blade.position.x=l-.12
          blades.push(blade)
        }
      }else{
        for(let j=0;j<5;j++)m.beam([.08*j,-.003*j,0],[.08*(j+1),-.003*(j+1)**2,0],.009,.017,cane)
      }
    }
    implementsByTrade[id]=m.finish(['挑衣叉','鬃刷','花剪','竹篾','客店·绳包','茶寮·试茶盏'][id])
    for(const blade of blades)implementsByTrade[id].add(blade)
    implementsByTrade[id].traverse(mesh=>{mesh.castShadow=false;mesh.receiveShadow=true})
  }
  return implementsByTrade[id].clone()
}

// Solve in world metres, so a smaller resident doesn't acquire a longer
// forearm. A downward/outward elbow pole keeps sleeves clear of the torso.
export function workPose(root){
  const bone=name=>root.getObjectByName(name)
  const spine=bone('Spine01'),head=bone('Head')
  const arms=['R','L'].map(side=>['Upperarm','Forearm','Hand'].map(name=>bone(side+'_'+name)))
  const joints=[spine,head,...arms.flat()]
  if(joints.some(j=>!j))return null
  const rest=joints.map(()=>new T.Quaternion()),props=[]
  const a=new T.Vector3(),b=a.clone(),w=a.clone(),t=a.clone(),elbow=a.clone(),axis=a.clone(),pole=a.clone()
  const from=a.clone(),to=a.clone(),rot=new T.Quaternion(),inv=rot.clone(),z=new T.Vector3(0,0,1)
  const breadth=root.userData.buildWidth??1
  const gripOffset=new T.Vector3()
  let active=false,tool
  function tilt(j,angle){
    j.parent.getWorldQuaternion(inv).invert()
    axis.copy(z).applyQuaternion(root.quaternion).applyQuaternion(inv)
    j.quaternion.premultiply(rot.setFromAxisAngle(axis,angle))
  }
  function aim(j,p,q,r){
    j.parent.getWorldQuaternion(inv).invert()
    from.subVectors(q,p).normalize().applyQuaternion(inv)
    to.subVectors(r,p).normalize().applyQuaternion(inv)
    j.quaternion.premultiply(rot.setFromUnitVectors(from,to))
  }
  function solve(index,x,y,lateral){
    const [upper,lower,hand]=arms[index]
    upper.getWorldPosition(a)
    lower.getWorldPosition(b)
    hand.getWorldPosition(w)
    const u=b.distanceTo(a),v=w.distanceTo(b)
    t.set(x,y,lateral).applyQuaternion(root.quaternion).add(root.position)
    axis.subVectors(t,a)
    const d=T.MathUtils.clamp(axis.length(),Math.abs(u-v)+.008,u+v-.003)
    axis.normalize()
    t.copy(a).addScaledVector(axis,d)
    const along=(u*u+d*d-v*v)/(2*d)
    pole.set(-.32,-1,index?-.67:.67).applyQuaternion(root.quaternion)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    elbow.copy(a).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-along*along)))
    aim(upper,a,b,elbow)
    lower.getWorldPosition(b)
    hand.getWorldPosition(w)
    aim(lower,b,w,t)
    hand.getWorldPosition(w)
  }
  return {
    restore(){
      if(!active)return
      joints.forEach((j,i)=>j.quaternion.copy(rest[i]))
      tool.visible=false
      active=false
    },
    syncGrip(){
      if(!active)return
      arms[0][2].getWorldPosition(w)
      tool.position.copy(root.worldToLocal(w)).add(gripOffset)
    },
    // At the stone market the cup rests on a trestle. On a balcony or
    // in a shop aisle the guest supports it through the entire exchange.
    taste(phase,standing=false){
      const ease=T.MathUtils.smoothstep
      const hold=ease(phase,3.24,4.21)-ease(phase,7.66,8.47)
      const lift=ease(phase,4.25,5.54)-ease(phase,6.38,7.63)
      const sip=ease(phase,5.44,5.93)-ease(phase,6.09,6.53)
      joints.forEach((j,i)=>rest[i].copy(j.quaternion))
      active=true
      tilt(spine,standing?-.055-.035*hold:hold*(-.31+.225*lift))
      tilt(head,hold*(-.23+.141*lift+.112*sip))
      head.getWorldPosition(a)
      const chin=a.y-root.position.y
      let x=.517-.239*lift,y=.846+lift*(chin-.962),v=.047*(1-lift)
      if(standing){
        const face=root.worldToLocal(a).multiplyScalar(root.scale.x)
        x=T.MathUtils.lerp(.17*root.scale.x+.035*hold,face.x+.186-.039*sip,lift)
        y=T.MathUtils.lerp(chin-.145*root.scale.x+.024*hold,chin-.031+.018*sip,lift)
        v=face.z*lift
        solve(0,x-.049,y+.031,v+.106)
        solve(1,x-.049,y+.031,v-.106)
      }else if(hold>0){
        solve(0,x,y+.048,v+.115)
        solve(1,x,y+.048,v-.115)
        joints.forEach((j,i)=>j.quaternion.slerp(rest[i],1-hold))
      }
      if(!props[5]){
        const cup=props[5]=implement(5)
        cup.traverse(o=>{o.userData.handheld=true})
        cup.scale.setScalar(1/root.scale.x)
        root.add(cup)
      }
      tool=props[5]
      tool.visible=true
      tool.position.set(x,y,v).divideScalar(root.scale.x)
      tool.rotation.z=.31*sip
      return sip>.1?'sip':lift>.05?'liftCup':hold>.01?'reachCup':'watchTea'
    },
    carry({grip,lift,loaded},weight){
      joints.forEach((j,i)=>rest[i].copy(j.quaternion))
      active=true
      tilt(spine,-.3+.23*lift)
      tilt(head,-.16+.09*lift)
      const x=.49-.14*lift,y=.86+.21*lift
      solve(1,x,y,-.209)
      solve(0,x,y,.209)
      joints.forEach((j,i)=>j.quaternion.slerp(rest[i],1-weight*grip))
      if(!props[4]){
        const parcel=props[4]=implement(4)
        parcel.traverse(o=>{o.userData.handheld=true})
        parcel.scale.setScalar(1/root.scale.x)
        root.add(parcel)
      }
      tool=props[4]
      tool.visible=loaded
      arms[0][2].getWorldPosition(a)
      arms[1][2].getWorldPosition(b)
      tool.position.copy(root.worldToLocal(a.lerp(b,.5)))
    },
    apply(tick,{id,h,seed,sign},weight=1){
      joints.forEach((j,i)=>rest[i].copy(j.quaternion))
      active=true
      const {beat,effort}=rhythm(tick,{seed,id})
      // The shoulders lead. The working hand follows the stroke while
      // the other hand steadies the item near the centre of the bench.
      const lift=sin(beat)*effort,sweep=cos(beat)*effort
      const lead=sin(beat+.33)*effort
      const bend=[.09,.32,.17,.28][id]*(.45+.55*effort)
      tilt(spine,-bend-.028*lead)
      tilt(head,id===0?.17+.08*lift:-.22+.06*lift)
      const y=h+[.18*lift,.045+.025*lift,.087*lift,.082*lift][id]
      solve(1,.31+.04*sweep,id===0?1.24+.07*sweep:Math.max(.95,y-.04),-.138*breadth)
      solve(0,.32+.087*effort+.039*sweep,Math.min(1.46,Math.max(.91,y+.047)),.106*breadth+.052*lift)
      if(weight<1){
        joints.forEach((j,i)=>j.quaternion.slerp(rest[i],1-weight))
        arms[0][2].getWorldPosition(w)
      }
      if(!props[id]){
        props[id]=implement(id)
        props[id].userData.grip='R_Hand'
        props[id].userData.reach=.063+(id===3?.4:lengths[id])
        props[id].traverse(o=>{o.userData.handheld=true})
        props[id].scale.setScalar(1/root.scale.x)
        root.add(props[id])
      }
      tool=props[id]
      tool.visible=true
      if(id===2){
        const spread=.246*(1-effort*T.MathUtils.smoothstep(cos(beat),.72,.997))
        tool.children[1].rotation.z=-spread
        tool.children[2].rotation.z=spread
      }
      root.worldToLocal(w)
      tool.position.copy(w)
      const depth=[.94+.062*sign,.76,.78,.67][id]
      to.set(depth,y,.095*sweep).addScaledVector(w,-root.scale.x).normalize()
      tool.quaternion.setFromUnitVectors(from.set(1,0,0),to)
      gripOffset.copy(to).multiplyScalar(.063/root.scale.x)
      tool.position.add(gripOffset)
    }
  }
}
