import {MathUtils} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {waterGateWardLots,waterGatePoint} from '../capital/waterGateWardPlan.js'
import {addressKey} from '../capital/trades.js'
import {exchangePhase} from './residentActions.js'
import {eastTowLoad} from './eastTowLife.js'
import {silkTools} from './silkLife.js'
import {onDuty} from './housework.js'

// The marks repeat the notches on the tally rail, the red seal on the
// duplicate manifest and the suspended iron weight in the weighing shed.
const shapes=new Map()
function sample(key,wood){
  if(shapes.has(key))return shapes.get(key)
  const oak=0x543523,hemp=0xc59c5a,ink=0x34332d,red=0xa64429
  const m=meshWriter({wood})
  if(key==='纤牌'){
    for(let i=-1;i<=1;i++){
      const x=.102*i
      m.box(x,0,0,.096,.042,.416,i?hemp:red)
      for(let j=0;j<i+2;j++)m.box(x,.022,.067-j*.054,.071,.008,.017,ink)
      m.box(x,.025,-.16,.083,.013,.02,oak)
    }
  }else if(key==='副簿'){
    m.box(0,0,0,.309,.062,.408,0xe0c996)
    m.box(0,.032,-.183,.31,.012,.032,oak)
    for(let i=-3;i<=3;i++)m.box(.036*i,.033,-.018,.009,.006,.224,ink)
    m.box(.091,.035,.131,.057,.009,.052,red)
  }else if(key==='秤砣'){
    m.lathe(0,-.117,0,[[0,0],[.16,0],[.121,.209],[0,.21]],0x565047,'wood',12)
    m.box(0,.09,0,.066,.081,.45,oak)
    for(const s of [-1,1])m.box(0,.09,s*.135,.081,.093,.022,hemp)
  }else{
    for(let i=0;i<4;i++)m.lathe(0,.043*i-.086,0,
      [[.138,0],[.204,0],[.213,.024],[.204,.043],[.138,.043],[.138,0]],i%2?hemp:0xae7841,'wood',16)
    for(const s of [-1,1])m.box(.172*s,0,0,.093,.185,.035,red)
  }
  const geometry=m.finish(key).children[0].geometry
  shapes.set(key,geometry)
  return geometry
}

// Borrow the two-hand pose for one sample. Restore its stock parcel on
// the same restore() used for a fall, a missed frame or reassignment.
// Never edit a shared geometry or leave a second prop on a retired body.
const loans=new WeakMap()
function present(actor,job,now,resume=1){
  const {worker,root}=actor
  if(!job.exchange||!worker||actor.task||actor.reaction||actor.rejoin||actor.pushSteps||actor.danger||resume<1)return false
  const t=exchangePhase(now,job.exchange)
  const show=MathUtils.smoothstep(t,1.28,2.8)-MathUtils.smoothstep(t,4.6,5.9)
  const key=job.point.sample
  worker.carry({grip:1,lift:key==='秤砣'?show:1-show,loaded:true},resume)
  // An actor may have come directly from the silk exchange.
  silkTools(root,job)
  let loan=loans.get(worker)
  if(!loan){
    const slot=root.children.find(o=>o.visible&&o.userData.handheld)
    const mesh=slot.children[0],{geometry}=mesh,{name}=slot
    loan={...worker,slot,mesh,restore(){
      mesh.geometry=geometry
      mesh.position.set(0,0,0)
      slot.name=name
      actor.worker=worker
      worker.restore()
    }}
    loans.set(worker,loan)
  }
  actor.worker=loan
  loan.slot.name=key
  loan.mesh.geometry=sample(key,loan.mesh.material)
  if(key==='秤砣')loan.mesh.position.y=-.09
  return true
}

// Signed wings follow the bay frame on both banks. Sill counters (S)
// project .345 m, rails (R) only .11. Keep both adults on grade beside
// the same opening, even where the entrance is a through passage.
const counters={
  roll:[-1,'点卯纤头','接班纤夫','纤牌'],
  belts:[1,'发搭膊人','领带纤夫','束绢'],
  tea:[1,'姜汤摊主','歇肩纤夫','饮'],
  slip:[-1,'对簿书吏','持引货商','副簿'],
  seal:[1,'封记人','领引船户','副簿'],
  watch:[1,'报关吏','候闸船户','纤牌'],
  wait:[1,'唱名人','等闸船工','纤牌'],
  bond:[1,'收引库吏','寄引客','副簿'],
  clerk:[1,'收账书吏','结账脚商','副簿'],
  tag:[-1,'验签人','报货船户','纤牌'],
  scale:[-1,'过秤人','验重粮商','秤砣'],
  bin:[1,'验样牙人','送样粮商','包'],
  weigh:[1,'校秤匠','领砣秤手','秤砣'],
  haul:[1,'交牌纤头','换班纤夫','纤牌'],
  rice:[-1,'饭铺掌柜','添饭脚夫'],
  bunk:[-1,'管铺人','歇宿纤夫','副簿'],
  shoes:[-1,'草履铺主','换履纤夫'],
  rack:[-1,'出租架主','还架脚夫','纤牌'],
  rain:[-1,'寄货栈主','避雨货商','包'],
  crib:[-1,'收货栈主','提货船户','包'],
  cradle:[-1,'点瓮人','卸瓮船工','副簿'],
  store:[1,'麻库管事','领麻索匠','副簿'],
  splice:[1,'接缆匠','送缆船工','盘缆'],
  eye:[-1,'索眼铺主','买索船户','盘缆'],
  line:[-1,'交缆牙人','验缆船户','盘缆'],
  oil:[1,'点油人','领油船工','副簿'],
  cloth:[1,'苫布行主','取布船户','束绢'],
  meal:[-1,'候船食店主人','歇脚船户','饮'],
  pillow:[-1,'收宿钱掌柜','投宿脚客','副簿'],
  water:[-1,'供水人','汲水脚夫','饮'],
  basket:[-1,'箩行掌柜','取筐粮商','筐'],
  transfer:[-1,'换担领班','交担脚夫','包'],
  box:[1,'封包栈主','取件货商','包'],
  guide:[-1,'指渡人','问渡客']
}
// Tool ids follow workPose. Work at a rail, post, open bay or the
// projecting top of a counter, leaving the interior display to the tour.
const hands={
  mend:[1,'裁垫匠',2,1.24,4],sleep:[1,'洒扫铺伙',1,1.12,1],
  lamp:[-1,'拭灯更夫',1,1.33,2],clock:[-1,'清漏更夫',1,1.08,3],
  signal:[-1,'换旗关卒',0,1.55,4],hook:[-1,'拭钩船工',1,1.18,5],
  sack:[1,'缝包脚夫',3,1.03,4],wash:[1,'刷桶伙计',1,.93,1],
  cloak:[-1,'挑蓑纤夫',0,1.5,3],straw:[1,'编绳匠',3,1.22,6],
  pole:[-1,'理担脚夫',0,1.42,4],cover:[1,'剪篷匠',2,1.15,5],
  hemp:[1,'拣麻匠',2,1.14,5],draw:[1,'牵麻匠',0,1.48,6],
  spin:[1,'搓股匠',3,1.19,6,'reel'],twist:[1,'合股匠',3,1.16,7,'reel'],
  wax:[-1,'上蜡匠',1,1.16,7],test:[-1,'试索匠',0,1.39,5],
  splice:[-1,'裁缆匠',2,1.13,3],eye:[1,'编索眼匠',3,1.07,6],
  wind:[-1,'绞盘匠',3,1.21,5,'reel'],peg:[-1,'修楔匠',1,1.19,6],
  pulley:[-1,'刷轮匠',1,1.13,7],net:[-1,'结网人',3,1.16,7],
  dry:[-1,'晾苫布人',0,1.54,6],basket:[1,'编箩篾匠',3,1.04,3]
}

const bands=new Map()
function post(row){
  const {x,z}=row.point??row,k=Math.floor(x/48)
  if(!bands.has(k))bands.set(k,[])
  bands.get(k).push({...row,x,z})
}
const address=(l,u,v)=>14*2**32+addressKey(...waterGatePoint(l,u,v))
function at(house,u,v,angle=0){
  const [x,z]=waterGatePoint(house,u,house.d/2+v)
  return {x,z,yaw:house.yaw+angle}
}
function counter(house,side,occupation,client,sample){
  const {front,pitch,use,w}=house
  const inner=front.length===5&&(front[2+side]==='S'||use==='watch')
  const u=side*(inner?pitch:w/2-1.32)
  // The public walk runs flush with the hostel. Settle up at the rear
  // lane instead. Use the shallower rail by the watch tower and hoist.
  // At the cloth hatch the .345 m sill and 1.2 m lane edge leave
  // just .765 to .78 for the centre of a .42 m shoulder envelope.
  const v=use==='pillow'?-house.d-.8:
    ['watch','rain','water','meal'].includes(use)?.71:use==='cloth'?.772:.79
  const point=at(house,u-.66,v,0),guest=at(house,u+.66,v,Math.PI)
  if(sample&&sample!=='饮'){
    if(['包','束绢','筐'].includes(sample)){
      point.towLoad=eastTowLoad
      if(sample!=='包')point.silk=sample==='筐'?'empty':'silk'
    }else{
      point.towLoad=present
      point.sample=sample
    }
  }
  post({id:address(house,u,0),house,point,guest,occupation,client,trade:sample==='饮'?'茶坊':house.name})
}
function tend(house,side,occupation,id,h,shift,silk){
  const u=side*(house.w/2-(house.use==='pole'?2.3:1.32)),kind=house.front.at(side<0?0:-1)
  const gap=id===0?1.11:silk?.79:.91
  const v=gap+(kind==='S'?.345:kind==='O'?0:.11)
  const key=address(house,u,house.d/2)
  post({id:key,house,point:at(house,u,v,Math.PI/2),occupation,work:{id,h,sign:1,seed:key*10+shift,silk}})
}

// On the opposite wing, turn before reaching either the central spur or
// the next doorway. DeliveryPoint uses world X, so order its actual ends
// east to west and yield towards the street on the correct bank.
const trips={
  wait:[-1,'候闸船工'],scale:[1,'上秤脚夫',true],haul:[-1,'接班脚夫'],
  pole:[1,'换担脚夫'],crib:[1,'交货脚夫',true],draw:[-1,'送麻脚夫'],
  twist:[-1,'送股脚夫'],test:[1,'验索船工'],line:[1,'交索脚夫'],
  box:[-1,'运包脚夫',true],transfer:[1,'接担脚夫',true],guide:[1,'问路脚客']
}
function trip(house,side,occupation,load){
  const flank=house.use==='haul'||house.use==='guide'
  const gap=house.use==='transfer'?.83:load?1.07:1.02
  const end=(u,v)=>flank?at(house,side*(house.w/2+1.19),v-house.d/2):at(house,side*u,gap)
  const a=end(2.14,-2.75),b=end(house.w/2-.22,2.75)
  const [west,east]=a.x<b.x?[a,b]:[b,a]
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,id=address(house,side*house.w/3,1)
  if(load){
    const delivery={pick:east.x,drop:west.x,z:east.z,stackZ:west.z,side:house.side?-1:1}
    post({id,house,x,z,occupation,delivery,route:['x',west.x,east.x,z,.15,1,.96]})
  }else{
    const [c,s]=house.axis
    const frame={x,z,axis:flank?[-s,c]:house.axis,bearing:house.bearing+(flank?Math.PI/2:0)}
    const half=Math.hypot(a.x-b.x,a.z-b.z)/2
    const radius=house.use==='test'?.14:.2
    const route=['x',x-half,x+half,z,radius,1,.88+.017*(id%12),frame]
    const target=flank?at(house,side*house.w/2,1-house.d/2):at(house,side*(house.w/2-1.32),0)
    post({id,house,x,z,occupation,route,pitches:[[target.x,target.z,0,id%11]]})
  }
}
for(const house of waterGateWardLots){
  const {use}=house
  if(counters[use])counter(house,...counters[use])
  if(hands[use])tend(house,...hands[use])
  if(trips[use])trip(house,...trips[use])
}

const early=new Set(['roll','belts','haul','tag','slip','wait','scale','transfer','water','tea'])
const late=new Set(['haul','roll','clerk','bond','rain','wait','meal','rice','pillow','bunk','tea'])
const sheltered=new Set(['roll','haul','wait','rain','meal','tea','bunk','pillow','clerk','lamp','sleep'])
function open(row,time,wet,season){
  const {use}=row.house
  if(wet>.2&&(row.route||!sheltered.has(use)))return false
  if(season==='winter'&&(use==='wash'||use==='dry'||use==='draw'))return false
  if(row.work)return onDuty(row.work,time,wet)
  if(time===0)return early.has(use)
  if(time===2)return late.has(use)||season==='summer'&&(use==='water'||use==='guide')||
    season==='autumn'&&(use==='scale'||use==='bin')
  return true
}

// Append after all previous district rows. wardRoutes owns the actor
// budgets and fills the old counters, workers and errands first.
export function waterGateLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7||p.x<3060||p.x>4140)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=bands.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d<=range*range&&open(row,time,wet,season))rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
