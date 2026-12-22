import {hollows,sedges} from './hollows.js'
import * as T from 'three'
import {banks,belts,depth,pointAt} from './bankPlan.js'
import {rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {groveTier} from './grove.js'

// Each pair is a cross-section from the turf lip to the underwater toe.
// Keep the same triangle diagonal as slopeHeight, even in the distance.
export function bankMesh(run,material){
  const g=new T.BufferGeometry(),p=[],uv=[],rgb=[],index=[]
  for(const [i,width] of run.width.entries()){
    const s=i*run.step,[x,z]=pointAt(run,s),[a,b]=pointAt(run,s,width)
    const sun=.76+.16*Math.sin(s*.26)+.08*Math.cos(s*1.85)
    p.push(x,-.032,z,a,-depth-.032,b)
    uv.push(s*.45,0,s*.45,width*.45)
    rgb.push(.46*sun,.42*sun,.22*sun,.125*sun,.097*sun,.066*sun)
    const j=i*2
    if(i)index.push(j-2,j-1,j,j-1,j+1,j)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  mesh.name='郊河·沙洲'
  mesh.receiveShadow=true
  return mesh
}

function reeds(fine,blade){
  const m=meshWriter({blade}),rand=rng(703)
  for(let i=0;i<(fine?21:8);i++){
    const a=rand()*Math.PI*2,c=Math.cos(a),s=Math.sin(a)
    const r=rand()*.33,x=r*c,z=r*s
    const h=.58+rand()*.74,w=(fine?.014:.027)*(1+rand())
    const color=[0x818235,0x988739,0xb49144,0x687039,0xb6a158][i%5]
    const bend=i%5===0?.16:.32+rand()*.43
    m.hanging(p=>Math.max(0,p[1]/h)**2,h*.56)
    function at(t,sign){
      const u=w*sign*(1-t*t)
      return [x+c*bend*t*t-s*u,t*h-.25-.45*bend*t*t*t,z+s*bend*t*t+c*u]
    }
    const n=fine?4:2
    for(let j=0;j<n;j++){
      const t=j/n,k=(j+1)/n
      m.quad('blade',color,at(t,-1),at(t,1),at(k,1),at(k,-1),undefined,.37+.68*t)
    }
    if(i%5)continue
    // Several tapered seed spikes emerge from the end of each upright stem.
    const [tx,ty,tz]=at(1,0)
    for(let j=0;j<(fine?5:2);j++){
      const v=j*2.4+.39*i,dx=Math.cos(v)*.061,dz=Math.sin(v)*.061
      const tip=[tx+dx+c*.114,ty+.127+.12*rand(),tz+dz+s*.114]
      const mid=[(tx+tip[0])*.5,(ty+tip[1])*.5,(tz+tip[2])*.5]
      const feather=(scale,shift,hue)=>{
        const p=[mid[0]+dx*shift,mid[1],mid[2]+dz*shift]
        m.quad('blade',hue,[tx,ty,tz],[p[0]-dz*scale,p[1],p[2]+dx*scale],
          [tip[0]+dx*shift,tip[1]-.036*shift,tip[2]+dz*shift],[p[0]+dz*scale,p[1],p[2]-dx*scale])
      }
      feather(fine?.168:.251,0,j%2?0xd9bc80:0xe9ca90)
      if(fine)feather(.063,.56,j%2?0xcaa962:0xf4e4bf)
    }
  }
  return m.finish(fine?'郊河·芦花':'郊河·芦丛')
}
function stones(material){
  const group=new T.Group(),rand=rng(270)
  group.name='郊河·卵石'
  const g=new T.DodecahedronGeometry(1,0),attr=g.attributes.position,colors=[]
  for(let i=0;i<attr.count;i++){
    const t=.8+.17*attr.getY(i)+.06*Math.cos(attr.getX(i)*27)
    colors.push(t,t*.94,t*.85)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  for(let i=0;i<4;i++){
    const m=new T.Mesh(g,material),r=i===0?.33:.07+.15*rand()
    m.scale.set(r,r*.78,r*1.23)
    m.position.set(i?rand()-.5:0,-r*.4,i?rand()-.5:0)
    m.rotation.set(rand()*.33,rand()*6,rand()*.31)
    group.add(m)
  }
  return group
}

// One address per stand. Group slope meshes by the same page, padding
// the search by their half lengths. A camera cut only needs to hide the
// strips that actually drew in the last view.
function shorePages(strips){
  const pages=new Map()
  const size=384
  let pad=37
  const key=(i,j)=>i*1024+j
  function page(x,z){
    const id=key(Math.floor(x/size),Math.floor(z/size))
    if(!pages.has(id))pages.set(id,{strips:[],stands:[]})
    return pages.get(id)
  }
  for(const b of belts)page(b.x,b.z).stands.push(b)
  for(const item of strips){
    const {run,mesh}=item
    mesh.visible=false
    const [x,z]=pointAt(run,run.length/2)
    pad=Math.max(pad,run.length/2+11)
    page(x,z).strips.push(item)
  }
  const visible=[],nearby=[]
  return (x,z,range)=>{
    for(const mesh of visible)mesh.visible=false
    visible.length=nearby.length=0
    const reach=range*Math.SQRT2+pad
    for(let i=Math.floor((x-reach)/size);i<=Math.floor((x+reach)/size);i++)
      for(let j=Math.floor((z-reach)/size);j<=Math.floor((z+reach)/size);j++){
        const p=pages.get(key(i,j))
        if(!p)continue
        nearby.push(...p.stands)
        for(const {mesh,run} of p.strips){
          const dx=x-run.x,dz=z-run.z
          if(Math.abs(dz*run.u-dx*run.v)>=range)continue
          const center=dx*run.u+dz*run.v
          const start=Math.max(0,Math.floor((center-range)/run.step))
          const end=Math.min(run.width.length-1,Math.ceil((center+range)/run.step))
          if(end<=start)continue
          mesh.visible=true
          mesh.geometry.setDrawRange(start*6,(end-start)*6)
          visible.push(mesh)
        }
      }
    return nearby
  }
}

export function reedBeds(root,batch,brick){
  const material=new T.MeshStandardMaterial({name:'郊河·湿土',map:brick?.map??null,normalMap:brick?.normalMap??null,
    vertexColors:true,roughness:.89,side:T.DoubleSide})
  const silt=new T.MeshStandardMaterial({name:'郊河·泥沙与草坡',vertexColors:true,
    roughness:.91,side:T.DoubleSide})
  silt.userData.alluvial=true
  const strips=banks.map(run=>{
    const mesh=bankMesh(run,silt)
    root.add(mesh)
    return {mesh,run}
  })
  const nearby=shorePages(strips)
  const blade=new T.MeshLambertMaterial({name:'苇穗',vertexColors:true,side:T.DoubleSide})
  const pools=hollows.map(h=>({...h,plants:sedges(h)}))
  const flowers=batch(reeds(true,blade),256,false)
  const sprays=batch(reeds(false,blade),768,false)
  const rocks=batch(stones(material),384,true)
  return (p,view,low,zoom,grove,transform,place,reflect,shade)=>{
    const range=(low?430:620)+Math.min(540,Math.max(0,p.y)*6)
    const stands=nearby(p.x,p.z,range)
    for(const pool of pools){
      if(Math.hypot(p.x-pool.x,p.z-pool.z,p.y)>pool.r*1.42+114)continue
      for(const t of pool.plants){
        const d=Math.hypot(t.x-p.x,t.z-p.z,p.y)
        if(d>(low?62:109)||!view.inView(t.x,t.z,d,2,true))continue
        transform.position.set(t.x,0,t.z)
        transform.rotation.y=t.angle
        transform.scale.setScalar(t.scale)
        transform.updateMatrix()
        place(d<(low?16:29)?flowers:sprays)
      }
    }
    for(const belt of stands){
      const d=Math.hypot(belt.x-p.x,belt.z-p.z)
      if(d>range+36||!view.inView(belt.x,belt.z,d,44))continue
      for(const t of belt.trees){
        const r=Math.hypot(t.x-p.x,t.z-p.z)
        if(r>range||!view.inView(t.x,t.z,r,10))continue
        const near=r<(low?120:185)
        // The river setback is reserved. Avoid loading building pages for distant trees.
        const tree=grove.at(t,8)
        const distance=Math.hypot(r,p.y-4)
        let tier=near?groveTier(distance,zoom,low,tree):3
        if(!tier&&distance>(low?13:19)*tree.threshold*Math.min(zoom,1.5))tier=1
        // Reuse the same species, orientation and scale at every tier.
        const scale=t.scale
        transform.position.set(t.x,0,t.z)
        transform.rotation.y=tree.yaw
        transform.scale.set(tree.width*scale,tree.height*scale,tree.width*scale)
        transform.updateMatrix()
        place(tree.levels[tier],tree.tint)
        if(r<(low?70:128))reflect(tree.levels[2],tree.tint)
        if(r<150){
          transform.position.y=-.019
          transform.scale.setScalar(Math.min(t.setback*2,5.8*scale))
          transform.updateMatrix()
          place(shade)
        }
      }
      if(d>(low?98:149))continue
      for(const t of belt.clumps){
        const r=Math.hypot(t.x-p.x,t.z-p.z,p.y)
        if(r>(t.reed?(low?62:110):(low?28:48))||!view.inView(t.x,t.z,r,2,true))continue
        transform.position.set(t.x,t.y,t.z)
        transform.rotation.y=t.angle
        transform.scale.setScalar(t.scale)
        transform.updateMatrix()
        place(t.reed?(r<(low?16:29)?flowers:sprays):rocks)
      }
    }
  }
}
