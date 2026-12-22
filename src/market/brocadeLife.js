import {brocadeHomesLots} from '../capital/brocadeHomesPlan.js'
import {registryPoint,registryStation} from '../capital/registryWardPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>26*2**32+addressKey(x,z)
const cells=new Map()
const cell=(i,j)=>i*1024+j
function post(house,row){
  const {x,z}=row.point??row,key=cell(Math.floor(x/48),Math.floor(z/48))
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=registryPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}

// Reuse the wrist tools and the two-handed parcel. A tea guest drinks
// on the exchange clock instead of taking the host's tray.
const silk={绢:'silk',丝绷:'reel',团扇:'fan',调色碟:'palette'}
function article(slot,item){
  if(silk[item])slot.silk=silk[item]
  else if(['房牌','书卷','名帖','汤碗','蒸饼'].includes(item))slot.backstreet=item
  else if(item!=='包袱')slot.registry=item
}
function tend(l,point,occupation,look,item,h,shift='day'){
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:3,h,seed:id*10+id%3,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work,shift})
}

// Local coordinates in the furnished bay. In a paired tenement the only
// approach is from the front, so work from the back of the shared aisle.
const ground={
  peony:[-2.42,0,2,'核帖门子','管家','名帖',1.24,'early'],
  chrys:[-3.48,-2.08,-1,'分色绣工','绣娘','丝绷',1.32,'loom'],
  ribbon:[2.86,0,0,'勾账管事','管家','朱笔',1.23,'late'],
  dawn:[-3.18,0,2,'双面绣工','绣娘','丝绷',1.38,'loom'],
  spring:[1.66,0,0,'织锦娘','绣娘','丝绷',1.38,'loom'],
  orchid:[2.49,-2,-1,'验印管事','管家','朱印',1.21],
  fan:[-2.8,-2.08,-1,'写扇画师','画师','团扇',1.28],
  bower:[-2.39,-1.51,-1,'修花侍女','侍女',2,1.31,'early'],
  purse:[-1.38,-.53,2,'对钥管家','管家','勘合',1.15,'late'],
  cup:[-1.32,0,2,'温盏侍女','侍女','汤碗',1.24,'late'],
  soup:[-2.55,-1.54,-1,'调羹厨人','厨师','汤碗',1.32,'home'],
  trunk:[1.47,.55,0,'点奁管家','管家','书卷',1.22],
  press:[-2.59,-1.69,-1,'验砑绢工','染坊女工','绢',1.31,'early'],
  vat:[-2.44,-1.48,-1,'浸丝染工','染坊女工',0,1.25,'early'],
  reed:[-.83,-1.13,2,'编筘作手','竹编匠',3,1.39,'early'],
  cut:[1.56,-.43,0,'裁帛人','裁缝',2,1.45,'loom'],
  wrap:[.93,-1.02,0,'缠经针工','针线娘','丝绷',1.38,'loom'],
  shuttle:[-2.43,1.53,1,'磨梭木工','木匠',1,1.3],
  dye:[2.53,-1.46,-1,'比色染工','染坊女工','调色碟',1.24],
  needle:[-.88,-1.08,2,'补缀针工','针线娘','丝绷',1.34,'loom'],
  wax:[-1.42,0,2,'烫样作手','布衣青年',1,1.21],
  bale:[-1.28,.36,2,'点匹伙计','短褐青年','名帖',1.31,'early'],
  rest:[-.83,-1.02,2,'拂铺赁户','布衣青年',1,1.07,'sleep'],
  stove:[-.84,-1.08,2,'合灶煮饭人','朴素妇人','汤碗',1.35,'home'],
  tub:[-2.46,-1.49,-1,'浆洗赁户','洗衣妇',0,1.24,'early'],
  bed:[-1.41,.38,2,'整衣赁户','年轻妇人','绢',1.34,'sleep'],
  desk:[-2.47,-1.59,-1,'代书先生','青衫青年','朱笔',1.29,'late'],
  light:[-.92,-1.08,2,'剪穗灯匠','灯彩艺人',2,1.43,'late'],
  rent:[-1.48,-.49,2,'核租管事','管家','书卷',1.21],
  night:[-1.31,0,2,'点更巡卒','巡城刀手','勘合',1.24,'early'],
  bath:[-2.43,-1.47,-1,'汲水赁户','中年男子','汤碗',1.16,'home'],
  ink:[-2.52,-1.59,-1,'刻样版工','刻书匠','校样',1.35],
  store:[-.82,-1.07,2,'检箱房客','背包旅人','房牌',1.24,'home'],
  tea:[-2.54,-1.58,-1,'煎茶娘','茶坊娘子','汤碗',1.18,'late'],
  jar:[-2.72,-1.51,-1,'煮浆人','中年妇人','汤碗',1.18,'early'],
  cook:[-2.5,-1.48,-1,'早炊赁户','朴素妇人','汤碗',1.33,'early']
}

// In the large houses the upper rooms stay staffed during receptions.
// Above the lean-to workshops the bedding only comes out off shift.
const floors={
  red:[['验锦行首','富商','朱印',1.23],['封账管事','管家','朱笔',1.26,'late']],
  moon:[['点茶侍女','侍女','汤碗',1.22],['理衾侍女','侍女',1,1.12,'home'],['读谱闺秀','富家小姐','书卷',1.25,'late']],
  lute:[['拂棋公子','富家公子',1,1.2],['熏衣主母','商人妻','绢',1.19,'home'],['校谱琴师',null,'书卷',1.23,'late']],
  pine:[['备茶管家','管家','汤碗',1.19,'early'],['读棋谱公子','富家公子','书卷',1.26,'late']],
  gold:[['检金线锦商','布庄掌柜','绢',1.36],['叠锦侍女','侍女','绢',1.13,'home'],['品茶主母','商人妻','汤碗',1.2,'late']],
  guest:[['登记门客','管家','名帖',1.26,'early'],['铺席侍女','侍女',1,1.09,'home']],
  study:[['抄谱书生','青衫青年','朱笔',1.27],['检谱主人','富家公子','书卷',1.24,'late']],
  comb:[['整奁侍女','侍女','绢',1.27,'early'],['理妆小姐','富家小姐','绢',1.26,'home']],
  reel:[['络丝娘','养蚕妇','丝绷',1.31,'loom'],['收被赁户','中年妇人',1,1.09,'sleep']],
  loom:[['穿梭织户','针线娘','丝绷',1.33,'loom'],['补被织户','年轻妇人',2,1.17,'sleep']],
  pattern:[['描花画师','画师','调色碟',1.25],['校花样人','绣娘','校样',1.27,'late']],
  seam:[['刺绣织户','绣娘','丝绷',1.27,'loom'],['缝被赁户','针线娘','丝绷',1.17,'sleep']],
  room:[['点衣赁户','素衣女子','房牌',1.28,'early'],['收衣房客','年轻妇人','绢',1.19,'sleep']],
  mattress:[['刷席铺户','中年男子',1,1.06,'early'],['理铺房客','布衣青年',1,1.1,'sleep']]
}
function station(l,i){
  const {x}=registryStation(l,i)
  // wardRoutes reserves the same horizontal footprint across decks.
  // Stagger the two ends and the aisle side, clear of the stair return.
  if(i===2)return at(l,x+1.65*l.hand,0,l.hand>0?2:0,i)
  if(i&&l.use==='comb')return at(l,1.32,1.64,0,i)
  const front=l.use==='study'?!i:i===1
  return at(l,x,front?2.22:-2.06,front?1:-1,i)
}

// Receive callers in the side bay. The delivery windows of the smaller
// workshops open onto the apron, leaving the entire front door free.
const welcome={
  peony:[2.1,-1.36,'引客管家','管家','投帖绫商','异乡商人','名帖'],
  red:[2.16,-2.28,'展锦掌柜','布庄掌柜','订锦富商','富商','绢'],
  moon:[-2.14,-2.42,'待客主母','商人妻','访绣女客','富家小姐','茶'],
  chrys:[-3.44,1.97,'递绫娘','绣娘','选绫客','商人妻','绢'],
  ribbon:[-2.22,-1.48,'结账锦商','富商','送账掌柜','布庄掌柜','书卷'],
  lute:[2.04,-2.49,'迎客主人','富商','访琴词人','词人','茶'],
  dawn:[2.4,1.76,'交绣绣娘','绣娘','取绣女客','提篮女子','绢'],
  orchid:[2.52,1.94,'转帖门客','管家','访院公子','富家公子','名帖'],
  fan:[-2.76,1.97,'奉茶侍女','侍女','访画客','画师','茶'],
  cup:[2.63,null,'递盏茶娘','茶水娘','歇脚行商','异乡商人','茶'],
  trunk:[-3.54,null,'交奁管家','管家','接奁家人','商人妻','印匣'],
  seam:[2.57,null,'交活绣娘','绣娘','收活掌柜','布庄掌柜','绢'],
  bed:[2.62,null,'发牌房东','中年男子','看房客','异乡旅客','房牌'],
  desk:[2.58,null,'交书先生','青衫青年','求书邻人','老年男子','书卷'],
  rent:[2.65,null,'收租房主','富态大叔','缴租织户','朴素妇人','房牌'],
  tea:[2.63,null,'歇工茶娘','茶坊娘子','歇担脚夫','脚夫','茶'],
  cook:[2.56,null,'分饼灶户','卖饼人','领饼织户','布衣青年','蒸饼']
}
function receive(l,u,v,occupation,look,client,clientLook,item){
  const level=v===null?undefined:0
  v??=l.d/2+(l.use==='desk'?.81:.94)
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{id:address(...registryPoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name})
}

// The visitors and porters use terrain, never the raised threshold.
function visit(l,a,b,occupation,look,trade){
  const v=l.d/2+1.29,axis=l.side%2?'z':'x'
  const start=at(l,a,v,0),end=at(l,b,v,0),x=(start.x+end.x)/2,z=(start.z+end.z)/2
  const id=address(x,z),target=registryPoint(l,(a+b)/2,l.d/2-.14)
  const route=[axis,Math.min(start[axis],end[axis]),Math.max(start[axis],end[axis]),axis==='x'?z:x,.12,1,.86+.02*(id%8)]
  post(l,{id,x,z,route,occupation,look,pitches:[[...target,0,trades.indexOf(trade)]]})
}
function carry(l,a,b,occupation,item){
  const v=l.d/2+(l.use==='press'?.96:1.1),[p,z]=registryPoint(l,a,v),[q]=registryPoint(l,b,v)
  const x=(p+q)/2,drop=Math.min(p,q),pick=Math.max(p,q)
  const delivery={drop,pick,z,stackZ:z,side:l.side?-1:1}
  article(delivery,item)
  post(l,{id:address(x,z),x,z,delivery,occupation,look:'脚夫',route:['x',drop,pick,z,.1,1,.96]})
}
for(const l of brocadeHomesLots){
  const {use}=l
  if(l.levels===1){
    const [u,v,turn,...task]=ground[use]
    tend(l,at(l,u,v,turn,0),...task)
  }else for(const [i,task] of floors[use].entries())tend(l,station(l,i),...task)
  if(welcome[use])receive(l,...welcome[use])
  if(l.work==='terrace'){
    // The rear drying boards are 4 cm below the house deck. In the
    // narrow spring workshop unfold the bundle opposite the rack.
    const u=use==='moon'?2.79:use==='dawn'?-1.78:-1.92
    const p=at(l,u,-l.d/2-1.25,use==='dawn'?2:0)
    p.terrace=true
    tend(l,p,use==='spring'?'展经织户':'晒丝绣工',use==='moon'?'侍女':'绣娘',use==='spring'?'绢':0,1.54,'dry')
  }
  switch(use){
    case 'press':carry(l,-3.65,-1.74,'送砑绢脚夫','绢');break
    case 'reel':carry(l,-3.72,-1.7,'送茧脚夫','包袱');break
    case 'cut':if(l.side%2===0)carry(l,1.76,4.11,'运帛脚夫','绢');break
    case 'wrap':carry(l,-3.47,-1.73,'送线脚夫','包袱');break
    case 'light':if(l.side%2===0)carry(l,-3.45,-1.73,'送灯脚夫','包袱');break
    case 'soup':carry(l,1.72,3.51,'送食脚夫','包袱');break
    case 'mattress':carry(l,-3.89,-1.71,'送铺盖脚夫','包袱');break
    case 'needle':visit(l,-3.36,-1.73,'候补衣邻妇','提篮女子','花絹');break
    case 'bower':visit(l,1.71,3.49,'赏花公子','富家公子','花果');break
    case 'spring':visit(l,1.77,4.14,'问锦布商','布庄掌柜','綾羅');break
    case 'dawn':visit(l,-5.48,-2.06,'观绣女客','富家小姐','花絹');break
    case 'room':visit(l,1.78,3.58,'问衣行客','异乡旅客','花絹');break
    case 'loom':visit(l,-3.76,-1.73,'看样染工','染坊女工','綾羅');break
    case 'pattern':visit(l,1.71,3.77,'访样绣娘','绣娘','花絹');break
  }
}

function open(row,time,wet,season){
  const {point,work,shift,house:{use}}=row
  if(wet>.2&&!point?.indoor||work&&!onDuty(work,time,wet))return false
  if(row.pitches)return time===1&&(season!=='winter'||use!=='bower')
  if(row.delivery)return time===1||time===0&&season!=='winter'
  if(row.trade)return time===1||time===2&&(row.trade==='茶坊'||use==='rent'||use==='bed')
  if(shift==='dry')return time===1||season==='summer'&&time===0
  if(shift==='sleep')return time!==1
  if(time===0)return shift==='early'||shift==='home'
  if(time===2)return shift==='late'||shift==='home'||shift==='loom'&&season==='summer'
  return true
}

export function brocadeLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++)
    for(let j=Math.floor((p.z-range)/48);j<=Math.floor((p.z+range)/48);j++){
      const local=cells.get(cell(i,j))
      if(!local)continue
      for(const row of local){
        const d=(p.x-row.x)**2+(p.z-row.z)**2
        if(d>range*range||!open(row,time,wet,season))continue
        const {point,guest,house}=row
        if((point?.indoor||point?.terrace)&&point.floorY===undefined){
          point.floorY=datum(house.x,house.z)+(point.terrace?.12:house.deck[point.level])
          if(guest)guest.floorY=point.floorY
        }
        rows.push({...row,r:Math.sqrt(d)})
      }
    }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
