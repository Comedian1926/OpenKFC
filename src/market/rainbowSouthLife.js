import {rainbowSouthLots,rainbowSouthPoint} from '../capital/rainbowSouthPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const columns=new Map()
const address=(x,z)=>22*2**32+addressKey(x,z)
function post(house,row){
  const {x,z}=row.point??row,i=Math.floor(x/48)
  if(!columns.has(i))columns.set(i,[])
  columns.get(i).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=rainbowSouthPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}

// The tied pack is the porter's stock grip. All other articles reuse the
// same hand slots as the upstream fish market, dye yards and counting rooms.
function article(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(item==='篮')slot.silk='empty'
  else if(item==='勘合'||item==='朱笔')slot.registry=item
  else if(item!=='包袱')slot.backstreet=item
}

// Count serving bays from the through axis. In the lodgings the two
// parties meet inside, on the left of the passage to the bath court.
const counters={
  look:[-1,'分酒娘','酒娘','登阁食客','食客','汤碗'],
  wine:[-1,'试酒酒保','酒坊伙计','沽酒人','中年男子','汤碗'],
  tea:[-1,'点茶人','茶坊娘子','看船茶客','青衫青年','茶'],
  guest:[-1,'引宿伙计','店小二','投宿客','异乡旅客','房牌'],
  night:[-1,'值夜店伙','店小二','晚渡旅客','行脚客','房牌'],
  music:[1,'分茶人','茶水娘','听曲客','词人','茶'],
  broth:[1,'分汤厨工','厨师','尝羹食客','食客','汤碗'],
  broil:[-1,'炙鱼店主','厨师','食鱼客','食客','鲜鱼盘'],
  pickle:[-1,'糟鱼坊主','鱼贩','买鲞客','提篮女子','鲜鱼盘'],
  fresh:[1,'活鱼行主','鱼贩','选鱼人','厨师','鲜鱼盘'],
  salt:[1,'盐鱼铺主','鱼贩','收鲞货商','中年男子','鲜鱼盘'],
  fillet:[-1,'鲙案店主','厨师','尝鲜食客','食客','鲜鱼盘'],
  bowl:[1,'分碟伙计','店小二','下酒食客','食客','鲜鱼盘'],
  brew:[1,'温酒娘','酒娘','候酒客','酒坊伙计','汤碗'],
  cake:[1,'卖糕人','卖糕点娘','买糕客','年轻妇人','蒸饼'],
  shoe:[-1,'寄履店伙','店小二','取履行客','行脚客','房牌'],
  cooper:[-1,'修桶匠','木匠','送桶鱼贩','鱼贩','名帖'],
  porter:[1,'交担脚夫','脚夫','接担人','挑夫','包袱'],
  basket:[1,'提篮行主','竹编匠','买篮鱼贩','鱼贩','篮'],
  light:[1,'桅灯铺主','灯彩艺人','订灯船户','船夫','名帖'],
  scale:[1,'过秤书吏','书吏','报重货主','富态大叔','勘合'],
  store:[1,'寄货栈主','货栈掌柜','取货行商','清瘦大叔','勘合'],
  clerk:[-2,'验券书吏','书吏','领券人','异乡商人','勘合'],
  pillow:[-1,'客舍伙计','店小二','问房旅人','背包旅人','房牌'],
  loom:[-1,'验绢掌柜','布庄掌柜','取绢人','裁缝','绢'],
  net:[-1,'补网人','短褐青年','取网船工','船夫','篮'],
  iron:[-1,'制钩匠','铁匠','订钩船工','船夫','名帖'],
  nail:[1,'制钉木工','木匠','领钉人','短褐青年','包袱'],
  patch:[1,'补衣人','针线娘','取衣邻妇','年轻妇人','绢'],
  brush:[-1,'理麻人','朴素妇人','收麻织户','中年妇人','篮'],
  bundle:[1,'束装脚夫','脚夫','寄装行客','行脚客','包袱'],
  tag:[-1,'交筹掌柜','货栈掌柜','认筹客','商队护卫','勘合'],
  seal:[1,'验封书吏','书吏','托运商人','中年男子','勘合'],
  tally:[-1,'点货掌柜','货栈掌柜','交货人','挑夫','勘合'],
  lamp:[1,'夜渡灯商','灯彩艺人','取灯行客','行脚客','名帖']
}
function counter(l,wing,occupation,look,client,clientLook,item){
  const inside=['guest','night','pillow'].includes(l.use)
  // The cake shop and the bath court abut the old 3.25 m cart road.
  const u=inside?-3.06:wing*l.pitch,level=inside?0:undefined
  const v=inside?1.82:l.d/2+(l.use==='cake'?.81:.92)
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{id:address(...rainbowSouthPoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name})
}

// Left-hand ground floor fittings. The side aisle of each hall stays
// separate from the centre passage and the stair in the opposite bay.
const benches={
  rest:['拂座店伙','店小二',1,1.04,2],
  tiles:['收盏茶工','茶水娘',1,1.12,2],
  rack:['翻鲞人','鱼贩',0,1.53,6],
  trap:['编篓人','竹编匠',3,1.24,4],
  rice:['调汤厨子','厨师','汤碗',1.16,1],
  well:['汲水人','朴素妇人','汤碗',1.25,1],
  bath:['刷浴桶人','中年男子',1,1.04,2],
  quilt:['晾被店伙','店小二',0,1.54,4],
  mat:['铺席店伙','店小二',1,1.01,1],
  stove:['拂炉人','短褐青年',1,1.19,2],
  pole:['修篙木工','木匠',3,1.24,4],
  hone:['磨刀伙计','短褐青年',1,1.12,5],
  saw:['校尺匠','木匠',3,1.22,5],
  rain:['点包掌柜','货栈掌柜','书卷',1.25,1],
  wind:['检索船工','船夫',2,1.31,4],
  bunk:['收箱店伙','店小二','书卷',1.18,1],
  flags:['剪旗绣工','绣娘',2,1.33,4],
  dryer:['晾衣人','洗衣妇',0,1.54,6],
  shed:['扫凳人','布衣青年',1,1.03,2],
  oars:['船桨匠','木匠',1,1.14,4],
  hoist:['检轮木工','木匠',3,1.26,5],
  rope:['剪绳人','短褐青年',2,1.22,4],
  glue:['调胶木工','木匠',3,1.27,4],
  wash:['浣衣人','洗衣妇',1,1.12,2],
  wring:['验湿绞布工','染坊女工',1,1.25,4],
  bind:['剪绳脚夫','脚夫',2,1.3,1],
  straw:['苫包脚夫','脚夫',0,1.46,4],
  pack:['理担脚夫','脚夫',1,1.08,1],
  teaJar:['点瓮掌柜','货栈掌柜','书卷',1.24,1]
}
const gallery={
  tea:['凭栏茶客','青衫青年','汤碗',1.2,2],
  music:['倚栏读谱人','琵琶乐师','书卷',1.24,2],
  go:['看棋谱书生','赴考书生','书卷',1.22,2],
  bed:['理被店伙','店小二',1,1.03,2],
  bales:['核包管事','管家','书卷',1.22,2],
  coils:['查缆船工','船夫',2,1.26,4],
  book:['勾账书吏','书吏','朱笔',1.2,2],
  drum:['望船报信人','船夫','勘合',1.23,1],
  coats:['分色晒工','染坊女工',0,1.56,6]
}
function tend(l,level,task){
  const [occupation,look,item,h,shift]=task
  const kind=l.rooms[level][0]
  const rail=level&&['tea','music','go','drum','coats'].includes(kind)
  let point
  if(l.levels===3&&level){
    // Both long sides of this gallery have flights. Read between them.
    point=at(l,-3.3,level===1?-2.28:2.28,-1,level)
  }else if(rail){
    // Keep a 2.4 m plan separation even above a staffed counter.
    const inset=l.use==='loom'||l.use==='tea'?1.56:1.1
    point=at(l,-l.w/2+2.13,l.d/2-inset,-1,level)
  }else if(level)point=at(l,1.65-l.w/2,-2.33,-1,level)
  else{
    const reach=kind==='wheel'||kind==='straw'?3.46:l.freight?3.04:item===0?3.58:3.39
    point=at(l,-Math.max(1.32,l.w/2-reach),0,2,0)
  }
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:3,h,seed:id*10+shift,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work})
}

// Short journeys stop before the door. The stock unloading cycle faces
// west at the stack and yields away from the facade on either bank.
const trips={
  porter:[-1,'接担脚夫','包袱'],rain:[-1,'卸包脚夫','包袱'],wind:[1,'转货脚夫','包袱'],
  store:[-1,'入库脚夫','包袱'],bind:[1,'装货脚夫','包袱'],scale:[-1,'送秤脚夫','包袱'],
  rack:[1,'送鲞脚夫','鲜鱼盘'],fresh:[-1,'卸鲜脚夫','鲜鱼盘'],dryer:[1,'送帛脚夫','绢'],
  guest:[-1,'寻宿行客','行脚客','客店'],night:[1,'候宿旅客','异乡旅客','客店'],
  bunk:[1,'歇担旅人','背包旅人','邸店'],pillow:[1,'投宿行客','行脚客','客店'],
  rest:[1,'歇脚行客','行脚客','客店'],music:[-1,'听曲客','词人','茶坊'],
  tea:[1,'候茶行客','行脚客','茶坊'],look:[1,'登楼酒客','富家公子','酒肆']
}
function trip(l,wing,occupation,lookOrLoad,trade){
  const start=Math.max(2.12,l.pitch/2+.66),end=l.w/2-.42
  const v=l.d/2+(l.use==='guest'?.98:1.04)
  const a=at(l,wing*start,v,0),b=at(l,wing*end,v,0)
  const x=(a.x+b.x)/2,z=a.z,id=address(x,z)
  const route=['x',Math.min(a.x,b.x),Math.max(a.x,b.x),z,.12,1,trade?.91:.96]
  if(trade){
    const target=rainbowSouthPoint(l,wing*(end-.93),l.d/2-.19)
    post(l,{id,x,z,route,occupation,look:lookOrLoad,pitches:[[...target,0,trades.indexOf(trade)]]})
  }else{
    const delivery={pick:route[2],drop:route[1],z,stackZ:z,side:l.side?-1:1}
    article(delivery,lookOrLoad)
    post(l,{id,x,z,route,delivery,occupation,look:'脚夫'})
  }
}
for(const l of rainbowSouthLots){
  if(counters[l.use])counter(l,...counters[l.use])
  if(benches[l.use])tend(l,0,benches[l.use])
  for(let i=1;i<l.levels;i++)tend(l,i,gallery[l.rooms[i][0]])
  if(trips[l.use])trip(l,...trips[l.use])
}

const early=new Set(['fresh','broth','salt','fillet','porter','well','rice','bunk','guest','pillow','rain','bind','store','scale','pack','teaJar'])
const late=new Set(['look','wine','tea','music','night','guest','pillow','bunk','rest','brew','broil','light','lamp','rice'])
function open(row,time,wet,season){
  const {point,work,house:{use}}=row
  if(wet>.2&&!point?.indoor||work&&!onDuty(work,time,wet))return false
  if(use==='dryer'||use==='loom'&&point?.level===1)return wet<=.2&&season!=='winter'&&time===1
  if(time===0)return early.has(use)&&!row.pitches&&(!row.delivery||season!=='winter')
  if(time===2)return late.has(use)||season==='summer'&&['tiles','bowl','cake','broth'].includes(use)
  return true
}

export function rainbowSouthLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=columns.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d>range*range||!open(row,time,wet,season))continue
      const {house,point}=row
      if(point?.indoor&&point.floorY===undefined){
        point.floorY=datum(house.x,house.z)+house.deck[point.level]
        if(row.guest)row.guest.floorY=point.floorY
      }
      rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
