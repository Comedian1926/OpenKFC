import {facing,yawOf} from './bearing.js'
import {fuelPoint,fuelVisit,fuelTour} from './fuelWardVisits.js'

export {fuelPoint} from './fuelWardVisits.js'
export const fuelWardLots=[],fuelWardPaths=[],fuelWardWalls=[],fuelWardWalks=[]

// Bay spans from local -X. D clear way, O open bay, S trade counter,
// W lattice, R rail, B plaster. Internal lines are at the passage jambs.
// A left stair puts both work stations in the opposite aisle.
const types=new Map()
function frame(use,name,bays,d,h,rise,hip,front,rear,partition,goods,top='',stair=1){
  const w=bays.reduce((a,b)=>a+b),deck=top?[.16,3.36]:[.16]
  const formal=!!top||bays.length>3,over=formal?.8:.63
  const grid=[-w/2]
  for(const span of bays)grid.push(grid.at(-1)+span)
  const door=front.indexOf('D'),pitch=bays[door]
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.82,
    tint:formal?0x50666a:hip?0x697371:0x827465}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  types.set(use,{use,name,grid,w,d,h,front,rear,partition,pitch,roof,over,formal,top,stair,
    rooms:goods.split('/').map(r=>r.split(' ')),levels:deck.length,deck,through:rear.includes('D'),
    prototype:'fuel/'+use})
}
const small=[2.35,2.7,2.35],shop=[2.55,2.5,2.55],long=[2.32,3.36,2.32]
const loft=[2.75,2.56,2.75],hall=[2.82,3.44,2.82],five=[2.15,2.04,2.78,2.04,2.15]
frame('wood','束薪前铺',shop,4.9,3.98,1.8,0,'SDO','BDR','rack','wood straw')
frame('basket','筐炭行',small,4.6,3.8,1.65,.23,'ODS','WDB','','coal bin')
frame('rice','粳米铺',long,5.2,4.22,2.04,.39,'SDS','WDR','counter','bin sacks')
frame('meal','蒸麦食肆',small,4.65,4.15,1.73,0,'RDS','WDB','hearth','steam bench')
frame('grain','杂粮分斗铺',shop,4.8,4,1.7,.12,'SDW','RDB','counter','sacks weights')
frame('coals','分炭穿棚',long,5.45,4.7,2.18,.3,'ODO','RDR','rack','coal wood')
frame('carry','换肩挑担廊',long,4.7,4.32,1.75,0,'ODO','ODO','','yoke bench')
frame('rest','卸箩歇脚间',small,4.6,3.7,1.6,.44,'ODR','BDO','','bench yoke')
frame('weigh','验秤间',shop,5.4,4.5,2.06,.21,'WDS','RDR','counter','scale weights')
frame('dough','磨面穿堂',small,5.3,4.11,1.88,0,'WDO','BDW','hearth','mill sacks')
frame('oven','胡饼烘屋',shop,5.1,4.37,2,0,'ODS','BDB','hearth','oven cakes')
frame('broth','汤饼灶房',long,5.5,4.6,2.08,.19,'ODW','WDO','hearth','stove jars')
frame('ticket','收券门房',small,4.6,3.8,1.7,.26,'WDS','WDW','counter','slips book')
frame('shed','卸柴长栈',hall,6.3,5,2.5,.43,'ODO','RDO','rack','wood yoke')
frame('balance','炭栈大秤场',five,6.55,5.66,2.65,.58,'OODOS','BODRB','scales','scale coal')
frame('transfer','粮担交割廊',five,5.8,4.9,2.26,.24,'RODOR','RBDOR','scales','yoke bin')
frame('cash','结价账楼',loft,8.6,7.31,2.63,.46,'SDW','BDW','','weights/book','WRW')
frame('stores','架粮仓楼',loft,8.8,7.54,2.74,0,'RDO','BDB','','sacks/bin','BRW',-1)
frame('watch','报炭价楼',hall,9,8.04,3.08,.86,'ODS','WDR','','coal/slips','RRR')
frame('inn','脚户宿楼',loft,8.6,7.2,2.62,.31,'WDW','WDW','','pot/bed','WRB',-1)
frame('clerk','押秤人家',shop,5.2,3.98,1.98,0,'WDW','BWB','sleep','bed book')
frame('home','柴户卧房',small,4.9,3.83,1.7,.16,'WDW','WBW','sleep','bed coats')
frame('family','后街灶下人家',long,5.65,4.26,2.21,0,'WDR','BWW','hearth','rice bed')
frame('bake','蒸笼小作',shop,5.15,4.11,1.94,.27,'ODS','BWB','hearth','steam jars')
frame('flour','后巷碾坊',long,5.42,4.38,2,0,'ODW','BBW','rack','mill bin')
frame('bunk','栈户起居楼',loft,8.6,7.29,2.51,.41,'WDW','BWW','','coats/bed','WRW')
frame('dumpling','包子作',small,4.85,4.2,1.81,.26,'SDR','WBB','counter','cakes steam')
frame('stack','干柴架栈',hall,5.12,4.76,2.16,0,'RDO','BBB','rack','wood wood')
frame('brazier','炭炉试火间',shop,5.4,4.35,2.03,.32,'ODR','BWB','hearth','coal stove')
frame('soup','施汤间',small,4.8,3.8,1.69,.51,'RDO','WBW','hearth','pot bench')

function line(key,width,a,b){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.08)return
  const l=[...a,...b]
  l.id='fuel/'+key+(width?'/path/':'/wall/')+l.join('/')
  if(width)l.push(width)
  const list=width?fuelWardPaths:fuelWardWalls
  list.push(l)
}

// Each approach starts at the clear end of a surveyed strip. Its last
// point is on an existing alley. Stop painting before reaching that alley.
// Pins are metres inward and lateral offset. A wing faces the aisle.
const crossings=new Map()
function court(key,name,side,entry,exit,pins,walls=[]){
  const [[x,z]]=entry,[c,s]=facing({side})
  const at=(t,u=0)=>[x-s*t+c*u,z-c*t-s*u]
  const pave=(a,b)=>line(key,1.72,a,b)
  for(const points of [entry,exit])for(let i=1;i<points.length-1;i++)pave(points[i-1],points[i])
  const route=entry.slice().reverse(),spine=route.slice()
  let prev=entry[0]
  for(const [use,t,u=0] of pins){
    if(!use){
      const p=at(t,u)
      pave(prev,p)
      route.push(p)
      spine.push(p)
      prev=p
      continue
    }
    const [x,z]=at(t,u),turn=u>0?3:u<0?1:0
    const lot={...types.get(use),id:'fuel/'+key+'/'+use,site:key,x,z,side:(side+turn)%4}
    lot.yaw=yawOf(lot)
    fuelWardLots.push(lot)
    const door=fuelPoint(lot,0,lot.d/2+.27)
    if(turn){
      const bend=at(t)
      pave(prev,bend)
      pave(bend,door)
      route.push(bend,door,...fuelVisit(lot),door,bend)
      spine.push(bend)
      prev=bend
    }else{
      pave(prev,door)
      route.push(door,...fuelVisit(lot))
      prev=lot.through?fuelPoint(lot,0,-lot.d/2-.27):door
      route.push(prev)
      if(lot.through)spine.push(door,[x,z],prev)
    }
  }
  if(exit.length){
    pave(prev,exit[0])
    route.push(...exit)
    spine.push(...exit)
    crossings.set(key,spine)
  }else{
    route.push(...spine.reverse())
  }
  for(const [u,a,b] of walls)line(key,0,at(a,u),at(b,u))
  fuelWardWalks.push(fuelTour(key,name,route))
}

// West end, then two old back lanes around the occupied block. The long
// middle court crosses the seam at X=1584 between its shed and weighhouse.
court('west','粳米前铺换肩入账楼',3,
  [[1432,-3747],[1391,-3747],[1388,-3750],[1385.758,-3750.358],[1384.059,-3750.63]],
  [[1461,-3747],[1463,-3749],[1463.355,-3751.236],[1463.613,-3752.861]],
  [['grain',4],['carry',13],['cash',22.7]],[[4.04,7.7,9.5],[-4.12,7.7,9.5]])
court('scales','卸柴分炭过秤登报价楼',3,
  [[1530,-3746],[1515,-3746],[1513.107,-3746.301],[1511.408,-3746.571]],
  [[1607,-3746],[1609,-3744],[1624,-3743],[1639,-3743],[1641.226,-3742.896],[1642.945,-3742.815]],
  [['wood',4.5],['coals',15.5],['ticket',28],[null,35,2],[null,45,3],[null,49],['balance',56],['watch',70]],
  [[4.15,8.3,11.2],[-4,19.6,24.4],[6.6,62,75],[-6.6,62,75]])
court('hearth','过交割廊看汤饼灶与柴户',3,
  [[1580,-3599],[1582,-3620],[1583,-3646],[1583.141,-3647.937],[1583.296,-3650.051]],
  [[1628,-3599],[1628,-3595],[1631,-3591],[1632,-3578],[1634,-3572],[1634.125,-3569.628],[1634.215,-3567.91]],
  [['transfer',6],['broth',18],['home',29,4.15],['inn',40]],
  [[-5.4,10.6,44],[5.72,10.8,22]])
court('oven','炉饼坊登栈楼往背巷',2,
  [[1436,-3556],[1436,-3557.28],[1436,-3559]],
  [[1436,-3525],[1436,-3516],[1435,-3515],[1429,-3512],[1415.72,-3512],[1414,-3512]],
  [['basket',4],['oven',13],['stores',24]],[[5.22,1,17],[-5.22,8,17]])
court('house','入秤场看东西厢与后街住户',0,
  [[1306,-3844],[1308,-3842],[1309.501,-3840.499],[1311,-3839]],[],
  [['balance',5],['dumpling',15,-4.8],['home',16,4.9],['cash',26],['soup',36,4.85],
    ['clerk',38,-4.8],['bunk',49]],[[7.95,22,30],[-7.95,22,30]])
court('kiln','从换担棚进蒸麦人家',0,
  [[1583,-3946],[1582,-3945],[1581.508,-3942.701],[1581.064,-3940.628]],[],
  [['carry',4],['meal',14],['family',25]],[[5.38,1,29],[-5.3,4,28]])
court('bowl','从炭筐铺进后院碾坊',3,
  [[1551,-3311],[1528,-3327],[1525.72,-3327],[1524,-3327]],[],
  [['basket',5],['rest',15],['rice',26],['stores',39],['dough',52],['flour',64]],
  [[4.13,8.7,11.3],[-4.15,18.6,22],[4.15,55.9,60]])
court('bundle','柴栈穿廊过蒸笼铺',2,
  [[1441,-4353],[1440,-4356],[1440,-4364],[1440,-4365.88],[1440,-4368]],
  [[1441,-4308],[1431,-4288],[1430.619,-4285.716],[1430.269,-4283.625]],
  [['shed',5],['weigh',16],['bake',26,-4.12],['inn',38]],
  [[5.91,2,42],[-5.91,2,21]])
court('wheat','看麦面入磨至蒸作',1,
  [[1209,-4323.5],[1211.087,-4323.887],[1213.204,-4323.773]],[],
  [['grain',5],['dough',16],['meal',27],['carry',37],['bake',47]],
  [[-4.12,8.8,12],[4,30.7,33]])
court('cakes','蒸饼前店与碾坊对院',1,
  [[1305,-4180],[1316,-4170],[1316.76,-4167.89],[1317.318,-4166.343]],[],
  [['meal',4],['flour',13,-5.2],['soup',14,5.25],['clerk',23]],
  [[9.06,2,25],[-9.06,2,25]])

// Fuel and grain share the old back streets. No new strip is drawn over
// the existing village approaches or the neighbouring lantern courts.
court('flame','炭价楼下转入灶间',3,
  [[2120,-3455],[2119,-3447],[2119.26,-3445.183],[2119.493,-3443.555]],
  [[2166,-3455],[2161,-3482],[2160,-3517],[2161,-3518],[2175,-3522],[2176.443,-3523.699],[2177.508,-3524.952]],
  [['coals',5],['watch',17],['oven',29],['broth',40]],[[6,3,42],[-5.6,25,43]])
court('vouchers','登粮仓到验秤间',3,
  [[1860,-3459],[1861,-3435],[1857,-3431],[1854.727,-3430.627],[1853.104,-3430.361]],
  [[1896,-3459],[1896,-3455],[1913,-3438],[1914.224,-3436.355],[1915.25,-3434.975]],
  [['rice',5],['stores',16],['weigh',28]],[[5.36,2,10],[-5.06,6,9]])
court('tally','后街兑券投宿',3,
  [[1886,-3885],[1825,-3890],[1818,-3890],[1816.476,-3890.227],[1814.379,-3890.54]],
  [[1913,-3885],[1913,-3889],[1914,-3890],[1928,-3895],[1936,-3903],[1936.876,-3904.841],[1937.584,-3906.326]],
  [['ticket',4],['rest',12],['inn',21]])
court('sacks','过秤交券再入磨面巷',3,
  [[2300,-4459.5],[2300,-4464],[2299,-4465],[2284,-4468],[2262,-4468],[2259.888,-4467.871],[2257.771,-4467.742]],
  [[2355,-4459.5],[2375,-4462],[2379,-4464]],
  [['weigh',6],['grain',17],['ticket',29],['dough',41],['rest',50]],
  [[4.12,10,13.4],[-4.12,44.8,46.5]])
court('fire','从换肩廊进东西柴场',0,
  [[2599,-4314],[2598,-4313],[2590,-4291],[2592,-4271],[2601,-4262],[2601.473,-4259.725],[2601.823,-4258.041]],[],
  [['transfer',5],['stack',15,5.7],['brazier',16,-5.72],['bunk',27]],
  [[9.5,2,31],[-9.5,2,31]])
court('bran','卸担至面坊与灶房',3,
  [[2295,-4029],[2278,-4042],[2277,-4043],[2270,-4059],[2269,-4073],[2268.898,-4075.354],[2268.806,-4077.472]],[],
  [['carry',5],['cash',17],['broth',31],['oven',43],['family',54]],
  [[4.12,35,39],[-4.1,46.9,50]])
court('bread','肩柴入栈至饼作民居',0,
  [[2302,-4136],[2300,-4128],[2300,-4098],[2299,-4097],[2291,-4097],[2288.854,-4096.907],[2287.211,-4096.835]],[],
  [['wood',4],['basket',15],['rice',26],['meal',37],['home',48]],
  [[4.1,7.8,11.3],[-4.12,29.9,33.2]])
court('market','大秤场进后街汤铺',0,
  [[2451,-3424],[2438,-3415],[2435,-3414],[2432.793,-3413.704],[2431.162,-3413.486]],[],
  [['balance',5],['soup',15,-5.21],['dumpling',16,5.32],['bunk',26]],
  [[8.98,3,29],[-8.6,21,29]])
court('straw','束薪过秤至炊作',2,
  [[2446,-3546],[2452,-3595],[2454,-3597],[2464,-3599],[2472,-3600],[2492,-3600],[2493.88,-3600],[2496,-3600]],
  [[2446,-3516],[2447.052,-3513.896],[2448,-3512]],
  [['shed',5],['weigh',15],['broth',25]],[[5.62,2,28],[-5.85,5,28]])
court('basket','从筐炭行穿廊到粮栈',2,
  [[2738,-3603],[2775,-3601],[2777.355,-3600.703],[2779.062,-3600.488]],
  [[2738,-3556],[2724,-3556],[2722.288,-3556.4],[2720.614,-3556.791]],
  [['basket',5],['rest',14],['grain',24],['stores',37]],[[4.1,8.6,10.5],[-4.1,17.6,20.2]])
court('relay','挑担过廊登报价楼',2,
  [[2875,-3609],[2882,-3628],[2884,-3630],[2898,-3630],[2899.865,-3629.742],[2901.569,-3629.506]],
  [[2875,-3583],[2877,-3583],[2882,-3578],[2882,-3562],[2880.948,-3559.896],[2880,-3558]],
  [['transfer',5],['watch',18]],[[6.93,1,24],[-6.93,1,24]])

// Cross the original oblique streets between the three courts on foot.
// Omit the shop inspections so the carrier's route never stops at a stair.
fuelWardWalks.push(fuelTour('porter','柴米长街从粮铺挑担过秤到灶下',[
  ...crossings.get('west'),[1491.151,-3748.487],[1496.014,-3779.103],[1484.162,-3780.985],
  [1481.331,-3763.157],[1513.238,-3758.089],...crossings.get('scales'),
  [1641.863,-3719.713],[1683.171,-3717.779],[1681.784,-3688.164],
  [1660.807,-3689.146],[1658.81,-3646.497],[1584,-3650],...crossings.get('hearth')
]))

export function fuelWardDaylight(field){
  for(const l of fuelWardLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...fuelPoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.4,-l.w/2,l.w/2)
  }
}

const tiles=new Map()
function clear(x,z,c,s,w,d){
  const dx=Math.abs(c)*w+Math.abs(s)*d,dz=Math.abs(s)*w+Math.abs(c)*d
  for(let i=Math.floor((x-dx)/32);i<=Math.floor((x+dx)/32);i++)
    for(let j=Math.floor((z-dz)/32);j<=Math.floor((z+dz)/32);j++){
      const key=i*1024+j
      if(!tiles.has(key))tiles.set(key,[])
      tiles.get(key).push({x,z,c,s,w,d})
    }
}
for(const l of fuelWardLots){
  const [c,s]=facing(l)
  clear(l.x,l.z,c,-s,l.roof.hw+.3,l.roof.hd+.3)
}
for(const [x,z,a,b,w=.7] of [...fuelWardPaths,...fuelWardWalls]){
  const len=Math.hypot(x-a,z-b)
  clear((x+a)/2,(z+b)/2,(a-x)/len,(b-z)/len,len/2+.22,w/2+.31)
}
export function fuelWardClearing(x,z){
  const local=tiles.get(Math.floor(x/32)*1024+Math.floor(z/32))
  if(local)for(const o of local){
    const u=x-o.x,v=z-o.z
    if(Math.abs(o.c*u+o.s*v)<o.w&&Math.abs(o.c*v-o.s*u)<o.d)return true
  }
  return false
}
