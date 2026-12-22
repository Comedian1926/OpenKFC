import {Mesh,Vector3,MathUtils} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {yawOf} from '../capital/bearing.js'
import {herbMarketLots,herbBeds,herbPoint} from '../capital/herbMarketPlan.js'
import {northPalaceLots,northBeds} from '../capital/northPalacePlan.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const district=()=>({posts:[],minZ:Infinity,maxZ:-Infinity})
const market=district(),garden=district()
const shop=key=>herbMarketLots.find(l=>l.key===key)
const room=use=>northPalaceLots.find(l=>l.use===use)
const address=(x,z)=>13*2**32+addressKey(x,z)
function post(row){
  const {x,z}=row.point??row
  const local=row.house.x<0?market:garden
  local.minZ=Math.min(local.minZ,z)
  local.maxZ=Math.max(local.maxZ,z)
  local.posts.push({...row,x,z})
}
// Hash the fixture, not the feet. The resident registry mixes the latter
// back into the household seed. The two plans use the same facade frame.
function front(house,u,gap,turn=1){
  const [x,z]=herbPoint(house,u,house.d/2+gap)
  return {x,z,yaw:yawOf(house,turn)}
}
function serve(house,u,gap,occupation,client,herb,shift){
  const point=front(house,u-.68,gap,0),guest=front(house,u+.68,gap,2)
  const id=address(...herbPoint(house,u,house.d/2))
  if(herb)Object.assign(point,{herb,towLoad:eastTowLoad})
  post({id,house,point,guest,trade:house.name,occupation,client,shift})
}
function tend(house,point,occupation,tool,h,herb,shift,hours){
  const {x,z,yaw}=point,id=address(x+.73*Math.cos(yaw),z-.73*Math.sin(yaw))
  post({id,house,point,occupation,shift,work:{id:tool,h,seed:id*10+hours,sign:1,herb}})
}
function bed(house,key,u,v,turn,occupation,tool,h,herb,shift){
  const plot=[...herbBeds,...northBeds].find(b=>b.key===key)
  tend(house,{x:plot.x+u,z:plot.z+v,yaw:yawOf(plot,turn)},occupation,tool,h,herb,shift,shift==='water'?4:5)
}
function visit(house,occupation,a,b,z,x,target,trade){
  const mid=(a+b)/2,id=address(mid,z),route=['x',a,b,z,.23,1,.82+.015*(id%9)]
  post({id,x:mid,z,house,occupation,route,pitches:[[x,target,0,trades.indexOf(trade)]],shift:'visit'})
}
function carry(house,occupation,drop,pick,z,side,herb,shift){
  const x=(drop+pick)/2,id=address(x,z)
  post({id,x,z,house,occupation,shift,route:['x',drop,pick,z,.15,1,.96],
    delivery:{pick,drop,z,stackZ:z,side,herb}})
}

const scale=shop('scale'),pulse=shop('pulse'),dry=shop('dry'),wrap=shop('wrap')
// Folded prescriptions at the clinic, brass scoop at the scale, then
// hand the sealed parcel over at the other window. Keep the centre bay open.
serve(scale,scale.pitch,1.05,'发药人','取药客','packet','counter')
tend(scale,front(scale,-scale.pitch,1.06),'秤药伙计',3,1.26,'dose','counter',2)
tend(shop('chest'),front(shop('chest'),-3,.79),'柜外配药人',3,1.12,'dose','counter',1)
serve(pulse,2.56,.86,'坐堂郎中','问诊病家','note','clinic')
visit(pulse,'候诊人',-1187.86,-1186.07,-293.03,pulse.x-2.55,pulse.z+pulse.d/2,'藥鋪')
bed(shop('wash'),'mallow',.43,-1.22,-1,'采药人',2,1.34,null,'crop')
bed(shop('wash'),'peony',-.35,-1.23,-1,'药圃浇水人',3,1.34,'water','water')
tend(dry,front(dry,2.67,.82),'翻晒药片人',1,1.17,'dry','sun',7)
carry(shop('slice'),'送片脚夫',-1162.42,-1158.64,-292.97,-1,'chips','crop')
tend(shop('pill'),front(shop('pill'),-2.39,.81),'合药人',3,1.09,'dose','counter',4)
serve(wrap,wrap.pitch,1.03,'封裹伙计','领药家人','packet','counter')

// The western porter turns between the potting room and the pine bed.
// The eastern run stops short of both the seed-room step and nursery lane.
carry(room('pots'),'分盆脚夫',53.03,55.43,-2097.19,-1,'plants','crop')
carry(room('shade'),'运苗脚夫',101.23,105.71,-2102.8,-1,'plants','crop')
visit(room('view'),'看松园客',56.64,58.53,-2099.46,57.44,-2096.66,'花果')
bed(room('graft'),'shoots',-.94,-1.34,-1,'苗圃浇灌人',3,1.23,'water','water')
bed(room('tools'),'cuttings',-1.96,0,0,'修苗花匠',2,.93,null,'crop')
bed(room('cloak'),'bamboo',.54,1.17,1,'修竹花匠',2,1.39,null,'prune')
bed(room('water'),'fern',-1.38,-.36,0,'浇蕨园丁',3,1.23,'water','water')
tend(room('sun'),front(room('sun'),3.4,.79),'曝种人',1,1.14,'seed','sun',7)
serve(room('seed'),-3.11,.87,'收种人','交种苑户','seeds','crop')
serve(room('pass'),-4.2,.84,'验符吏','入直侍从','note','duty')

function open(row,time,wet,season){
  // Only the deep eave of the cabinet tower shelters the dispensing bowl.
  if(wet>.2&&row.house.key!=='chest')return false
  if(row.work&&!onDuty(row.work,time,wet))return false
  const growing=season!=='winter'
  switch(row.shift){
    case 'water':return growing&&(time!==2||season==='summer')
    case 'sun':return growing&&time===1
    case 'crop':return growing&&time!==2
    case 'prune':return time!==2
    case 'visit':
    case 'clinic':return time===1
    case 'duty':return time!==2
    case 'counter':return true
  }
}

// Append after silkLife, preserving all earlier reservations and pool caps.
export function herbLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  const local=p.x<0?market:garden
  if(p.z<local.minZ-range||p.z>local.maxZ+range)return rows
  for(const row of local.posts){
    const d=(p.x-row.x)**2+(p.z-row.z)**2
    if(d<=range*range&&open(row,time,wet,season))rows.push({...row,r:Math.sqrt(d)})
  }
  return rows.sort((a,b)=>a.r-b.r)
}

const names={dose:'铜药匙',dry:'翻药竹耙',seed:'拨种竹耙',water:'长柄水杓',
  packet:'封缄药包',note:'折笺',plants:'分盆苗盘',chips:'干药箩',seeds:'种箩'}
const cane=0xd1a562,wood=0x79452a,cord=0x542b20,paper=0xf1daac,brass=0xc99747
const shapes=new Map()
function shape(key,material){
  if(shapes.has(key))return shapes.get(key)
  const m=meshWriter({wood:material})
  if(key==='packet'||key==='note'){
    const h=key==='packet'?.154:.023
    m.box(0,0,0,.288,h,.403,paper)
    if(key==='packet'){
      for(const s of [-1,1])m.beam([s*.144,h/2,0],[0,h/2+.037,0],.4,.012,0xe3bf83,'wood',true)
      m.box(0,.019,0,.021,h+.052,.412,cord)
      m.box(0,.012,0,.296,h+.038,.018,cord)
    }else for(let i=-3;i<=3;i++){
      for(let j=-1;j<=1;j++)m.box(j*.061,.013,.045*i,.046,.004,.009,0x383422)
    }
    m.box(.001,h/2+(key==='packet'?.055:.005),0,.05,.01,.056,0xb8331c)
  }else if(key==='plants'){
    m.box(0,-.083,0,.303,.031,.411,wood)
    for(const s of [-1,1]){
      m.box(0,-.026,s*.196,.306,.091,.024,cane)
      m.box(s*.143,-.026,0,.024,.091,.374,cane)
      const z=.092*s
      m.lathe(0,-.067,z,[[.051,0],[.08,.104],[.087,.106],[.087,.13],[.079,.13]],0xab5332,'wood',10)
      m.lathe(0,.045,z,[[.082,0],[0,.015]],cord,'wood',10)
      m.beam([0,.046,z],[s*.04,.274,z],.014,.014,0x607034)
      for(let j=0;j<8;j++){
        const a=j*2.4+s,y=.078+j*.024
        const p=(u,v,h)=>[s*.02+u*Math.sin(a)+v*Math.cos(a),y+h,z+u*Math.cos(a)-v*Math.sin(a)]
        const leaf=[p(0,0,0),p(.07,.032,.053),p(.139,0,.065),p(.07,-.032,.053)]
        m.quad('wood',j%2?0x87aa49:0x496943,...leaf)
        m.quad('wood',0x5b7a38,...leaf.reverse())
      }
    }
  }else if(key==='dose'||key==='rake'){
    const scoop=key==='dose'
    m.box(.052,0,0,.215,.018,.018,scoop?wood:cane)
    if(scoop){
      m.lathe(.174,0,0,[[0,-.022],[.044,0],[.04,.006],[0,-.016]],brass,'wood',10)
      m.lathe(.174,0,0,[[.036,0],[0,.015]],0xd99337,'wood',8)
    }else{
      m.box(.17,0,0,.024,.02,.122,wood)
      for(let j=-2;j<=2;j++)m.box(.17,-.014,j*.026,.012,.03,.012,cane)
    }
  }else if(key==='water'){
    m.box(.124,0,0,.374,.026,.03,wood)
    m.lathe(.36,0,0,[[0,-.078],[.077,-.064],[.098,.035],[.089,.041],[.075,-.046],[0,-.055]],cane,'wood',12)
    m.lathe(.36,0,0,[[.084,.013],[0,.013]],0x6badaa,'wood',12)
    for(const x of [.06,.09,.26])m.box(x,0,0,.013,.033,.035,cane)
  }else if(key==='pour'){
    for(const i of [-1,0,1])m.beam([0,0,.011*i],[.039,-1,.026*i],.009,.009,0x96ced1)
  }else{
    // Broad transport panniers and smaller, shallow left-hand sieves.
    const big=key==='chips'||key==='seeds',r=big?.207:key==='bowl'?.118:.179
    const h=big?.154:.068,seed=key==='seeds'||key==='grain'
    m.lathe(0,0,0,[[0,-h],[r*.8,-h],[r,.02],[r*.94,.025],[r*.84,-.03],[0,-.03]],key==='bowl'?0x8abaae:cane,'wood',14)
    m.lathe(0,0,0,[[r*.986,0],[r+.003,.014]],wood,'wood',14)
    m.lathe(0,0,0,[[r*.9,-.012],[0,.013]],seed?0xaa7136:0x99602e,'wood',12)
    for(let i=0;i<16;i++){
      const a=2.4*i,d=r*Math.sqrt(i/24)
      m.box(d*Math.cos(a),.012-.001*i,d*Math.sin(a),seed?.018:.035,.019,seed?.023:.047,
        seed?cane:[0xe1b471,0xb9562c,0x888643][i%3])
    }
  }
  const geometry=m.finish(key).children[0].geometry
  shapes.set(key,geometry)
  return geometry
}

const dressed=new WeakMap(),forward=new Vector3(1,0,0),tip=new Vector3()
const supports={dose:'bowl',dry:'sieve',seed:'grain',water:'pour'}
// Called after silkTools and the last grip correction. Keep the stock mesh
// intact even when silkTools has already fitted it for the next assignment.
export function herbTools(root,job){
  const key=job.work?.herb??job.delivery?.herb??job.point?.herb
  let state=dressed.get(root)
  if(!key&&!state)return
  const slot=key&&root.children.find(o=>o.visible&&o.userData.handheld)
  if(state&&state.key===key&&!slot)return // hidden on the empty return leg
  if(state&&(state.key!==key||state.slot!==slot)){
    const {slot,stock,mesh,support}=state
    stock.visible=true
    slot.remove(mesh)
    if(support)slot.remove(support)
    dressed.delete(root)
    state=null
  }
  if(!slot)return
  if(!state){
    const stock=slot.children[0]
    const fit=part=>{
      const mesh=new Mesh(shape(part,stock.material),stock.material)
      mesh.userData.handheld=true
      mesh.receiveShadow=true
      mesh.name=names[part]??part
      slot.add(mesh)
      return mesh
    }
    stock.visible=false
    const mesh=fit(key==='dry'||key==='seed'?'rake':key)
    mesh.name=names[key]
    state={key,slot,stock,mesh}
    if(supports[key]){
      state.support=fit(supports[key])
      if(key!=='water')state.left=root.getObjectByName('L_Hand')
    }
    dressed.set(root,state)
  }
  const {mesh,support,left}=state
  if(!support)return
  // workPose offsets the tool origin 63 mm ahead of the right wrist.
  mesh.position.set(-.063,0,0)
  support.quaternion.copy(slot.quaternion).invert()
  if(key==='water'){
    // Tip the dipper on the downstroke. Water falls vertically from the
    // lip, even as the arm sweeps sideways, stopping at the plant tops.
    const height=slot.position.y*root.scale.y
    const pour=1-MathUtils.smoothstep(height-job.work.h,-.02,.077)
    mesh.quaternion.copy(support.quaternion)
    mesh.rotateZ(.09-.56*pour)
    support.position.set(.455,.035,0).applyQuaternion(mesh.quaternion).add(mesh.position)
    const lip=tip.copy(support.position).applyQuaternion(slot.quaternion)
    const drop=height+lip.y-(job.work.h>1.3?1.025:.76)
    support.visible=pour>.42&&drop>0
    support.scale.set(pour,Math.max(.001,drop),pour)
  }else{
    // Hold the dish level in the left palm. Aim a rigid rake or spoon
    // across its contents as the distance between the two wrists varies.
    slot.worldToLocal(left.getWorldPosition(tip))
    support.position.set(.065,-.015,.077).applyQuaternion(support.quaternion).add(tip)
    tip.subVectors(support.position,mesh.position).applyQuaternion(slot.quaternion)
    const y=MathUtils.clamp(tip.y+(key==='dose'?.032:.041),-.15,.15)
    tip.x+=MathUtils.clamp((slot.position.y*root.scale.y-job.work.h-.06)*.56,-.046,.046)
    tip.y=0
    tip.setLength(Math.sqrt(.172**2-y*y))
    tip.y=y
    mesh.quaternion.setFromUnitVectors(forward,tip.applyQuaternion(support.quaternion).normalize())
  }
}
