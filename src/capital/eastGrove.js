import {Box3,Group,InstancedMesh,Object3D} from 'three'
import {courtOffset} from './scale.js'
import {rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {distanceGate,deferHiddenTransforms} from './fixedLayout.js'
import {eastGroveCourts} from './eastGrovePlan.js'
import {grovePine,iris} from './eastGrovePlants.js'

const stone=0x938978,ivory=0xdecfae,red=0x883523,jade=0x496963,sides=[-1,1]

function coping(m,n,len,base,depth,rise,low){
  const a=len/2
  for(const s of sides){
    const u=s*a,v=s*depth
    m.quad('tiles',0x63746b,[-u,base,v],[u,base,v],[u,base+rise,0],[-u,base+rise,0],[0,0,len/.91,.82])
    m.box(0,base-.058,v*.9,len,.124,depth*.24,jade,'stone')
    m.quad('tiles',jade,[u,base,v],[u,base,-v],[u,base+rise,0],[u,base+rise,0])
    if(!low)for(let i=0,count=Math.ceil(len/.36);i<count;i++){
      const x=(i+.5)*len/count-a
      n.beam([x,base+.014,v],[x,base+rise+.015,0],.058,.068,0x70847b,'tiles')
    }
  }
  m.box(0,base+rise+.03,0,len+.06,.116,.156,0x59645d,'stone')
}

function wall(m,n,{x,z,w,d},obstacle,low){
  const length=Math.max(w,d),side=Number(w<d)
  for(const out of [m,n])out.face(side,x,z)
  m.box(0,.182,0,length,.37,.48,stone,'stone')
  m.box(0,1.001,0,length,1.29,.31,ivory,'lime')
  m.box(0,.4,0,length,.086,.413,0x685c4f,'stone')
  const bays=Math.ceil(length/5)
  for(let i=0;i<=bays;i++)
    m.box((length-.3)*(i/bays-.5),1,0,.26,1.29,.39,0xb09272,'stone')
  coping(m,n,length,1.68,.406,.226,low)
  obstacle(x,z,w,d,1.994)
}

// A real opening with chamfered shoulders, deep reveals and a tiled hood.
// The spring line stays above the mounted clearance even at the jambs.
function portal(m,n,{x,z,side},obstacle,low){
  for(const out of [m,n])out.face(side,x,z)
  const block=(u,w,d,h,min=0)=>obstacle(x+(side?0:u),z-(side?u:0),side?d:w,side?w:d,h,min)
  for(const s of sides){
    const u=s*2.3
    m.box(u,.19,0,1,.38,.78,stone,'stone')
    m.box(u,1.97,0,1,3.18,.61,ivory,'lime')
    m.box(s*1.843,1.41,0,.127,2.82,.68,red)
    block(u,1,.78,4.158)
    for(const t of sides){
      const v=t*.332
      m.beam([s*1.8,2.84,v],[s*1.14,3.43,v],.125,.128,red,'wood',true)
      n.box(s*2.55,1.93,v,.075,2.95,.072,0xad9267)
      n.box(u,3.41,v,.94,.18,.22,jade)
      const a=[s*1.8,2.84,v],b=[s*1.8,3.44,v],c=[s*1.14,3.44,v]
      m.quad('lime',ivory,a,...(t*s>0?[b,c,c]:[c,b,b]))
    }
    m.quad('lime',0xb9a78c,[s*1.8,2.84,s*.332],[s*1.14,3.44,s*.332],
      [s*1.14,3.44,-s*.332],[s*1.8,2.84,-s*.332])
    block(1.47*s,.66,.68,3.44,2.84)
  }
  m.box(0,3.525,0,3.6,.19,.61,ivory,'lime')
  m.box(0,3.426,0,2.34,.126,.75,red)
  m.box(0,3.62,0,5.84,.16,1.13,jade)
  coping(m,n,6.08,3.7,.81,.37,low)
  block(0,3.6,1.62,4.158,3.363)
}

function crag(m,{x,z,yaw,size,w,d},obstacle,low){
  m.face(0,x,z)
  const at=(a,b,h)=>[size*(a*Math.cos(yaw)-b*Math.sin(yaw)),h*size,size*(a*Math.sin(yaw)+b*Math.cos(yaw))]
  const n=low?6:9
  // Offset the strata of each spine so the shoulder overhangs a narrow waist.
  for(const [u,v,height,r] of [[-.11,.04,1.79,.56],[.49,.07,1.03,.32],[-.19,-.47,.52,.36]]){
    let last
    for(const [level,width,shift] of [[0,1,0],[.27,.88,-.16],[.45,.61,-.1],[.79,.94,.27],[.94,.56,.32],[1,0,.19]]){
      const ring=Array.from({length:n},(_,i)=>{
        const a=2*Math.PI*i/n,q=width*r*(.91+.18*Math.sin(3*a+height*7))
        return at(u+Math.cos(a)*q+shift*r,v+Math.sin(a)*q*.83,height*(level+.069*width*Math.cos(a*2)))
      })
      if(last)for(let i=0;i<n;i++){
        const j=(i+1)%n
        m.quad('stone',level===1?0x999889:i%3?0x767970:0x5b6258,last[j],last[i],ring[i],ring[j],
          [0,0,.51,.63],.71+.29*level)
      }
      last=ring
    }
  }
  obstacle(x,z,w*.86,d*.86,1.79*size)
}

function planting(m,{id,x,z,w,d},out,features){
  m.face(0,x,z)
  m.box(0,.051,0,w-.16,.109,d-.16,0x685944,'stone')
  for(const s of sides){
    m.box(0,.068,s*(d-.11)/2,w,.136,.11,stone,'stone')
    m.box(s*(w-.11)/2,.068,0,.11,.136,d-.22,stone,'stone')
  }
  const rand=rng(Math.round(319*x+151*z))
  const long=w>d,rows=Math.ceil(Math.min(w,d)/1.22),cols=Math.ceil(Math.max(w,d)/.77)
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const u=((i+.32+rand()*.36)/rows-.5)*(Math.min(w,d)-.54)
    const v=((j+.24+rand()*.52)/cols-.5)*(Math.max(w,d)-.56)
    const size=.68+rand()*.48,yaw=rand()*6.28,a=x+(long?v:u),b=z+(long?u:v)
    // Advance the same sequence through the root and stone exclusions.
    if(features.some(o=>Math.hypot(a-o.x,b-o.z)<o.w*.44+.16))continue
    out.push({id:id+'/'+i+'/'+j,x:a,y:.096,z:b,yaw,size})
  }
}

function instances(parent,model,plants,name){
  if(!plants.length)return
  const pose=new Object3D(),ids=plants.map(p=>p.id)
  for(const {geometry,material} of model.children){
    const mesh=new InstancedMesh(geometry,material,plants.length)
    mesh.name=name
    mesh.userData.plantIds=ids
    mesh.receiveShadow=true
    mesh.castShadow=true
    for(const [i,{x,z,y=0,yaw,size}] of plants.entries()){
      pose.position.set(x,y,z)
      pose.rotation.y=yaw
      pose.scale.setScalar(size)
      pose.updateMatrix()
      mesh.setMatrixAt(i,pose.matrix)
    }
    mesh.computeBoundingBox()
    parent.add(mesh)
  }
}

// Call alongside buildEastPalace with the scene and the complete court
// material set. Paving is included here, so don't re-emit it via courtPaths.
export function buildEastGrove(scene,court,obstacle,low=false){
  const art=court.library,root=new Group(),entries=[]
  const trees=[0,1,2].map(i=>grovePine(art,i,low)),clump=iris(art,low)
  root.name='东苑松庭'
  scene.add(root)
  function attach(group,radius){
    if(!group.children.length)return
    group.traverse(o=>o.layers.set(1))
    entries.push({mesh:group,bounds:new Box3().setFromObject(group),radius})
    group.visible=false
    root.add(group)
  }
  for(const {name,items,paths} of eastGroveCourts){
    const m=meshWriter(art),n=meshWriter(art),floor=meshWriter(court),grass=[]
    const features=items.filter(o=>o.kind==='rock'||o.kind==='pine')
    for(const o of items){
      if(o.kind==='wall')wall(m,n,o,obstacle,low)
      if(o.kind==='gate')portal(m,n,o,obstacle,low)
      if(o.kind==='rock')crag(m,o,obstacle,low)
      if(o.kind==='pine')obstacle(o.x,o.z,o.w,o.d,3.12*o.size)
      if(o.kind==='bed'){
        planting(m,o,grass,features)
        obstacle(o.x,o.z,o.w,o.d,.136)
      }
    }
    for(const [x,z,w,d] of paths){
      const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,y=.016
      floor.quad('road',0xffffff,[l,y,b],[r,y,b],[r,y,a],[l,y,a],[l/3.4,(b-courtOffset)/3.4,r/3.4,(a-courtOffset)/3.4])
    }
    const body=m.finish(name),detail=n.finish(name+'·瓦垄')
    const paving=floor.finish(name+'·甬道')
    for(const o of paving.children)o.castShadow=false
    if(paths.length)body.add(...paving.children)
    for(const [i,tree] of trees.entries())
      instances(body,tree,items.filter(o=>o.kind==='pine'&&o.variant===i),name+'·古松')
    instances(detail,clump,grass,name+'·菖蒲')
    attach(body,low?178:280)
    attach(detail,low?50:84)
  }
  deferHiddenTransforms(root)
  const update=distanceGate(entries,6,true)
  return (p,zoom=1)=>update(p,Math.min(zoom,1.75))
}
