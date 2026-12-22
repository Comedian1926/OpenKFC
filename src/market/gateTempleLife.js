import {southPassageLots,southPassagePoint} from '../capital/southPassagePlan.js'
import {station} from '../capital/southPassageVisits.js'
import {sutraCourtsLots,courtDisplay} from '../capital/sutraCourtsPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

// Both plans measure +u along the eave and +v out through the main door.
// Keep posts on the plan, independent of the lifetime of streamed meshes.
const bands=new Map()
const address=(x,z)=>19*2**32+addressKey(x,z)
function at(l,u,v,turn){
  const [x,z]=southPassagePoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:Math.abs(u)<l.w/2&&Math.abs(v)<l.d/2}
}
function post(house,row){
  const {x,z}=row.point??row,key=Math.floor(x/48)
  if(!bands.has(key))bands.set(key,[])
  bands.get(key).push({house,x,z,...row})
}

// Reuse the grips already mounted by residentPose. An unmarked delivery
// carries the stock corded parcel. Tea uses the guest's tasting cycle.
function article(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(item==='团扇')slot.silk='fan'
  else if(item==='丝绷')slot.silk='reel'
  else if(['名帖','房牌','书卷','汤碗','蒸饼'].includes(item))slot.backstreet=item
  else if(item!=='包袱')slot.registry=item
}
function meet(l,u,v,occupation,look,client,clientLook,item){
  const point=at(l,u-.69,v,0),guest=at(l,u+.69,v,2)
  if(item&&item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  const id=address(...southPassagePoint(l,u,v))
  post(l,{id,point,guest,occupation,look,client,clientLook,trade:item==='茶'?'茶坊':l.name})
}
function tend(l,u,v,turn,occupation,look,item,h,shift){
  const point=at(l,u,v,turn)
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const stroke=typeof item==='number'?item:item==='团扇'?1:item==='挑钩'?0:3
  const work={id:stroke,h,seed:id*10+shift,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work})
}

// Pick the actual counter or open bay, leaving the through aisle free.
// Each entry pairs a named trade with an adult from the Chinese GLB library.
const counters={
  canopy:[-1,'收伞匠','制伞匠','修伞客','撑伞女子'],
  buckle:[1,'交扣针工','针线娘','选扣客','商人妻','绢'],
  rope:[-1,'交索脚夫','脚夫','领索人','挑夫','包袱'],
  cord:[1,'交绳脚夫','脚夫','领绳人','挑夫','包袱'],
  bill:[-1,'写券书手','书吏','立券客','富商','名帖'],
  port:[-1,'接担脚夫','挑夫','卸担人','脚夫','包袱'],
  wake:[-1,'醒酒汤店伙计','店小二','醒酒客','醉汉','汤碗'],
  belt:[-1,'交带裁缝','裁缝','选带人','商人妻','绢'],
  lamp:[1,'接样灯匠','灯彩艺人','送绢人','布庄掌柜','绢'],
  boots:[-1,'管履伙计','店小二','寄履客','背包旅人','房牌'],
  ice:[-1,'卖凉饮人','茶水娘','买饮行客','赶路青年','茶'],
  weigh:[1,'过秤行商','货栈掌柜','验秤客','异乡商人','勘合'],
  oil:[-1,'点油掌柜','货栈掌柜','取油伙计','酒坊伙计','勘合'],
  parcel:[-1,'收包伙计','店小二','寄包客','行脚客','包袱'],
  flower:[-1,'售果人','果贩','挑果客','提篮女子','果筐'],
  tea:[1,'歇担茶娘','茶坊娘子','歇担客','挑夫','茶'],
  cap:[1,'配带裁缝','裁缝','试带客','富家公子','绢'],
  boot:[-1,'纳底针工','针线娘','取履人','布衣青年','包袱'],
  stitch:[-1,'补袍针工','绣娘','送补客','商人妻','绢'],
  thread:[1,'卖线娘','针线娘','选线绣工','绣娘','绢'],
  hat:[1,'卖笠篾工','竹编匠','买笠人','农夫'],
  needle:[1,'售篦伙计','店小二','挑篦人','年轻妇人'],
  scroll:[1,'画铺先生','书肆先生','购画人','词人','书卷'],
  sell:[1,'卖扇画师','画师','选扇人','富家小姐'],
  press:[1,'收印刻工','刻书匠','领印人','书吏','印匣'],
  peach:[-1,'卖桃人','果贩','买桃人','买菜妇人','果筐'],
  plum:[-1,'卖梅人','卖蜜饯娘','尝梅客','提篮女子','果筐'],
  pear:[1,'售梨脯人','卖蜜饯娘','选脯客','中年妇人','果筐'],
  snack:[-1,'切果摊主','果贩','买果客','行脚客','果筐'],
  whisk:[1,'点茶娘','茶坊娘子','等茶人','清瘦大叔','茶'],
  glaze:[-1,'卖盏陶工','陶匠','选盏人','茶坊娘子','汤碗'],
  rest:[1,'交担伙计','脚夫','接担人','挑夫','包袱'],
  load:[1,'装担脚夫','挑夫','收货掌柜','货栈掌柜','包袱'],
  keys:[-1,'寄箱伙计','店小二','领箱旅客','异乡旅客','房牌'],
  bind:[1,'扎包人','短褐青年','交包人','背包旅人','包袱'],
  ticket:[-1,'发担筹掌柜','货栈掌柜','领筹脚夫','脚夫','勘合'],
  ribbon:[1,'售绦娘','绣娘','配绦人','素衣女子','绢'],
  bell:[1,'铃铺匠人','金银匠','买铃马夫','马夫']
}
// [occupation, look, grip, wrist height, shift]. The narrow one-storey
// shops need a different stance from the deep, handed stair halls.
const benches={
  call:['检牌伙计','店小二','房牌',1.22,1],moon:['分茶娘','茶坊娘子','汤碗',1.13,2],
  guild:['核秤掌柜','货栈掌柜','勘合',1.19,2],sky:['理帛掌柜','布庄掌柜','绢',1.22,2],
  star:['挂灯匠','灯彩艺人','挑钩',1.53,1],bale:['验箱掌柜','货栈掌柜','勘合',1.26,1],
  check:['校秤人','货栈掌柜','勘合',1.21,2],supper:['盛饭厨人','厨师','汤碗',1.26,1],
  case:['清点香盒人','香囊贩','印匣',1.21,2],draw:['展卷画师','画师','书卷',1.24,4],
  relay:['挂袍人','裁缝','挑钩',1.53,1],bowl:['拂盏陶工','陶匠',1,1.24,2],
  lantern:['覆灯绢匠','灯彩艺人','绢',1.35,2],tally:['钤印书吏','书吏','朱印',1.21,1],
  loom:['验帛掌柜','布庄掌柜','绢',1.21,2],guard:['检寄物帖人','店小二','名帖',1.16,1],
  dry:['验纸人','卖笺娘','书卷',1.24,5],box:['检奁匠','木匠','印匣',1.18,4],
  ladle:['舀汤厨人','厨师','汤碗',1.24,1],wine:['启瓮酒娘','酒娘','汤碗',1.19,2],
  inn:['点房牌伙计','店小二','房牌',1.2,1],shelf:['选香人','香囊贩','印匣',1.19,2],
  robe:['挂衣裁缝','裁缝','挑钩',1.55,4],song:['奉茶伙计','茶水娘','汤碗',1.1,1],
  fur:['理裘裁缝','裁缝','挑钩',1.53,2],silk:['缠绢娘','绣娘','绢',1.2,4],
  cotton:['叠被针工','针线娘','绢',1.14,2],comb:['拂篦伙计','店小二',1,1.31,2],
  bamboo:['削扇骨人','竹编匠',3,1.29,4],paint:['绘扇人','画师','团扇',1.21,4],
  mount:['验画裱工','画师','书卷',1.2,3],paper:['裁笺人','卖笺娘',2,1.21,4],
  wax:['理烛匠','灯彩艺人',2,1.25,2],red:['悬彩人','灯彩艺人','挑钩',1.52,1],
  night:['查更筹人','巡城刀手','勘合',1.21,2],wick:['理灯芯人','灯彩艺人',2,1.23,1],
  frame:['理灯篾匠','竹编匠',3,1.19,2],stove:['守灶厨人','厨师','汤碗',1.23,2],
  soup:['调羹厨人','厨师','汤碗',1.23,1],steam:['筛米厨人','厨师','谷筛',1.19,2],
  meal:['分饭伙计','店小二','汤碗',1.23,2],pickle:['拭瓮人','朴素妇人',1,1.29,2],
  stack:['验袋掌柜','货栈掌柜','勘合',1.22,1],bed:['拂席人','中年妇人',1,1.04,4],
  weave:['编筐匠','竹编匠',3,1.16,2],cords:['整绳人','挑夫',2,1.21,4],
  clay:['验锅陶匠','陶匠','汤碗',1.19,2],
  exchange:['校引书吏','书吏','朱笔',1.22,1]
}
const windows={
  call:[1,'收牌伙计','店小二','应鼓客','异乡旅客','房牌'],
  moon:[-1,'递茶娘','茶水娘','赏月客','词人','茶'],
  guild:[-1,'交券行商','富商','接券客','异乡商人','名帖'],
  star:[1,'接灯帖人','灯彩艺人','订灯客','富态大娘','名帖'],
  check:[-1,'交秤筹人','书吏','取筹脚夫','脚夫','勘合'],
  supper:[1,'送饭伙计','店小二','留饭客','食客','蒸饼'],
  relay:[1,'接袍针工','针线娘','换袍客','赶路青年','绢'],
  bowl:[-1,'递盏伙计','店小二','验盏客','酒楼掌柜','汤碗']
}
for(const l of southPassageLots){
  const {use,hand}=l
  if(!counters[use]){
    const {kind,x,z}=station(l,0)
    // Use the opposite fitting when a wheel, canopy or drum leaves
    // too little room for the operator beside the aisle.
    const other=['wick','silk','cords','night','frame'].includes(use)
    const rack=['tags','lamps','belts','coats','jars','case','roll','basket'].includes(kind)
    // On the short blind bays work behind the visitor's stop. A
    // through bay has no recess so keep the hands above the near edge.
    const inset=l.levels===1&&!l.through
    let reach
    if(inset)reach=rack&&!other?1.44:1.74
    else if(l.levels===1)reach=rack?1.09:1.16
    else reach=kind==='shade'?1.67:rack?1.37:kind==='bowls'?1.61:1.48
    const u=x+hand*reach
    // Scoop at the back corner of the bowl table, away from the piles.
    if(use==='ladle')tend(l,u,-.93,2.5,...benches[use])
    else tend(l,other?-u:u,inset?-1.16:z,other?0:hand>0?2:0,...benches[use])
  }
  const pair=counters[use]??windows[use]
  if(pair){
    const [wing,...roles]=pair
    const rear=use==='call'||use==='snack'&&l.side===0
    if(use==='moon')meet(l,-2.2,-2.95,...roles)
    else meet(l,wing*l.pitch,(rear?-1:1)*(l.d/2+.86),...roles)
  }
}

// Work on the ground deck. In the transverse halls the bench faces the
// stair, while the long galleries are furnished across the end bay.
const temple={
  west:['诵经僧','青年僧人','书卷',1.26,1],silk:['绷绣娘','绣娘','丝绷',1.28,4],
  east:['修供花人','花贩',2,1.34,1],rubbing:['刷碑拓工','刻书匠',1,1.33,2],
  veil:['剪幡绣工','针线娘',2,1.17,2],drum:['拂磬僧','青年僧人',1,1.39,1],
  water:['调茶娘','茶水娘','汤碗',1.15,2],incense:['检香药伙计','药铺伙计','印匣',1.27,2],
  bell:['读碑僧','老僧','书卷',1.24,1],print:['刷版匠','刻书匠',1,1.13,2],
  thread:['缀帙针工','针线娘',2,1.26,4],air:['检经僧','青年僧人','书卷',1.23,4],
  lecture:['讲经僧','老僧','书卷',1.28,2],paper:['抄纸作手','短褐青年',3,1.03,2],
  receipt:['点经僧','青年僧人','勘合',1.21,1],treasury:['轮藏守经僧','老僧','书卷',1.25,2]
}
for(const l of sutraCourtsLots){
  const {key,d}=l,{x,z}=courtDisplay(l,0)
  const front=d/2+.89
  if(key==='wash'||key==='shade'){
    // Only a single passage fits between the two fixtures. Meet beside
    // the porch, at the open end of the long side of the building.
    meet(l,(key==='wash'?1:-1)*(l.w/2+.55),front,...(key==='wash'?
      ['奉净水僧','青年僧人','净手香客','朴素妇人','汤碗']:
      ['传帖人','卖笺娘','接帖书客','青衫青年','名帖']))
    continue
  }
  if(key==='thread')tend(l,x,-1.91,-1,...temple[key])
  else if(key==='west')tend(l,1.68,1.69,2,...temple[key])
  else if(l.transverse)tend(l,x-1.87,z,0,...temple[key])
  else{
    const reach=key==='treasury'?2.14:key==='paper'?2:key==='water'?1.01:key==='rubbing'||key==='veil'?1.5:1.18
    tend(l,x+reach,0,2,...temple[key])
  }
  switch(key){
    case 'east':meet(l,2*l.pitch,front,'送花人','花贩','供花香客','提篮女子');break
    case 'veil':meet(l,-2*l.pitch,front,'授幡人','绣娘','领幡僧','行脚僧','绢');break
    case 'water':meet(l,2.45,1.03,'供茶娘','茶坊娘子','歇脚僧','行脚僧','茶');break
    case 'incense':meet(l,2.56,.31,'卖香人','香囊贩','请香客','商人妻');break
    case 'print':meet(l,l.pitch,front,'交样书贾','书肆先生','校样人','老儒生','书卷');break
    case 'lecture':meet(l,-5.49,-1.04,'授经僧','行脚僧','问经人','赴考书生','书卷');break
    case 'receipt':meet(l,2.68,1.02,'收经僧','老僧','送经客','青衫青年','书卷');break
    case 'treasury':meet(l,3.61,1.21,'发经僧','青年僧人','借经人','老儒生','书卷');break
  }
}

// The stock delivery cycle turns in place at the east and west ends.
// Never rotate it through a doorway. A north-south errand instead pauses
// to browse the actual window on the free side of the porch.
function trip(l,wing,a,b,occupation,look,item){
  // The cross lanes at the front of the guild, tea house and picture
  // gallery serve both rows. Keep their errands on the rear apron.
  const rear=['draw','guild','moon','treasury'].includes(l.use)
  const gap=l.side%2&&l.use!=='east'?1.12:.86
  const v=(rear?-1:1)*(l.d/2+gap)
  const start=at(l,wing*a,v,0),end=at(l,wing*b,v,0)
  const axis=l.side%2?'z':'x',x=(start.x+end.x)/2,z=(start.z+end.z)/2
  const lo=Math.min(start[axis],end[axis]),hi=Math.max(start[axis],end[axis])
  const route=[axis,lo,hi,axis==='x'?z:x,.09,1,.94],id=address(x,z)
  if(axis==='x'){
    const delivery={pick:hi,drop:lo,z,stackZ:z,side:(l.side===2?-1:1)*(rear?-1:1)}
    article(delivery,item)
    post(l,{id,x,z,route,delivery,occupation,look})
  }else{
    const target=southPassagePoint(l,wing*(b-.47),(rear?-1:1)*(l.d/2-.14))
    post(l,{id,x,z,route,occupation,look,pitches:[[...target,0,trades.indexOf(item)]]})
  }
}
for(const l of southPassageLots){
  switch(l.use){
    case 'stack':trip(l,1,1.82,3.64,'运包脚夫','脚夫','包袱');break
    case 'load':trip(l,-1,1.83,3.67,'送包脚夫','脚夫','包袱');break
    case 'peach':trip(l,1,1.81,3.61,'送桃伙计','短褐青年','果筐');break
    case 'mount':trip(l,1,1.86,3.65,'送画伙计','布衣青年','书卷');break
    case 'robe':trip(l,-1,1.9,3.98,'送绢伙计','布衣青年','绢');break
    case 'draw':trip(l,1,1.97,3.85,'访画书生','赴考书生','書畫');break
    case 'guild':trip(l,-1,2.15,5.67,'议价行商','异乡商人','邸店');break
    case 'moon':trip(l,1,2.28,4.82,'候茶旅人','背包旅人','茶坊');break
  }
}
for(const l of sutraCourtsLots){
  switch(l.key){
    case 'silk':trip(l,1,2,5.75,'送绢针工','针线娘','绢');break
    case 'air':trip(l,-1,2.12,9.86,'送经僧','行脚僧','书卷');break
    case 'treasury':trip(l,-1,2.12,6.84,'还经僧','青年僧人','书卷');break
    case 'incense':trip(l,1,2.08,6.88,'寻香药人','采药人','香藥');break
    case 'east':trip(l,-1,2.18,6.97,'访花香客','素衣女子','花絹');break
  }
}

const dawn=new Set(['call','inn','bale','check','relay','stack','load','stove','soup','steam','meal','port','west','wash','east','drum','bell','water','receipt'])
const dusk=new Set(['moon','star','night','supper','song','lamp','red','lantern','wine','tea','wake','inn','meal','bell','drum','treasury'])
function open(row,time,wet,season){
  const {house:{use},work,point}=row
  const airing=use==='air'||use==='dry'
  if(wet>.2&&(!point?.indoor||airing))return false
  if(season==='winter'&&(airing||use==='ice'||use==='peach'))return false
  if(work&&!onDuty(work,time,wet))return false
  if(time===0)return dawn.has(use)
  if(time===2)return dusk.has(use)||season==='summer'&&(use==='ice'||use==='peach')
  return true
}

export function gateTempleLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=bands.get(i)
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
