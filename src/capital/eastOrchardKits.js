import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'
import {rng} from '../craft.js'
import {eastSpecies} from './eastOrchardPlan.js'

const tau=Math.PI*2,up=new Vector3(0,1,0)
const radial=(angle,length=1,h=0)=>new Vector3(Math.cos(angle)*length,h,Math.sin(angle)*length)

function surface(){
  const position=[],normal=[],uv=[],color=[],index=[]
  function add(p,n,c,light=1,u=0,v=0){
    position.push(p.x,p.y,p.z)
    normal.push(n.x,n.y,n.z)
    uv.push(u,v)
    color.push(c.r*light,c.g*light,c.b*light)
    return position.length/3-1
  }
  function finish(){
    const g=new BufferGeometry()
    for(const [name,data] of Object.entries({position,normal,uv,color}))
      g.setAttribute(name,new Float32BufferAttribute(data,name==='uv'?2:3))
    g.setIndex(index)
    return g
  }
  return {add,index,finish}
}

// A low open vase, a longer central leader and steep poplar laterals.
// Grow once. Every simplification reads the same joints and terminal buds.
function grow(kind,variant){
  const spec=eastSpecies[kind],{stem,limbs,reach,rise}=spec
  const column=kind==='poplar',peach=kind==='peach'
  const random=rng((variant+1)*35473+kind.charCodeAt(1)*167)
  const lean=random()*tau,trunk=[],arms=[],roots=[]
  for(let i=0;i<=12;i++){
    const t=i/12
    trunk.push(radial(lean+.63*Math.sin(t*6),t*t*(peach?.39:.22),-.16+(stem+.16)*t))
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6+.44*random()
    roots.push([trunk[1].clone().setY(.23),radial(a,.29,.046),radial(a+.17,.52+.3*random(),-.105)])
  }
  for(let i=0;i<limbs;i++){
    const t=i/(limbs-1),slot=Math.round((column?3:5)+(column?9:7)*t)
    const a=lean+i*2.39996+(random()-.5)*.55,base=trunk[slot]
    const length=reach*(.86+.32*random())*(1-(column?.72:peach?.25:.56)*t*t)
    const lift=rise*(.76+.45*random())*(column?1-.4*t:1)
    const path=[base],twigs=[]
    const turn=(random()-.5)*.66
    for(let j=1;j<=4;j++){
      const s=j/4,arch=peach?.16*Math.sin(s*Math.PI*1.5):0
      path.push(base.clone().add(radial(a+turn*s,length*s,lift*(.48*s+.52*s*s)+arch)))
    }
    for(let j=0;j<4;j++){
      const angle=a+(j%2?-1:1)*(.52+random()*.99)
      const start=path[j+1],run=(column?.27:.45)+.32*random(),h=(column?.76:.25)+random()*.57
      const mid=start.clone().add(radial(angle,run*.6,h*.39))
      const tip=start.clone().add(radial(angle+turn,run,h))
      twigs.push({line:[start,mid,tip],angle,seed:Math.floor(random()*1e9)})
    }
    arms.push({slot,path,twigs})
  }
  return {spec,trunk,arms,roots,column,peach}
}

function tube(mesh,path,sides,base,tip,bark,flare=false){
  let right=new Vector3(1,0,0),v=0
  const wraps=Math.max(1,Math.round(tau*base))
  for(const [i,p] of path.entries()){
    const t=i/(path.length-1)
    const axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    if(Math.abs(axis.dot(right))>.98)right.set(0,0,1)
    const back=axis.clone().cross(right).normalize()
    right=back.clone().cross(axis)
    const radius=(base+(tip-base)*t)*(flare?1+.49*Math.exp(-Math.max(0,p.y)*4):1)
    if(i)v+=p.distanceTo(path[i-1])/1.24
    for(let j=0;j<=sides;j++){
      const a=tau*j/sides,n=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(back,Math.sin(a))
      const ridge=Math.sin(5*a+2*t)
      const pt=p.clone().addScaledVector(n,radius*(1+.054*ridge))
      const k=mesh.add(pt,n,bark,(.52+.51*Math.min(1,Math.max(0,p.y))) * (1+.09*ridge),j*wraps/sides,v)
      if(i&&j)mesh.index.push(k-sides-2,k-sides-1,k-1,k-sides-1,k,k-1)
    }
  }
}

// Same two broadleaf tiles and base-to-tip UV interval as trees.js. Keep
// a volume normal through the fold and darken the sheltered petiole.
function spray(mesh,start,a,h,length,shade,column,fold,columnar){
  const dir=radial(a,1,h).normalize()
  const side=dir.clone().cross(up).normalize().applyAxisAngle(dir,Math.sin(a*3)*.97)
  const width=length*(columnar?.72:.91),bands=fold?2:1
  for(let i=0;i<=bands;i++){
    const t=i/bands
    const mid=start.clone().addScaledVector(dir,length*t)
    if(fold&&i===1)mid.y+=length*.14
    for(const s of [-.5,.5]){
      const p=mid.clone().addScaledVector(side,width*s*(.78+.22*t))
      const n=radial(a,.48,1).addScaledVector(side,s*.7).addScaledVector(dir,.22).normalize()
      const k=mesh.add(p,n,shade,.55+.53*t,(column+.5+.988*s)*.25,(.006+.988*t)*.5)
      if(i&&s>0)mesh.index.push(k-3,k-2,k-1,k-2,k,k-1)
    }
  }
}

const lip=new Color(0xff9faf),heart=new Color(0xbf2854),pollen=new Color(0xffbc45)
function blossom(mesh,node,a,size,tier){
  const n=radial(a,1,.31+.81*Math.sin(3*a)).normalize()
  const x=n.clone().cross(up).normalize(),z=n.clone().cross(x)
  const at=(t,r,h)=>node.clone().addScaledVector(x,size*r*Math.cos(t))
    .addScaledVector(z,size*r*Math.sin(t)).addScaledVector(n,size*h)
  const center=mesh.add(node,n,heart)
  const count=tier===3?3:5
  for(let j=0;j<count;j++){
    const t=a+j*tau/count
    const l=mesh.add(at(t-.61,.83,.35),n,lip,.88)
    const r=mesh.add(at(t+.61,.83,.35),n,lip,1.16)
    if(!tier){
      const tip=mesh.add(at(t,1.13,.55),n,lip,1.25)
      mesh.index.push(center,l,tip,center,tip,r)
    }else mesh.index.push(center,l,r)
  }
  if(!tier){
    const k=mesh.add(at(a,.12,.42),n,pollen)
    mesh.add(at(a+2.1,.12,.42),n,pollen)
    mesh.index.push(center,k,k+1)
  }
}

const peachSkin=new Color(0xf48a58),blush=new Color(0xcf3b44),orange=new Color(0xff7216),calyx=new Color(0x5f612b)
function fruit(mesh,node,peach,size,tier){
  const sides=tier?4:7,scale=peach?1.08:.83
  const stages=tier?[[0,0],[1,1],[0,2]]:[[0,0],[.93,.37],[1,1.04],[.71,1.76],[0,2]]
  for(const [j,[r,h]] of stages.entries())for(let i=0;i<=sides;i++){
    const a=tau*i/sides
    const groove=peach&&i%sides===0?.78:1
    const n=radial(a,r,1-h).normalize(),p=node.clone().add(radial(a,size*r*groove,-size*h*scale))
    const c=peach?(i<3?blush:peachSkin):orange
    const k=mesh.add(p,n,c,1.35-.26*h)
    if(i&&j>1)mesh.index.push(k-sides-2,k-sides-1,k-1)
    if(i&&j&&j<stages.length-1)mesh.index.push(k-sides-1,k,k-1)
  }
  if(!peach&&!tier)for(let j=0;j<4;j++){
    const a=j*tau/4
    const k=mesh.add(node,up,calyx)
    for(const s of [-.46,0,.46])mesh.add(node.clone().add(radial(a+s,size*(s?.54:1.1),-size*(s?.09:.31))),up,calyx)
    mesh.index.push(k,k+1,k+2,k,k+2,k+3)
  }
}

// A triangular taper preserves the winter fork even on the skyline.
function spur(mesh,base,tip,radius,bark){
  const axis=tip.clone().sub(base).normalize()
  const right=axis.clone().cross(up).normalize(),back=axis.clone().cross(right)
  const end=mesh.add(tip,axis,bark)
  for(let i=0;i<3;i++){
    const a=i*tau/3,n=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(back,Math.sin(a))
    mesh.add(base.clone().addScaledVector(n,radius),n,bark)
    mesh.index.push(end+1+i,end+1+(i+1)%3,end)
  }
}

function level(tree,tier){
  const {trunk,arms,roots,column,peach,spec}=tree
  const wood=surface(),leaves=surface(),flowers=surface(),fruiting=surface()
  const bark=new Color(spec.bark),palette=spec.autumn.map(hex=>new Color(hex))
  const radius=spec.radius
  const step=[1,2,4,column?12:6][tier]
  tube(wood,trunk.filter((_,i)=>i%step===0),[11,8,5,3][tier],radius,.025,bark,true)
  if(!tier)for(const root of roots)tube(wood,root,5,radius*.57,.018,bark)
  for(const [i,{slot,path,twigs}] of arms.entries()){
    // Attach to the chord actually emitted at this tier, even on a lean.
    const first=slot-slot%step
    const base=trunk[first].clone().lerp(trunk[Math.min(12,first+step)],(slot-first)/step)
    const start=radius*(column?.27:.42)*(1-.48*i/arms.length)
    if(tier<3)tube(wood,[base,...path.slice(1)],[6,4,3][tier],start,.015,bark)
    else spur(wood,base,path[4],start,bark)
    for(const [j,{line,angle,seed}] of twigs.entries()){
      if(tier===3&&j%2===0)continue
      const random=rng(seed)
      const twig=tier===1?[line[0],line[0].clone().lerp(line[2],.5),line[2]]:line
      if(tier<2)tube(wood,tier?[line[0],line[2]]:line,tier?3:4,start*.44,.006,bark)
      // Thin terminal sprays only after fixing the fork. Grow the sampled
      // area with the inverse of the retained fraction on coarser tiers.
      const gain=Math.sqrt([1,2,6,12][tier])
      const joint=tier===3?base.clone().lerp(path[4],(j+1)/4):line[0]
      for(let k=0;k<6;k++){
        const a=angle+2.4*k+random()*.55
        const h=(column?.6:-.26)+random()*1.09
        const length=(column?.99:.83)*(.78+.37*random())*gain
        const tile=+(random()>.5)
        if(tier===1&&k!==0&&k!==3&&k!==4||tier>=2&&k)continue
        const node=tier>=2?joint:twig[k%2+1]
        spray(leaves,node,a,h,length,palette[(i+j+k)%3],tile,!tier,column)
      }
      if(column)continue
      if(peach){
        const n=[9,4,1,1][tier]
        for(let k=0;k<n;k++){
          const t=2*(k+.5)/n,m=Math.floor(t)
          const node=tier>=2?joint:twig[m].clone().lerp(twig[m+1],t-m)
          const a=angle+k*2.4
          blossom(flowers,node,a,[.071,.124,.28,.44][tier],tier)
        }
      }
      if(tier<2)fruit(fruiting,line[2],peach,(peach?.089:.106)*(tier?1.31:1),tier)
    }
  }
  const model={wood:wood.finish(),leaves:leaves.finish()}
  if(peach)model.spring=flowers.finish()
  if(!column&&tier<2)model[peach?'summer':'autumn']=fruiting.finish()
  return model
}

export function eastOrchardKits(kind,variant){
  const tree=grow(kind,variant)
  const levels=[0,1,2,3].map(tier=>level(tree,tier))
  // Keep enlarged sprays in the near model's silhouette, especially on
  // the narrow windbreak. Never widen the dry shelf at a distance seam.
  let reach=0,top=0
  for(const [tier,{leaves}] of levels.entries()){
    const p=leaves.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z)
      if(!tier){
        reach=Math.max(reach,r)
        top=Math.max(top,y)
      }else{
        const s=r>reach?reach/r:1
        p.setXYZ(i,s*x,Math.min(top,y),s*z)
      }
    }
  }
  return levels
}
