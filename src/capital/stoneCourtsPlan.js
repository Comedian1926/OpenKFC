import {facing,yawOf} from './bearing.js'
import {registryPoint as point,registryStair,registryStation} from './registryWardPlan.js'

export const stoneCourtsLots=[],stoneCourtsPaths=[],stoneCourtsWalls=[],stoneCourtsWalks=[]
const types=new Map()
// Trades and addresses are fictional. All widths and depths are full spans.
// D door, S counter, W lattice, B plaster, O open, R rail. The narrow
// back streets have no room for a second stair outside the party wall.
function house(use,name,w,d,h,rise,hip,front,rear,goods,upper='',hand=1){
  const rooms=goods.split(' '),levels=rooms.length,over=levels>1?.73:.62
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.84,
    tint:levels>1?0x516567:hip>.4?0x6e7875:0x827668}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  types.set(use,{use,name,w,d,h,rise,front,rear,upper,hand,rooms,roof,over,levels,
    pitch:w/front.length,deck:rooms.map((_,i)=>.16+i*3.2),through:rear.includes('D'),
    prototype:'stone-courts/'+use})
}
house('ticket','寄装票楼',7.64,8.32,7.25,2.66,.29,'SDS','BDW','tags lock','WWR')
house('pawl','典物夹楼',7.53,8.35,7.59,2.72,0,'BDS','WDB','lock shelf','WBW',-1)
house('baggage','收囊过楼',7.57,8.31,7.17,2.54,.36,'ODW','RDS','bag cases','RRW',-1)
house('lantern','灯市望更阁',8.29,8.62,10.82,3.22,.83,'RDS','ODR','lamp tags drum','WRR')
house('guild','车行会楼',9.6,8.63,8.14,3.18,.71,'ODS','WDR','petition tea','RRR',-1)
house('counter','合券行楼',8.33,8.43,7.77,2.95,.52,'SDW','BDS','seal cases','RWR')
house('silk','绢肆上宅',7.63,8.29,7.48,2.45,.13,'SDO','BBW','loom bed','RWW')
house('inn','行脚客栈',7.71,8.48,7.62,2.86,.46,'RDS','WWB','bag bed','WRW',-1)
house('merchant','东家内宅',9.58,8.68,7.98,3.04,.59,'WDW','BWB','go bed','WRW')
house('linen','布商小阁',7.59,8.42,7.31,2.72,0,'WDS','BWW','thread shelf','WWR',-1)
house('feast','投宿食楼',8.29,8.38,7.89,2.94,.63,'ODS','WBB','stove bed','WRR')
house('ledger','交引总阁',9.51,8.72,10.97,3.42,.68,'WDS','BWB','tags shelf letter','RWW',-1)
house('rest','汤茶歇脚楼',7.64,8.4,7.61,2.86,.76,'ODO','WRR','tea go','RRR')
house('ward','寄物栈房',7.52,8.39,7.1,2.54,.18,'BDS','BBW','cases lock','BWW')
house('family','缝衣人家',7.67,8.34,7.23,2.42,.24,'WDO','WBB','thread bed','WRW',-1)
house('music','听弦茶阁',8.52,8.49,10.83,3.36,.94,'RDO','RRW','tea go qin','RRR',-1)
house('joint','缀辐小馆',7.48,4.42,4.26,2.04,.31,'WDS','BDW','press')
house('weigh','过货计筹房',7.32,4.32,4.12,1.91,0,'SDO','WDS','tags')
house('tea','行茶穿廊',7.43,4.19,3.88,2.07,.74,'RDO','RDO','tea')
house('porter','交担夹门',7.47,4.37,3.91,1.73,.17,'ODS','WDR','bag')
house('cloth','收线过厅',7.65,4.25,4.37,2.12,.42,'SDW','BDR','thread')
house('lamp','掌灯穿亭',7.4,4.28,4.44,2.21,.85,'RDR','ODO','lamp')
house('water','汲水棚',7.51,4.35,3.76,1.64,.12,'ODO','BDO','basin')
house('seal','朱印铺',7.57,4.29,3.87,1.68,0,'SDS','WDB','seal')
house('scroll','检券轩',7.33,4.31,4.28,2.26,.56,'WDO','WDR','roll')
house('stove','炊饼舍',7.54,4.44,4.1,1.92,.21,'RDS','WWB','stove')
house('vat','存酒间',7.32,4.25,3.7,1.77,0,'BDS','BBB','vat')
house('slips','代书铺',7.5,4.36,4.28,2.02,.37,'WDS','BWW','letter')
house('chest','寄箱舍',7.49,4.27,3.84,1.68,.16,'SDW','BWB','chest')
house('room','歇夜小舍',7.53,4.43,3.93,1.83,.32,'WDW','WBW','bed')
// A side doorway replaces one entire work bay. The counter faces it.
// Positive hand exits to local +X, negative hand to -X.
function elbow(use,name,hand,goods,w,d,h,hip,front){
  house(use,name,w,d,h,2.12,hip,front,'BBB',goods,'',hand)
  Object.assign(types.get(use),{corner:true,through:true})
}
elbow('turn','折角寄囊店',1,'bag',7.56,5.96,4.58,.64,'SDR')
elbow('mark','转角押契铺',-1,'seal',7.6,5.83,4.28,.27,'WDS')
elbow('cups','转巷茶肆',-1,'tea',8.25,6.26,4.72,.92,'ODS')
elbow('cord','绳绦穿铺',1,'thread',8.22,6.08,4.25,.14,'SDO')

function edge(id,p,q,width,cart=false){
  if(Math.hypot(p[0]-q[0],p[1]-q[1])<.08)return
  const line=[...p,...q]
  line.id=id
  if(width){
    line.push(width)
    stoneCourtsPaths.push(line)
  }else{
    line.cart=cart
    line.side=q[0]>p[0]?0:q[0]<p[0]?2:q[1]>p[1]?3:1
    stoneCourtsWalls.push(line)
  }
}
// Wall end points run along local +X. The loaded handcart stands on
// the +Z side of the wall, behind the clear straight run to the next door.
function yard(key,x,z,side){
  const at=(u,v)=>point({x,z,side},u,v)
  for(const t of [-1,1])edge('stone-courts/'+key+'/return/'+t,
    at(-2.15*t,-3.85*t),at(2.15*t,-3.85*t),0,t===1)
  edge('stone-courts/'+key+'/apron',at(0,-1.05),at(0,1.6),4.2)
}

export function stoneDoors(l){
  const {w,d,hand}=l
  return [[0,d/2,0,l.pitch-.4],...(!l.through?[]:
    l.corner?[[hand*w/2,0,hand,2.46]]:[[0,-d/2,2,l.pitch-.4]])]
}
function visit(l){
  const at=(u,v)=>point(l,u,v)
  const {x,landing}=registryStair(l),flight=[at(0,landing),at(x,landing),at(x,-landing),at(0,-landing)]
  const path=[]
  for(let i=0;i<l.levels;i++){
    if(i)path.push(...flight)
    const {x:u,z,height}=registryStation(l,i)
    path.push([l.x,l.z,...at(u,z),Math.atan2(height-1.67,Math.hypot(u,z)),0,1.35])
  }
  if(l.levels===3)path.push([l.x,l.z,...at(0,18),-.1,0,1.6])
  for(let i=1;i<l.levels;i++)path.push(...flight.slice().reverse(),at(0,0))
  return path
}

// Each itinerary starts at an existing road centre. The first verge is
// already paved. Walk back through visited shops without repeating climbs.
function lane(key,name,points,exit=false){
  const id='stone-courts/'+key,route=[points[0]],back=[points[0]]
  let last,levels=0
  function join(q,label){
    if(last)edge(id+'/path/'+label,last,q,1.38)
    last=q
  }
  for(let i=1;i<points.length;i++){
    const p=points[i],[x,z,use,side]=p
    if(!use){
      if(!exit||i<points.length-1)join(p,i)
      route.push(p)
      back.push(p)
      continue
    }
    const l={...types.get(use),id:id+'/'+use,x,z,side,yaw:yawOf({side})}
    stoneCourtsLots.push(l)
    levels+=l.levels
    const [front,rear]=stoneDoors(l).map(([u,v,turn])=>{
      const [c,s]=facing({side:0},turn)
      return point(l,u+.29*s,v+.29*c)
    })
    join(front,use)
    route.push(front,...visit(l),rear??front)
    if(rear)back.push(front,[x,z],rear)
    else back.push(front)
    last=rear??front
  }
  if(!exit)route.push(...back.slice(0,-1).reverse())
  const path=[]
  let metres=0
  for(const [i,p] of route.entries()){
    const [x,z]=p,[a,b]=route[i+1]??route[i-1]
    const length=Math.hypot(a-x,b-z),n=Math.ceil(length/18)
    if(!n&&p.length===2)continue
    path.push(p.length>2?p:[x,z,a,b,.035])
    if(i===route.length-1)break
    metres+=length
    for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.035])
  }
  stoneCourtsWalks.push({id:id+'/walk',name,district:'内城东坊',path,
    budget:Math.ceil(metres/2+levels*3+20)})
}

// North cross street and the winding lanes east of the old residential courts.
lane('wheels','北横街穿收囊楼，过装车院验票',[
  [715.91,-1229.92],[718,-1222],[718,-1206,'weigh',2],[718,-1195,'baggage',2],
  [718,-1189],[722,-1183],[722,-1159],[720.5,-1157],[720.5,-1153,'porter',2],
  [720.5,-1139,'ticket',2],[720.5,-1129],[722,-1116],[726,-1110],[736,-1108],[739,-1108],
  [754,-1107],[756.83,-1104.83]],true)
yard('wheels',720.5,-1147,3)
lane('ink','旧巷穿朱印铺，到布商阁看账册',[
  [923.67,-1106.9],[922,-1108],[916,-1115],[903,-1128],[903,-1134],[893,-1151],
  [880,-1150,'seal',1],[867,-1150,'linen',1]])
lane('pass','横巷穿过验券房与行楼到夹街',[
  [945.98,-1136.86],[947,-1140],[948,-1147,'turn',0],[953.5,-1147],[956,-1153],[977,-1153],
  [982,-1152],[987,-1152],[1001,-1148],[1007,-1147],[1014,-1145,'cord',3],
  [1014,-1136,'scroll',2],[1014,-1125,'counter',2],[1010,-1110],
  [1010.5,-1091,'joint',2],[1010.5,-1081,'pawl',2],[1010.5,-1071,'tea',2],
  [1010.5,-1067.8],[1008,-1067.8],[1005,-1061],[1000.86,-1056.02]],true)
lane('lamp','从投宿夹巷穿茶廊上灯市望更阁',[
  [1095,-1137],[1096,-1140],[1105,-1142],[1105,-1145.5,'tea',0],[1105,-1154.35,'lantern',0]])
lane('east','东直街沿长夹道看交担投宿',[
  [1261.29,-1152.97],[1269,-1153],[1361,-1152],[1367.25,-1152,'porter',3],
  [1380.25,-1152,'guild',3],[1390,-1152,'room',3]])
yard('east',1372.48,-1152,0)
lane('lampwick','穿掌灯亭转寄装行，登阁听弦',[
  [1093.84,-972.1],[1098,-977],[1105,-989],[1105,-997],[1106,-1002],[1109,-1006],
  [1117,-1005],[1141,-996],[1150,-997,'mark',3],[1150,-1007,'ticket',0],
  [1150,-1021,'lamp',0],[1150,-1031,'baggage',0],[1150,-1041,'weigh',0],
  [1150,-1051,'pawl',0],[1150,-1063,'music',0]])
yard('lampwick',1150,-1015,3)
lane('kitchen','旧街西口穿汲水棚，进炊饼舍',[
  [704,-1031],[705,-1026],[705,-1020],[703,-1011.5,'turn',2],
  [694,-1011.5,'water',1],[686,-1011.5,'stove',1]])
lane('string','沿曲巷看收线与代书',[
  [786.16,-1024.99],[784,-1021],[783,-1013],[783,-1005.5,'cloth',2],
  [783,-1001.8],[789,-1001.8],[794,-1001.8],[794,-1006,'slips',0]])
lane('stay','入票楼过交担夹门，循茶亭到脚客栈',[
  [864.14,-1053.98],[862,-1049],[862,-1035],[861.5,-1021.5,'ticket',2],
  [861.5,-1012,'porter',2],[861.5,-1004,'tea',2],[861.5,-995.5,'inn',2]])
lane('paper','过券轩到代书铺',[
  [948.98,-1007.87],[944,-1011],[933,-1010.5,'scroll',1],[922,-1010.5,'slips',1]])
lane('pledge','典物巷转押契铺，穿中楼出后巷',[
  [1018.4,-1024.47],[1015,-1023],[1009,-1022,'mark',1],
  [1009,-1012,'pawl',2],[1009,-1002.5,'turn',2],[998,-1001],[995.85,-998.87]],true)
lane('silk','东夹道过押契铺、穿收线廊入绢肆上宅',[
  [1017.96,-935.82],[1013,-940],[1007.5,-939,'mark',1],[1007.5,-930,'cloth',2],
  [1007.5,-920.5,'silk',2]])
lane('sacks','东直街北岔入券房、上寄装楼、查存箱',[
  [1268.27,-1006.97],[1276,-1007],[1287.5,-1007],[1296,-992],[1298,-974],[1298,-968],
  [1294,-967],[1294,-963,'weigh',2],[1294,-952,'ticket',2],
  [1294,-942,'seal',2],[1294,-936,'chest',2]])

// The routed -800 street bows around these older yards. Keep the gaps
// opposite the surviving shop fronts as the only approaches.
lane('roll','横街西口寄囊，过印铺看交引',[
  [577.21,-818.03],[574,-825],[574,-849],[574,-856.5,'turn',0],
  [583,-856.5,'seal',3],[591.5,-856.5,'ledger',3]])
lane('west','横街西拐饮茶，过缀辐馆访东家',[
  [717.98,-825.66],[718,-833],[718,-840],[714,-855],[712,-863.5,'cups',0],
  [702.5,-863.5,'joint',1],[692.5,-863.5,'merchant',1]])
lane('bales','横街东折入脚行装车天井',[
  [719.98,-825.56],[720,-833],[720,-847],[724,-853],[724.5,-863.5,'cord',0],
  [740.5,-863.5,'guild',3],[746,-863.5],[746,-868],[763,-868],[765,-861.5],
  [769,-861.5,'weigh',3],[777.5,-861.5,'feast',3]])
yard('bales',732.35,-863.5,0)
lane('basin','寄囊后过汲水棚到歇夜小舍',[
  [857.83,-822.08],[864,-829],[869,-837],[871,-845],[871,-859],
  [871,-868,'turn',0],[880,-868,'water',3],[887,-868,'room',3]])
lane('drum','东坊横巷过掌灯亭到客栈',[
  [1121.06,-938.17],[1126,-934],[1150,-931],[1151,-930],[1151,-917],[1149.5,-911,'porter',2],
  [1149.5,-901,'baggage',2],[1149.5,-890,'lamp',2],[1150,-874],[1154,-868],[1168,-864.5],
  [1174,-864.5,'scroll',3],[1184,-864.5,'counter',3],[1194,-864.5,'tea',3],[1203,-864.5,'inn',3]])
lane('guest','从东街往西穿押契铺登交引阁',[
  [1265.83,-720.06],[1253,-720],[1236,-720],[1229,-718,'mark',1],[1229,-705.5,'ledger',2]])

lane('home','东街北转循收囊楼到缝衣人家',[
  [1264.6,-736.97],[1272,-738],[1284,-738],[1293,-739],[1296,-744],
  [1296.5,-753,'seal',0],[1296.5,-761.7,'baggage',0],[1296.5,-772.15,'family',0]])
lane('vat','横街入深巷过汲水棚与酒库',[
  [1146.86,-600.11],[1151,-607],[1154,-655],[1153,-685],[1155,-700],[1155,-707,'water',0],
  [1155,-716,'counter',0],[1155,-721.6],[1150,-721.6],[1144,-721.6],[1137,-722],
  [1094,-715],[1085,-715,'tea',1],[1075,-715,'vat',1]])
lane('loom','东直街经绳绦肆到缝衣楼',[
  [1260,-577],[1267,-577],[1286,-576.5],[1295,-575.5,'cord',3],[1295,-567.3,'cloth',2],
  [1295,-558.9,'family',2]])
lane('court','押契铺过天井，登楼看合券',[
  [1260,-406],[1267,-406],[1288,-406],[1296,-404,'mark',3],[1296,-420,'counter',0],
  [1296,-428.5,'slips',0]])
yard('court',1296,-411.6,3)
lane('receipt','横街南入旧巷，逐院看寄物与缀辐',[
  [1007,-465],[1007,-458],[1009.45,-425],[1010,-417,'porter',2],[1010,-408,'joint',2],
  [1010,-397,'ward',2]])
lane('lodge','后街西口入寄宿行院',[
  [813,-465],[813,-458],[813,-434.4],[818,-432],[856,-432],[865,-430,'cord',3],
  [865,-420,'ticket',2],[865,-407,'feast',2]])
lane('scribe','横街南折寄囊到代书铺',[
  [1152,-465],[1152,-458],[1152,-445],[1156,-442],[1156,-437.5,'turn',2],[1147.5,-437.5,'slips',1]])
lane('turn','夹街过朱印铺和典物楼出东直街',[
  [1260,-505],[1267,-505],[1291,-506],[1292,-505],[1292,-498],[1297.5,-497.1],[1297.5,-493.3,'seal',2],
  [1297.5,-485,'pawl',2],[1297.5,-475,'turn',2],[1290,-476],[1267,-477],[1260,-477]],true)
lane('south','南巷转过押契铺回横街',[
  [527,-432],[534,-432],[555,-432],[556.1,-429.5],[559.75,-429.5,'weigh',3],[568,-429.5,'porter',3],
  [576,-429.5,'mark',3],[576,-437],[576,-458],[576,-465]],true)
lane('night','西直街过后巷访夜灯、看琴棋',[
  [527,-286],[534,-286],[542,-286],[562,-288],[570,-288],[574,-280],[574,-263],
  [579,-258],[579,-253,'lamp',2],[579,-243,'music',2]])
lane('tea','东南短巷北入茶栈与寄物院',[
  [966.86,-227.82],[968,-229],[969,-235],[975,-240],[985,-240],[996,-236],
  [1004.5,-235,'mark',3],[1004.5,-246,'ticket',0],[1004.5,-257,'tea',0],
  [1004.5,-267,'baggage',0],[1004.5,-278,'water',0],[1004.5,-292,'rest',0]])
yard('tea',1004.5,-284,3)

export function stoneCourtsDaylight(field){
  for(const l of stoneCourtsLots)for(const [u,v,turn,width] of stoneDoors(l)){
    const half=(turn%2?l.d:l.w)/2
    field.opening(...point(l,u,v),...facing(l,turn),width,-half,half)
  }
}
const cells=new Map()
function mark(x,z,c,s,w,d){
  const a=Math.abs(c)*w+Math.abs(s)*d,b=Math.abs(s)*w+Math.abs(c)*d
  for(let i=Math.floor((x-a)/32);i<=Math.floor((x+a)/32);i++)
    for(let j=Math.floor((z-b)/32);j<=Math.floor((z+b)/32);j++){
      const k=i*512+j
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push({x,z,c,s,w,d})
    }
}
for(const l of stoneCourtsLots){
  const [c,s]=facing(l)
  mark(l.x,l.z,c,-s,l.roof.hw+.4,l.roof.hd+.4)
}
for(const wall of stoneCourtsWalls){
  const [x,z,a,b]=wall,[c,s]=facing(wall)
  mark((x+a)/2,(z+b)/2,c,-s,2.7,.65)
  if(wall.cart)mark((x+a)/2+1.4*s,(z+b)/2+1.4*c,c,-s,2.4,1.4)
}
for(const [x,z,a,b,width] of stoneCourtsPaths){
  const len=Math.hypot(a-x,b-z)
  mark((x+a)/2,(z+b)/2,(a-x)/len,(b-z)/len,len/2+.35,width/2+.32)
}
export function stoneCourtsClearing(x,z){
  const cell=cells.get(Math.floor(x/32)*512+Math.floor(z/32))
  if(cell)for(const o of cell){
    const u=x-o.x,v=z-o.z
    if(Math.abs(o.c*u+o.s*v)<o.w&&Math.abs(o.c*v-o.s*u)<o.d)return true
  }
  return false
}
