import {dyeStreetLots,dyePoint} from '../capital/dyeStreetPlan.js'
import {fuelWardLots,fuelPoint} from '../capital/fuelWardPlan.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

// Each plan faces local +Z. Index the actual work face, not the centre
// of its court. Neither the address nor the work clock depends on a page.
const cells=new Map()
const address=(x,z)=>17*2**32+addressKey(x,z)
const place=(l,u,v)=>l.grid?fuelPoint(l,u,v):dyePoint(l,u,v)
function at(l,u,v,turn){
  const [x,z]=place(l,u,v)
  const p={x,z,yaw:l.yaw+turn*Math.PI/2}
  if(Math.abs(v)<l.d/2)p.indoor=true
  return p
}
function post(house,row){
  const {x,z}=row.point??row,key=Math.floor(x/48)*1024+Math.floor(z/48)
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push({...row,x,z,house})
}

function fit(grip,item){
  if(item==='绢匹')grip.silk='silk'
  else if(['汤碗','书卷','房牌','蒸饼','名帖'].includes(item))grip.backstreet=item
  else grip.fuelDye=item
}

// Centre exchanges in the trading bay. In the tall houses the two
// parties stand on the landing opposite the stair, beside the stock.
function exchange(l,wing,occupation,client,item,inside=false){
  // Short returns flank the dyers' doors. The moon court has a
  // right-angle entry in front of the shop so meet in its rear yard.
  const span=l.grid?Math.min(2.54,(l.w+l.pitch)/4):Math.min(2.22,l.pitch)
  const u=wing*span
  const v=inside?2.24:l.id==='dye-street/moon/print'?-l.d/2-.84:
    l.d/2+(l.use==='broth'?1.62:.81)
  const point=at(l,u-.69,v,0),guest=at(l,u+.69,v,2)
  point.towLoad=eastTowLoad
  fit(point,item)
  post(l,{id:address(...place(l,u,v)),point,guest,occupation,client,trade:l.name})
}

// Quarter turns from local +X. Work from the ends of the benches in
// narrow halls so a visitor can go straight through both sets of doors.
function tend(l,u,v,turn,occupation,tool,h,shift){
  const point=at(l,u,v,turn)
  const id=address(point.x+.71*Math.cos(point.yaw),point.z-.71*Math.sin(point.yaw))
  const work={id:typeof tool==='number'?tool:3,h,sign:1,seed:id*10+shift}
  if(typeof tool==='string')fit(work,tool)
  post(l,{id,point,occupation,work})
}

// deliveryPoint turns east to west in world space. Keep the load and
// its entire dodge on one side of the door. North-south frontages use
// the ordinary visitor circuit with a real display on the outward leg.
function trip(l,wing,occupation,trade,item){
  const load=item&&l.side%2===0
  const rear=l.id==='fuel/vouchers/rice'||l.id==='fuel/flame/coals'
  // At the double counter the silk bundle swings back over the sill
  // unless the porter starts his turn further into the receiving yard.
  const clearance=load?(l.use==='take'?1.18:.86):1.08
  const v=(rear?-1:1)*(l.d/2+clearance)
  const end=l.grid?Math.min(3.22,l.w/2-.65):load?2.68:2.78
  const a=at(l,wing*(load?1.56:1.9),v,0),b=at(l,wing*end,v,0)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,id=address(x,z)
  const axis=l.side%2?'z':'x',lo=Math.min(a[axis],b[axis]),hi=Math.max(a[axis],b[axis])
  const route=[axis,lo,hi,axis==='x'?z:x,.17,1,load?.96:.85+.014*(id%13)]
  if(load){
    const delivery={pick:hi,drop:lo,z,stackZ:z,side:l.side===2?-1:1}
    fit(delivery,item)
    post(l,{id,x,z,route,delivery,occupation})
  }else{
    const target=place(l,wing*(end-.29),(rear?-1:1)*(l.d/2-.21))
    post(l,{id,x,z,route,occupation,pitches:[[...target,0,trades.indexOf(trade)]]})
  }
}

const dyeSales={
  take:[-1,'收坯掌柜','送坯织户','绢匹'],load:[1,'交担行头','领匹脚夫','绢匹'],
  print:[1,'接花版人','订花样的绣工','花版'],pack:[-1,'封匹行主','取货布商','绢匹'],
  vault:[-1,'验色师傅','比色染户','色样册',true],factor:[1,'布行牙人','交账铺伙','名帖'],
  home:[-1,'接印花样的店主','订印客','花版'],inn:[1,'脚栈掌柜','投宿脚夫','房牌'],
  guild:[-1,'议价行首','问价绫商','色样册',true],
  silk:[1,'展绫铺主','看绫客','绢匹'],sell:[-1,'卖色样人','挑色裁缝','色样册'],
  blocks:[1,'交版刻工','领版染工','花版'],tailor:[-1,'交衣裁缝','取衣邻人','绢匹'],
  kitchen:[-1,'供饼灶户','吃饼脚夫','蒸饼'],store:[1,'发匹库吏','领货铺伙','绢匹'],
  porters:[-1,'发牌行头','换牌脚夫','房牌'],parcels:[1,'验包铺伙','寄包行客','名帖'],
  board:[1,'验尺铺主','量绢布客','绢尺']
}
const dyeWork={
  // The narrow press and calender bents leave no room between bed
  // and aisle. Sort wedges and check the turned cloth at the open bay.
  press:[-2.37,3.36,1,'选楔榨工','榨槌',1.16,5],
  squeeze:[-1.28,.25,1.32,'试楔榨工','榨槌',1.37,5],
  beat:[2.39,3.18,1,'验练碾工','绢尺',1.14,4],
  twist:[1.31,-.39,-1,'验湿绞布工','色样册',1.1,5],
  blue:[1.26,-.54,-1,'对色靛工','色样册',1.23,2],
  dip:[1.32,.51,1,'配色染工','染杓',1.12,2],
  dry:[1.29,.72,0,'舀染液的染工','染杓',1.28,6],
  air:[-1.26,-.51,-1,'分色晒工','色样册',1.27,6],
  tenter:[-1.29,0,2,'量幅绷绢工','绢尺',1.37,4],
  print:[-2.45,-1.63,-.38,'对版印工','花版',1.36,2],
  load:[-1.36,.28,2,'记秤账房','书卷',1.2,1],
  vault:[-2.97,-2.42,-1,'理样铺伙',1,1.27,4],
  factor:[-2.38,-1.91,-1,'量匹经纪','绢尺',1.18,1],
  home:[-2.26,-2.22,-1,'刷版印户',1,1.29,2],
  family:[-2.84,1.69,1,'染家调羹人','汤碗',1.14,1],
  inn:[-3.32,-1.86,-1,'点铺栈伙','书卷',1.21,1],
  guild:[-3.41,-.66,2,'查色行商','色样册',1.31,2],
  tailor:[-2.75,-1.59,-1,'裁边绣工',2,1.46,2],
  kitchen:[-2.28,-1.47,-1,'分汤厨工','汤碗',1.15,1],
  rent:[2.26,1.48,1,'整衣染户',1,1.34,2],
  board:[1.27,-.44,-1,'核尺伙计','绢尺',1.21,4]
}
const dyeTrips={
  take:[1,'送坯脚夫','花絹','绢匹'],load:[-1,'交匹脚夫','邸店','绢匹'],
  pack:[1,'送匹脚夫','花絹','绢匹'],blue:[-1,'送靛脚夫','花絹','靛筐'],
  air:[1,'收绢脚夫','綾羅','绢匹'],porters:[1,'候担脚夫','邸店','绢匹'],
  parcels:[-1,'看包行客','邸店'],sell:[1,'选样绣工','花絹'],
  kitchen:[1,'送食脚夫','蒸餅','蒸饼'],store:[-1,'入库脚夫','綾羅','绢匹'],
  inn:[-1,'候铺脚客','客店'],dry:[-1,'看染布客','花絹']
}
// At these tight bends the turning envelope would reach the walking tour.
const tight=new Set(['dye-street/carrier/parcels','dye-street/carrier/porters',
  'dye-street/wild/dry','dye-street/wild/kitchen','dye-street/cloth/parcels'])
for(const l of dyeStreetLots){
  if(dyeSales[l.use])exchange(l,...dyeSales[l.use])
  if(dyeWork[l.use])tend(l,...dyeWork[l.use])
  if(dyeTrips[l.use]&&!tight.has(l.id))trip(l,...dyeTrips[l.use])
}

const fuelSales={
  wood:[-1,'束薪铺主','买柴灶户','束薪'],basket:[1,'筐炭行主','取炭炉户','炭筐'],
  rice:[-1,'收粮米商','送粮佃户','米斗'],meal:[1,'卖炊饼人','买饼脚夫','蒸饼'],
  grain:[-1,'分斗粮商','籴麦邻人','米斗'],carry:[1,'换肩行头','接担脚夫','炭筐'],
  rest:[-1,'歇脚棚主','卸箩脚夫','房牌'],weigh:[1,'押秤牙人','报重粮户','名帖'],
  oven:[1,'卖胡饼人','买饼行客','胡饼盘'],broth:[-1,'汤饼店主','候汤脚夫','汤饼'],
  ticket:[1,'验券门子','交券脚夫','名帖'],shed:[1,'收柴栈主','卸柴樵户','束薪'],
  balance:[1,'过秤炭商','送炭脚夫','炭筐'],transfer:[-1,'粮担行首','接粮脚夫','米斗'],
  cash:[-1,'结价账房','结账粮客','书卷',true],stores:[1,'收仓库吏','验粮米商','米斗',true],
  watch:[1,'报炭价人','询价柴商','名帖'],inn:[1,'脚店东家','借宿行客','房牌',true],
  bake:[1,'出笼饼师','取饼邻人','蒸饼']
}
const fuelWork={
  wood:[-2.51,-1.89,-.32,'扎薪铺伙','束薪',1.18,1],
  basket:[-2.36,1.94,.35,'拣炭人','炭筐',1.24,5],
  coals:[-1.27,.17,1.59,'分炭工','火钳',1.32,5],
  rice:[-1.37,-.22,2,'验米人','米斗',1.25,2],
  meal:[-2.38,1.74,1.64,'看笼饼师','饼铲',1.18,2],
  grain:[-2.46,-1.75,-1,'验麦粮伙','米斗',1.23,2],
  carry:[1.38,0,0,'拂座棚伙',1,.99,5],
  weigh:[-2.52,1.94,1,'抄秤伙计','书卷',1.18,1],
  dough:[-2.35,1.94,1,'下麦磨工','米斗',1.33,1],
  oven:[-2.49,1.84,1,'翻胡饼的炉工','饼铲',1.12,1],
  broth:[-2.68,1.84,1,'调汤厨子','汤碗',1.12,2],
  ticket:[-2.37,-1.63,-1,'勾券账房','书卷',1.18,1],
  shed:[-2.96,2.16,1,'卸柴栈伙','束薪',1.25,5],
  balance:[-3.98,2.25,1,'核重秤手','书卷',1.23,1],
  transfer:[4.16,2.2,1.66,'试样粮伙','米斗',1.26,2],
  cash:[-2.72,-1.91,-1,'核钱书手','书卷',1.2,2],
  stores:[2.69,-1.93,-1,'查仓粮吏','米斗',1.19,2],
  watch:[-3.21,-2.32,-1,'验炭铺伙','炭筐',1.17,1],
  inn:[2.73,-1.66,-1,'脚店掌勺人','汤碗',1.13,2],
  clerk:[2.48,-1.81,-1,'秤户抄手','书卷',1.18,2],
  home:[2.39,-1.85,-.29,'理衣柴户',1,1.19,1],
  family:[-2.69,1.71,1,'淘米家人','米斗',1.13,2],
  bake:[-2.48,1.94,1,'添火蒸工','火钳',1.08,1],
  flour:[-2.67,1.98,1,'筛面磨户','麦筛',1.16,2],
  bunk:[-2.69,2.52,1,'晾衣栈户',0,1.51,2],
  dumpling:[-2.37,-1.8,-1,'整笼面师','麦筛',1.19,2],
  stack:[-2.94,1.98,1,'捆柴栈户','束薪',1.16,4],
  brazier:[2.46,1.84,1,'试火炭工','火钳',1.08,2],
  soup:[-2.37,1.56,1,'施汤人','汤碗',1.13,1]
}
const fuelTrips={
  wood:[1,'运薪脚夫','腳店','束薪'],basket:[-1,'运炭脚夫','腳店','炭筐'],
  coals:[1,'送炭脚夫','腳店','炭筐'],rice:[1,'收粮脚夫','米行','米斗'],
  grain:[1,'送麦脚夫','糧斛','米斗'],carry:[-1,'换担脚夫','腳店','炭筐'],
  shed:[-1,'送柴脚夫','腳店','束薪'],balance:[-1,'过秤脚夫','腳店','炭筐'],
  transfer:[1,'交粮脚夫','米行','米斗'],weigh:[-1,'候秤粮客','糧斛'],
  dough:[1,'领面脚夫','糧斛','麦筛'],meal:[-1,'送饼脚夫','蒸餅','蒸饼'],
  oven:[-1,'送胡饼脚夫','蒸餅','胡饼盘'],broth:[1,'候汤食客','湯餅']
}
for(const l of fuelWardLots){
  // Side kitchens open directly onto the cross court. Keep both
  // shoulders of the main walk clear and staff the stove instead.
  const wing=l.use==='bake'&&l.site==='bundle'
  if(fuelSales[l.use]&&!wing)exchange(l,...fuelSales[l.use])
  if(fuelWork[l.use])tend(l,...fuelWork[l.use])
  if(fuelTrips[l.use])trip(l,...fuelTrips[l.use])
}

const early=new Set(['take','load','pack','porters','wood','basket','coals','rice','meal','grain',
  'carry','weigh','dough','oven','broth','shed','balance','transfer','stores','bake','kitchen'])
const late=new Set(['inn','meal','oven','broth','bake','kitchen','cash','rest','watch','parcels'])
const harvest=new Set(['grain','rice','weigh','transfer','stores','dough'])
const dyeing=new Set(['blue','dip','dry','air','tenter','twist'])
const fire=new Set(['wood','coals','basket','shed','balance','brazier','stack'])
function open(row,time,wet,season){
  const {house:{use},route,delivery,point,work}=row
  if(wet>.2&&!point?.indoor)return false
  if(season==='winter'&&dyeing.has(use))return false
  if(work&&!onDuty(work,time,wet))return false
  if(time===0)return !!work||early.has(use)&&(!route||!!delivery)
  if(time===2)return late.has(use)||season==='summer'&&dyeing.has(use)||
    season==='autumn'&&harvest.has(use)||season==='winter'&&fire.has(use)||
    !!work&&['family','home','rent','bunk','clerk','soup'].includes(use)
  return true
}

export function fuelDyeLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++)
    for(let j=Math.floor((p.z-range)/48);j<=Math.floor((p.z+range)/48);j++){
      const local=cells.get(i*1024+j)
      if(!local)continue
      for(const row of local){
        const d=(row.x-p.x)**2+(row.z-p.z)**2
        if(d>range*range||!open(row,time,wet,season))continue
        if(row.point?.indoor&&row.point.floorY===undefined){
          const l=row.house
          row.point.floorY=datum(l.x,l.z)+l.deck[0]
          if(row.guest)row.guest.floorY=row.point.floorY
        }
        rows.push({...row,r:Math.sqrt(d)})
      }
    }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
