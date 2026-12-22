import {printWardLots,printPoint} from '../capital/printWardPlan.js'
import {workPlace} from '../capital/printWardVisits.js'
import {fanPrecinctLots,fanStair} from '../capital/fanPrecinctPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {occupationLook} from './occupationLook.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>30*2**32+addressKey(x,z)
const columns=new Map()
function post(house,row){
  // A missing named model leaves the whole encounter vacant.
  if(!occupationLook({role:row.route?'行人':'摊主'},row)||
    row.trade&&!occupationLook({role:'顾客'},{look:row.clientLook}))return
  const {x,z}=row.point??row,k=Math.floor(x/48)
  if(!columns.has(k))columns.set(k,[])
  columns.get(k).push({house,x,z,...row})
}

// Both plans measure +u along the frontage and +v out through the door.
function at(l,u,v,turn,level){
  const [x,z]=printPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}
function article(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(['书卷','名帖','房牌','汤碗'].includes(item))slot.backstreet=item
  else if(item==='米斗'||item==='绢尺'||item==='花版')slot.fuelDye=item
  else if(item!=='包袱')slot.registry=item
}
function tend(l,level,u,v,turn,occupation,look,item,h,shift=2){
  const point=at(l,u,v,turn,level)
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:item==='挑钩'?0:3,h,seed:id*10+shift,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work})
}
function meet(l,u,v,occupation,look,client,clientLook,item){
  const level=Math.abs(v)<l.d/2?0:undefined
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{id:address(...printPoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name})
}

// Offset from each floor's first fitting. Work at opposite ends of
// a narrow bench on successive floors to clear the stair and its return.
const benches={
  grain:[[1.23,0,2,'选板木工','木匠','花版',1.32]],
  cut:[[0,-1.97,-1,'描版刻工','刻书匠','朱笔',1.18],[0,2.13,1,'检版书贾','书肆先生','花版',1.23]],
  ink:[[0,-2.01,-1,'蘸墨刻工','刻书匠',1,1.39]],
  proof:[[1.22,0,2,'校样书贾','书肆先生','朱笔',1.19]],
  press:[[1.31,0,2,'刷印刻工','刻书匠',1,1.26],[-1.25,0,0,'核印书贾','书肆先生','校样',1.26]],
  fold:[[1.26,0,2,'折页书工','刻书匠','校样',1.22]],
  glue:[[0,-1.47,-1,'熬糊书工','刻书匠','汤碗',1.37,1]],
  trim:[[1.36,0,2,'裁笺娘','卖笺娘',2,1.29]],
  cloth:[[1.22,0,2,'量绢裱工','绣娘','绢尺',1.28]],
  bind:[[0,-1.94,-1,'蝴蝶装书工','刻书匠','校样',1.17],[0,1.86,1,'检帙书贾','书肆先生','书卷',1.24]],
  ties:[[1.37,0,2,'剪帙带针工','针线娘',2,1.38,4]],
  store:[[0,-2.12,-1,'验版刻工','刻书匠','校样',1.29],[0,1.43,1,'记版库吏','书吏','朱笔',1.21]],
  case:[[0,-1.39,-1,'合匣木工','木匠','印匣',1.13]],
  stone:[[1.42,-1.16,-1.88,'拓碑石匠','石匠',1,1.44]],
  mount:[[1.31,0,2,'刷糊裱工','画师',1,1.27],[-1.19,0,0,'检裱画师','画师','书卷',1.22]],
  hang:[[1.18,-1.35,-1.8,'悬拓书工','刻书匠','挑钩',1.5,4]],
  wash:[[0,-1.48,-1,'洗刷刻工','刻书匠',1,1.05,1]],
  folio:[[0,-1.97,-1,'钤帖书贾','书肆先生','朱印',1.23],[0,1.44,1,'点帖书生','赴考书生','名帖',1.2]],
  inn:[[0,-1.89,-1,'验客帖管事','管家','名帖',1.3,1],[0,1.92,1,'理床店伙','店小二',1,1.02],
    [-1.48,0,0,'挑廊点茶娘','茶坊娘子','汤碗',1.16]],
  key:[[0,-1.4,-1,'点钥店伙','店小二','房牌',1.12,1]],
  tea:[[-.4,-1.53,-1,'煎茶娘','茶坊娘子','汤碗',1.29,1]],
  bag:[[1.47,0,2,'理囊店伙','店小二','名帖',1.12]],
  dry:[[1.16,0,2,'晾纸娘','卖笺娘','挑钩',1.55,4]],
  packs:[[1.46,0,2,'裹书伙计','书肆先生',2,1.34]],
  rest:[[-.36,-1.54,-1,'拂座茶娘','茶水娘',1,1.03,1]],
  register:[[0,-1.9,-1,'录名书吏','书吏','朱笔',1.21],[0,1.95,1,'铺床店伙','店小二',1,1.02]],
  lodge:[[0,-2.32,-1,'理履店伙','店小二',1,1.21],[0,1.98,1,'收被店伙','店小二',1,1.08]],
  bath:[[0,-1.48,-1,'汲水店伙','店小二','汤碗',1.11,1]],
  bed:[[0,-1.94,-1,'整席店伙','店小二',1,1.04]],
  gate:[[0,-1.83,-1,'点席管事','管家','勘合',1.29,1],[0,1.86,1,'奉茶僧','青年僧人','汤碗',1.13]],
  quilt:[[0,-2.14,-1,'晒被人','洗衣妇','挑钩',1.54,4]],
  quiet:[[0,-2.13,-1,'拣书僧','青年僧人','书卷',1.27],[0,1.94,1,'校读老儒','老儒生','朱笔',1.18]]
}

const counters={
  grain:[3.52,'交板木工','木匠','选版刻工','刻书匠','勘合'],
  cut:[2.38,'交版刻工','刻书匠','取样书贾','书肆先生','校样'],
  proof:[-3.44,'发样书贾','书肆先生','领样书生','赴考书生','校样'],
  press:[4.47,'售印本书贾','书肆先生','访书客','老儒生','书卷'],
  fold:[-2.81,'交页书工','刻书匠','收页书贾','书肆先生','校样'],
  glue:[4.85,'分糊书工','刻书匠','取糊画师','画师','汤碗'],
  trim:[3.06,'卖笺娘','卖笺娘','购笺人','词人','名帖'],
  cloth:[3.96,'交绢绣工','绣娘','领绢画师','画师','绢'],
  bind:[-2.61,'售帙书贾','书肆先生','取经行僧','行脚僧','书卷'],
  ties:[4.66,'售带针工','针线娘','挑带客','素衣女子','绢'],
  store:[2.66,'借版书贾','书肆先生','领版刻工','刻书匠','花版'],
  stone:[2.49,'交拓石匠','石匠','取拓书生','赴考书生','校样'],
  mount:[3.21,'交裱画师','画师','领画客','富家公子','书卷'],
  folio:[3.11,'售帖书贾','书肆先生','择帖客','青衫青年','名帖'],
  inn:[-5.67,'迎客伙计','店小二','投宿行商','异乡商人','房牌'],
  key:[-2.79,'交牌伙计','店小二','取牌客','背包旅人','房牌'],
  tea:[2.28,'迎客茶娘','茶水娘','过桥茶客','异乡旅客','茶'],
  bag:[-3.31,'寄囊管事','管家','寄囊客','行脚客','包袱'],
  dry:[3.88,'售纸娘','卖笺娘','验纸画师','画师','校样'],
  packs:[3.43,'交书伙计','书肆先生','接书脚夫','脚夫','包袱'],
  rest:[2.32,'歇脚茶娘','茶坊娘子','候茶僧','行脚僧','茶'],
  register:[2.28,'接帖伙计','店小二','留宿客','异乡旅客','名帖'],
  lodge:[-2.26,'引宿店伙','店小二','归店行客','行脚客','房牌'],
  gate:[2.58,'迎客僧','青年僧人','投宿旅僧','行脚僧','名帖']
}
for(const l of printWardLots){
  for(const [level,[du,dv,...role]] of benches[l.key].entries()){
    const {x,z}=workPlace(l,level)
    tend(l,level,x+du,z+dv,...role)
  }
  if(counters[l.key]){
    const [u,...roles]=counters[l.key]
    meet(l,u,l.d/2+(l.key==='cloth'?.78:.94),...roles)
  }
}

// At Tianqing the covered walks are themselves tour aisles. Meet people
// outside their rails, and keep the inner stairs clear on both storeys.
const temple=use=>fanPrecinctLots.find(l=>l.use===use)
meet(temple('shade'),2.64,2.63,'施水僧','青年僧人','歇脚香客','老年男子','汤碗')
meet(temple('gate'),-2.78,3.19,'接引僧','行脚僧','进香客','老年妇人','名帖')
tend(temple('guest'),0,2.68,-1.36,-1,'知客僧','老僧','名帖',1.21)
meet(temple('guest'),-2.76,.84,'待客僧','青年僧人','问斋旅人','背包旅人','茶')
meet(temple('walk'),-5.1,2.64,'赠拓僧','老僧','寻碑书生','赴考书生','校样')
tend(temple('pool'),0,-1.58,-.23,1,'净手僧','青年僧人','汤碗',1.14)
tend(temple('north'),0,-2.56,1.28,1,'检香僧','青年僧人','印匣',1.26)
meet(temple('north'),4.24,3.18,'发斋筹僧','老僧','候斋香客','朴素妇人','勘合')
tend(temple('bind'),0,2.8,1.53,1,'补帙针工','针线娘',2,1.23)
meet(temple('bind'),-3.01,.59,'收经僧','青年僧人','送修僧','行脚僧','书卷')
tend(temple('library'),0,5.07,2.13,1,'掌藏僧','老僧','书卷',1.29)
tend(temple('library'),1,-4.97,1.84,1,'查经僧','青年僧人','校样',1.27)
tend(temple('flowers'),0,2.41,-1.29,-1,'剪供花人','花贩',2,1.36)
tend(temple('drum'),0,-2.64,1.29,1,'上香僧','老僧','印匣',1.26)
meet(temple('broth'),2.71,2.69,'施粥僧','青年僧人','领粥客','老年男子','汤碗')
tend(temple('dining'),0,-2.78,-2.74,-1,'收钵僧','青年僧人','汤碗',1.1)
tend(temple('rice'),0,2.68,-1.39,-1,'量米僧','青年僧人','米斗',1.38)
tend(temple('rest'),0,1.59,-.41,1,'候斋行僧','行脚僧','书卷',1.22)

// Use the rear apron where the kerb leaves too little room to yield. Visitors on either axis
// turn to inspect the display, yield to riders and resume their visit.
function trip(l,a,b,gap,occupation,look,item){
  const side=Math.sign(gap),v=side*l.d/2+gap,axis=l.side%2?'z':'x'
  const A=at(l,a,v,0),B=at(l,b,v,0)
  const x=(A.x+B.x)/2,z=(A.z+B.z)/2,id=address(x,z)
  const route=[axis,Math.min(A[axis],B[axis]),Math.max(A[axis],B[axis]),axis==='x'?z:x,.12,1,.89+.02*(id%7)]
  const trade=trades.indexOf(item)
  if(trade>=0){
    const target=printPoint(l,(a+b)/2,v-side*1.39)
    post(l,{id,x,z,route,occupation,look,pitches:[[...target,0,trade]]})
  }else{
    const delivery={pick:route[2],drop:route[1],z,stackZ:z,side:l.side?-side:side}
    article(delivery,item)
    post(l,{id,x,z,route,delivery,occupation,look})
  }
}
trip(temple('air'),-4.66,3.92,1.07,'巡经僧','行脚僧','書畫')
trip(temple('library'),1.98,5.71,1.04,'求经书生','赴考书生','書畫')
trip(temple('north'),-5.36,-2.06,.91,'送斋签僧','行脚僧','名帖')
for(const l of printWardLots){
  switch(l.key){
    case 'proof':trip(l,2.07,6.44,1.01,'看样刻工','刻书匠','紙畫');break
    case 'press':trip(l,-4.82,-2.07,.99,'送印本伙计','书肆先生','书卷');break
    case 'glue':trip(l,-4.87,-2.07,1.05,'候糊画师','画师','筆墨');break
    case 'cloth':trip(l,-4.74,-2.11,-1.02,'送裱绢人','绣娘','绢');break
    case 'ties':trip(l,-4.94,-2.11,-1.02,'送帙带人','针线娘','包袱');break
    case 'inn':trip(l,2.11,6.28,1.06,'问宿行客','行脚客','客店');break
    case 'bag':trip(l,2.04,4.63,1.08,'候包旅人','背包旅人','客店');break
    case 'dry':trip(l,-4.62,-2.05,1.05,'选纸书生','赴考书生','紙畫');break
    case 'packs':trip(l,-4.59,-2.01,1.09,'查包书贾','书肆先生','書畫');break
  }
}

const early=new Set(['grain','glue','key','tea','inn','register','bath','gate','pool','shade','guest','north','rice','broth','dining'])
const late=new Set(['inn','key','bag','register','lodge','bed','bath','gate','quiet','guest','library','drum'])
const drying=new Set(['hang','dry','quilt','air'])
function open(row,time,wet,season){
  const {point,work,house}=row,key=house.use
  if(wet>.2&&!point?.indoor||work&&!onDuty(work,time,wet))return false
  if(drying.has(key)&&(wet>.2||season==='winter'))return false
  if(time===0)return early.has(key)&&!row.pitches
  if(time===2)return late.has(key)||season==='summer'&&(key==='tea'||key==='shade')
  return true
}

export function printLife(p,low,time,wet,season='autumn'){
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
        const deck=house.deck?.[point.level]??(point.level?fanStair.deck:.16)
        point.floorY=datum(house.x,house.z)+deck
        if(row.guest)row.guest.floorY=point.floorY
      }
      rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
