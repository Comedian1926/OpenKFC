import {Mesh,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {yawOf} from '../capital/bearing.js'
import {sericultureLots} from '../capital/sericulturePlan.js'
import {inkBeds,inkGardenLots,inkPoint} from '../capital/inkGardenPlan.js'
import {addressKey,trades} from '../capital/trades.js'
import {onDuty} from './housework.js'
import {eastTowLoad} from './eastTowLife.js'

// Append after timberLife. The registry folds the feet into the identity,
// so hash the fixture, not the worker's position.
const address=(x,z)=>12*2**32+addressKey(x,z)
const bands=new Map()
function post(row){
  const {x,z}=row.point??row,k=Math.floor(x/48)
  if(!bands.has(k))bands.set(k,[])
  bands.get(k).push({...row,x,z})
}
function at(house,u,v,turn){
  const [x,z]=inkPoint(house,u,v)
  return {x,z,yaw:yawOf(house,turn)}
}
function meet(house,u,v,occupation,client,shift='day',load){
  const id=address(...inkPoint(house,u,v))
  const point=at(house,u-.66,v,0),guest=at(house,u+.66,v,2)
  if(load){
    point.towLoad=eastTowLoad
    point.silk=load
  }
  post({id,house,point,guest,occupation,client,trade:house.name,shift})
}
function tend(house,point,occupation,tool,h,shift,silk){
  const {x,z,yaw}=point,id=address(x+.76*Math.cos(yaw),z-.76*Math.sin(yaw))
  post({id,house,point,occupation,work:{id:tool,h,seed:id*10+shift,sign:1,silk}})
}
function walk(house,occupation,axis,a,b,c,shift='day',stop){
  const x=axis==='x'?(a+b)/2:c,z=axis==='z'?(a+b)/2:c,id=address(x,z)
  const route=[axis,a,b,c,.23,1,.86+.017*(id%13)]
  const pitches=stop&&[[stop.x,stop.z,0,trades.indexOf(stop.trade)]]
  post({id,x,z,house,occupation,route,pitches,shift})
}
// The carrier bends and turns in place. All five sheds have their full
// baskets on the north side, with the loading bench facing east.
function carry(house,occupation,drop,z,side,silk,shift){
  const pick=drop+(house===grove?1.8:3),x=(drop+pick)/2,id=address(x,z)
  const delivery={pick,drop,z,stackZ:z,side,silk}
  post({id,x,z,house,occupation,delivery,route:['x',drop,pick,z,.15,1,.96],shift})
}

const village=(site,use)=>sericultureLots.find(l=>l.site==='sericulture/'+site&&l.use===use)
const grove=village('grove','exchange')
for(const house of sericultureLots){
  const {x,z,d,use}=house,v=d/2+.84
  switch(use){
    case 'exchange':
      meet(house,-3.2,v,'换筐人','领筐桑户','early','empty')
      carry(house,'运桑筐脚夫',x+d/2+.92,z-3.19,-1,'leaves','harvest')
      break
    case 'nursery':
      tend(house,at(house,3.06,v+.17,1),'理箔蚕户',3,1.18,4)
      meet(house,-4.8,v,'收叶人','送叶桑户','early','leaves')
      break
    case 'reel':
      tend(house,at(house,3.5,v,1),'缫丝人',3,1.2,2,'reel')
      tend(house,at(house,-3.39,v,1),'挑茧人',0,1.36,6)
      break
    case 'loom':
      tend(house,at(house,2.8,v+.17,1),'裁绢人',2,1.09,2)
      break
    case 'home':
      meet(house,3.6,v,'桑户主人','串门邻人','late')
      break
    case 'hall':
    case 'loft':
      meet(house,-4.6,v,'接客家人','探亲客','late')
      break
    case 'range':
      tend(house,at(house,-2.18,v,1),'灶前洒扫人',1,.96,1)
      break
  }
}
// Stay on the verge beside the through path. The secondary lanes return
// before the door steps, the guide's turn and the inward horse dodge.
for(const [site,use,...args] of [
  ['bank','hall','送饭家人','x',-3655.2,-3643,-732.47,'late'],
  ['bank','exchange','赶早脚夫','x',-3646,-3641.5,-735.54,'early'],
  ['hollow','loft','归院邻人','z',-741,-731,-3717.55,'late'],
  ['hollow','reel','收丝脚夫','x',-3727.6,-3719,-723.52,'early'],
  ['bend','home','串门家人','x',-3786.6,-3778,-788.46,'late'],
  ['bend','nursery','送箔脚夫','x',-3805,-3798.4,-795.52,'early'],
  ['ridge','reel','送茧脚夫','x',-3865.5,-3860.4,-802.51,'early'],
  ['ridge','home','送饭家人','x',-3893,-3885,-805.54,'late'],
  ['north','hall','归院家人','z',-880.6,-873,-3969.54,'late'],
  ['north','nursery','送叶脚夫','z',-851,-842,-3983.56,'harvest'],
  ['rise','home','探亲邻人','z',-867.8,-863,-4040.55,'late'],
  ['rise','loom','领绢脚夫','x',-4036.5,-4030.5,-862.54,'early'],
  ['croft','loft','送饭家人','z',-848,-843,-4077.55,'late'],
  ['croft','loom','收绢脚夫','x',-4093,-4085,-851.53,'early'],
  ['grove','exchange','候筐桑户','x',-4126,-4120.1,-871.78,'day']
])walk(village(site,use),...args)

// The last two young trees of plot 11/-4420. Keep the pollards in the
// planting system, without generating the whole grove on resident startup.
tend(grove,{x:-4138.01,z:-874.21,yaw:Math.PI/2},'采桑人',2,1.49,5)
tend(grove,{x:-4139.67,z:-870.40,yaw:-Math.PI/2},'采桑帮工',2,1.47,5)

const garden=key=>inkGardenLots.find(l=>l.key===key)
const bed=key=>inkBeds.find(l=>l.key===key)
const gate=garden('gate'),porch=garden('porch'),colour=garden('colour')
meet(gate,-gate.pitch,gate.d/2+.83,'团扇掌柜','选扇客','summer')
meet(porch,0,-porch.d/2-.86,'扇园收绢人','交绢货主','day','silk')
carry(porch,'送绢脚夫',890.79,-1727.91,1,'silk','early')
tend(colour,at(colour,-colour.pitch,colour.d/2+.9,0),'调色人',1,1.08,2,'palette')
for(const [key,room] of [['bird','model'],['orchid','south']]){
  const {x,z}=bed(key)
  tend(garden(room),{x,z:z+1.39,yaw:Math.PI/2},'临花写生人',1,1.19,7,'fan')
}
tend(garden('frame'),at(garden('frame'),5.31,1.2,2),'绷绢匠',2,1.14,2)
walk(garden('home'),'送饭家人','x',856.4,859.55,-1722.04,'late')
walk(garden('study'),'观扇访客','x',870.65,874.02,-1729.45,'summer',
  {x:872.9,z:-1732.5,trade:'書畫'})
walk(gate,'看样客','x',847.65,851.5,-1735.15,'day',
  {x:849,z:-1732.8,trade:'花絹'})

function open(row,time,wet,season){
  if(row.work){
    if(row.house===grove&&row.work.id===2&&(season==='winter'||wet>.2))return false
    return onDuty(row.work,time,wet)
  }
  if(wet>.2||season==='winter'&&(row.shift==='harvest'||row.point?.silk==='leaves'))return false
  if(time===0)return row.shift==='early'||row.shift==='harvest'
  if(time===2)return row.shift==='late'||row.shift==='summer'&&season==='summer'
  return true
}

export function silkLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=bands.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d<=range*range&&open(row,time,wet,season))rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r)
}

// workPose owns grip, reach, scale and visibility. Share the same material
// and geometry between households. Only the painters need a second mesh.
const cane=0xc18d4a,elm=0x734425,silk=0xf3dfae,ink=0x242324,red=0xb3422a
const names={empty:'空桑筐',leaves:'鲜叶筐',silk:'束绢',reel:'手摇丝绷',fan:'写生团扇',palette:'调色碟'}
const shapes=new Map()
function shape(key,wood){
  if(shapes.has(key))return shapes.get(key)
  const m=meshWriter({wood})
  if(key==='empty'||key==='leaves'){
    m.lathe(0,0,0,[[0,-.18],[.154,-.18],[.208,.044],[.189,.044],[.143,-.16],[0,-.16]],cane,'wood',16)
    for(const [r,h] of [[.16,-.16],[.191,-.04],[.214,.03]])m.lathe(0,h,0,[[r,0],[r,.02]],elm,'wood',16)
    for(let i=0;i<16;i++){
      const c=Math.cos(i*Math.PI/8),s=Math.sin(i*Math.PI/8)
      m.beam([.155*c,-.17,.155*s],[.209*c,.04,.209*s],.009,.009,0xe3b86f)
    }
    if(key==='leaves'){
      m.lathe(0,.018,0,[[.192,0],[.148,.053],[0,.082]],0x4a642b,'wood',12)
      for(let j=0;j<18;j++){
        const a=j*2.4,r=.133*Math.sqrt(j/18),h=.102-.044*j/18
        const p=(u,v,y)=>[(r+u)*Math.cos(a)-v*Math.sin(a),h+y,(r+u)*Math.sin(a)+v*Math.cos(a)]
        m.quad('wood',j%2?0x729841:0x91ab4c,p(-.08,0,0),p(0,.05,.012),p(.089,0,.026),p(0,-.05,.012))
      }
    }
  }else if(key==='silk'){
    for(let j=-1;j<=1;j++)m.box(0,j*.073,0,.31,.069,.403,j===0?0x74968b:silk)
    for(const s of [-1,1])m.box(0,0,.117*s,.323,.228,.023,red)
    m.box(0,0,0,.023,.23,.413,elm)
  }else if(key==='reel'){
    m.box(0,0,0,.034,.034,.42,elm)
    const pin=(i,z)=>[.149*Math.cos(i*Math.PI/3),.149*Math.sin(i*Math.PI/3),z]
    for(let i=0;i<6;i++){
      m.beam(pin(i,-.096),pin(i,.096),.019,.022,cane)
      for(const s of [-1,1])m.beam([0,0,s*.082],pin(i,s*.082),.017,.019,elm)
      for(const z of [-.04,0,.04])m.beam(pin(i,z),pin(i+1,z),.016,.032,silk)
    }
  }else if(key==='brush'){
    m.box(-.036,0,0,.285,.016,.016,cane)
    m.box(.098,0,0,.04,.021,.021,elm)
    m.box(.135,0,0,.041,.016,.016,ink)
  }else{
    m.lathe(.106,0,.036,[[0,0],[.158,0],[.158,.013],[.147,.014],[0,.014]],key==='fan'?silk:cane,'wood',20)
    m.box(-.044,0,.036,.209,.021,.018,elm)
    if(key==='fan'){
      m.beam([.021,.016,.13],[.194,.016,-.047],.008,.009,ink)
      m.beam([.112,.016,.033],[.136,.016,.105],.009,.008,ink)
      for(const [x,z] of [[.136,.102],[.17,-.019],[.059,.088]])m.lathe(x,.015,z,[[.021,0],[0,.01]],red,'wood',7)
    }else for(const [i,c] of [0x316481,red,0x458554,ink].entries()){
      m.lathe(.066+.084*(i%2),.015,.081-.089*Math.floor(i/2),[[.041,0],[.043,.014],[0,.014]],c,'wood',10)
    }
  }
  const geometry=m.finish(names[key]??'画笔').children[0].geometry
  shapes.set(key,geometry)
  return geometry
}

const dressed=new WeakMap(),forward=new Vector3(1,0,0),axle=new Vector3(0,0,1),tip=new Vector3()
// Called after the resident's last grip correction. Undo the previous
// assignment even if this actor is now using the same parcel for an inn.
export function silkTools(root,job){
  const key=job.work?.silk??job.delivery?.silk??job.point?.silk
  let state=dressed.get(root)
  if(!key&&!state)return
  const slot=key&&root.children.find(o=>o.visible&&o.userData.handheld)
  if(state&&(state.slot!==slot||state.key!==key)){
    const {slot,mesh,geometry,name,support}=state
    slot.name=name
    mesh.geometry=geometry
    mesh.position.set(0,0,0)
    mesh.rotation.set(0,0,0)
    if(support)slot.remove(support)
    dressed.delete(root)
    state=null
  }
  if(!slot)return
  if(!state){
    const mesh=slot.children[0]
    state={key,slot,mesh,geometry:mesh.geometry,name:slot.name}
    dressed.set(root,state)
    slot.name=names[key]
    if(key==='fan'||key==='palette'){
      const support=state.support=new Mesh(shape(key,mesh.material),mesh.material)
      support.name=slot.name
      support.userData.handheld=true
      support.receiveShadow=true
      slot.add(support)
      mesh.geometry=shape('brush',mesh.material)
    }else mesh.geometry=shape(key,mesh.material)
    if(state.support||key==='reel')state.left=root.getObjectByName('L_Hand')
  }
  if(!state.left)return
  const {mesh,support,left}=state
  // The right wrist lies 63 mm behind workPose's tool origin.
  mesh.position.set(-.063,0,0)
  slot.worldToLocal(left.getWorldPosition(tip))
  if(support){
    support.position.copy(tip)
    support.quaternion.copy(slot.quaternion).invert()
    // Swing a rigid brush across the horizontal support. Preserve the
    // vertical distance to its surface as the wrists move apart.
    tip.sub(mesh.position).applyQuaternion(slot.quaternion)
    tip.x+=.104
    tip.z+=.055
    const y=Math.max(-.14,Math.min(.14,tip.y+(key==='fan'?.023:.034)))
    tip.y=0
    tip.setLength(Math.sqrt(.155**2-y*y))
    tip.y=y
    tip.applyQuaternion(support.quaternion)
    mesh.quaternion.setFromUnitVectors(forward,tip.normalize())
  }else{
    mesh.position.lerp(tip,.5)
    mesh.quaternion.setFromUnitVectors(axle,tip.subVectors(mesh.position,tip).normalize())
    mesh.rotateZ((slot.position.y*root.scale.y-1.2)*9)
  }
}
