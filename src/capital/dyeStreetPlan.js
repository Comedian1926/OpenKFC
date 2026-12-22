import {facing,yawOf} from './bearing.js'
import {dyePoint,visitDyeRoom,dyeWalk} from './dyeStreetVisits.js'
export {dyePoint}

export const dyeStreetLots=[],dyeStreetPaths=[],dyeStreetWalls=[],dyeStreetWalks=[]
const types=new Map()
// All four waterways miss this part of the southwest. Carts arrive along
// the routed roads. The names and division of labour are fictional.
// O open bay, D door, R rail, S counter, B plaster, W lattice.
// Frame distinguishes a press bent, hanging poles, gate, loft or shop.
for(const [use,name,frame,w,d,h,rise,hip,front,rear,...goods] of [
  ['take','收坯双柜穿堂','gate',7.5,4.3,4.14,1.76,0,'SDS','WDW','book cloth'],
  ['press','楔榨作','bent',7.3,5.1,4.87,2.11,.32,'ODR','BDR','press vat'],
  ['blue','投靛通棚','pole',7.2,4.6,4.56,2.05,.19,'RDO','RDO','vat dry'],
  ['air','透风晒廊','pole',7.2,3.9,3.82,1.68,0,'ODO','RDR','dry stretch'],
  ['beat','碾练通作','bent',7.35,4.8,4.64,1.91,0,'WDO','BDB','roller cloth'],
  ['print','夹缬印房','gate',7.3,4.4,4.21,1.92,.27,'WDS','WDB','print rack'],
  ['load','脚行交担廊','gate',8.55,4.8,4.45,1.97,.54,'ODS','ODR','scale bales'],
  ['pack','封匹行栈','gate',7.2,4.15,3.84,1.74,.22,'SDR','BDB','tags bales'],
  ['tenter','绷绢过厅','pole',8,5.3,4.68,2.17,.48,'ODW','RDB','stretch dry'],
  ['vault','楼下验色上藏样','loft',8.6,8.6,7.68,2.73,.56,'SDW','WDR','rack','cloth'],
  ['factor','布行过楼','loft',7.4,8.4,7.3,2.52,.25,'RDS','BDW','cloth','book'],
  ['home','前铺上寝楼','loft',7.25,8.4,7.04,2.38,0,'SDW','WBW','print','bed'],
  ['family','染户灶居楼','loft',8.35,8.5,7.25,2.47,.31,'WDW','BWB','pot','bed'],
  ['inn','脚客宿栈','loft',9.3,8.6,7.71,2.92,.68,'RDS','BWW','book','bed'],
  ['guild','五间议价楼','loft',12,8.7,8.05,3.04,.75,'WSDRW','BBWWB','rack','book'],
  ['twist','绞布房','bent',7.45,4.35,4.16,1.88,.27,'RDO','BWR','roller tubs'],
  ['dip','小缸套染棚','pole',7.4,4.35,4.39,1.81,0,'ODO','BRB','vat jars'],
  ['squeeze','压榨高作','bent',8.2,5.15,5.06,2.34,.4,'ODW','BWB','press roller'],
  ['dry','悬杆晒作','pole',9.25,4,4.17,1.91,.31,'ODR','RWR','dry vat'],
  ['silk','展绫敞铺','pole',7.15,4,3.64,1.67,0,'RDS','RRB','stretch cloth'],
  ['sell','色样铺','shop',7.3,4.15,3.8,1.75,.29,'SDS','BWW','rack book'],
  ['blocks','刻版夹缬铺','shop',7.6,4.4,3.95,1.79,0,'WDS','BBW','print chest'],
  ['tailor','裁衣店','shop',8.15,4.25,4.21,1.96,.46,'SDW','WBW','sew coats'],
  ['kitchen','脚行食舍','hearth',7.2,4.4,3.81,1.74,.32,'SDO','BWB','pot bench'],
  ['rent','染工租户','alcove',7.2,4.1,3.54,1.58,0,'WDW','BBW','bed chest'],
  ['store','干匹库','bin',7.6,4.6,4.44,2.05,.15,'BDS','BBB','cloth bales'],
  ['porters','脚夫换牌棚','portico',7.3,4.1,3.87,1.68,.25,'ODR','BRR','tags sacks'],
  ['parcels','包袱行','shop',8.6,4.5,4.27,2.12,0,'RDS','WBB','bales slips'],
  ['board','验尺铺','shop',7.35,4.12,3.93,1.81,.37,'WDR','WBW','book rack']
]){
  const levels=goods.length,over=levels===2?.69:.57
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.82,
    tint:levels===2?0x536770:hip?0x747c79:0x877b70}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  types.set(use,{name,use,frame,w,d,h,rise,front,rear,roof,over,pitch:w/front.length,
    deck:levels===2?[.16,3.36]:[.16],levels,through:rear.includes('D'),
    rooms:goods.map(g=>g.split(' ')),prototype:'dye-street/'+use})
}
function build(key,side,use,x,z){
  const l={...types.get(use),side,x,z,id:'dye-street/'+key+'/'+use,yaw:yawOf({side})}
  dyeStreetLots.push(l)
  return l
}
function line(key,width,...points){
  for(let i=1;i<points.length;i++){
    const l=[...points[i-1],...points[i]]
    if(Math.hypot(l[2]-l[0],l[3]-l[1])<.1)continue
    l.id='dye-street/'+(width?'path/':'wall/')+key+'/'+i
    if(width)l.push(width)
    const list=width?dyeStreetPaths:dyeStreetWalls
    list.push(l)
  }
}

// Each entry starts on an existing road or weaving lane. Skip its shoulder
// when laying paving. Local depth increases through successive doors.
function court(key,name,side,entry,pins,edge,exit){
  const [x,z]=entry.at(-1),at=(t,u=0)=>dyePoint({x,z,side},u,-t)
  const route=entry.slice(),returning=[],ranges=[]
  let start=0
  line(key+'/in',1.45,...entry.slice(1))
  for(const [use,t] of pins){
    const l=build(key,side,use,...at(t))
    const front=t-l.d/2-.27,rear=t+l.d/2+.27
    line(key+'/'+use,1.64,at(start),at(front))
    route.push(...visitDyeRoom(l))
    if(l.through)returning.unshift(at(t))
    ranges.push([t-l.roof.hd,t+l.roof.hd])
    start=rear
  }
  // Short returns between the eaves enclose the wash and drying yards.
  for(let i=1;i<ranges.length;i++)for(const s of [-1,1]){
    const a=ranges[i-1][1]+.24,b=ranges[i][0]-.24
    if(b-a>1.2)line(key+'/'+i+'/'+s,0,at(a,s*edge),at(b,s*edge))
  }
  if(exit){
    line(key+'/out',1.45,at(start),...exit.slice(0,-1))
    route.push(...exit)
  }else route.push(...returning,...entry.slice().reverse())
  dyeStreetWalks.push(dyeWalk(key,name,route))
}

// At the narrow shop rows the lane turns along the eaves. Keep a single
// continuous strip even where a traveller doubles back to the street.
function row(key,name,side,entry,pins){
  const [x,z]=entry.at(-1),along=u=>dyePoint({x,z,side},u,0),route=entry.slice()
  const us=[0,...pins.map(p=>p[1])]
  line(key+'/in',1.46,...entry.slice(1))
  line(key+'/street',1.97,along(Math.min(...us)),along(Math.max(...us)))
  for(const [use,u,v] of pins){
    const l=build(key,side,use,...dyePoint({x,z,side},u,-v))
    line(key+'/'+use,1.58,along(u),dyePoint(l,0,l.d/2+.27))
    route.push(along(u),...visitDyeRoom(l),along(u))
  }
  route.push(...entry.slice().reverse())
  dyeStreetWalks.push(dyeWalk(key,name,route))
}

// The south end of 柳浪 and the east bend of 月白 are existing loom paths.
court('willow','柳浪巷交坯上楼看色',2,[[-2882.517,1927.793],[-2882,1932]],
  [['take',3.8],['inn',14.3]],4.7)
court('moon','月白巷入印房看绞布',3,[[-2897.999,1445.109],[-2898,1442.9],[-2898,1437.5]],
  [['print',4],['air',12.5],['twist',21.4]],3.9)
court('reed','竹筘巷西过两作访染户',1,[[-2831,1008],[-2834.2,1008]],
  [['blue',4],['beat',12.7],['rent',22]],3.65)
court('hemp','麻缕巷南收坯投靛访灶居',2,[[-1728,934],[-1730,936],[-1730,959],[-1730.5,969]],
  [['take',4.4],['blue',13.2],['family',24.2]],4.1)
court('pouch','荷包巷经晒作到榆钱巷口',2,[[-2307.36,917.52],[-2307,924]],
  [['pack',3.7],['air',11.8],['print',20]],3.7,[[-2307,948],[-2307,950],[-2309.455,951.932]])
court('flower','花绢巷口过验色楼访印户',3,[[-2179.599,1291.882],[-2172,1292.5]],
  [['vault',6.1],['press',17.6],['home',28]],4.6)
court('crabapple','海棠巷南从夹缬到前铺后寝',2,[[-2008.961,1155.459],[-2009,1164],[-2014,1165]],
  [['print',4.3],['beat',13.2],['blue',21.5],['home',31]],3.62)

// West road and its 710, 1140 and 1260 cross streets.
court('hall','穿收坯堂上五间议价楼',3,[[-2590.907,1007.006],[-2584,1007]],
  [['load',4.9],['guild',17.2]],6)
court('fold','西长街入绷绢院登样楼',3,[[-2584.97,862.999],[-2577,863],[-2566,863],[-2566,864],[-2547,864]],
  [['tenter',4.7],['vault',16.4]],4.6)
court('receipt','验匹收账入套染作',3,[[-2593.646,1723.014],[-2587,1723]],
  [['factor',5.5],['dip',18.8]],3.7)
court('sacks','南街交担投宿',1,[[-2595.563,2164.023],[-2607,2164]],
  [['load',4.7],['inn',14.8]],4.55)
court('block','北横街上印花下看碾练',3,[[-1800.888,719.011],[-1793,719],[-1787,719],[-1783,721.5]],
  [['pack',4],['beat',13.7],['home',23]],4)
court('clamp','横街循折巷入榨院访染家',2,[[-2442.993,1271.297],[-2449,1280],[-2449.5,1290]],
  [['print',4.1],['press',14.6],['family',26.8]],4.1)
court('lantern','验印登楼看脚行封匹',0,[[-1584.958,2235.639],[-1585,2228],[-1586,2225],[-1586,2217],[-1587,2216],[-1587,2195]],
  [['load',4.8],['vault',16.2],['pack',28.4],['inn',40.2]],4.65)
court('plum','北院碾练染绫入寝楼',0,[[-1297.123,1599.592],[-1297,1592]],
  [['beat',4.6],['blue',13.9],['air',22.4],['home',30.9]],3.7)
court('cloud','南院晒帛入封匹库',2,[[-1295.965,1599.832],[-1297,1627],[-1297,1633]],
  [['factor',5.8],['air',17.3],['store',26.5]],3.65)
court('long','西南长院从投靛到榨染交割',2,[[-1457.648,2018.862],[-1449,2019],[-1440,2019],[-1440,2034],[-1441,2035],[-1441,2050]],
  [['factor',6.3],['blue',17.9],['press',27.7],['beat',37.5],['home',49.4]],3.7)
court('thread','收线过双柜看绷绢与榨作',1,[[-1115.016,1731.002],[-1124,1731]],
  [['take',4.6],['tenter',15.4],['squeeze',28.4]],5)

// Runs of contiguous outward-facing shops, each fitted to a measured
// opening between existing trees, private courts and service entrances.
row('dye','从脚夫换牌处逛染整长街',0,[[-1647,1311],[-1648,1307.5],[-1648,1303]],
  [['porters',-2.4,4.8],['dip',7.8,5.1],['twist',18,4.8],['dry',29.5,5],['sell',41,4.95],['tailor',51.5,4.7],['kitchen',62.4,5.05]])
row('yard','西街穿长巷看套色与刻版',2,[[-2598.154,1297.008],[-2589,1297],[-2554,1297],[-2553,1296],[-2553,1292],[-2544,1292]],
  [['store',-5.5,5],['dip',-15.9,5.23],['silk',-25.8,4.9],['blocks',-35.7,4.9],['sell',-46.4,5.18],['rent',-56.9,4.8]])
row('carrier','竹影巷西访脚行布栈',1,[[-1833.044,2018.999],[-1841,2019],[-1868,2019]],
  [['parcels',12,4.4],['porters',1,4.3],['silk',-9.2,4.5],['rent',-19.7,4.4]])
row('wild','野葛巷西访晒帛铺与食舍',0,[[-2205.721,1881.029],[-2214,1881],[-2215,1880],[-2224,1880]],
  [['silk',4.1,4.4],['dry',-6.4,4.33],['tailor',-17.8,4.37],['kitchen',-28.1,4.31]])
row('south','沿南街看布行包袱与裁衣',3,[[-1466.172,2162.017],[-1454,2161],[-1442,2161]],
  [['porters',2.2,5.5],['board',11.8,6.2],['sell',21.5,5.6],['tailor',31.3,5.8]])
row('cloth','东夹道查验尺码与交担',3,[[-1464.459,1438.049],[-1454,1438],[-1445,1438]],
  [['board',-22.5,4.85],['blocks',-12.2,5.02],['parcels',-1.1,4.75],['porters',10,5.05]])
row('bundles','从车巷进封匹短街',0,[[-1191,2031],[-1191,2026],[-1191,2019]],
  [['twist',5.6,5.8],['store',16.3,5.55],['sell',27.2,5.3],['parcels',38,5.75]])
export function dyeStreetDaylight(field){
  for(const l of dyeStreetLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...dyePoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.4,-l.w/2,l.w/2)
  }
}

// Grass queries are frequent in the scattered courts. Bucket the actual
// rectangles along X instead of scanning the entire plan for every plant.
const zones=new Map()
function clear(x,z,[c,s],w,d){
  const r=Math.abs(c)*w+Math.abs(s)*d
  for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++){
    if(!zones.has(i))zones.set(i,[])
    zones.get(i).push({x,z,c,s,w,d})
  }
}
for(const l of dyeStreetLots)clear(l.x,l.z,[Math.cos(l.yaw),-Math.sin(l.yaw)],l.roof.hw+.35,l.roof.hd+.35)
for(const [x,z,a,b,w=.7] of [...dyeStreetWalls,...dyeStreetPaths]){
  const len=Math.hypot(a-x,b-z)
  clear((x+a)/2,(z+b)/2,[(a-x)/len,(b-z)/len],len/2+.28,w/2+.32)
}
export function dyeStreetClearing(x,z){
  const local=zones.get(Math.floor(x/32))
  if(local)for(const o of local){
    const a=x-o.x,b=z-o.z
    if(Math.abs(o.c*a+o.s*b)<o.w&&Math.abs(o.c*b-o.s*a)<o.d)return true
  }
  return false
}
