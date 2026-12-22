import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'
import {rng} from '../craft.js'
import {marshModule} from './marshKits.js'
import {meshWriter} from '../architecture/mesh.js'

const tau=2*Math.PI,up=new Vector3(0,1,0)
const radial=(a,length,y)=>new Vector3(Math.cos(a)*length,y,Math.sin(a)*length)
const bark=new Color(0xd4c2a7)
const willow=[0x526e40,0x799448,0x8a9e53,0x678749,0x9fa455].map(x=>new Color(x))

function surface(){
  const position=[],normal=[],color=[],uv=[],index=[]
  return {index,vertex(p,n,c,f,u,v){
    position.push(p.x,p.y,p.z)
    normal.push(n.x,n.y,n.z)
    color.push(f*c.r,f*c.g,f*c.b)
    uv.push(u,v)
    return position.length/3-1
  },geometry(){
    const g=new BufferGeometry()
    for(const [name,a] of Object.entries({position,normal,color,uv}))
      g.setAttribute(name,new Float32BufferAttribute(a,name==='uv'?2:3))
    g.setIndex(index)
    return g
  }}
}

// Root flare, trunk and first forks share their axes through the four LODs.
// Keep the towpath side high and let the heavier boughs lean over the water.
function limb(m,points,radii,sides){
  let side=new Vector3(1,0,0),length=0
  for(const [i,p] of points.entries()){
    const axis=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize()
    const back=axis.clone().cross(side).normalize()
    side=back.clone().cross(axis)
    if(i)length+=p.distanceTo(points[i-1])
    const wraps=Math.max(1,Math.round(radii[0]*tau))
    for(let j=0;j<=sides;j++){
      const a=tau*j/sides,flute=1+.076*Math.sin(5*a+length*1.3)
      const n=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(back,Math.sin(a))
      const k=m.vertex(p.clone().addScaledVector(n,radii[i]*flute),n,bark,
        flute*(.51+.47*Math.min(1,Math.max(0,p.y))),wraps*j/sides,length*.81)
      if(j&&i)m.index.push(k-sides-2,k-sides-1,k-1,k-sides-1,k,k-1)
    }
  }
}

// Upper shoots and trailing sprays occupy different halves of the willow
// atlas. V starts at the petiole in each tile, including the moving shadow.
function spray(m,root,a,len,width,c,hang,fine,tile){
  const dir=radial(a,hang?.13:1,hang?-1:.48+.38*Math.sin(7*a)).normalize()
  const side=dir.clone().cross(up).normalize().applyAxisAngle(dir,.83*Math.cos(a*11))
  const bend=hang?radial(a,.091*len,0):up.clone().multiplyScalar(.15*len)
  const n=fine?(hang?4:2):1
  for(let j=0;j<=n;j++){
    const t=j/n,mid=root.clone().addScaledVector(dir,len*t).addScaledVector(bend,Math.sin(t*Math.PI))
    for(const f of [-.5,.5]){
      const p=mid.clone().addScaledVector(side,width*f*(.76+.32*t))
      if(hang&&p.y<3.4)p.z=Math.min(p.z,2.54-.24*Math.abs(p.x))
      const normal=radial(a,.64,hang?.76:1).addScaledVector(side,f*.8).normalize()
      const k=m.vertex(p,normal,c,(.57+.47*t)*(.78+.04*root.y),
        (tile+.5+.988*f)*.25,.503+.494*t)
      if(j&&f>0)m.index.push(k-3,k-2,k-1,k-2,k,k-1)
    }
  }
}

function willowLevel(variant,tier){
  const r=rng(7743+variant*313),wood=surface(),leaves=surface()
  const v=variant?1:-1,fine=tier===0
  const trunk=[[0,-.17,0],[0,.31,0],[-.064*v,1.58,.06],[.04*v,2.73,.13],
    [.25*v,3.54,.46],[.07*v,4.26,.89],[.24*v,5.31,1.04]].map(p=>new Vector3(...p))
  limb(wood,trunk,[.54,.36,.29,.25,.213,.152,.081],[11,7,4,3][tier])
  if(fine)for(let i=0;i<7;i++){
    const a=2.39996*i
    limb(wood,[trunk[1],radial(a,.41,.093),radial(a,.88+.13*Math.cos(a*7),-.087)],[.14,.115,.035],5)
  }
  for(let i=0;i<9;i++){
    const a=i*2.39996+variant*1.84+r()*.46
    const base=trunk[3+Math.floor(i/3)],reach=(2.15+r()*1.03)*(1-.047*i)
    const elbow=base.clone().add(radial(a+.24,reach*.46,.84+r()*.76))
    const end=base.clone().add(radial(a,reach,1.28+r()*1.13))
    if(tier<3)limb(wood,[base,elbow,end],[.118,.089,.045],[6,4,3][tier])
    else limb(wood,[base,end],[.14,.052],3)
    for(let j=0;j<5;j++){
      const angle=a+(j-2)*.52+r()*.5,origin=j<2?elbow:end
      const tip=origin.clone().add(radial(angle,.48+.73*r(),.26+1.43*r()))
      if(tier<2)limb(wood,[origin,tip],[.054,.018],fine?4:3)
      // Advance the botanical RNG even where whole sprays are omitted.
      const shade=willow[Math.floor(r()*willow.length)]
      const span=1.06+.58*r(),length=.9+.66*r()
      if(j%[1,1,2,4][tier]===0)
        spray(leaves,tip,angle,length*[1,1,1.18,1.38][tier],span*[1,1,1.35,1.7][tier],shade,false,fine,j%2)
      for(let k=0;k<4;k++){
        const b=angle+1.64*k+.36*r(),w=.45+.48*r()
        // Only the inner curtains hang down to water level. Keep
        // the outermost sprays clear of the passing bows and awnings.
        const overWater=tip.z>.6&&tip.z+.24*Math.abs(tip.x)<2.02
        const drop=Math.min(tip.y-(overWater?.45:3.61),1.38+r()*(overWater?4.2:2.3))
        if(drop<.45||(j*4+k)%[1,2,5,13][tier])continue
        spray(leaves,tip,b,drop,w*[1,1.39,2.06,2.9][tier],shade,true,fine,2+((i+j+k)%2))
      }
    }
  }
  return {wood:wood.geometry(),leaves:leaves.geometry()}
}

// Eroded toes against the existing vertical masonry. The back edge buries
// into stone, tips dip below the waterline. No changes to the walk mesh.
function shelf(art){
  const m=meshWriter(art),r=rng(8904)
  let last
  for(let i=0;i<=10;i++){
    const x=i/10-.5,full=Math.sin(i*Math.PI/10),w=.19+full*(.61+.2*r())
    const h=.185*full-.044+.046*r()
    const row=[[x,h,.04],[x,h*.75,w*.36],[x,h*.25-.021,w*.69],[x,-.19,w]]
    if(last)for(let j=0;j<3;j++)
      m.quad('stone',[0x74733c,0x847148,0x544134][j],last[j],last[j+1],row[j+1],row[j],
        [j*.41,i*.47,(j+1)*.41,(i+1)*.47],.73+r()*.34)
    last=row
  }
  return m.finish('护岸·积沙坡脚').children[0].geometry
}

export function canalKits(art){
  const kits={shelf:[{stone:shelf(art)}]}
  for(const variant of [0,1])
    kits['willow'+variant]=[0,1,2,3].map(t=>willowLevel(variant,t))
  for(const name of ['osier','withe','smartweed','cattail','reed','plume'])
    kits[name]=[true,false].map(fine=>({vine:marshModule(art,name,fine).children[0].geometry}))
  return kits
}
