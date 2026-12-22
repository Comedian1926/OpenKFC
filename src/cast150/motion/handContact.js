import {MathUtils,Object3D,Quaternion,Vector3} from 'three'
import {poseChain} from '../../market/castMotionBudget.js'

// Outer rim and grip height, in each vendor's local bind frame.
export const trays={
  鱼贩:[157,497,74],卖藕娘:[128,497,74],茶水娘:[133,534,74],
  女医:[108,507,68],卖笺娘:[120,510,73],洗衣妇:[155,518,79],
  酒娘:[159,549,54],陶匠:[159,549,54],醉汉:[159,549,54],
  食客:[159,543,56],乞丐:[159,543,56]
}
for(const name of ['买菜妇人','提篮女子','果贩','面摊老板','卖肉郎','卖蜜饯娘','卖糕点娘'])trays[name]=[159,518,75]

export function armContact(root,side){
  const sign=side==='R'?1:-1
  const bone=s=>root.getObjectByName(side+'_'+s)
  const arm=bone('Upperarm'),elbow=bone('Forearm'),hand=bone('Hand')
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),axis=new Vector3(),pole=new Vector3()
  const joint=new Vector3(),goal=new Vector3(),from=new Vector3(),to=new Vector3()
  const inv=new Quaternion(),q=new Quaternion(),base=new Quaternion()
  const fingers=new Vector3(0,0,sign).applyQuaternion(root.quaternion).applyQuaternion(hand.getWorldQuaternion(inv).invert())
  const chain=poseChain(root)
  function aim(bone,start,end,target,w){
    chain.beforeTurn(bone,inv).invert()
    from.subVectors(end,start).normalize().applyQuaternion(inv)
    to.subVectors(target,start).normalize().applyQuaternion(inv)
    base.copy(bone.quaternion)
    bone.quaternion.premultiply(q.setFromUnitVectors(from,to)).slerp(base,1-w)
  }
  return (frame,x,y,z,dx,dy,dz,w=1)=>{
    if(w<=0)return
    frame.localToWorld(goal.set(x,y,z))
    chain.begin()
    chain.position(arm,a);chain.position(elbow,b);chain.position(hand,c)
    const u=a.distanceTo(b),v=b.distanceTo(c)
    const d=MathUtils.clamp(axis.subVectors(goal,a).length(),Math.abs(u-v)+.005,u+v-.003)
    axis.normalize()
    const along=(u*u-v*v+d*d)/(2*d)
    pole.set(-.48,-1,sign*.76).applyQuaternion(root.quaternion)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    joint.copy(a).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-along*along)))
    aim(arm,a,b,joint,w)
    chain.position(elbow,b);chain.position(hand,c)
    aim(elbow,b,c,goal,w)
    // These rigs have rigid palms. Align the palm while retaining roll.
    elbow.getWorldQuaternion(inv).invert()
    from.copy(fingers).applyQuaternion(hand.quaternion)
    to.set(dx,dy,dz).transformDirection(frame.matrixWorld).applyQuaternion(inv)
    base.copy(hand.quaternion)
    hand.quaternion.premultiply(q.setFromUnitVectors(from,to)).slerp(base,1-w)
  }
}

export function holdTray([x,y,z],frame,left,right){
  left(frame,x/1000-.03,y/1000-.017,-z/1000-.01,.89,.42,.35)
  right(frame,x/1000-.03,y/1000-.017,z/1000+.01,.89,.42,-.35)
}

// District residents keep the GLB prop on its original joint. Reference
// the same bind axes as the street cast, even when the waist turns.
export function residentTray(root){
  const name=root.userData.library,dimensions=trays[name]
  if(!dimensions)return
  const prop=root.getObjectByName(name+'·随身物件')
  if(!prop)return
  prop.updateWorldMatrix(true,false)
  const frame=new Object3D()
  frame.matrix.copy(prop.matrixWorld).invert().multiply(root.matrixWorld)
  frame.matrix.decompose(frame.position,frame.quaternion,frame.scale)
  prop.add(frame)
  const left=armContact(root,'L'),right=armContact(root,'R')
  const arms=['L','R'].flatMap(s=>['Upperarm','Forearm','Hand'].map(b=>root.getObjectByName(s+'_'+b)))
  const saved=arms.map(()=>new Quaternion())
  let active=false
  return {
    restore(){
      if(!active)return
      arms.forEach((b,i)=>b.quaternion.copy(saved[i]))
      active=false
    },
    apply(){
      if(!prop.visible)return
      arms.forEach((b,i)=>saved[i].copy(b.quaternion))
      active=true
      holdTray(dimensions,frame,left,right)
    }
  }
}
