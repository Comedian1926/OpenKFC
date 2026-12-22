import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'
import {rng} from '../craft.js'
import {mulberryForms} from './mulberryPlan.js'

const tau=Math.PI*2,up=new Vector3(0,1,0)
const radial=(a,r,y=0)=>new Vector3(r*Math.cos(a),y,r*Math.sin(a))
const bark=new Color(0xb8a193),cut=new Color(0xe8c18e)
const shades=[0xbca440,0x909544,0xd4b04b,0x8b943c].map(c=>new Color(c))
const fruit=[0x421e39,0x812446,0x291932].map(c=>new Color(c))

function surface(){
  const position=[],normal=[],uv=[],color=[],index=[]
  return {index,add(p,n,c,light=1,u=0,v=0){
    position.push(p.x,p.y,p.z)
    normal.push(n.x,n.y,n.z)
    uv.push(u,v)
    color.push(c.r*light,c.g*light,c.b*light)
    return position.length/3-1
  },finish(){
    const g=new BufferGeometry()
    for(const [name,data] of Object.entries({position,normal,uv,color}))
      g.setAttribute(name,new Float32BufferAttribute(data,name==='uv'?2:3))
    g.setIndex(index)
    return g
  }}
}

// Each ring follows the preceding section's frame. End grain on the
// coppice stool stays exposed between the vigorous replacement shoots.
function limb(mesh,path,radii,sides,cap=false){
  let right=new Vector3(1,0,0),v=0
  for(const [i,p] of path.entries()){
    const axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    if(Math.abs(axis.dot(right))>.98)right.set(0,0,1)
    const back=axis.clone().cross(right).normalize()
    right=back.clone().cross(axis)
    if(i)v+=path[i-1].distanceTo(p)/1.2
    const end=cap&&i===path.length-1
    const centre=end?mesh.add(p,axis,cut):0
    for(let j=0;j<=sides;j++){
      const a=j*tau/sides
      const n=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(back,Math.sin(a))
      const ridge=.06*Math.cos(5*a+v)
      const k=mesh.add(p.clone().addScaledVector(n,radii[i]*(1+ridge)),n,bark,
        (.55+.45*Math.min(1,Math.max(0,p.y))) * (1+ridge),j/sides,v)
      if(i&&j)mesh.index.push(k-sides-2,k-sides-1,k-1,k-sides-1,k,k-1)
      if(end&&j)mesh.index.push(centre,k-1,k)
    }
  }
}

// Build one scaffold per habit. An old field tree carries long crooked
// boughs. The pruned rows have short elbows and upright fans of new wood.
function grow(form){
  const {stem,radius,arms,reach,rise}=mulberryForms[form]
  const r=rng(8315+arms*4761+Math.round(radius*100))
  const bush=form==='scrub',old=form==='veteran',pruned=form==='row'
  const crown=radial(r()*tau,old?.19:stem*.037,stem)
  const forks=[]
  for(let i=0;i<arms;i++){
    const a=2.39996*i+r()*.4
    const t=bush?0:pruned?.91+.064*r():.58+.41*i/(arms-1)
    const base=bush?radial(a,.04,-.068):crown.clone().multiplyScalar(t)
    const run=reach*(.77+.41*r()),h=rise*(.76+.39*r())
    const elbow=base.clone().add(radial(a-.16,run*.59,h*(pruned?.09:.31)))
    const end=base.clone().add(radial(a+.18,run,h*.61))
    const shoots=[]
    for(let j=0;j<(bush?2:4);j++){
      const angle=a+(j%2?1:-1)*(.59+r()*1.35)
      const start=j<2?elbow:end
      const tip=start.clone().add(radial(angle,reach*(.24+r()*.26),h*(.48+r()*.34)))
      shoots.push({start,tip,angle,seed:Math.floor(r()*1e8)})
    }
    forks.push({base,elbow,end,shoots})
  }
  return {form,stem,radius,crown,forks,pruned,bush}
}

// Use the two broadleaf atlas tiles. Both colour and depth read the
// petiole from the lower UV edge. Roll each folded spray around its rib.
function spray(mesh,root,a,h,length,shade,tile,fine){
  const dir=radial(a,1,h).normalize(),side=dir.clone().cross(up).normalize()
  side.applyAxisAngle(dir,.97*Math.sin(3*a))
  const bands=fine?2:1
  for(let i=0;i<=bands;i++){
    const t=i/bands,mid=root.clone().addScaledVector(dir,length*t)
    if(fine&&i===1)mid.y+=length*.15
    for(const s of [-.5,.5]){
      const p=mid.clone().addScaledVector(side,s*length*(.82+.16*t))
      const n=radial(a,.54,1).addScaledVector(side,s*.84).normalize()
      const k=mesh.add(p,n,shade,.52+.61*t,(tile+.5+.988*s)/4,(.006+.988*t)/2)
      if(i&&s>0)mesh.index.push(k-3,k-2,k-1,k-2,k,k-1)
    }
  }
}

// Close leaves beside the fruiting nodes. Fold the heart-shaped base
// either side of a raised midrib, with deeper notches on juvenile shoots.
function blade(mesh,node,a,young,c){
  const dir=radial(a,1,-.36).normalize(),side=dir.clone().cross(up).normalize()
  const size=young?.24:.2,origin=node.clone().addScaledVector(dir,.039)
  const point=(t,w,h)=>origin.clone().addScaledVector(dir,t*size)
    .addScaledVector(side,w*size).addScaledVector(up,h*size)
  for(const sign of [-1,1]){
    const normal=up.clone().addScaledVector(side,sign*.48).normalize()
    const root=mesh.add(node,normal,c,.55,0,.003)
    const base=mesh.add(point(.09,0,.1),normal,c,.92,0,.048)
    const vein=mesh.add(point(.49,0,.13),normal,c,1.24,0,.245)
    let last=root
    for(const [t,w] of [[0,.17],[-.04,.29],[.11,.4],[.18,.36],[.27,.46],
      [.35,young?.21:.38],[.49,.43],[.56,.31],[.67,.32],[.72,.2],[1,0]]){
      const edge=mesh.add(point(t,w*sign,.03-.21*t*t),normal,c,.76+.32*t,1,.003+.493*Math.max(0,t))
      const rib=t<.27?base:vein
      if(t===.27)mesh.index.push(base,last,vein)
      mesh.index.push(rib,last,edge)
      last=edge
    }
  }
}

// Pendant aggregate fruits, irregular lobes in alternating dark reds.
function berry(mesh,p,c){
  const tip=mesh.add(p,up,c)
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const a=tau*i/5+.38*j,r=(j===1?.032:.024)*(1+.11*Math.sin(i*4+j))
    const k=mesh.add(p.clone().add(radial(a,r,-.026-j*.036)),
      radial(a,1,.56-.56*j).normalize(),c,.74+.38*((i+j)%2))
    const next=i===4?k-4:k+1
    if(!j)mesh.index.push(tip,next,k)
    else mesh.index.push(k-5,next-5,k,next-5,next,k)
    if(j===2)mesh.index.push(k,next,tip+16)
  }
  mesh.add(p.clone().addScaledVector(up,-.121),up.clone().negate(),c,.67)
}

function level(tree,tier){
  const {form,stem,radius,crown,forks,pruned,bush}=tree
  const wood=surface(),leaves=surface(),summer=surface(),blades=surface()
  const fine=tier===0,far=tier===3
  if(!bush){
    const foot=new Vector3(0,-.15,0)
    const head=radius*(pruned?1.07:.43)
    if(tier<2){
      limb(wood,[foot,crown.clone().multiplyScalar(.22),crown.clone().multiplyScalar(.77),crown],
        [radius*1.57,radius,radius*.74,head],fine?10:6,true)
      if(fine)for(let j=0;j<5;j++){
        const a=j*2.4
        limb(wood,[crown.clone().multiplyScalar(.18),radial(a,radius*1.45,.06),radial(a+.2,radius*3,-.14)],
          [radius*.62,radius*.48,.012],5)
      }
    }else limb(wood,[foot,crown],[radius*1.23,head],far?3:5)
  }
  for(const [i,{base,elbow,end,shoots}] of forks.entries()){
    const w=radius*(bush?1:.42)
    if(tier<2)limb(wood,[base,elbow,end],[w,w*.72,w*.34],fine?6:4)
    else limb(wood,[base,end],[w,.014],3)
    for(const [j,{start,tip,angle,seed}] of shoots.entries()){
      if(far&&j%2===0)continue
      const mid=start.clone().lerp(tip,.5)
      if(fine)mid.add(radial(angle,.08*(bush?.32:1)))
      if(fine)limb(wood,[start,mid,tip],[w*.45,w*.28,.005],4)
      else if(tier===1)limb(wood,[start,tip],[w*.45,.006],3)
      const anchor=j<2?base.clone().lerp(end,.51):end
      const r=rng(seed),length=bush?.32:form==='veteran'?.91:form==='row'?.72:.49
      const count=[6,3,1,1][tier]
      for(let k=0;k<count;k++){
        const a=angle+2.4*k+r()*.61,h=(tier>=2?.28:-.38)+r()*1.31
        const size=length*(.84+.3*r())*Math.sqrt((far?12:6)/count)
        spray(leaves,tier>=2?anchor:k%2?mid:tip,a,h,size,shades[(i+j+k)%4],+(r()>.5),fine)
      }
      if(fine&&!bush&&j%2===0){
        blade(blades,mid,angle,form==='young',shades[(i+j)%4])
        if(pruned||form==='veteran')berry(summer,mid,fruit[(i+j)%3])
      }
    }
  }
  const model={wood:wood.finish(),leaves:leaves.finish()}
  if(blades.index.length)model.blades=blades.finish()
  if(summer.index.length)model.summer=summer.finish()
  return model
}

function grass(fine){
  const mesh=surface(),r=rng(1621)
  for(let j=0;j<(fine?21:8);j++){
    const a=tau*r(),base=radial(a,r()*.29,-.045),h=.26+.38*r()
    const bend=h*(.3+r()*.6),shade=shades[j%4],n=radial(a,1,.48).normalize()
    const bands=fine?3:2
    for(let i=0;i<=bands;i++){
      const t=i/bands,w=(fine?.022:.047)*(1-.96*t*t)
      const p=base.clone().add(radial(a,bend*t*t,h*t-.37*bend*t*t))
      for(const s of [-1,1]){
        const k=mesh.add(p.clone().add(radial(a+Math.PI/2,s*w)),n,shade,.23+.88*t,(1+s)/2,.003+.493*t)
        if(i&&s>0)mesh.index.push(k-3,k-2,k-1,k-2,k,k-1)
      }
    }
  }
  return {grass:mesh.finish()}
}

export function mulberryKits(form){
  if(form==='grass')return [grass(true),grass(false)]
  const tree=grow(form)
  const levels=(tree.bush?[0,1,2]:[0,1,2,3]).map(tier=>level(tree,tier))
  // Hold the close crown envelope when widening the retained sprays.
  let radius=0,top=0
  for(const [tier,{leaves}] of levels.entries()){
    const p=leaves.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z)
      if(!tier){
        radius=Math.max(radius,r)
        top=Math.max(top,y)
      }else{
        const s=r>radius?radius/r:1
        p.setXYZ(i,x*s,Math.min(top,y),z*s)
      }
    }
  }
  return levels
}
