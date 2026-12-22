import {towExchangeLots,towExchangePoint} from '../capital/towExchangePlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {occupationLook} from './occupationLook.js'
import {onDuty} from './housework.js'

const address=(x,z)=>32*2**32+addressKey(x,z)
const columns=new Map()
function post(house,row){
  // Both parties need a named adult before reserving a counter.
  if(!row.look||occupationLook({role:row.route?'行人':'摊主'},row)!==row.look)return
  if(row.trade&&(!row.clientLook||occupationLook({role:'顾客'},{look:row.clientLook})!==row.clientLook))return
  const {x,z}=row.point??row,i=Math.floor(x/48)
  if(!columns.has(i))columns.set(i,[])
  columns.get(i).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=towExchangePoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}
function equip(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(item==='篮')slot.silk='empty'
  else if(['勘合','朱笔','朱印'].includes(item))slot.registry=item
  else if(typeof item==='string'&&item!=='包袱')slot.backstreet=item
}
function tend(l,level,u,v,turn,[occupation,look,item,h,shift]){
  const point=at(l,u,v,turn,level)
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:3,h,sign:1,seed:id*10+shift}
  equip(work,item)
  post(l,{id,point,occupation,look,work})
}
function meet(l,u,v,level,[occupation,look,client,clientLook,item]){
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    equip(point,item)
  }
  post(l,{id:address(...towExchangePoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name})
}
// Stay on one side of the door, stepping away from the sill to pass.
function carry(l,wing,occupation,item){
  const a=at(l,wing*Math.max(2.24,l.pitch/2+.78),l.d/2+1.04,0)
  const b=at(l,wing*(l.w/2-.56),l.d/2+1.04,0)
  const x=(a.x+b.x)/2,z=a.z,drop=Math.min(a.x,b.x),pick=Math.max(a.x,b.x)
  const delivery={drop,pick,z,stackZ:z,side:l.side?-1:1}
  equip(delivery,item)
  post(l,{id:address(x,z),x,z,route:['x',drop,pick,z,.12,1,.96],delivery,occupation,look:'脚夫'})
}

// The small water-gate frames share two use codes with the inn street.
const benches={
  pole:['拭担脚夫','脚夫',1,1.04,1],
  belts:['整带纤夫','纤夫',0,1.48,2],
  mend:['裁垫匠','裁缝',2,1.24,4],
  sleep:['扫铺店伙','店小二',1,1.05,1],
  rest:['拂座店伙','店小二',1,1.04,2],
  foot:['刷桶伙计','布衣青年',1,1.02,1],
  signal:['理旗船工','船夫',0,1.51,4],
  night:['点房铺伙','店小二','书卷',1.23,2],
  meal:['调汤厨子','厨师','汤碗',1.13,1],
  cradle:['点瓮人','货栈掌柜','书卷',1.22,1],
  rain:['点包掌柜','货栈掌柜','书卷',1.26,1],
  scale:['抄秤书吏','书吏','朱笔',1.24,2],
  crib:['核货管事','管家','勘合',1.29,2],
  clerk:['勾券书吏','书吏','朱印',1.2,1],
  oil:['拭油瓮人','短褐青年',1,1.24,4],
  tag:['核筹栈主','货栈掌柜','勘合',1.21,2],
  sack:['剪绳脚夫','脚夫',2,1.24,1],
  rack:['修架木工','木匠',1,1.11,5],
  rice:['分饭厨工','厨师','汤碗',1.15,1],
  well:['汲水人','朴素妇人','汤碗',1.19,1],
  ginger:['舀姜汤茶工','茶水娘','汤碗',1.13,1],
  cake:['看笼饼师','卖饼人',1,1.25,2],
  bowl:['拭碟伙计','店小二',1,1.13,2],
  water:['供水人','中年妇人','汤碗',1.19,1],
  guest:['记宿账房','管家','朱笔',1.23,1],
  shed:['扫凳人','布衣青年',1,1.04,2],
  basket:['编篓人','竹编匠',3,1.14,4],
  mat:['铺席店伙','店小二',1,1.06,2],
  quilt:['晾被店伙','店小二',0,1.53,4],
  tea:['点茶人','茶坊娘子','汤碗',1.16,2],
  loom:['验帛裁缝','裁缝',2,1.24,4],
  brush:['理麻人','中年妇人',1,1.1,5],
  bind:['裁绳脚夫','脚夫',2,1.25,1],
  pulley:['刷轮木工','木匠',1,1.22,4],
  eye:['裁缆船工','船夫',2,1.17,4],
  store:['点货掌柜','货栈掌柜','书卷',1.21,1],
  seal:['验封书吏','书吏','朱印',1.21,2],
  hook:['拭钩船工','船夫',1,1.3,4],
  cloth:['量布掌柜','布庄掌柜','书卷',1.26,2],
  straw:['苫包脚夫','脚夫',0,1.46,4],
  brew:['温酒娘','酒娘','汤碗',1.14,2],
  shoe:['刷履店伙','店小二',1,1.04,1],
  wash:['浣衣人','洗衣妇',1,1.12,2],
  bath:['刷浴桶人','中年男子',1,1.06,2],
  stove:['拂炉人','短褐青年',1,1.16,2],
  bunk:['查铺管事','管家','书卷',1.18,1],
  clock:['清漏伙计','布衣青年',1,1.12,2],
  music:['拂座茶工','茶水娘',1,1.08,2],
  lamp:['剪灯芯人','灯彩艺人',2,1.31,2],
  pillow:['点铺栈伙','店小二','书卷',1.23,1]
}
const upper={
  bed:['理被店伙','店小二',1,1.05,2],
  bales:['核包管事','管家','书卷',1.24,2],
  slips:['录引书吏','书吏','朱笔',1.23,1],
  tea:['凭栏茶客','青衫青年','汤碗',1.21,2],
  coats:['分色晒工','染坊女工',0,1.56,6],
  sew:['裁苫布匠','裁缝',2,1.23,4],
  music:['读谱乐师','琵琶乐师','书卷',1.26,2]
}
const counters={
  belts:['发搭膊人','短褐青年','领带纤夫','纤夫','绢'],
  night:['值夜店伙','店小二','晚渡旅客','行脚客','房牌'],
  meal:['分汤厨工','厨师','候船食客','食客','汤碗'],
  cradle:['验瓮栈主','货栈掌柜','卸瓮船工','船夫','勘合'],
  rain:['交包脚夫','脚夫','寄货商人','异乡商人','包袱'],
  scale:['过秤书吏','书吏','验重货商','富商','勘合'],
  crib:['收货栈主','货栈掌柜','提货船户','船老大','包袱'],
  clerk:['交引书吏','书吏','持引货商','异乡商人','勘合'],
  tag:['交筹掌柜','货栈掌柜','认筹客','商队护卫','勘合'],
  rice:['添饭店伙','店小二','歇担脚夫','脚夫','汤碗'],
  cake:['卖糕人','卖糕点娘','买糕客','提篮女子','蒸饼'],
  bowl:['分碟伙计','店小二','下酒食客','食客','鲜鱼盘'],
  guest:['引宿伙计','店小二','投宿客','异乡旅客','房牌'],
  basket:['提篮行主','竹编匠','买篮船户','船夫','篮'],
  tea:['分茶人','茶水娘','看船茶客','词人','茶'],
  loom:['验绢掌柜','布庄掌柜','取绢人','绣娘','绢'],
  bind:['交担脚夫','脚夫','接担人','挑夫','包袱'],
  store:['寄货栈主','货栈掌柜','取货行商','富商','勘合'],
  seal:['递券书吏','书吏','托运商人','异乡商人','勘合'],
  cloth:['苫布行主','布庄掌柜','取布船户','船夫','绢'],
  brew:['分酒娘','酒娘','沽酒客','酒坊伙计','汤碗'],
  shoe:['寄履店伙','店小二','取履行客','行脚客','房牌'],
  bunk:['收铺店伙','店小二','歇担旅人','背包旅人','房牌'],
  music:['奉茶人','茶坊娘子','听曲客','富家公子','茶'],
  pillow:['客舍伙计','店小二','问房旅人','背包旅人','房牌']
}
const trips={
  pole:[1,'接担脚夫','包袱'],rain:[1,'卸包脚夫','包袱'],scale:[-1,'送秤脚夫','包袱'],
  crib:[-1,'转货脚夫','包袱'],shed:[-1,'寄装脚夫','包袱'],loom:[-1,'送帛脚夫','绢'],
  bind:[-1,'束装脚夫','包袱'],store:[-1,'入库脚夫','包袱'],bunk:[1,'送装脚夫','包袱']
}
for(const l of towExchangeLots){
  const key=l.gate&&l.use==='tea'?'ginger':l.gate&&l.use==='wash'?'foot':l.use
  if(key==='cross'){
    // Leave the long wells, transverse flight and the northward lookout
    // empty. Stagger the three decks in plan for wardRoutes occupancy.
    tend(l,0,-2.26,-1.69,2,['收盏茶工','茶水娘',1,1.12,1])
    tend(l,1,-3.24,2.06,-1,['分水茶工','茶坊娘子','汤碗',1.16,2])
    tend(l,2,5.61,1.41,-1,['望汴茶客',l.site==='water'?'船老大':'异乡商人','汤碗',1.23,2])
    meet(l,2.53,-1.89,0,['奉盏茶工','茶水娘','候渡茶客',l.site==='water'?'异乡旅客':'富商','茶'])
    continue
  }
  const half=l.w/2
  tend(l,0,-Math.max(1.36,half-3.32),l.levels>1?1.46:-1.46,half<4.9?-1:2,benches[key])
  if(l.levels>1)tend(l,1,1.6-half,-2.43,-1,upper[l.rooms[1][0]])
  if(counters[key]){
    if(l.levels>1&&half>=6.1)meet(l,2.38,-1.62,0,counters[key])
    else meet(l,half-1.46,l.d/2+.94,undefined,counters[key])
  }
  if(trips[key])carry(l,...trips[key])
}
// Hook cleaning and tarpaulin cutting start before the neighbouring
// rope yards fill the shared worker slots on both quality tiers.
const early=new Set(['hook','cloth','pole','belts','sleep','well','rice','cradle','rain','scale','crib','tag','bind','store','guest','bunk','pillow'])
const late=new Set(['tea','cross','brew','music','night','guest','bunk','pillow','lamp','meal','clock','mat','bath'])
function open({house,point,delivery,work,trade},time,wet,season){
  if(wet>.2&&!point?.indoor||work&&!onDuty(work,time,wet))return false
  if(house.use==='loom'&&point?.level===1)return time===1&&wet<=.2&&season!=='winter'
  if(time===0)return !trade&&early.has(house.use)&&!(delivery&&season==='winter')
  if(time===2)return late.has(house.use)||season==='summer'&&['cake','bowl','water'].includes(house.use)
  return true
}

export function towExchangeLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7||p.z<527-range||p.z>622+range)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=columns.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d>range*range||!open(row,time,wet,season))continue
      const {house,point,guest}=row
      if(point?.indoor&&point.floorY===undefined){
        point.floorY=datum(house.x,house.z)+house.deck[point.level]
        if(guest)guest.floorY=point.floorY
      }
      rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
