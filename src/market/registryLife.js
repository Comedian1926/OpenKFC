import {registryWardLots,registryPoint,registryStation} from '../capital/registryWardPlan.js'
import {fruitHamletLots} from '../capital/fruitHamletPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const columns=new Map()
const address=(x,z)=>18*2**32+addressKey(x,z)
function post(house,row){
  const {x,z}=row.point??row,key=Math.floor(x/48)
  if(!columns.has(key))columns.set(key,[])
  columns.get(key).push({house,x,z,...row})
}
function at(l,u,v,turn){
  const [x,z]=registryPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:Math.abs(v)<l.d/2&&Math.abs(u)<l.w/2}
}
function article(slot,item){
  if(item==='书卷'||item==='名帖'||item==='汤碗'||item==='蒸饼')slot.backstreet=item
  else if(item==='绢')slot.silk='silk'
  else slot.registry=item
}
function exchange(l,u,v,occupation,client,item){
  const point=at(l,u-.69,v,0),guest=at(l,u+.69,v,2)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{point,guest,id:address(...registryPoint(l,u,v)),occupation,client,trade:item==='茶'?'茶坊':l.name})
}
function workAt(l,point,occupation,tool,h,shift,season){
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof tool==='number'?tool:3,h,seed:id*10+shift,sign:1}
  if(typeof tool==='string')article(work,tool)
  post(l,{id,point,occupation,work,season})
  return work
}

// Occupy the side of the portal that faces the actual service opening.
// The narrowest houses cannot seat a clerk between desk and tour aisle.
const service={
  pass:[-1,'收牒门吏','投牒人','名帖'],check:[1,'验符门吏','持符来使','勘合'],
  scribe:[1,'代书人','求状人','名帖'],bowl:[-1,'茶汤铺主','买茶客','茶'],
  polish:[1,'交印石匠','取印人','印匣'],stitch:[-1,'收帙人','送帙书客','书卷'],
  kitchen:[1,'分粥厨人','取粥家人','汤碗'],cloth:[1,'量衣人','送布客','绢'],
  box:[-1,'售匣木工','取匣书生','印匣'],oil:[1,'点油库吏','领油更夫','勘合'],
  lunch:[1,'供饭厨人','取饭小吏','蒸饼'],port:[1,'收卷吏','还卷书生','书卷'],
  tea:[-1,'分茶人','候茶客','茶'],key:[1,'点交库吏','取钥人','勘合'],
  trade:[-1,'收纸料人','交纸商','名帖'],store:[-1,'发墨库吏','领墨人','印匣'],
  scribeLoft:[-1,'收押书吏','具结人','名帖'],bag:[1,'缝囊匠','取囊人','绢'],
  meal:[1,'掌厨人','领饭差役','蒸饼'],wait:[1,'引见门子','候事人','名帖'],
  chest:[-1,'管钥人','交钥家人','勘合'],shoe:[1,'收履家人','赴宴客','勘合'],
  music:[1,'授谱琴师','学琴人','书卷'],board:[-1,'授棋先生','学棋人','书卷'],
  mould:[1,'检纸匠','看样纸商','名帖'],paste:[1,'交糊匠','领糊裱工','勘合'],
  glue:[1,'熬胶匠','取胶人','勘合'],water:[-1,'递水人','汲水脚夫','汤碗'],
  wash:[1,'还砚人','取砚书生','印匣'],ward:[1,'交更人','接更人','勘合'],
  bow:[-1,'迎客家人','来宾','名帖'],stay:[1,'门楼主人','留宿客','名帖']
}
// [role, stroke or attachment, wrist height, shift]. Keep the books and
// seals in the hand above the near edge, clear of the stacked copies.
const benches={
  index:['检目吏','勘合',1.21,1],law:['查律书吏','书卷',1.23,2],
  seal:['守印吏','朱印',1.17,2],record:['核牒吏','朱笔',1.23,1],
  dorm:['验钥舍人','勘合',1.16,4],ink:['拂墨库人',1,1.16,5],
  books:['检书人','书卷',1.27,2],survey:['绘图书手','朱笔',1.25,6],
  clerk:['勾稽吏','勘合',1.18,1],copy:['校书人','朱笔',1.21,2],
  shade:['晾纸作手',0,1.52,4],proof:['校纸人','书卷',1.18,6],
  dry:['曝帖人',0,1.58,5],frame:['刷糊裱工',1,1.21,2],
  press:['理纸作手','名帖',1.22,5],hear:['签验吏','朱印',1.18,1],
  fibre:['剪麻作手',2,1.2,4],case:['点卷吏','书卷',1.22,2],
  roll:['整匣库人',1,1.13,3],bell:['核更筹人','勘合',1.26,1],
  lamp:['挑灯人',0,1.51,4],post:['挂书囊人',0,1.49,3],
  judgement:['录事书吏','朱笔',1.22,6],audit:['过簿吏','朱印',1.21,2],
  court:['读状人','书卷',1.26,6],guest:['调茶家人','汤碗',1.08,1],
  banquet:['斟茶家人','汤碗',1.12,2],reside:['读谱家人','书卷',1.26,4],
  silk:['经帙织工',2,1.6,6],work:['验印本匠人','书卷',1.16,2],
  loom:['理经织工',2,1.6,2],rest:['煎茶小吏','汤碗',1.14,4],
  read:['阅卷书生','书卷',1.22,2],poem:['读谱琴客','书卷',1.29,4],
  rack:['晾书斋役',0,1.55,5],room:['分汤家人','汤碗',1.07,3],
  walk:['修枝园丁',2,1.28,4],study:['抄谱书生','朱笔',1.24,2],
  tune:['读谱琴师','书卷',1.18,6],pavilion:['理盆园丁',2,1.16,5],
  reed:['剪竹园丁',2,1.42,4],bind:['剪线装订工',2,1.28,1],
  archive:['检签库吏','勘合',1.23,2],chart:['绘舆书手','朱笔',1.21,1],
  atlas:['校图书吏','书卷',1.25,2],draw:['描图书手','朱笔',1.22,5],
  family:['奉茶家人','汤碗',1.1,1],aunt:['缀帙家人',2,1.28,3],
  horse:['挂邮囊人',0,1.51,1],sentry:['整灯更夫',0,1.58,2],
  master:['读谱主人','书卷',1.26,4],hall:['听事录吏','朱笔',1.23,6],
  terrace:['修景园丁',2,1.39,4]
}
// Split the transaction from the desk on the other side of the hall.
const lessons={
  record:['递牒书吏','接牒人','名帖'],judgement:['交判书吏','听判人','名帖'],
  hall:['宣读书吏','受牒人','书卷'],read:['授书先生','问学书生','书卷'],
  archive:['发卷吏','取卷人','勘合'],atlas:['授图人','领图书手','书卷'],
  banquet:['宴厅主人','赴宴客','茶'],dry:['交帖人','取帖客','名帖']
}
for(const l of registryWardLots){
  const {use,hand}=l
  if(service[use]){
    const [wing,...roles]=service[use]
    exchange(l,wing*l.pitch,l.d/2+.88,...roles)
  }else{
    const {x,z,kind}=registryStation(l,0)
    const [role,tool,h,shift]=benches[use]
    const reach=tool===0?1.09:kind==='bonsai'?1.28:kind==='cases'?1.32:use==='frame'?1.51:1.43
    // The cases have a second screen behind them. Work on the near
    // chest. At the little gate, approach the pot from the rear opening.
    const point=use==='reed'?at(l,x,-1.47,-1):at(l,x+hand*reach,kind==='cases'?-z:z,hand>0?2:0)
    const work=workAt(l,point,role,tool,h,shift)
    if(tool===0)work.registry='挑钩'
  }
  if(lessons[use])exchange(l,hand*1.26*l.pitch,l.d/2+.92,...lessons[use])
}

// Fixed deliveries use the existing east-to-west load cycle. On north-
// south frontages keep a free hand to inspect the display and dodge horses.
function trip(l,wing,start,end,occupation,item,trade='書畫'){
  // These galleries have an outer bypass. Keep the extra 10 cm for
  // the horse dodge between it and the .24 m edge of the plinth.
  const tight=l.use==='archive'||l.use==='silk'||l.use==='family'
  const v=l.d/2+(tight?.855:1.04),a=at(l,wing*start,v,0),b=at(l,wing*end,v,0)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,id=address(x,z),axis=l.side%2?'z':'x'
  const lo=Math.min(a[axis],b[axis]),hi=Math.max(a[axis],b[axis])
  const route=[axis,lo,hi,axis==='x'?z:x,tight?.065:.16,1,.87+.015*(id%12)]
  if(item){
    const delivery={pick:hi,drop:lo,z,stackZ:z,side:l.side===2?-1:1}
    article(delivery,item)
    post(l,{id,route,delivery,x,z,occupation})
  }else{
    const target=registryPoint(l,wing*(end-.65),l.d/2-.16)
    post(l,{id,route,x,z,occupation,pitches:[[...target,0,trades.indexOf(trade)]]})
  }
}
for(const l of registryWardLots){
  if(l.use==='judgement'||l.use==='record'||l.use==='hall')trip(l,-1,2.21,l.w/2-.45,'递状差人',l.side%2?null:'名帖')
  if(l.use==='archive'||l.use==='atlas')trip(l,-l.hand,2.24,5.78,'送卷书吏',l.side%2?null:'书卷')
  if(l.use==='law'||l.use==='case'||l.use==='survey')trip(l,1,2.28,4.52,'检卷书生')
  if(l.use==='family'||l.use==='silk')trip(l,l.use==='family'?1:-1,2.27,4.26,'送帙家人',l.side%2?null:'绢')
}

for(const l of fruitHamletLots){
  const tend=(u,v,turn,...details)=>workAt(l,at(l,u,v,turn),...details)
  switch(l.use){
    case 'hall':
      tend(1.72,0,0,'果户沏茶人','汤碗',1.12,1)
      exchange(l,-3.53,2.72,'发筹果户','领筹脚夫','勘合')
      break
    case 'mill':
      // The peg projects from the stone towards (+1.18,+1.2).
      tend(-2.2,1.54,1,'推磨谷工','磨拐',1.36,1)
      tend(1.57,-.7,0,'筛谷人','谷筛',1.13,3)
      break
    case 'rack':
      tend(3.57,1.84,1,'翻晒果干人','竹耙',1.26,5)
      tend(-3.57,-1.57,-1,'挂柿果农',0,1.59,4,'autumn')
      break
    case 'store':
      tend(3.19,1.39,1,'验货仓人','勘合',1.22,1)
      exchange(l,-3.73,4.95,'收果仓人','交果脚夫','果筐')
      if(!(l.side%2))trip(l,1,2.8,5.96,'运果脚夫','果筐')
      break
    case 'cart':
      tend(-1.91,-.82,2,'检车匠',1,1.34,2)
      break
    case 'shade':
      exchange(l,-3.8,1.43,'歇脚茶主','歇脚果农','茶')
      break
  }
}

// Surveyed fruiting spurs, not the trunk centres. Hold the pole 85 cm
// outboard. Avoid building the whole plantation in the resident scheduler.
// [plot/tree, fruit, foot XZ, fruit XZ, height above the worker's ground]
const spurs=[
  ['shed/3/7','李',3703.211,1410.048,3703.622,1410.792,2.295],
  ['bend/0/8','桃',3758.384,1407.812,3759.228,1407.909,1.866],
  ['west/2/5','柿',3789.732,1425.764,3789.376,1426.536,2.209],
  ['barrow/4/4','桃',3822.537,1451.49,3823.074,1452.149,1.825],
  ['west-yard/3894/1458','李',3891.836,1457.106,3892.622,1457.43,1.837],
  ['west-yard/3955/1460','李',3955.784,1458.456,3955.399,1459.214,2.13],
  ['cart/3976/1485','柿',3974.386,1485.55,3975.19,1485.276,1.894],
  ['bower/4003/1487','桃',4001.308,1485.49,4001.943,1486.056,1.873],
  ['rack-back/4016/1477','李',4017.721,1477.281,4016.882,1477.144,1.903],
  ['terrace/1/3','桃',4027.666,1518.063,4028.459,1517.757,1.903],
  ['shade/4/5','李',4033.762,1506.31,4033.264,1505.622,1.829],
  ['grinding/4054/1522','柿',4052.924,1523.184,4053.496,1522.555,1.882],
  ['crook/4085/1534','李',4086.543,1534.923,4085.813,1534.486,1.9],
  ['north/1/4','柿',4130.523,1498.802,4129.99,1498.14,1.875],
  ['upper/0/4','桃',4150.403,1470.125,4150.354,1470.974,1.835],
  ['hall/4158/1555','桃',4159.825,1555.842,4159.053,1555.486,1.847],
  ['hall/4188/1528','桃',4188.283,1526.175,4188.153,1527.015,1.944],
  ['tail/3/9','李',4199.675,1555.52,4199.068,1556.114,2.319]
]
for(const [tree,fruit,x,z,a,b,h] of spurs){
  const house=fruitHamletLots.reduce((best,l)=>Math.hypot(l.x-x,l.z-z)<Math.hypot(best.x-x,best.z-z)?l:best)
  const point={x,z,yaw:Math.atan2(z-b,a-x)}
  const work=workAt(house,point,fruit==='柿'?'收柿果农':'采'+fruit+'果农','采'+fruit+'兜',1.43,2,fruit==='柿'?'autumn':'summer')
  Object.assign(work,{id:0,tree:'fruit-grove/'+tree,spur:[a,b,h]})
}

const early=new Set(['post','kitchen','lunch','lamp','ward','water','horse','bell','hall','mill','cart','store'])
const late=new Set(['guest','sentry','lamp','ward','rest','stay','tea','bowl','banquet','family','hall','mill'])
const drying=new Set(['rack','dry','shade'])
function open(row,time,wet,season){
  const {house:{use},work,point}=row
  if(row.season&&row.season!==season)return false
  // The nearest home is only a residence. Its trade hours do not
  // determine how long a picker stays on a distant slope.
  if(work?.tree)return wet<=.2&&time!==2&&onDuty(work,time,wet)
  if(wet>.2&&(!point?.indoor||drying.has(use)))return false
  if(season==='winter'&&(drying.has(use)||use==='walk'||use==='reed'||use==='pavilion'))return false
  if(work&&!onDuty(work,time,wet))return false
  if(time===0)return early.has(use)
  if(time===2)return late.has(use)||season==='summer'&&use==='shade'||season==='autumn'&&(use==='store'||use==='rack')
  return true
}

export function registryLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=columns.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d>range*range||!open(row,time,wet,season))continue
      const {house,point,guest}=row
      if(point?.indoor&&point.floorY===undefined){
        point.floorY=datum(house.x,house.z)+house.deck[0]
        if(guest)guest.floorY=point.floorY
      }
      rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
