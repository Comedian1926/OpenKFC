import {Mesh,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'

const wood=0x935b30,cane=0xd8a65c,cord=0x60361d,iron=0x413b35,coal=0x2e2928
const blue=0x244167,red=0xb34f31,linen=0xe9d5a7,grain=0xe0b55d
const shapes=new Map(),both=[-1,1]
const single=new Set(['榨槌','染杓','饼铲','火钳'])
function shape(key,material){
  if(shapes.has(key))return shapes.get(key)
  const m=meshWriter({wood:material})
  if(key==='火钳'){
    for(const s of both){
      m.beam([-.065,0,.052*s],[.25,0,0],.021,.02,iron)
      m.beam([.25,0,0],[.387,0,-.066*s],.018,.024,iron)
      m.beam([.387,0,-.066*s],[.45,0,-.019*s],.02,.022,iron)
    }
    m.box(.402,0,0,.073,.074,.079,coal)
    m.box(.41,.033,.01,.046,.012,.034,0xde6024)
  }else if(single.has(key)){
    m.box(.125,0,0,.42,.027,.028,wood)
    for(let j=0;j<4;j++)m.box(-.05+j*.027,0,0,.013,.033,.034,cane)
    if(key==='榨槌'){
      m.box(.29,0,0,.107,.232,.112,cane)
      for(const s of both)m.box(.29,s*.077,0,.113,.029,.118,iron)
    }else if(key==='染杓'){
      m.lathe(.39,0,0,[[0,-.077],[.069,-.065],[.097,.019],[.09,.023],[.083,.002],[0,.002]],cane,'wood',12)
      m.lathe(.39,0,0,[[.087,.009],[0,.009]],blue,'wood',12)
    }else{
      m.box(.355,0,0,.216,.018,.204,iron)
      m.lathe(.36,.009,0,[[.079,0],[.092,.025],[.073,.042],[0,.048]],grain,'wood',12)
      for(let i=-1;i<=1;i++)m.box(.36,.055,i*.03,.073,.005,.008,wood)
    }
  }else if(key==='束薪'){
    for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
      const x=(i-1+j/2)*.084,y=j*.072-.067,l=.236+.013*((i+j*2)%3)
      m.beam([x,y,-l],[x,y,l],.079,.073,i%2?cord:wood,'wood',true)
      for(const s of both)m.box(x,y,s*l,.063,.056,.004,cane)
    }
    for(const s of both)for(const t of both){
      m.beam([s*.14,-.108,t*.137],[0,.148,t*.137],.022,.024,cane)
      m.box(0,-.111,t*.137,.28,.017,.025,cane)
    }
  }else if(key==='色样册'||key==='绢尺'||key==='花版'){
    const block=key==='花版'
    m.box(0,0,0,.224,.035,.39,block?wood:linen)
    if(block){
      for(let i=-1;i<=1;i++)for(const x of [-.052,.052]){
        m.box(x,.027,i*.12,.087,.025,.099,blue)
        m.box(x,.043,i*.12,.046,.009,.052,cane)
      }
      for(const s of both)m.box(0,-.034,s*.13,.19,.035,.045,cord)
    }else{
      for(const [i,col] of [blue,0x467266,red,0xbb8f50].entries()){
        const z=(i-1.5)*.094
        m.box(0,.025,z,.21,.025,.089,col)
        m.box(.075,.039,z,.016,.005,.089,linen)
      }
      if(key==='绢尺'){
        m.box(0,.054,0,.055,.028,.63,cane)
        for(let j=-9;j<=9;j++)m.box(0,.07,j*.032,j%3?.021:.047,.005,.005,cord)
      }
    }
  }else if(key==='米斗'){
    m.box(0,-.083,0,.247,.037,.32,wood)
    for(const s of both){
      m.box(0,0,s*.17,.272,.202,.022,wood)
      m.box(.126*s,0,0,.022,.202,.333,cane)
      m.box(0,.07,s*.183,.277,.023,.008,iron)
    }
    m.box(0,.064,0,.231,.029,.317,linen)
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
      m.box(.04*i,.092-.003*(i*i+j*j),.054*j,.038,.034,.053,(i+j)%3?linen:grain)
  }else if(key==='汤饼'){
    m.lathe(0,0,0,[[0,-.094],[.081,-.094],[.196,.037],[.183,.05],[.16,.015],[0,.015]],0x538578,'wood',16)
    m.lathe(0,0,0,[[.166,.021],[0,.021]],0xa05b29,'wood',16)
    for(let i=-2;i<=2;i++)m.box(i*.046,.027,0,.025,.01,.222-.02*i*i,linen)
    for(const s of both)m.beam([.071,.024,s*.018],[.175,.16,.19+s*.018],.01,.01,wood)
  }else{
    const shallow=key==='胡饼盘'||key==='麦筛',y=shallow?-.052:-.146
    m.lathe(0,0,0,[[0,y],[.155,y],[.207,.047],[.189,.047],[.169,.008],[0,.008]],cane,'wood',14)
    for(const h of [y+.016,.019]){
      const r=h>0?.204:.167
      m.lathe(0,h,0,[[r,0],[r,.02]],cord,'wood',14)
    }
    if(key==='胡饼盘'){
      for(const a of both)for(const b of both){
        m.lathe(.071*a,.009,.071*b,[[.061,0],[.071,.02],[.059,.049],[0,.054]],grain,'wood',10)
        for(let j=-1;j<=1;j++)m.box(.071*a,.062,.071*b+.024*j,.051,.005,.008,wood)
      }
    }else if(key==='麦筛'){
      m.lathe(0,.012,0,[[.173,0],[.106,.039],[0,.051]],linen,'wood',14)
      for(let i=0;i<16;i++)m.box(.141*Math.cos(i*2),.036,.141*Math.sin(i*2),.017,.012,.009,grain)
    }else{
      for(let i=0;i<11;i++){
        const r=i<8?.126:.047,x=r*Math.cos(i*2.36),z=r*Math.sin(i*2.36)
        m.beam([x,0,z],[x+.017,.087+.022*(i%3),z+.018],.078,.083,
          key==='靛筐'?(i%3?blue:0x43678b):(i%3?coal:iron),'wood',true)
      }
    }
  }
  const geometry=m.finish(key).children[0].geometry
  shapes.set(key,geometry)
  return geometry
}

// The preceding dressers may already have fitted the same parcel or
// cane. Remove only our own insert and respect their stock visibility.
const dressed=new WeakMap(),leftHand=new Vector3()
export function fuelDyeTools(root,job){
  const key=job.work?.fuelDye??job.point?.fuelDye??job.delivery?.fuelDye
  let state=dressed.get(root)
  if(!key&&!state)return
  const slot=key&&root.children.find(o=>o.visible&&o.userData.handheld)
  if(state&&state.key===key&&!slot)return
  if(state&&(state.key!==key||state.slot!==slot)){
    const {slot,stock,mesh}=state
    slot.remove(mesh)
    const grip=job.work??job.point??job.delivery
    if(!slot.visible||!(grip?.herb||grip?.backstreet))stock.visible=true
    dressed.delete(root)
    state=null
  }
  if(!slot)return
  if(!state){
    const stock=slot.children[0],mesh=new Mesh(shape(key,stock.material),stock.material)
    mesh.name=key
    mesh.userData.handheld=mesh.receiveShadow=true
    stock.visible=false
    slot.add(mesh)
    state={slot,stock,mesh,key}
    if(single.has(key))mesh.position.x=-.063
    else if(job.work)state.left=root.getObjectByName('L_Hand')
    dressed.set(root,state)
  }
  if(state.left){
    // The cane origin is 63 mm ahead of the right hand. Centre a
    // two-handed measure between wrists and keep the contents level.
    const {mesh,left}=state
    mesh.position.set(-.063,0,0).lerp(slot.worldToLocal(left.getWorldPosition(leftHand)),.5)
    mesh.quaternion.copy(slot.quaternion).invert()
    if(key==='色样册'||key==='绢尺'||key==='花版')mesh.rotateZ(.36)
  }
}
