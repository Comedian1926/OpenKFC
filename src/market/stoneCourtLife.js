import {stoneCourtsLots,stoneCourtsWalls} from '../capital/stoneCourtsPlan.js'
import {registryPoint,registryStation} from '../capital/registryWardPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const columns=new Map()
const address=(x,z)=>20*2**32+addressKey(x,z)
function post(house,row){
  const {x,z}=row.point??row,key=Math.floor(x/48)
  if(!columns.has(key))columns.set(key,[])
  columns.get(key).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=registryPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}

// Use residentPose's existing hand slots. An unmarked load is the tied parcel.
function article(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(item==='丝绷')slot.silk='reel'
  else if(['名帖','房牌','书卷','汤碗','蒸饼'].includes(item))slot.backstreet=item
  else if(item!=='包袱')slot.registry=item
}

// Wing of the serving bay, keeper, guest and the article shown on the
// exchange clock. The tea guest takes a cup on that same clock.
const counters={
  ticket:[-1,'收票掌柜','货栈掌柜','寄装客','背包旅人','勘合'],
  pawl:[1,'发当券人','管家','赎物人','中年妇人','名帖'],
  guild:[1,'交车契行首','富商','领契车夫','车夫','名帖'],
  silk:[-1,'售绢掌柜','布庄掌柜','看绢客','商人妻','绢'],
  inn:[1,'分房伙计','店小二','投宿客','异乡旅客','房牌'],
  linen:[1,'验布掌柜','布庄掌柜','送布人','染坊女工','绢'],
  feast:[1,'传菜伙计','店小二','候饭客','食客','汤碗'],
  ledger:[1,'交引书吏','书吏','请引客','异乡商人','勘合'],
  rest:[-1,'歇脚茶娘','茶坊娘子','歇担客','挑夫','茶'],
  ward:[1,'收箱伙计','店小二','寄箱客','行脚客','房牌'],
  music:[1,'奉茶娘','茶水娘','听曲客','词人','茶'],
  joint:[1,'接件车匠','木匠','换辐车夫','车夫','勘合'],
  weigh:[-1,'报重书吏','书吏','验重货商','富态大叔','勘合'],
  tea:[1,'施茶娘','茶水娘','赶路茶客','赶路青年','茶'],
  porter:[1,'交担脚夫','脚夫','接担人','挑夫','包袱'],
  cloth:[-1,'收线针工','针线娘','交线人','养蚕妇','绢'],
  seal:[1,'交印匠','石匠','取印客','书肆先生','印匣'],
  stove:[1,'卖炊饼人','卖饼人','买饼客','布衣青年','蒸饼'],
  vat:[1,'分酒娘','酒娘','沽酒客','酒坊伙计','汤碗'],
  slips:[1,'代书人','书吏','求书客','老年男子','书卷'],
  room:[1,'引宿伙计','店小二','投宿行客','行脚客','房牌'],
  chest:[-1,'收寄掌柜','货栈掌柜','寄物客','商队护卫','包袱'],
  turn:[-1,'接囊伙计','店小二','寄囊行客','背包旅人','包袱'],
  mark:[1,'立契书吏','书吏','押契客','富商','名帖'],
  cups:[1,'点茶娘','茶坊娘子','转巷茶客','青衫青年','茶'],
  cord:[-1,'交绦绣工','绣娘','选绦客','素衣女子','绢']
}
function counter(l,wing,occupation,look,client,clientLook,item){
  // Keep the wheel yard's loading side and the slanted approach to
  // the seal shop free. Both shops have two serving windows.
  if(l.id==='stone-courts/wheels/ticket'||l.id==='stone-courts/turn/seal')wing=-wing
  // Pledges, baggage and tea are exchanged under cover between the
  // front sill and the end of the work table. Keep the side door clear.
  const sheltered=l.corner&&l.use!=='cord'
  const inset=l.use==='guild'||l.use==='weigh'
  const u=wing*l.pitch,v=sheltered?1.97:l.d/2+(inset?.81:.91)
  const level=sheltered?0:undefined
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{id:address(...registryPoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name})
}

// Room contents determine the grip, wrist height and opening shift.
// Use a bed's foot end and the back of a screened chest or bookcase.
const tasks={
  tags:['点筹书吏','书吏','勘合',1.23,1],
  lock:['验锁管事','管家','勘合',1.16,2],
  bag:['挂囊伙计','店小二','挑钩',1.49,1],
  cases:['验箱掌柜','货栈掌柜','名帖',1.21,2],
  lamp:['整灯匠','灯彩艺人','挑钩',1.52,1],
  drum:['核更筹人','巡城刀手','勘合',1.26,1],
  petition:['核契书吏','书吏','朱笔',1.22,2],
  tea:['调茶娘','茶坊娘子','汤碗',1.18,1],
  seal:['钤印书吏','书吏','朱印',1.22,2],
  loom:['理经织工','绣娘',2,1.43,4],
  bed:['理被人','中年妇人',1,1.02,2],
  go:['拂棋家人','青年男子',1,1.24,2],
  thread:['理线针工','针线娘','丝绷',1.26,4],
  stove:['筛面厨人','厨师','谷筛',1.32,1],
  shelf:['查簿管事','管家','书卷',1.25,2],
  letter:['抄账书吏','书吏','朱笔',1.23,2],
  qin:['读谱乐师','琵琶乐师','书卷',1.22,2],
  basin:['舀水人','朴素妇人','汤碗',1.11,1],
  roll:['检券人','录事','书卷',1.2,2]
}
function bench(l,level){
  const {kind,x}=registryStation(l,level)
  let [occupation,look,item,h,shift]=tasks[kind]
  if(kind==='bed'&&(l.use==='inn'||l.use==='feast'))[occupation,look]=['铺席店伙','店小二']
  if(kind==='thread'&&l.use==='cord')[occupation,look,item]=['裁绦人','裁缝',2]
  // The pool reserves a 2.4 m footprint even across floors. Stagger the
  // three floors around the fixture, away from both flights and the tour.
  let point
  if(level===2){
    point=at(l,x+l.hand*1.49,0,l.hand>0?2:0,level)
  }else if(l.levels===1&&!l.corner){
    const reach=kind==='roll'?1.04:kind==='lamp'?1.09:1.12
    point=at(l,x+reach,0,2,level)
  }else{
    const front=level===1?!['shelf','cases'].includes(kind):
      l.rooms[1]==='shelf'||l.rooms[1]==='cases'
    const gap=kind==='bed'?2.21:l.corner?2.17:l.levels===3?2.04:kind==='loom'?2.01:1.83
    point=at(l,x,front?gap:-gap,front?1:-1,level)
  }
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:item==='挑钩'?0:3,h,seed:id*10+shift,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work})
}
for(const l of stoneCourtsLots){
  if(counters[l.use])counter(l,...counters[l.use])
  for(let i=0;i<l.levels;i++){
    if(!i&&l.levels===1&&!l.corner&&counters[l.use])continue
    bench(l,i)
  }
}

// Work from the side return of the through shop to the parked cart.
// The shared porter cycle sets a load down facing west. At east-facing
// carts use the clear diagonal past the axle, never cross the shafts.
const receiving={wheels:'ticket',east:'guild',lampwick:'ticket',bales:'guild',court:'mark',tea:'water'}
for(const wall of stoneCourtsWalls){
  if(!wall.cart)continue
  const [a,b,c,d]=wall,u=(a+c)/2,v=(b+d)/2
  const key=wall.id.split('/')[1]
  const house=stoneCourtsLots.find(l=>l.id==='stone-courts/'+key+'/'+receiving[key])
  const delivery=wall.side===3
    ?{pick:u-.92,drop:u-2.15,z:v+2.78,stackZ:v+1.98,side:1}
    :{pick:u+2.39,drop:u+2.1,z:v+2.35,stackZ:v+.92,side:-1}
  const {pick,drop,z,stackZ}=delivery,x=(pick+drop)/2,mid=(z+stackZ)/2
  const route=['x',drop,pick,mid,.09,1,.94]
  post(house,{id:address(x,mid),x,z:mid,route,delivery,occupation:'装车脚夫',look:'脚夫',yard:key})
}

// Short approaches stay on grade. A visitor slows at the open window
// using the normal look, horse avoidance and resume clock.
const visitors={
  inn:[-1,'寻宿行客','行脚客','客店'],music:[-1,'候曲书生','赴考书生','茶坊'],
  feast:[-1,'问饭旅人','异乡旅客','腳店'],silk:[1,'访绢人','年轻妇人','綾羅'],
  ledger:[-1,'问引行商','异乡商人','邸店'],rest:[1,'候茶人','清瘦大叔','茶坊'],
  lantern:[1,'赏灯客','富家公子','花絹'],family:[1,'送衣邻妇','提篮女子','花絹'],
  baggage:[-1,'问价旅客','背包旅人','邸店']
}
for(const l of stoneCourtsLots){
  if(!visitors[l.use])continue
  const [wing,occupation,look,trade]=visitors[l.use],v=l.d/2+(l.use==='rest'?.93:1.04)
  const axis=l.side%2?'z':'x',a=at(l,wing*1.86,v,0),b=at(l,wing*(l.w/2-.15),v,0)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,id=address(x,z)
  const route=[axis,Math.min(a[axis],b[axis]),Math.max(a[axis],b[axis]),axis==='x'?z:x,.12,1,.86+.02*(id%8)]
  const target=registryPoint(l,wing*l.pitch,l.d/2-.19)
  post(l,{id,x,z,route,occupation,look,pitches:[[...target,0,trades.indexOf(trade)]]})
}

const early=new Set(['ticket','baggage','guild','weigh','porter','stove','water','inn','feast','tea'])
const late=new Set(['inn','room','feast','music','rest','lantern','lamp','vat','stove'])
function open(row,time,wet,season){
  const {point,work,house:{use}}=row
  if(wet>.2&&!point?.indoor)return false
  if(work&&!onDuty(work,time,wet))return false
  if(row.delivery)return time===1||time===0&&season!=='winter'
  if(time===0)return !row.route&&early.has(use)
  if(time===2)return late.has(use)||season==='summer'&&['tea','cups','water'].includes(use)
  return season!=='winter'||!row.pitches||use!=='family'&&use!=='rest'
}

export function stoneCourtLife(p,low,time,wet,season='autumn'){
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
