import {facing,yawOf} from './bearing.js'
import {caiQuartersPoint,visit,tour,flight} from './caiQuartersVisits.js'

export {caiQuartersPoint}
export const caiQuartersLots=[],caiQuartersPaths=[],caiQuartersWalls=[],caiQuartersWalks=[]

// The frames retain their own stair wells and bay alphabets. The
// survey pin is at floor centre. A rear D always leads out to another lane.
const types=new Map()
function frames(freight,plans){
  for(const [use,name,w,d,h,rise,hip,front,rear,...contents] of plans){
    const levels=contents.length,over=levels===3?1.13:levels===2?.94:.73
    const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*(freight?.86:1.04),
      tint:levels>1?0x506269:hip>.33?0x667372:0x827565}
    if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
    if(levels===3)Object.assign(roof,{sweep:.38,bell:true})
    types.set(use,{use,name,w,d,h,rise,front,rear,through:rear.includes('D'),levels,over,
      pitch:w/front.length,roof,rooms:contents.map(r=>r.split(' ')),
      deck:contents.map((_,i)=>.16+i*(freight?3.2:3.6)),freight,prototype:'cai-quarters/'+use})
  }
}
frames(true,[
  ['rush','换筐小过棚',7.2,4.1,3.68,1.65,.15,'RDO','ODR','hemp slings'],
  ['scale','过秤穿廊',10.2,5.2,4.65,2.14,.31,'ODS','RDR','scale weights'],
  ['leaf','菘菜穿棚',8.4,4.7,3.93,1.85,.18,'SDO','ODR','leaf tubs'],
  ['root','带泥萝卜行',8.1,4.4,3.8,1.73,0,'ODS','BBW','roots straw'],
  ['stall','水芹摊屋',7.4,4.1,3.64,1.55,.23,'SDR','BRB','leaf bench'],
  ['sprout','发豆房',8.6,5.1,4.1,1.87,0,'WDW','BWB','sprouts tubs'],
  ['dry','串菜过廊',9.3,4.8,4.38,2.06,.37,'RDO','RDR','drying roots'],
  ['jar','腌芥小屋',7.45,4.3,3.84,1.82,.22,'WDS','WBB','jars leaf'],
  ['basket','修筐作',7.6,4.2,3.69,1.76,0,'ODW','BWB','splice hemp'],
  ['gourd','冬瓜行',9.4,4.6,4.02,1.86,.48,'SDO','RDR','gourd pallet'],
  ['tally','记担钱铺',7.2,4.1,3.7,1.64,0,'SDW','BBW','slips tags'],
  ['cradle','卸担场',11.1,5.4,4.71,2.31,.13,'ODO','RDR','slings poles'],
  ['wash','淘菜通屋',8.7,5,4.11,1.81,0,'ODO','WDO','tubs leaf'],
  ['bin','豆种房',7.5,4.3,3.91,1.9,.29,'WDR','BWB','bin sacks'],
  ['hemp','缚菜铺',8.1,4.5,3.98,1.73,.2,'RDS','WRB','hemp comb'],
  ['shade','篾席寄放棚',9.7,4.7,4.19,1.98,.11,'RDO','BWR','straw bales'],
  ['gate','验筹穿栈',11.5,8.3,7.27,2.76,.54,'SDR','WDW','tags','book'],
  ['store','寄菜楼',11.6,8.5,7.55,2.89,0,'WDS','BWB','roots','drying'],
  ['rain','吊筐穿楼',13.4,8.6,7.82,3.22,.61,'OODSO','BRDRB','slings','gourd'],
  ['clerk','菜引账房',10.8,8.2,7.11,2.56,.28,'SDW','BBW','seals','slips'],
  ['bunk','脚家栈房',11.8,8.4,7.45,2.67,0,'WDW','BWB','shoes','bed'],
  ['pick','拣菜连栈',14.2,8.4,7.51,2.68,.19,'RWDCR','BWDWB','leaf','sprouts'],
  ['ledger','楼廊验筹房',13.2,8.4,7.95,3.06,.62,'WCDRW','BWDWB','tags','book']
])
// The two upper doors face each other along the centre of the old gap.
// Each wing carries half the span and the passage underneath stays open.
for(const [key,link] of [['pick',-1],['ledger',1]]){
  Object.assign(types.get(key),{link,tower:true,formal:true,bays:5,
    top:link===1?'RRDRR':'RRRRR',back:link===1?'RRRRR':'RRDRR'})
}
frames(false,[
  ['look','两汊望市阁',16.4,10.6,11.42,3.62,.92,'LCDCO','PLLPP','gourd','music','tea'],
  ['music','闻橹连楼',12.7,9.2,7.94,3.23,.77,'OCDLO','PLDLP','seats','music'],
  ['tea','春菜茶楼',11.6,9.1,7.46,2.88,.45,'CDO','LDL','leaf','tea'],
  ['guest','柳阴小邸',12.3,9.4,7.72,2.81,0,'PLDCL','PLPLP','keys','bed'],
  ['rest','宿船小楼',10.8,8.9,7.28,2.55,.29,'LDL','PLL','clogs','bed'],
  ['tiles','对弈小阁',12,9,7.56,2.79,.62,'ODL','PLP','tea','go'],
  ['broth','笋羹灶屋',8.2,4.6,4.21,1.97,.39,'ODC','PLP','hearth roots'],
  ['cook','菜饭穿堂',9.2,5,4.41,2.12,0,'CDO','LDL','leaf hearth'],
  ['quilt','晒被人家',8.6,5,3.96,1.92,.16,'LDL','PPL','quilt bed'],
  ['home','小窗卧房',7.6,4.6,3.76,1.68,0,'PDL','PLP','bed seats'],
  ['teaPot','煎茶小舍',7.5,4.2,3.74,1.74,.36,'LDC','LPP','whisk tea'],
  ['mat','席户',7.3,4.3,3.56,1.61,.09,'LDP','PLL','seats quilt'],
  ['wick','灯草作',8,4.5,3.84,1.83,0,'CDL','PPL','lantern wick'],
  ['porter','歇担穿舍',8.5,4.5,4.05,1.86,.25,'ODO','ODL','yoke seats'],
  ['water','提水巷屋',7.8,4.6,3.91,1.87,.32,'ODL','LPP','urn yoke'],
  ['cake','荷叶糕铺',7.4,4.2,3.62,1.62,.14,'CDO','PPL','cake tea'],
  ['cellar','糟菜瓮房',8.9,5.1,4.2,1.89,0,'LDC','PLP','jars drying'],
  ['board','修案作',8.7,4.8,4.01,1.93,.26,'ODL','LLP','stave blade'],
  ['lamp','点灯茶肆',10.6,5.3,4.94,2.3,.69,'CDL','PLP','lantern'],
  ['bath','洗衣灶间',9.5,5.2,4.33,2.18,.42,'LDO','PPL','tub hearth']
])

function stroke(width,p,q){
  if(!width||p[0]===q[0]&&p[1]===q[1])return
  const l=[...p,...q,width]
  l.id='cai-quarters/path/'+l.join('/')
  caiQuartersPaths.push(l)
}
function wall(x,z,a,b){
  const line=[x,z,a,b]
  line.id='cai-quarters/wall/'+line.join('/')
  caiQuartersWalls.push(line)
}

// Trace the porter's journey. A zero width follows existing paving. A
// single-door address returns to its approach, through halls resume the
// line at the rear step. Never lay a road across a timber floor.
function court(site,name,...nodes){
  const points=[]
  let last,limit=Infinity
  for(const node of nodes){
    if(typeof node[0]==='number'){
      const [x,z,width=1.9]=node
      if(last)stroke(Math.min(width,limit),last,[x,z])
      limit=Infinity
      points.push([x,z])
      last=[x,z]
      continue
    }
    const [use,x,z,side,width=1.8]=node
    const l={...types.get(use),id:'cai-quarters/'+site+'/'+use,site,x,z,side,yaw:yawOf({side})}
    caiQuartersLots.push(l)
    const step=t=>caiQuartersPoint(l,0,t*(l.d/2+.28))
    const clear=l.pitch-.96
    stroke(Math.min(width,clear),last,step(1))
    points.push(...visit(l))
    if(l.through){last=step(-1);limit=clear}
    else points.push(last)
  }
  caiQuartersWalks.push(tour(site,name,points))
}

// West fork, upstream. The tow street bends west here. The stalls
// share a through passage in the gap left by the old orchard.
court('upstream','循西汊过菜棚进小灶',
  [-118,863],[-123,863,0],['leaf',-128,863,1],[-134,863],
  ['cook',-138.5,863,1],[-144,863],['gourd',-148.5,863,1],[-154,863],[-154,866],
  ['teaPot',-158,866,1])
court('roots','沿北弯看新萝卜',
  [-98,871],[-94,871,0],['root',-90,871,3],[-94,875],[-98,875,0])
court('bend','绕河弯穿秤行到船家卧房',
  [-117,894],[-120,894,0],['basket',-125,894,1],[-116,894,0],[-115,911,0],
  [-120,911,0],['scale',-124,911,1],[-129,911],['home',-135,911,1])
court('bucket','东岸汲水看晒被',
  [-78,1050],[-73,1050,0],['wash',-69,1050,3],[-64,1050],['quilt',-58,1050,3])
court('northPier','沿东岸看扎菜和水芹摊',
  [74,972],[80,972,0],['hemp',84,972,3],[79,972,0],[78,983,0],['stall',84,983,3,0])
court('green','沿东汊看水芹与新豆',
  [73,1053],[77,1053,0],['leaf',81,1053,3],[86,1053],[86,1055.5],['sprout',92,1055.5,3],
  [86,1053,0],[73,1053,0],[72,1066,0],['tally',80,1066,3,0])
court('lantern','过小桥北巷穿菜饭堂访小楼',
  [52,1128],[49,1128,0],[35,1128],[35,1116],[30,1116],
  ['cook',30,1111.5,0],[30,1107],[29.55,1107],['rest',29.55,1100,0])

// North cross street and the two boat reaches below it.
court('westBridge','循桥西街看两家沿街小食',
  [-113,1140],['cake',-113,1149.6,2,0],[-103,1140,0],['broth',-103,1149.6,2,0])
court('westYard','沿水进豆种房和腌芥间',
  [-75,1189],['bin',-68,1189,3,0],[-75,1202,0],['jar',-68,1202,3,0])
court('backwater','沿桥南西岸进席户',
  [-95,1204],['home',-105,1204,1,0],[-95,1210,0],[-91,1269,0],['mat',-99,1269,1,0])
court('springs','过东桥看春茶新菜',
  [52,1181],[49,1181,0],['teaPot',44,1181,1])

// Two passages around the trees. The service lane takes three turns
// before reaching the west store. The guesthouse faces the other bank.
court('westStores','穿串菜廊进寄菜后院',
  [-85,1296],[-90,1296,0],[-96,1296],['clerk',-96,1304,2],
  [-109,1296],['dry',-109,1286,0],[-109,1279],
  [-121,1279,1.45],[-121,1277],[-124,1277],['leaf',-129,1277,1],[-134,1277],[-134,1279],
  ['scale',-140,1279,1],[-147,1279],[-147,1294],[-147,1306],
  ['store',-153,1306,1])
court('westHome','由西汊到寄宿人家',
  [-66,1298],[-60,1298,0],['guest',-53,1298,3])
court('eastMarket','东埠拣菜穿水市到内巷',
  [67,1274],[71,1274,0],['root',76,1274,3],[67,1274,0],[65,1288,0],
  [70,1288,0],['wash',75,1288,3],[81,1288],[81,1297],
  [99.3,1297,1.55],['rush',99.3,1303,2],[99.3,1309],[98.8,1309],['tally',98.8,1315,2])
court('innerCourt','穿茶楼到后巷买糕',
  [65,1297],[69,1297,0],[99.3,1297,0],[99.3,1295.5,1.4],[141.5,1295.5,1.35],
  ['tea',141.5,1302,2],[141.5,1309],['cake',141.5,1313,2])
court('eastLoft','登两汊望市阁俯瞰东埠',
  [46,1287],[41,1287,0],['look',34,1287,1])

// At the tightest bend the inner fronts sit along the old, slanting
// towpaths, leaving the actual pontoon and its row of posts untouched.
court('turn','顺汊看缚菜作',
  [-60,1335],[-48,1335,0],['hemp',-41,1335,3])
court('pickle','入弯看糟菜与萝卜',
  [-56,1379],['cellar',-49,1379,3,0],[-57,1391,0],['root',-49,1391,3,0])
court('bins','过支巷看收种寄席',
  [58,1360],[78,1360,0],['bin',78,1369,2,0],[84,1360,0],['shade',84,1353,0,0],
  [95,1360,0],['mat',95,1353,0,0])
court('wash','沿弯巷看补案与汲水',
  [-61,1438],['board',-54,1438,3,0],[-63,1448,0],['water',-54,1448,3,0])
court('rushlight','从旧码头进灯草铺与担架棚',
  [-84,1459],['wick',-94,1459,1,0],[-86,1471,0],['shade',-95,1471,1,0])
court('eastBend','进换筐棚看篾筐',
  [64,1472],[69,1472,0],['rush',72.5,1472,3],[76.5,1472],['basket',80,1472,3])

// Middle pair of bridges. A low transfer hall, high music gallery and
// a dry store turn inwards around the uncut grove. The southern shops
// leave the old street and its parallel alley open all the way through.
court('courtyard','从东岸进货院登连楼',
  [72,1575],[76,1575,0],['rain',82,1575,3],[90,1575],[90,1584],
  [97,1584],['music',97,1591.5,2],[97,1599],
  [97,1584,0],[111.8,1584,1.5],['store',111.8,1591.3,2])
court('middle','从东桥穿筐棚访后灶',
  [52,1582.5],[49,1582.5,0],['rush',45,1582.5,3],[39,1582.5],[33,1582.5],
  ['mat',33,1576,0],[30,1582.5],['broth',30,1592,2])
court('under','随桥南车道入卧房',
  [52,1629],[48,1629,0],[31,1629],['quilt',31,1638,2])
court('street','东桥以南看灯下茶肆和两家菜摊',
  [72,1620],[80,1620,0],['stall',80,1630,2,0],[91,1620,0],['lamp',91,1630,2,0],
  [102,1620,0],['tally',102,1630,2,0])
court('boats','看船从西汊来入桥头洗衣巷',
  [-90,1603.62],[-95,1603,0],[-95,1620,0],[-104,1620,0],['bath',-104,1610,0,0],
  [-116,1620,0],['board',-116,1610,0,0])

// Three working ranges face the water. The back wing's upper chamber
// looks out across a pair of open freight galleries. No seeded tree is
// moved to widen the gap between the last gate and the courtyard wall.
court('haul','从卸担棚穿拣菜楼到后栈',
  [-96,1705],['water',-105,1705,1,0],[-98,1716,0],['basket',-105,1716,1,0],
  [-100,1733,0],[-104,1733,0],['cradle',-108,1733,1],[-113,1733],
  ['pick',-119,1733,1],[-126,1733],['ledger',-132,1733,1],[-139,1733],
  ['bunk',-145,1733,1])
court('laundry','绕西汊东岸换筐棚进洗晒里巷',
  [-78,1724],[-72,1724,0],[-62,1724,1.5],[-62,1723],['rush',-58,1723,3],[-53,1723],
  [-44,1723],['water',-39,1723,3],[-44,1735],[-46,1735],[-46,1739],
  [-50,1739],['wash',-50,1744,2],[-50,1748],['home',-50,1753,2])
court('clock','从河畔入穿堂看芹菜摊',
  [58,1730],[54,1730,0],['gate',48,1730,1],[42,1730],[48,1730,0],
  [58,1730,0],[56,1744,0],['stall',48,1744,1,0],[56,1752,0],
  [51,1752,0],[27,1752],['quilt',27,1746,0])

// South cross street. Approach from the Royal Street on the west, from
// the bridge deck on the east. The upper tea rooms turn back to the water.
court('chess','出御街看棋阁',
  [0,1900],[28,1900,0],[28,1909,0],['tiles',28,1922,2])
court('south','由桥南看记担钱铺',
  [62,1900],[98,1900,0],['tally',98,1912,2,0])
court('winter','看冬菜入瓮',
  [-96,1975],[-100,1975,0],['jar',-105,1975,1])
court('last','过下游菜栈穿堂访后街客舍',
  [-99,2016],[-103,2016.85,0],['gate',-110,2016.85,1],[-118,2016.85],[-118,2016],
  [-127,2016],[-127,2014],['porter',-132,2014,1],[-137,2014],[-137,2016],['guest',-145,2016,1])
wall(-159.5,1295,-159.5,1314)
wall(-146,1314,-158,1314)
wall(25.5,1282,25.5,1296)
wall(136,1317.5,148,1317.5)
wall(93,1600,102,1600)
wall(-149,1724,-128,1724)
wall(-146,1741.7,-129,1741.7)
wall(-123,1741.8,-110,1741.8)
wall(-151.8,2010,-151.8,2023)
wall(22,1930,35,1930)

// Long itineraries follow the existing tow alleys, bridge centrelines
// and skiff landings. No paving, berths or collision added to the river.
const sorting=caiQuartersLots.find(l=>l.use==='pick')
const accounts=caiQuartersLots.find(l=>l.use==='ledger')
caiQuartersWalks.push(
  tour('gallery','穿卸担棚登拣菜楼走飞廊下验筹房',[
    [-100,1733],[-119,1733],...flight(sorting,1),[-119,1733],[-125.5,1733],[-132,1733],
    ...flight(accounts,1).reverse(),[-132,1733],[-139,1733]
  ]),
  tour('pair','从西汊船埠循纤道过双桥到东岸水市',[
    [-89.6,1602.64],[-95,1602.64],[-95,1620],[-85,1620],[0,1620],[62,1620],
    [72,1620],[72,1575],[82,1575],[90,1575],[90,1584],[97,1584],[97,1599]
  ]),
  tour('slip','从东汊舟头入市穿茶楼至糕坊',[
    [63.05,1259.85],[68,1259.85],[64,1297],[99.3,1297],[99.3,1295.5],[141.5,1295.5],
    [141.5,1309]
  ]),
  tour('halls','从西桥随纤道过三进菜栈',[
    [0,1620],[-95,1620],[-95,1690],[-96,1712],[-100,1733],[-139,1733]
  ]),
  tour('waterside','沿西汊看舟埠和串菜廊',[
    [-87,1239.6],[-92,1239.6],[-90,1268],[-85,1296],[-109,1296],[-109,1279],
    [-121,1279],[-121,1277],[-134,1277],[-134,1279],[-147,1279],[-147,1306]
  ])
)
export function caiQuartersDaylight(field){
  for(const l of caiQuartersLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...caiQuartersPoint(l,0,t*l.d/2),c*t,s*t,l.pitch-.42,-l.w/2,l.w/2)
  }
}

// Only grass/crop masking, never alter the existing parcel or tree seeds.
const cells=new Map()
function protect(x,z,w,d,c=1,s=0){
  const r=Math.abs(w*c)+Math.abs(d*s)
  for(let i=Math.floor((x-r)/24);i<=Math.floor((x+r)/24);i++){
    if(!cells.has(i))cells.set(i,[])
    cells.get(i).push({x,z,w,d,c,s})
  }
}
for(const l of caiQuartersLots){
  protect(l.x,l.z,l.roof.hw+.46,l.link?6.95:l.roof.hd+.46,...facing(l))
}
for(const [x,z,a,b,w=.7] of [...caiQuartersPaths,...caiQuartersWalls]){
  const length=Math.hypot(a-x,b-z)
  protect((x+a)/2,(z+b)/2,length/2+.48,w/2+.42,(a-x)/length,(z-b)/length)
}
export function caiQuartersClearing(x,z){
  if(Math.abs(x)>200||z<750||z>2130)return false
  const local=cells.get(Math.floor(x/24))
  if(local)for(const o of local){
    const u=x-o.x,v=z-o.z
    if(Math.abs(u*o.c-v*o.s)<o.w&&Math.abs(v*o.c+u*o.s)<o.d)return true
  }
  return false
}
