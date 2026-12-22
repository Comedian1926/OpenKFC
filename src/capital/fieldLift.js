import * as T from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {datum,plainDatum} from './relief.js'
import {digField} from './irrigationPlan.js'
import {fieldLifts} from './liftPlan.js'

const tau=2*Math.PI,oak=0x835037,ash=0xac8255,wet=0x543721,dark=0x432d22,rope=0xc4a476
const sides=[-1,1],water=0x69958b
const radial=(a,r,b,z)=>[Math.cos(a)*r-Math.sin(a)*b,Math.sin(a)*r+Math.cos(a)*b,z]
const mouth=(a,r)=>radial(a,r-.117,.31,1.046)

// Each bamboo bucket has a stopped bottom and an open, ringed mouth.
// At the bottom the lip faces into the current. On the upstroke it
// retains the charge until it tips inwards over the stationary flume.
function bucket(m,a,r,i){
  const start=radial(a,r-.039,-.32,.51),end=mouth(a,r)
  const axis=new T.Vector3(...end).sub(new T.Vector3(...start)).normalize()
  const b=new T.Vector3(-axis.y,axis.x,0).normalize(),c=new T.Vector3().crossVectors(axis,b)
  const p=(t,k,w)=>{
    const u=Math.cos(tau*k/8)*w,v=Math.sin(tau*k/8)*w
    return start.map((x,j)=>x+(end[j]-x)*t+u*b.getComponent(j)+v*c.getComponent(j))
  }
  for(let k=0;k<8;k++){
    const plank=i%4?0xbaa060:0xad8c4d
    for(const [l,h,w,col] of [[0,.27,.087,plank],[.27,.331,.099,rope],[.331,.93,.087,plank],[.93,1,.095,ash]])
      m.quad('wood',col,p(l,k,w),p(l,k+1,w),p(h,k+1,w),p(h,k,w))
    for(const [t,w,h] of [[.27,.087,.099],[.331,.099,.087],[.93,.087,.095]])
      m.quad('wood',wet,p(t,k,w),p(t,k+1,w),p(t,k+1,h),p(t,k,h))
    const a=p(1,k,.095),d=p(1,k+1,.095),e=p(1,k+1,.069),f=p(1,k,.069)
    m.quad('wood',0xe0b976,a,d,e,f)
    m.quad('wood',wet,f,e,p(.62,k+1,.069),p(.62,k,.069))
    m.quad('wood',dark,p(.62,k,.069),p(.62,k+1,.069),p(.62,0,0),p(.62,0,0))
    m.quad('wood',wet,p(0,k+1,.087),p(0,k,.087),start,start)
  }
}

function rotor(art,{radius:r,count,twin},fine){
  const m=meshWriter(art)
  const link=(a,b,w,h,c)=>m.beam(a,b,w,h,c,'wood',true)
  for(let i=0;i<count;i++){
    const a=tau*i/count,b=tau*(i+1)/count
    const pt=(s,x,z,off=0)=>radial(s,x,off,z)
    for(const s of sides){
      const z=s*.376
      link(pt(a,r-.32,z),pt(b,r-.32,z),.103,.101,oak)
      if(!fine)continue
      link(pt(a,r-.64,z),pt(b,r-.64,z),.062,.071,ash)
      if(twin||i%2===0)link(pt(a,r-.61,z),pt(b,r-.32,z),.045,.05,oak)
      link(pt(a,r-.448,z-.078),pt(a,r-.448,z+.078),.113,.107,rope)
    }
    // Twin-spoked wheels support the rim on both faces. The smaller
    // drum has one alternating row of radial paddles across the axle.
    const z=i%2?.376:-.376
    if(twin){
      for(const s of sides)link(pt(a,.19,s*.217),pt(a,r-.28,s*.376),.069,.081,ash)
    }else link(pt(a,.18,z),pt(a,r-.24,z),.119,.108,ash)
    link(pt(a,r-.32,-.491),pt(a,r-.32,.549),.106,.107,wet)
    // Blade radial height is fixed in the wheel frame, never world-up.
    link(pt(a,r-.397,0),pt(a,r+.012,0),.83,.064,i%3?oak:ash)
    if(fine){
      link(pt(a,r-.31,.4),pt(a,r-.08,.633),.069,.079,wet)
      bucket(m,a,r,i)
    }else link(pt(a,r-.039,.51,-.32),mouth(a,r),.158,.155,ash)
    for(const s of sides){
      const col=i%3?wet:oak
      m.quad('wood',col,pt(s*a,.287,s*.49),pt(s*b,.287,s*.49),[0,0,s*.49],[0,0,s*.49])
    }
    m.quad('wood',wet,pt(a,.287,-.49),pt(b,.287,-.49),pt(b,.287,.49),pt(a,.287,.49))
  }
  return m.finish(twin?'双辐筒车·轮':'板辐筒车·轮')
}

// The crown tray is inside the swept annulus, but outside both rims.
// A gentler upper run, steep delivery chute and low stone basin carry
// the pumped water to the dry side of the bank.
function works(art,{radius:r,axle:y,twin}){
  const m=meshWriter(art),blocks=[]
  const block=(x,z,w,d,top,min=-.45)=>blocks.push([x,z,w,d,top,min])
  const beam=(a,b,w,h,c)=>m.beam(a,b,w,h,c,'wood',true)
  const lip=y+r-.92,mid=lip-.42,end=1.12
  for(const s of sides){
    const z=s*1.58
    for(const t of sides){
      const x=t*1.77
      m.box(x,.05,z,.61,.94,.64,0x877969,'stone')
      m.box(x,.49,z,.56,.23,.58,0xab9c83,'stone')
      m.box(x,.62,z,.384,.16,.38,wet)
      beam([x,.53,z],[t*.21,y-.22,z],.241,.22,oak)
      block(x,z,.57,.59,.69)
    }
    m.box(0,y-.28,z,1.8,.24,.32,ash)
    m.box(0,.41,z,3.97,.183,.207,wet)
    m.box(0,y,z,.53,.49,.41,wet)
    m.box(0,y+.24,z,.62,.076,.49,ash)
    beam([-1.17,.51,z+.06],[.22,y-.33,z+.06],.11,.14,dark)
    beam([1.17,.51,z-.06],[-.22,y-.33,z-.06],.11,.14,dark)
    for(let i=0;i<3;i++)m.box(0,y-.11+i*.063,z,.58,.049,.462,rope)
    block(0,z,3.62,.31,y+.246,.37)
  }
  // The shaft turns in the two journals. Its octagonal core stays
  // concentric with the hub at either detail level.
  const pt=(a,z)=>[Math.cos(a)*.157,y+Math.sin(a)*.157,z]
  for(let k=0;k<8;k++){
    const a=tau*k/8,b=tau*(k+1)/8
    m.quad('wood',k%2?oak:wet,pt(a,-1.94),pt(b,-1.94),pt(b,1.94),pt(a,1.94))
    for(const s of sides){
      const p=[0,y,s*1.94]
      m.quad('wood',ash,pt(s*a,s*1.94),pt(s*b,s*1.94),p,p)
    }
  }
  // Conservative swept volume confined to the wheel. All four bridges
  // and the two paths lie outside it, including a rider's full height.
  block(0,.3,2*r+.18,1.71,y+r+.062,-.242)
  const x=-.23
  for(const [z,h] of [[2.19,lip],[4.67,mid],[7.59,end+.33]]){
    for(const s of sides){
      const a=x+s*.617
      m.box(a,(h-.47)*.5,z,.183,h+.47,.192,oak)
      m.box(a,.28,z,.364,1.24,.38,0x85796a,'stone')
      m.box(a,h-.117,z,.214,.392,.221,wet)
      block(a,z,.34,.36,h+.12)
    }
    m.box(x,h-.165,z,1.81,.162,.182,ash)
    if(h>2.7){
      beam([x-.62,.73,z-.04],[x+.62,h-1,z-.04],.091,.093,ash)
      beam([x+.62,.73,z+.04],[x-.62,h-1,z+.04],.091,.093,oak)
    }
    block(x,z,1.46,.18,h+.039,.74)
  }
  for(const s of sides){
    beam([x+s*.62,.86,2.19],[x+s*.62,mid-.67,4.67],.172,.166,oak)
    beam([x+s*.62,.86,4.67],[x+s*.62,lip-1.16,2.19],.129,.147,ash)
  }
  block(x,3.44,1.45,2.58,mid,.77)
  const flume=(z,h,b,k,w)=>{
    beam([x,h-.05,z],[x,k-.05,b],w,.103,wet)
    for(const s of sides){
      const a=x+s*(w/2-.036)
      beam([a,h+.076,z],[a,k+.076,b],.072,.209,ash)
    }
    const q=w/2-.067
    m.quad('water',water,[x-q,h+.04,z],[x-q,k+.04,b],[x+q,k+.04,b],[x+q,h+.04,z])
  }
  flume(.68,lip,2.23,lip,1.65)
  m.box(x,lip+.055,.68,1.65,.242,.077,oak)
  for(const t of sides)m.box(x+t*.592,lip+.055,2.22,.463,.224,.079,oak)
  flume(2.23,lip,4.67,mid,.72)
  flume(4.67,mid,7.93,end,.72)
  // Stepped overhead contacts follow the low end of the chute.
  for(let k=0;k<6;k++)block(x,4.67+(k+.5)*3.26/6,.8,3.26/6,mid+(end-mid)*k/6+.2,mid+(end-mid)*(k+1)/6-.1)
  m.box(x,.213,8.31,1.92,1.064,1.88,0x807969,'stone')
  for(const s of sides){
    m.box(x+s*.873,.832,8.31,.197,.289,1.96,0xa09781,'stone')
    m.box(x,.832,8.31+s*.881,1.57,.289,.195,0x958671,'stone')
  }
  m.box(x,.8,8.31,1.54,.064,1.56,water,'water')
  m.quad('water',0xa5bdb3,[x-.23,end+.04,7.93],[x-.18,.818,8.28],[x+.18,.818,8.28],[x+.23,end+.04,7.93])
  m.quad('water',0x859f98,[x+.23,end+.04,7.93],[x+.18,.818,8.28],[x-.18,.818,8.28],[x-.23,end+.04,7.93])
  block(x,8.31,1.96,1.96,.96)
  const group=m.finish(twin?'双辐筒车·井架与水槽':'板辐筒车·井架与水槽')
  return {group,blocks}
}

// Integrate a short jet in the fixed frame. A drop retains the tangential
// speed of its cup at release. Sampling past emission times gives the same
// arc after a pause or a jump across the city; no particle history is needed.
function spill(material,{radius:r,axle,count,speed}){
  const geometry=new T.BufferGeometry(),n=10,positions=new T.BufferAttribute(new Float32Array((n+1)*12),3)
  positions.setUsage(T.DynamicDrawUsage)
  const index=[],rgb=[],normal=[],uv=[]
  for(let k=0;k<=n;k++)for(let j=0;j<4;j++){
    const i=k*4+j,b=k*4+(j+1)%4
    if(k)index.push(i-4,b-4,i,b-4,b,i)
    const tone=j%2?.53:.7
    rgb.push(tone*.71,tone*.96,tone)
    normal.push(Math.cos(j*Math.PI/2),.12,Math.sin(j*Math.PI/2))
    uv.push(k/n,j/4)
  }
  geometry.setAttribute('position',positions)
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  geometry.boundingSphere=new T.Sphere(new T.Vector3(-.22,axle+r-.5,1.11),1.22)
  const jet=new T.Mesh(geometry,material)
  jet.name='筒车·倾筒'
  const release=Math.PI/2-.111,duration=.135/speed,period=tau/count/speed
  return {jet,update(angle){
    const age=T.MathUtils.euclideanModulo((angle-release)/speed,period)
    jet.visible=age<duration+.409
    if(!jet.visible)return
    const early=Math.max(0,age-duration),late=Math.min(.409,age)
    for(let j=0;j<=n;j++){
      const t=early+(late-early)*j/n,elapsed=age-t
      const a=release+elapsed*speed,c=Math.cos(a),s=Math.sin(a)
      const x=c*(r-.117)-s*.31,y=s*(r-.117)+c*.31
      const u=x-speed*y*t,v=axle+y+(x*speed-.13)*t-4.905*t*t,w=1.046+.62*t
      const width=.058*Math.sin(Math.PI*elapsed/duration)/(1+1.13*t)
      positions.setXYZ(j*4,u+width,v,w)
      positions.setXYZ(j*4+1,u,v,w+width)
      positions.setXYZ(j*4+2,u-width,v,w)
      positions.setXYZ(j*4+3,u,v,w-width)
    }
    positions.needsUpdate=true
  }}
}

export function fieldMachinery(scene,art,low,solid){
  const kits=new Map(),waterFinish=new T.MeshStandardMaterial({
    name:'筒车·槽流',vertexColors:true,roughness:.166,metalness:.018
  })
  const palette={...art,water:waterFinish}
  const wheels=fieldLifts.map(lot=>{
    const {id,x,z,yaw,hand,axle,type,farm,at}=lot
    if(!kits.has(type))kits.set(type,{...works(palette,lot),near:rotor(palette,lot,true),far:rotor(palette,lot,false)})
    const kit=kits.get(type),base=digField(farm.tiles[0],plainDatum).level-.032
    const root=kit.group.clone(),shaft=new T.Group(),stream=spill(waterFinish,lot)
    const near=kit.near.clone(),far=kit.far.clone()
    for(const mesh of root.children)if(mesh.material===waterFinish)mesh.castShadow=false
    root.name=id
    root.position.set(x,base,z)
    root.rotation.y=yaw
    root.scale.z=hand
    shaft.name='筒车·轴'
    shaft.position.y=axle
    shaft.add(near,far)
    root.add(shaft,stream.jet)
    root.visible=false
    scene.add(root)
    for(const [a,b,w,d,h,min] of kit.blocks){
      const [px,pz]=at(a,b)
      solid.push({x:px,z:pz,w:(farm.vertical?d:w)*.5,d:(farm.vertical?w:d)*.5,shift:base-datum(px,pz),h,min})
    }
    return {lot,root,shaft,near,far,stream}
  })
  let seconds=0
  function pose({lot,shaft,near,stream}){
    const angle=lot.phase+seconds*lot.speed
    shaft.rotation.z=angle
    if(near.visible)stream.update(angle)
    else stream.jet.visible=false
  }
  const active=[]
  return {cull(eye,zoom=1){
    active.length=0
    const near2=((low?52:83)*zoom)**2,reach2=((low?272:366)*Math.min(zoom,1.7)+Math.max(0,eye.y-22)*2)**2
    for(const wheel of wheels){
      const {lot,root,near,far}=wheel
      const d=(eye.x-lot.x)**2+(eye.z-lot.z)**2
      root.visible=d<reach2
      if(!root.visible){wheel.showing=false;continue}
      const detailed=d<near2
      if(near.visible!==detailed||far.visible===detailed||!wheel.showing){
        near.visible=detailed
        far.visible=!detailed
        pose(wheel)
      }
      wheel.showing=true
      active.push(wheel)
    }
  },update(t){
    seconds=t
    for(const wheel of active)pose(wheel)
  }}
}
