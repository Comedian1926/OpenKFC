import {pagodaQuarterLots,quarterPoint} from '../capital/pagodaQuarterPlan.js'
import {station} from '../capital/pagodaQuarterVisits.js'
import {pagodaCourtLots} from '../capital/pagodaCourtPlan.js'
import {precinctLots} from '../capital/precinctPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>23*2**32+addressKey(x,z)
const columns=new Map()
function post(house,row){
  const {x,z}=row.point??row,key=Math.floor(x/48)
  if(!columns.has(key))columns.set(key,[])
  columns.get(key).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=quarterPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}

// Use the resident's existing grip and exchange clock. The plain load
// is the corded bundle. Tea belongs to the guest's two-handed sip.
function article(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(item==='丝绷')slot.silk='reel'
  else if(['书卷','名帖','蒸饼','汤碗','房牌'].includes(item))slot.backstreet=item
  else if(['榨槌','饼铲','米斗','染杓','绢尺','色样册','胡饼盘'].includes(item))slot.fuelDye=item
  else if(item!=='包袱')slot.registry=item
}
function meet(l,u,v,occupation,look,client,clientLook,item){
  const level=Math.abs(v)<l.d/2?0:undefined
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{id:address(...quarterPoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name})
}
function tend(l,level,u,v,turn,occupation,look,item,h,shift){
  const point=at(l,u,v,turn,level)
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:item==='挑钩'?0:3,h,seed:id*10+shift,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,work,occupation,look})
}

// Work from the end of a rack in a narrow through house. In lofts
// alternate ends by floor so both addresses clear the shared stair well.
// [along, depth, quarter turn] relative to the room's first fitting.
const benches={
  chime:[[1.6,-.65,2,'拂编钟僧','青年僧人',1,1.29,1],[-1.17,.32,0,'检经僧','老僧','书卷',1.26,2],
    [1.12,2.24,1,'敲钟僧','青年僧人','榨槌',1.29,1]],
  canon:[[0,-1.83,-1,'校经书贾','书肆先生','朱笔',1.18,2]],
  cord:[[-.51,-2.1,-.55,'剪绳针工','针线娘',2,1.33,2]],
  vow:[[1.41,0,2,'代写愿文人','赴考书生','朱笔',1.19,2]],
  reed:[[0,-1.18,-1,'编篓人','竹编匠',3,1.09,4]],
  rinse:[[0,-1.39,-1,'净钵僧','青年僧人','汤碗',1.08,1]],
  release:[[0,-1.41,-1,'换水僧','青年僧人','汤碗',1.33,1],[0,2.09,1,'理网人','短褐青年','挑钩',1.42,4]],
  creel:[[0,2.35,1,'补网人','竹编匠',3,1.32,2]],
  lotus:[[0,-2.12,-1,'修莲花人','花贩',2,1.29,2]],
  float:[[0,2.09,1,'装莲舟人','灯彩艺人',3,1.12,4]],
  scent:[[1.38,0,2,'检香人','香囊贩','印匣',1.26,2]],
  token:[[0,-1.91,-1,'点香筹僧','青年僧人','勘合',1.23,1]],
  rope:[[-.54,-1.9,-.47,'理幡人','绣娘','挑钩',1.46,4]],
  oil:[[0,-1.23,-1,'添油僧','青年僧人','汤碗',1.34,1]],
  sandal:[[0,1.2,1,'筛檀屑人','药铺伙计','谷筛',1.19,2]],
  pouch:[[1.42,-.59,2,'绷囊绣工','绣娘','丝绷',1.23,4],[-1.34,0,0,'剪结针工','针线娘',2,1.28,2]],
  alms:[[1.37,0,2,'验斋签僧','青年僧人','勘合',1.17,1]],
  meal:[[1.34,0,2,'分羹厨人','厨师','汤碗',1.15,1]],
  pot:[[0,-1.47,-1,'掌釜厨人','厨师','汤碗',1.34,1],[0,1.75,1,'量米人','短褐青年','米斗',1.18,2]],
  salt:[[0,-1.44,-1,'调盐厨人','厨师','汤碗',1.29,2]],
  gruel:[[0,1.44,1,'施粥僧','青年僧人','汤碗',1.34,1]],
  slice:[[0,-2.09,-1,'剪菜人','农妇',2,1.07,1]],
  steam:[[0,1.43,1,'出笼饼师','卖饼人','胡饼盘',1.34,1]],
  herb:[[0,1.43,1,'择菜人','农妇',2,1.03,1]],
  tofu:[[0,-1.45,-1,'添豆磨工','短褐青年','米斗',1.22,1]],
  lamp:[[0,-1.97,-1,'剪烛匠','灯彩艺人',2,1.35,2]],
  key:[[0,1.4,1,'验箱人','货栈掌柜','名帖',1.13,2],[0,-1.83,-1,'登簿书吏','书吏','朱笔',1.21,2]],
  mat:[[0,-1.94,-1,'扫席店伙','店小二',1,1.01,1]],
  pillow:[[0,-1.87,-1,'点茶娘','茶坊娘子','汤碗',1.11,2],[0,1.98,1,'理枕店伙','店小二',1,1.04,1]],
  bath:[[0,1.46,1,'汲水人','朴素妇人','汤碗',1.06,1]],
  quilt:[[0,1.84,1,'量被裁缝','裁缝','绢尺',1.21,2],[0,-1.94,-1,'缉被绣工','绣娘',2,1.08,4]],
  dry:[[1.23,0,2,'晾衣人','洗衣妇','挑钩',1.51,2]],
  host:[[1.56,0,2,'知客僧','老僧','书卷',1.21,1],[0,1.88,1,'奉茶僧','青年僧人','汤碗',1.11,2]],
  sleep:[[1.5,0,2,'拂床人','中年妇人',1,1.01,1]],
  still:[[0,-2.1,-1,'阅藏僧','老僧','书卷',1.27,2],[0,1.48,1,'检香僧','青年僧人','印匣',1.26,1]],
  settle:[[0,1.73,1,'查席筹人','店小二','勘合',1.23,1],[0,-1.96,-1,'理席人','朴素妇人',1,1.02,2]],
  stove:[[1.78,0,2,'翻饼师','卖饼人','饼铲',1.34,1]],
  gift:[[0,1.82,1,'检礼匣人','管家','名帖',1.16,2]],
  rest:[[0,1.43,1,'点箱管事','管家','勘合',1.18,1],[0,-1.98,-1,'铺床店伙','店小二',1,1.01,2]]
}

// Bay centre, keeper and customer. Set the small single-door shops'
// exchanges beside the corner post, never on the centre of the sill.
const stalls={
  seal:[2.36,'授印僧','老僧','请印书生','赴考书生','印匣'],
  canon:[-2.27,'授经书贾','书肆先生','受经僧','行脚僧','书卷'],
  paper:[-2.54,'卖笺娘','卖笺娘','购笺人','词人','名帖'],
  cord:[2.41,'售绦绣工','绣娘','系愿香客','素衣女子','绢'],
  sandals:[-2.24,'寄履伙计','店小二','换履旅客','背包旅人','房牌'],
  vow:[5.83,'收愿文僧','老僧','还愿香客','老年妇人','书卷'],
  rinse:[2.26,'奉净水僧','青年僧人','净手客','老年男子','汤碗'],
  lotus:[2.5,'售莲娘','采莲女','领花人','提篮女子','绢'],
  scent:[-3.09,'卖香人','香囊贩','选香客','商人妻','印匣'],
  token:[2.28,'发筹僧','行脚僧','领筹香客','年轻妇人','勘合'],
  rope:[-2.43,'交幡绣工','绣娘','领幡僧','青年僧人','绢'],
  pouch:[3.23,'售囊人','香囊贩','挑绣样客','富家小姐','色样册'],
  leaf:[-2.32,'售粽叶人','农妇','选叶人','卖糕点娘','包袱'],
  tea:[2.31,'施茶娘','茶水娘','候渡茶客','行脚客','茶'],
  alms:[3.54,'分签僧','青年僧人','求斋客','行脚客','勘合'],
  pot:[3.5,'施饭僧','行脚僧','领饭香客','布衣青年','汤碗'],
  salt:[2.44,'交盐铺伙','青年男子','领盐厨人','厨师','包袱'],
  gruel:[-2.25,'分粥厨人','厨师','候粥旅客','背包旅人','汤碗'],
  steam:[2.29,'分饼人','卖饼人','领饼人','老年男子','蒸饼'],
  herb:[-2.28,'送菜农户','农夫','收菜人','买菜妇人','包袱'],
  tofu:[-2.26,'卖豆花人','朴素妇人','尝豆花客','食客','汤碗'],
  lamp:[3.38,'售烛人','灯彩艺人','买烛香客','中年妇人','包袱'],
  key:[-3.05,'寄包伙计','店小二','寄包客','背包旅人','房牌'],
  pillow:[3.14,'迎客伙计','店小二','投宿旅客','异乡旅客','房牌'],
  quilt:[-2.95,'接被针工','针线娘','送被人','中年妇人','绢'],
  host:[-5.29,'接帖僧','青年僧人','投帖旅僧','行脚僧','名帖'],
  settle:[-4.86,'赁席伙计','店小二','租席客','赶路青年','勘合'],
  stove:[-4.59,'卖素饼人','卖饼人','买饼旅客','行脚客','蒸饼']
}
for(const l of pagodaQuarterLots){
  const {key}=l
  for(const [level,[du,dv,...job]] of (benches[key]??[]).entries()){
    const {x,z}=station(l,level)
    tend(l,level,x+du,z+dv,...job)
  }
  if(stalls[key]){
    const [u,...roles]=stalls[key]
    meet(l,u,l.d/2+.93,...roles)
  }
  if(key==='meal'){
    meet(l,4.47,.12,'供斋僧','青年僧人','受斋僧','行脚僧','汤碗')
    tend(l,0,8.82,.26,0,'分茶娘','茶水娘','汤碗',1.13,2)
  }
}

// The old east court already has festival stalls and passing pilgrims.
// Staff the inner fittings, leaving the exterior flower and lamp queues intact.
for(const l of pagodaCourtLots){
  switch(l.key){
    case 'water':tend(l,0,-2.1,-.33,1,'净手僧','青年僧人','汤碗',1.18,1);break
    case 'vow':tend(l,0,3.36,-2.32,-1,'护灯僧','青年僧人','挑钩',1.51,1);break
    case 'lotus':tend(l,0,2.7,2.09,1,'整灯匠','灯彩艺人',2,1.55,2);break
    case 'flowers':tend(l,0,-2.42,-1.3,1.53,'修枝花贩','花贩',2,1.32,2);break
    case 'sew':tend(l,0,3.78,-.94,-1,'缝幡针工','针线娘','丝绷',1.21,4);break
    case 'air':tend(l,0,2.95,2.1,-1,'展绢人','染坊女工','绢',1.24,4);break
    case 'dye':tend(l,0,-2.4,.03,1,'调染工','染坊女工','染杓',1.16,2);break
    case 'rest':meet(l,3.27,l.d/2+.76,'奉茶娘','茶坊娘子','歇脚旅僧','行脚僧','茶');break
  }
}
const west=key=>precinctLots.find(l=>l.id==='kaibao-'+key)
tend(west('sutra'),0,-4.95,1.06,1,'抄经人','赴考书生','朱笔',1.18,2)
meet(west('sutra'),4.92,1.19,'传经僧','老僧','问经书生','赴考书生','书卷')
tend(west('host'),0,2.2,1.07,1,'煎茶人','茶坊娘子','汤碗',1.15,1)
tend(west('light'),0,-2.2,1.07,1,'点灯僧','青年僧人','挑钩',1.47,1)
meet(west('gate'),3.86,2.65,'迎香僧','行脚僧','进香客','朴素妇人','名帖')
tend(west('bell'),0,2.29,-1.03,2.2,'读钟铭僧','老僧','书卷',1.22,1)
meet(west('chapter'),-4.18,1.14,'讲经僧','老僧','听讲人','青衫青年','书卷')

// The carrying cycle turns west to unload. Along a north-south street
// use the visitor's own look, yield and resume clock instead.
function trip(l,a,b,gap,occupation,look,item){
  const v=Math.sign(gap)*l.d/2+gap
  const A=at(l,a,v,0),B=at(l,b,v,0),axis=l.side%2?'z':'x'
  const x=(A.x+B.x)/2,z=(A.z+B.z)/2,id=address(x,z)
  const route=[axis,Math.min(A[axis],B[axis]),Math.max(A[axis],B[axis]),axis==='x'?z:x,.12,1,.89+.02*(id%7)]
  if(axis==='x'&&!trades.includes(item)){
    const delivery={pick:route[2],drop:route[1],z,stackZ:z,side:Math.sign(gap)*(l.side?-1:1)}
    article(delivery,item)
    post(l,{id,x,z,route,delivery,occupation,look})
  }else{
    const target=quarterPoint(l,(a+b)/2,v-Math.sign(gap)*1.39)
    post(l,{id,x,z,route,occupation,look,pitches:[[...target,0,trades.indexOf(item)]]})
  }
}
trip(west('sutra'),-7.87,-2.32,1.14,'送经僧','行脚僧','书卷')
trip(west('chapter'),2.33,6.74,1.16,'巡教僧','行脚僧','書畫')
for(const l of pagodaQuarterLots){
  switch(l.key){
    case 'vow':trip(l,-6.65,-2.05,.79,'递愿文人','布衣青年','书卷');break
    case 'meal':trip(l,-11.41,-9.14,.94,'送斋饼人','店小二','蒸饼');break
    case 'alms':trip(l,-4.92,-2.09,.97,'候斋香客','老年妇人','腳店');break
    case 'scent':trip(l,1.97,4.41,1.03,'问香药人','采药人','香藥');break
    case 'lamp':trip(l,-4.81,-1.97,1.03,'访灯香客','素衣女子','花絹');break
    case 'key':trip(l,1.86,4.35,1.05,'问宿行客','行脚客','客店');break
    case 'dry':trip(l,1.93,5.04,1.05,'取衣旅客','异乡旅客','綾羅');break
    case 'host':trip(l,2.01,6.12,1.02,'寻僧旅客','背包旅人','客店');break
    case 'settle':trip(l,1.98,4.92,1.03,'候席行客','行脚客','客店');break
    case 'pot':trip(l,-4.94,-2.03,.85,'运饼伙计','店小二','胡饼盘');break
  }
}

const early=new Set(['chime','rinse','alms','pot','meal','oil','gruel','steam','stove','host','key','bath','water','bell','light','gate'])
const late=new Set(['chime','lamp','key','pillow','host','sleep','still','settle','rest','light','bell','vow','stove'])
function open(row,time,wet,season){
  const {point,work,house}=row,key=house.key??house.id.slice(7)
  if(wet>.2&&!point?.indoor||work&&!onDuty(work,time,wet))return false
  if(['air','dry','float'].includes(key)&&(wet>.2||season==='winter'))return false
  if(time===0)return early.has(key)&&!row.pitches
  if(time===2)return late.has(key)||season==='summer'&&(key==='tea'||key==='lotus')
  return true
}

export function pagodaLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=columns.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d>range*range||!open(row,time,wet,season))continue
      const {point,house}=row
      if(point?.indoor&&point.floorY===undefined){
        const h=house.deck?.[point.level]??house.base??(house.use==='bell'?.201:.54)
        point.floorY=datum(house.x,house.z)+h
        if(row.guest)row.guest.floorY=point.floorY
      }
      rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
