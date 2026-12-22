import {caiQuartersLots,caiQuartersPoint} from '../capital/caiQuartersPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>25*2**32+addressKey(x,z)
const bands=new Map()
function post(house,row){
  const {x,z}=row.point??row,key=Math.floor(z/48)
  if(!bands.has(key))bands.set(key,[])
  bands.get(key).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=caiQuartersPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}

// Use the existing two-handed baskets and fish trays for the wet market.
// A tied parcel is the stock porter load.
function article(slot,item){
  if(item==='空筐'||item==='菜筐')slot.silk=item==='空筐'?'empty':'leaves'
  else if(['书卷','房牌','汤碗','名帖','鲜鱼盘','蒸饼'].includes(item))slot.backstreet=item
  else if(item!=='包袱')slot.registry=item
}

// In the shallow houses work at the end of the return walk or beside
// the through aisle. The upper floors face the other end of the table
// so that the two posts also clear each other in the street scheduler.
const benches={
  rush:[1.264,-.43,.83,'穿索脚夫','脚夫',3,1.29,1],
  scale:[-2.41,.58,2,'核秤牙人','货栈掌柜','勘合',1.31,1],
  leaf:[-1.49,-.61,2,'剪菘农妇','农妇',2,1.43,4],
  root:[-1.42,-.47,2,'刷泥菜农','农夫',1,1.24,1],
  stall:[.68,-1.27,-.42,'拭凳摊户','朴素妇人',1,1.05,1],
  sprout:[-1.53,-.51,2,'浇芽作手','年轻妇人','汤碗',1.29,2],
  dry:[-1.53,.31,2,'穿串菜农','农妇',3,1.52,4],
  jar:[-.86,-1.18,2,'封瓮作手','中年男子',3,1.38,2],
  basket:[-.84,-1.12,2,'补筐篾工','竹编匠',3,1.31,2],
  gourd:[-1.97,.56,2,'剪蒂瓜贩','果贩',2,1.39,1],
  tally:[-.42,-1.37,2,'记担书手','书吏','朱笔',1.31,1],
  cradle:[-2.44,.51,2,'检索挑夫','挑夫',3,1.26,1],
  wash:[-1.74,-.82,2,'刷桶菜工','短褐青年',1,1.05,1],
  bin:[-.94,-1.14,2,'筛豆农户','农妇','谷筛',1.39,2],
  hemp:[-.84,-1.26,2,'剪麻作手','布衣青年',2,1.51,2],
  shade:[-1.61,-.46,2,'编席篾匠','竹编匠',3,1.47,4],
  gate:[-4.42,-2.22,-1,'点筹栈伙','短褐青年','勘合',1.31,1],
  store:[-4.41,-2.11,-1,'去泥栈伙','布衣青年',1,1.13,1],
  rain:[-5.32,-2.18,-1,'理吊索脚夫','脚夫',3,1.38,1],
  clerk:[-4.04,-2.2,-1,'钤印账吏','书吏','朱印',1.32,1],
  bunk:[-4.55,-2.05,-1,'刷履店伙','店小二',1,1.13,2],
  pick:[-5.77,-2.04,-1,'拣叶农妇','农妇',2,1.39,1],
  ledger:[-5.25,-2.18,-1,'查筹掌柜','货栈掌柜','名帖',1.26,1],
  look:[-5.03,-.54,2,'剪瓜果贩','果贩',2,1.37,2],
  music:[-4.99,-2.06,-1,'拂座茶娘','茶水娘',1,1.05,1],
  tea:[-4.12,-2.08,-1,'备春菜店伙','店小二',2,1.33,1],
  guest:[-4.5,-2.32,-1,'点房管事','管家','房牌',1.31,1],
  rest:[-4.08,-2.21,-1,'理屐店伙','店小二',1,1.15,1],
  tiles:[-4.33,-2.1,-1,'候茶店伙','店小二','汤碗',1.19,2],
  broth:[-.93,-1.19,2,'调笋羹厨人','厨师','汤碗',1.28,1],
  cook:[-1.59,-.45,2,'切菜厨人','厨师',2,1.37,1],
  quilt:[-.86,-1.28,2,'晒被家人','年轻妇人',0,1.54,4],
  home:[-.86,-1.12,2,'拂床家人','中年妇人',1,1.11,2],
  teaPot:[-.52,-1.29,2,'煎茶娘','茶坊娘子','汤碗',1.22,1],
  mat:[-.82,-1.11,2,'扫榻席户','老年男子',1,1.13,2],
  wick:[.86,-1.16,0,'剪灯草匠','灯彩艺人',2,1.5,2],
  porter:[1.88,-.29,0,'扫凳脚夫','脚夫',1,1.04,1],
  water:[-.92,-1.11,2,'舀水人','青年男子','汤碗',1.24,1],
  cake:[-.46,-1.32,2,'装糕铺主','卖糕点娘','蒸饼',1.23,1],
  cellar:[-1.8,-.65,2,'拭瓮作手','中年妇人',1,1.51,1],
  board:[1.33,-.54,0,'修案木工','木匠',1,1.21,4],
  lamp:[-2.51,-.52,2,'剪灯芯人','灯彩艺人',2,1.53,1],
  bath:[-1.73,-.53,2,'刷盆洗衣妇','洗衣妇',1,1.09,4]
}
const upper={
  gate:[-4.4,2.08,1,'登簿录事','录事','朱笔',1.31,1],
  store:[-4.44,2.16,1,'剪干菜栈户','中年妇人',2,1.54,4],
  rain:[-5.35,2.12,1,'检瓜栈户','果贩',2,1.39,1],
  clerk:[-4.03,2.16,1,'抄菜引书吏','书吏','朱笔',1.32,1],
  bunk:[-4.52,2.14,1,'理铺店伙','店小二',1,1.05,2],
  pick:[-5.74,2.16,1,'润豆芽农户','农夫','汤碗',1.32,1],
  ledger:[-5.26,2.16,1,'封账录事','录事','朱印',1.3,1],
  look:[-1.75,-.53,2,'点曲乐师','琵琶乐师','书卷',1.31,2],
  music:[-4.69,2.12,1,'按谱歌姬','歌姬','书卷',1.32,2],
  tea:[-4.14,2.13,1,'分茶娘','茶坊娘子','汤碗',1.25,1],
  guest:[-4.83,2.14,1,'整衾店伙','店小二',1,1.06,2],
  rest:[-4.04,2.11,1,'拂榻店伙','店小二',1,1.06,2],
  tiles:[-4.33,2.08,1,'拭棋案人','青衫青年',1,1.16,2]
}
// A separate household takes over the same upper station in drizzle.
// Its address is the opposite corner of the ledger or drying rack.
const relief={
  gate:['雨班查筹吏','书吏','勘合',1.29,1],
  store:['雨班收串栈伙','短褐青年',3,1.37,1],
  rain:['雨班点筐掌柜','货栈掌柜','名帖',1.26,1],
  pick:['雨班验芽栈伙','布衣青年','勘合',1.33,1],
  ledger:['雨班核账书吏','书吏','书卷',1.29,1]
}
function tend(l,level,[u,v,turn,occupation,look,item,h,shift],rain){
  const point=at(l,u,v,turn,level)
  const id=address(...caiQuartersPoint(l,u+.72*Math.cos(turn*Math.PI/2)+(rain?.24:0),v-.72*Math.sin(turn*Math.PI/2)))
  const work={id:typeof item==='number'?item:3,h,seed:id*10+shift,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work,rain})
}

const exchanges={
  rush:[2.46,'交筐篾匠','竹编匠','换筐鱼商','鱼贩','空筐'],
  scale:[3.36,'过秤鱼贩','鱼贩','收鱼厨人','厨师','鲜鱼盘'],
  leaf:[-2.82,'分菘菜农','农妇','买菘邻妇','买菜妇人','菜筐'],
  root:[2.69,'计束菜农','农夫','购根菜店伙','店小二','空筐'],
  stall:[-2.52,'卖芹农妇','农妇','选芹客','提篮女子','菜筐'],
  sprout:[-2.83,'卖芽农户','农夫','取芽邻妇','买菜妇人','菜筐'],
  jar:[2.48,'售芥摊户','中年妇人','买芥船工','船夫','空筐'],
  basket:[-2.54,'交箩篾工','竹编匠','取箩菜农','农夫','空筐'],
  gourd:[-3.15,'收瓜行商','异乡商人','交瓜农户','农夫','名帖'],
  tally:[-2.47,'发担筹掌柜','货栈掌柜','领筹挑夫','挑夫','勘合'],
  cradle:[2.94,'卸鲜鱼商','鱼贩','接鲜脚夫','脚夫','鲜鱼盘'],
  wash:[2.88,'交净菜农妇','农妇','取菜厨人','厨师','菜筐'],
  bin:[-2.53,'发种农户','农妇','领种菜农','农夫','谷筛'],
  hemp:[2.72,'交麻铺主','中年男子','取麻脚夫','脚夫','包袱'],
  gate:[-2.05,'验筹掌柜','货栈掌柜','持筹挑夫','挑夫','勘合'],
  store:[-2.05,'寄菜掌柜','货栈掌柜','寄菜农户','农夫','菜筐'],
  rain:[-2.79,'收筐伙计','短褐青年','领筐船工','船夫','空筐'],
  clerk:[-2.03,'发引录事','录事','领引行商','异乡商人','书卷'],
  bunk:[-2.06,'分铺管事','管家','歇脚挑夫','挑夫','房牌'],
  pick:[-2.59,'分拣栈户','中年妇人','接菜伙计','店小二','菜筐'],
  ledger:[-2.22,'交簿账吏','书吏','核簿掌柜','货栈掌柜','书卷'],
  look:[3.46,'奉茶娘','茶坊娘子','望市茶客','词人','茶'],
  music:[-2.12,'迎客店伙','店小二','听曲行商','富商','名帖'],
  tea:[-2.03,'点茶娘','茶坊娘子','尝茶客','行脚客','茶'],
  guest:[2.07,'交钥店伙','店小二','投宿行旅','背包旅人','房牌'],
  rest:[-2.04,'分房掌柜','管家','投宿船主','船老大','房牌'],
  tiles:[-2.07,'奉盏茶娘','茶水娘','对弈茶客','青衫青年','茶'],
  broth:[2.7,'分羹厨人','厨师','尝羹食客','食客','汤碗'],
  cook:[-3.07,'分饭店伙','店小二','候饭脚夫','脚夫','汤碗'],
  teaPot:[2.51,'奉茶店伙','茶水娘','歇脚茶客','船夫','茶'],
  wick:[-2.67,'发灯草匠','灯彩艺人','领草店伙','店小二','包袱'],
  porter:[-2.84,'卸担脚夫','脚夫','接担挑夫','挑夫','包袱'],
  cake:[-2.52,'分糕铺主','卖糕点娘','买糕邻妇','提篮女子','蒸饼'],
  cellar:[2.94,'糟鱼铺主','鱼贩','买糟鱼客','食客','鲜鱼盘'],
  lamp:[-3.52,'灯下奉茶娘','茶坊娘子','夜归行旅','异乡旅客','茶']
}
function handover(l,[u,occupation,look,client,clientLook,item]){
  // Serve from the opposite wing at the two sharp turns. The raised
  // tables in the two linked stores leave a strip beside the benches.
  if(l.site==='roots'||l.site==='upstream'&&l.use==='teaPot')u=-u
  const level=l.levels>1?0:undefined
  const gap=l.site==='laundry'&&l.use==='rush'?.72:.96
  const v=level===undefined?l.d/2+gap:l.link?1.26:l.use==='guest'?1.62:0
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{id:address(...caiQuartersPoint(l,u,v)),point,guest,occupation,look,client,clientLook,trade:item==='茶'?'茶坊':l.name})
}

// Street loops stay on grade on one side of the opening. Aim at the
// display in that bay, including when the frontage faces a river fork.
function visit(l,side,occupation,look,trade){
  const start=Math.max(1.74,l.pitch/2+.69)
  const a=at(l,side*start,l.d/2+1.3,0),b=at(l,side*(l.w/2-.41),l.d/2+1.3,0)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,axis=l.side%2?'z':'x'
  const target=caiQuartersPoint(l,side*(l.w/2-.41+start)/2,l.d/2-.12)
  const route=[axis,Math.min(a[axis],b[axis]),Math.max(a[axis],b[axis]),axis==='x'?z:x,.12,1,.93]
  post(l,{id:address(x,z),x,z,route,occupation,look,pitches:[[...target,0,trades.indexOf(trade)]]})
}
const visitors={
  basket:[1,'看筐鱼贩','鱼贩','竹器'],
  gourd:[1,'选瓜食客','食客','果子行'],
  leaf:[1,'选菜邻妇','买菜妇人','花果'],
  scale:[-1,'候秤鱼贩','鱼贩','糧斛'],
  rush:[-1,'候筐船夫','船夫','竹器'],
  teaPot:[-1,'候茶行客','行脚客','茶坊'],
  tea:[-1,'看茶书生','赴考书生','茶坊'],
  guest:[1,'问宿行旅','异乡旅客','客店'],
  gate:[-1,'候验挑夫','挑夫','邸店'],
  look:[1,'听曲游人','青年女子','茶坊'],
  rain:[1,'看筐行商','异乡商人','竹器'],
  cradle:[-1,'候担船工','船夫','邸店'],
  pick:[1,'看菜厨人','厨师','花果'],
  ledger:[-1,'候账货商','富商','邸店'],
  lamp:[1,'寻茶行客','行脚客','茶坊']
}
// The shared delivery clock picks up facing east and sets down facing
// west. Cross the apron only, yielding away from the steps.
function carry(l,pick,z,drop,stackZ,side,occupation,item){
  const x=(pick+drop)/2,mid=(z+stackZ)/2,delivery={pick,z,drop,stackZ,side}
  article(delivery,item)
  post(l,{id:address(x,mid),x,z:mid,delivery,occupation,look:'脚夫',route:['x',drop,pick,mid,.1,1,.96]})
}
for(const l of caiQuartersLots){
  const {use}=l
  tend(l,0,benches[use])
  if(l.levels>1){
    const task=upper[use],change=relief[use]
    tend(l,1,task,change?false:undefined)
    if(change)tend(l,1,[...task.slice(0,3),...change],true)
  }
  if(use==='look')tend(l,2,[-3.31,2.03,1,'阁上煎茶娘','茶坊娘子','汤碗',1.21,1])
  // The existing oil counter at the springs already has the local
  // customer. Keep this tea seller on the whisk and let visitors browse.
  if(exchanges[use]&&l.site!=='springs')handover(l,exchanges[use])
  if(use==='shade'&&l.site==='bins')handover(l,[-3.18,'交席篾匠','竹编匠','收席船工','船夫','包袱'])
  if(visitors[use]&&!(use==='teaPot'&&l.site==='upstream'))visit(l,...visitors[use])
  switch(use){
    case 'dry':carry(l,-110.8,1289.5,-113,1289.5,1,'送干菜脚夫','包袱');break
    case 'clerk':carry(l,-97.8,1298.88,-100.73,1298.88,-1,'送菜引脚夫','书卷');break
    case 'wash':if(l.site==='laundry')carry(l,-46.19,1740.79,-48.27,1740.79,-1,'送净菜脚夫','菜筐');break
    case 'tally':
      if(l.side===2)carry(l,l.x-1.7,l.z-3.13,l.x-3.19,l.z-3.13,-1,'送担筹脚夫','勘合')
      break
    case 'stall':if(l.side===2)carry(l,78.28,1626.86,76.75,1626.86,-1,'送鲜脚夫','鲜鱼盘');break
    case 'store':if(l.side===2)carry(l,116.96,1586.01,113.61,1586.01,-1,'运筐脚夫','空筐');break
    case 'music':carry(l,101.91,1585.91,98.72,1585.91,-1,'送茶果脚夫','包袱');break
    case 'tiles':carry(l,32.91,1916.42,30.54,1916.42,-1,'送茶脚夫','包袱');break
    case 'broth':carry(l,l.x+3.56,l.z-3.35,l.x+1.77,l.z-3.35,-1,'送羹脚夫','汤碗');break
  }
}
const early=new Set(['scale','rush','leaf','root','stall','cradle','wash','basket','gate','store','rain','pick','ledger','bunk','cook','water','broth'])
const late=new Set(['guest','rest','music','look','tiles','lamp','tea','bunk','gate','ledger','porter','cook','cellar'])
function open(row,time,wet,season){
  const {house:{use},point,work,rain}=row
  if(rain!==undefined&&rain!==(wet>.2))return false
  if(wet>.2&&!point?.indoor||work&&!onDuty(work,time,wet))return false
  if(row.pitches)return time===1&&(season!=='winter'||use!=='leaf'&&use!=='gourd')
  if(row.delivery)return time===1||time===0&&season!=='winter'&&early.has(use)
  if(time===0)return early.has(use)
  if(time===2)return late.has(use)||season==='summer'&&['stall','wash','leaf','teaPot'].includes(use)
  return true
}

export function caiLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7||Math.abs(p.x)>200)return rows
  for(let i=Math.floor((p.z-range)/48);i<=Math.floor((p.z+range)/48);i++){
    const local=bands.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d>range*range||!open(row,time,wet,season))continue
      const {point,guest,house}=row
      if(point?.indoor&&point.floorY===undefined){
        point.floorY=datum(house.x,house.z)+house.deck[point.level]
        if(guest)guest.floorY=point.floorY
      }
      rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
