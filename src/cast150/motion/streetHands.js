import {MathUtils,Quaternion,Vector3} from 'three'
import {bindShapes} from './secondary.js'

const {smoothstep:step}=MathUtils
// Bind-space dimensions of the traveller's glove and musician's hand.
// Bend around an arc, carrying the fingertip along the final tangent.
function curl(p,k,glove,amount,thumbAmount,out){
  const x=p.getX(k),y=p.getY(k),z=p.getZ(k),reach=Math.abs(z)
  const start=glove?.392:.363
  if(reach<start-.033)return
  const thumb=step(x-(z<0?.010:0),glove?.058:.012,glove?.071:.022)*step(reach,start-.033,start-.012)
  const s=Math.max(0,reach-start)
  const size=glove?.046:.047
  const fraction=Math.min(1,s/size)
  const angle=amount*fraction
  const radius=size/amount
  const excess=Math.max(0,s-size)
  const h=y-(glove?.771:z<0?.744:.754)
  const down=(radius+h)*(Math.cos(angle)-1)-excess*Math.sin(angle)
  const along=(radius+h)*Math.sin(angle)+excess*Math.cos(angle)-s
  const grip=thumb*thumbAmount
  out[k*3]=-.015*grip
  out[k*3+1]=down*(1-thumb)-.012*grip
  out[k*3+2]=Math.sign(z)*(along*(1-thumb)+.004*grip)
}

// Keep the hand axes stable relative to the prop, including wrist roll.
// T-pose +X points towards the thumb, +Y out of the back of the hand.
function palmFrame(root,hand,rotation){
  const rest=hand.getWorldQuaternion(new Quaternion()).premultiply(root.quaternion.clone().invert())
  const local=rotation.multiply(rest),inv=new Quaternion()
  return frame=>{
    hand.parent.getWorldQuaternion(inv).invert()
    frame.getWorldQuaternion(hand.quaternion).multiply(local).premultiply(inv)
  }
}

export function streetHands(root,job){
  const mesh=root.getObjectByProperty('isSkinnedMesh',true)
  const right=root.getObjectByName('R_Hand')
  if(job==='flag'||job==='spear'||job==='yoke'){
    // The hem pass already owns a private copy. Bake the constant grip
    // into it once, without adding a per-frame morph to the armour.
    const g=mesh.geometry,p=g.attributes.position,d=new Float32Array(3*p.count)
    const wrist=root.worldToLocal(right.getWorldPosition(new Vector3()))
    const slope=job==='yoke'?0:job==='flag'?.21:.38
    const offset=(.013-.005*slope)/Math.hypot(1,slope)
    for(let k=0;k<p.count;k++){
      if(p.getZ(k)<.359)continue
      curl(p,k,true,2.91,1,d)
      // Push the contact surface out to the 6 mm shaft plus clearance.
      const y=p.getY(k)+d[3*k+1]-wrist.y+offset
      const z=p.getZ(k)+d[3*k+2]-wrist.z-.039
      const scale=Math.max(1,(job==='yoke'?.0105:.0075)/Math.max(.00001,Math.hypot(y,z)))
      p.setXYZ(k,p.getX(k)+d[3*k],wrist.y-offset+y*scale,wrist.z+.039+z*scale)
    }
    // Preserve the authored shading on the face, clothing and armour.
    const original=g.getAttribute('normal')
    g.deleteAttribute('normal')
    g.computeVertexNormals()
    const updated=g.getAttribute('normal')
    for(let k=0;k<p.count;k++)if(p.getZ(k)<.35)updated.copyAt(k,original,k)
    // The yoke runs across the shoulder. Palm up, fingertips pointing back.
    if(job==='yoke')return palmFrame(root,right,new Quaternion(Math.SQRT1_2,0,-Math.SQRT1_2,0))
    const tilt=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.atan(job==='flag'?.21:.38))
    return palmFrame(root,right,tilt.multiply(new Quaternion(.5,.5,.5,.5)))
  }
  const rotation=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),Math.PI/2)
  const pluck=palmFrame(root,right,rotation.clone())
  const press=palmFrame(root,root.getObjectByName('L_Hand'),rotation)
  const set=bindShapes(root,{shapes(g){
    const p=g.attributes.position
    const rest=new Float32Array(3*p.count),pick=new Float32Array(3*p.count),fret=new Float32Array(3*p.count)
    for(let k=0;k<p.count;k++){
      if(Math.abs(p.getZ(k))<.33)continue
      const r=p.getZ(k)>0,x=p.getX(k)
      const index=step(x-(r?0:.010),-.011,.006)
      curl(p,k,false,r?.79-.63*index:.32,.41,rest)
      const shape=r?pick:fret
      curl(p,k,false,r?1.04-.45*index:.5+.19*index,r?.94:.78,shape)
      for(let j=k*3;j<k*3+3;j++){
        shape[j]-=rest[j]
        p.array[j]+=rest[j]
      }
    }
    return {pick,fret}
  }},mesh)
  return (frame,pick,fret)=>{
    pluck(frame);press(frame)
    set('pick',pick)
    set('fret',fret)
  }
}
