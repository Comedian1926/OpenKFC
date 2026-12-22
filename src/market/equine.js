import {dressHorse} from './horse-detail.js'
import * as T from 'three'

const {sin,cos,PI}=Math, smooth=T.MathUtils.smoothstep
// The converted meshes face +Z. Joint heights and boundaries are fractions
// of poll height. The panniers and tack are separate, rigid meshes.
export function fitEquine(root,id,offset,shade){
  const group=root.children[0],original=group.children[0],g=original.geometry
  const p=g.attributes.position,h=g.boundingBox.max.y
  const skin=new T.SkinnedMesh(g,original.material)
  skin.name=id+'-body'
  skin.castShadow=skin.receiveShadow=true
  const bones=[]
  function joint(name,y,z){
    const b=new T.Bone()
    b.name=name
    b.position.set(0,y*h,z*h)
    b.userData.rest=b.position.clone()
    bones.push(b)
    skin.add(b)
    return b
  }
  const back=joint('withers',.58,-.1),neck=joint('neck',.63,.17),tail=joint('tail',.62,-.44)
  const legs=Array.from({length:4},(_,j)=>[
    joint('knee'+j,.29,j<2?-.36:.14),joint('hoof'+j,.06,j<2?-.36:.14)
  ])
  // Centroids of the lowest vertices give the actual hoof placements on
  // each animal, including the narrower front stance of the grey donkey.
  const feet=legs.map(()=>new T.Vector3())
  const indices=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)/h,y=p.getY(i)/h,z=p.getZ(i)/h,k=i*4
    const head=smooth(z+.49*(y-.65),.13,.36)*smooth(y,.45,.66)
    const hair=smooth(-z,.445,.508)*(1-smooth(y,.49,.69))*(1-smooth(Math.abs(x),.02,.068))
    const leg=(1-smooth(y,.27,.526))*smooth(Math.abs(z+.104),.056,.167)*(1-hair)
    const index=3+2*((z>-.1?2:0)+(x>0?1:0))
    if(y<.036){
      const foot=feet[(index-3)/2]
      foot.x+=x*h;foot.z+=z*h;foot.y++
    }
    const lower=1-smooth(y,.085,.30)
    indices[k+1]=hair>0?2:1;indices[k+2]=index;indices[k+3]=index+1
    weights[k]=Math.max(0,1-leg-head-hair);weights[k+1]=head+hair
    weights[k+2]=leg*(1-lower);weights[k+3]=leg*lower
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  skin.bind(new T.Skeleton(bones))
  skin.boundingSphere=g.boundingSphere.clone()
  skin.boundingSphere.radius+=.5
  group.remove(original)
  const tack=new T.Group()
  tack.add(...group.children.slice())
  group.add(tack)
  group.add(skin)
  for(const [i,foot] of feet.entries()){
    foot.divideScalar(Math.max(1,foot.y))
    foot.y=0
    const patch=shade?.(foot.x,foot.z,h*.19,h*.26,root)
    if(patch)legs[i][1].userData.patch=patch
  }
  const details=id.includes('horse')?dressHorse(root,id):null
  const hangers=tack.children.filter(o=>o.userData.stirrup).map(o=>({
    o,length:-o.geometry.boundingBox.min.y-.08,angle:0,rate:0
  }))
  let lastTime,previousSpeed=0
  const stride=h*.808
  return function pose(time,distance,speed,wind){
    if(!root.visible)return
    const t=time+offset,walk=smooth(speed,0,.56),phase=distance/stride+offset
    const beat=4*PI*phase
    const rise=h*(.0038*sin(2.58*t)+walk*.009*sin(beat))
    const sway=h*.012*walk*sin(2*PI*phase)
    back.position.set(sway,.58*h+rise,-.1*h)
    back.rotation.z=-sway*.68
    tack.position.set(sway,rise,0)
    tack.rotation.z=back.rotation.z
    details?.pose(t,phase,walk,wind)
    // Damped pendulums respond to fore-aft acceleration and the changing
    // vertical load at the saddle. Never integrate a long offscreen interval.
    const dt=time-lastTime
    for(const a of hangers){
      if(!(dt>=0&&dt<=.2))a.angle=a.rate=0
      else if(dt>0){
        const side=a.o.userData.stirrup
        const drive=(speed-previousSpeed)/dt+.97*walk*sin(beat+side*.4)+.14*sin(2.5*t+side)
        const steps=Math.ceil(dt*90),step=dt/steps
        for(let i=0;i<steps;i++){
          const gravity=9.81-walk*1.6*sin(beat)
          a.rate+=step*((drive*cos(a.angle)-gravity*sin(a.angle))/a.length-3.65*a.rate)
          a.angle=T.MathUtils.clamp(a.angle+step*a.rate,-.37,.37)
        }
      }
      a.o.rotation.x=a.angle
    }
    lastTime=time
    previousSpeed=speed
    const dip=(1-walk)*smooth(sin(.756*t),.31,1)
    neck.position.x=sway;neck.position.y=.63*h+rise
    neck.rotation.set(.043*sin(2.1*t)+.39*dip+.067*walk*cos(beat),.132*sin(1.11*t),0)
    tail.rotation.z=.28*sin(3.55*t)*(.35+smooth(cos(t*.82),.12,.99))
    tail.rotation.x=-.082+.069*cos(2.75*t)
    // Four-beat walk. During stance the hoof moves backwards at road
    // speed. Return through a higher, faster arc with the knee leading.
    for(let j=0;j<4;j++){
      const f=(phase+[0,.5,.25,.75][j])%1
      const u=Math.max(0,(f-.61)/.39),bend=sin(PI*u)
      const step=walk*stride*(.305-f+u*u*(3-2*u))
      const lift=walk*bend*bend+(j===2?(1-walk)*.39*smooth(cos(t*1.46),.8,1):0)
      const [knee,hoof]=legs[j]
      knee.position.copy(knee.userData.rest)
      knee.position.z+=step*.56+(j<2?-.044:.054)*h*lift
      knee.position.y+=.042*h*lift+rise*.41
      hoof.position.copy(hoof.userData.rest)
      hoof.position.z+=step
      hoof.position.y+=.076*h*lift
      hoof.rotation.x=.26*lift
      const patch=hoof.userData.patch
      if(patch){
        patch.position.z=feet[j].z+step
        patch.scale.set(h*.19*(1-.54*lift),h*.26*(1-.54*lift),1)
      }
    }
  }
}
