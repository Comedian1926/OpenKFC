import {waters} from './survey.js'
import {riverPosts} from './riverPosts.js'
import {eastTowRoad} from './eastTowPlan.js'
import {facing,yawOf} from './bearing.js'

// Working addresses in the game, in metres. The bank nearest the old
// inspection office is the south bank. The road through 新宋门 is at Z=-19.
const bank=waters.find(w=>w.name==='汴河').sections
export const waterGateWardLots=[],waterGateWardPaths=[],waterGateWardWalls=[],waterGateWardWalks=[]
const types=new Map()
// From local left to right: open, counter, rail, lattice, plaster. A rear
// door opens into the service lane. Each pair of fittings belongs to a deck.
for(const [use,name,w,d,h,rise,hip,front,rear,...rooms] of [
  ['roll','纤班点卯穿堂',10,5.1,4.5,2,.38,'SDR','WDW','tags coats'],
  ['belts','搭膊领还铺',9,4.5,3.75,1.7,0,'RDS','BBW','belts tags'],
  ['tea','姜汤棚',8,4.2,3.6,1.6,.21,'ODO','RBR','pot cups'],
  ['mend','缀肩垫作',9.3,5,3.98,1.83,0,'WDS','BWB','sew belts'],
  ['sleep','轮歇卧房',11.2,5.8,4.15,2.1,.28,'WDW','WBW','bed coats'],
  ['slip','验引副簿房',9,5.4,4.17,2.08,.59,'SDW','BWB','book slips'],
  ['seal','封记小铺',8.1,4.3,3.8,1.66,0,'WDS','WBB','seals book'],
  ['watch','报关望闸楼',13,8.6,7.85,3.1,.86,'WSDRW','BWWWB','flags','drum'],
  ['wait','候闸通廊',11.4,5.2,4.6,2.1,.18,'ODO','RDR','bench tags'],
  ['lamp','更火灯房',8.6,4.6,4.24,2.33,.89,'WDR','BWB','lamps jars'],
  ['bond','寄引库',12.5,6.5,5.22,2.55,0,'BWDSB','BBWWB','chest slips'],
  ['clerk','关吏书楼',11.4,8.4,7.1,2.66,.33,'WDS','BWW','book','slips'],
  ['clock','漏刻直房',9.7,5.3,4.03,1.85,.29,'WDW','WBB','clock bed'],
  ['signal','换旗亭',8.8,4.4,4.8,2.76,.96,'RDR','RBR','flags chest'],
  ['hook','解钩棚',11,5.4,4.58,2,.23,'ODR','BBR','hooks coils'],
  ['tag','货签过所',9.1,4.9,3.88,1.87,0,'SDW','RDB','slips tags'],
  ['scale','复秤高棚',14.2,6.2,5.52,2.45,.38,'RODOS','BBWBB','scale sacks'],
  ['bin','样粮楼',12,8.4,7.45,2.8,.52,'RDS','WBW','bin','book'],
  ['weigh','砝码间',8.3,4.6,3.7,1.6,0,'WDS','BBW','weights scale'],
  ['sack','麻包间',10.6,5.4,4.53,2.2,.4,'RDO','BBR','sacks sew'],
  ['haul','纤头交牌楼',12.6,8.5,7.58,2.94,.68,'WRDSW','WBWBW','tags','flags'],
  ['cloak','蓑衣晾廊',13.4,5,4.23,1.88,0,'RODOR','RRDRR','coats belts'],
  ['wash','洗足棚',8.5,4.8,3.82,2.16,.55,'RDO','BRB','tubs pot'],
  ['rice','添饭食肆',10.5,5.9,4.33,2.48,.3,'SDO','WBB','rice bench'],
  ['bunk','纤户通铺楼',14.4,8.8,7.3,2.42,0,'WSDWW','BWWWB','cups','bed'],
  ['shoes','换草履铺',8.2,4.2,3.66,1.74,.11,'SDR','BBW','shoes straw'],
  ['straw','草绳作',9.8,5.6,4.1,1.94,0,'RDS','WBB','straw coils'],
  ['pole','歇担长廊',16.4,5.6,4.54,1.94,.12,'OODOR','RBDRR','poles bench'],
  ['rack','托架租铺',10,5.2,3.9,1.84,0,'SDR','WBB','pallet tags'],
  ['rain','避雨货楼',13.9,8.6,7.94,3.08,.41,'RRDOS','BBWWB','sacks','chest'],
  ['cover','篷布修补房',10.6,5.8,4.36,2.02,.2,'WDR','BWW','sew cloth'],
  ['crib','临时寄栈',14,6.1,5.25,2.36,0,'RWDOR','BWBBB','bales jars'],
  ['cradle','卸瓮棚',11.8,6,4.26,2.34,.35,'ODR','RBB','jars slings'],
  ['hemp','拣麻行',12,5.2,4.01,1.97,.17,'RDO','BRB','hemp comb'],
  ['draw','牵麻穿棚',14.8,5.1,4.72,2.21,0,'ORDRO','BODRB','comb hemp'],
  ['spin','搓股间',10.2,5.4,4.28,2.42,.49,'WDO','RBB','wheel coils'],
  ['twist','合股长作',17,6.1,4.95,2.07,.15,'RODOR','BRRRB','twist wheel'],
  ['wax','上蜡间',8.6,4.6,3.86,1.65,0,'SDW','BBW','wax pot'],
  ['store','干麻楼',12.7,8.4,7.32,2.6,.38,'WRDSB','BWWBB','hemp','coils'],
  ['splice','接缆穿堂',11.5,5.5,4.34,2.09,.42,'ODS','BDR','splice hooks'],
  ['test','试索廊',17.5,5.8,4.7,2.2,0,'OODOR','BRBRB','test weights'],
  ['eye','编索眼铺',9,4.85,4.12,1.86,.25,'SDO','WBR','slings splice'],
  ['wind','绞盘作楼',13.8,8.7,8.3,3.15,.72,'RSDRW','WBBBW','wheel','hooks'],
  ['peg','楔钉间',8.6,4.8,3.8,1.8,0,'WDS','WBB','pegs chest'],
  ['pulley','滑车修作',10.3,5.1,4.16,2.1,.13,'RDS','BBW','blocks hooks'],
  ['line','盘索交割栈',13.4,6.2,5.35,2.36,.48,'SRDOR','BBDWB','coils scale'],
  ['oil','桐油瓮库',9.5,5.6,4.92,2.39,0,'WDR','BBB','jars wax'],
  ['net','编网作',10.2,4.8,3.75,1.83,.19,'ODR','RBR','net slings'],
  ['cloth','苫布行楼',12.4,8.4,7.48,2.91,.29,'WWDSR','BBWBB','cloth','sew'],
  ['dry','吹晒廊',15,5,4.34,1.89,0,'RODOR','RRDRR','cloth coats'],
  ['meal','候船饭铺',10.8,5.5,4.25,2.27,.4,'ODS','RWB','cups rice'],
  ['pillow','脚客寝楼',13.3,8.6,7.82,2.92,.68,'WSDSW','WBWBW','chest','bed'],
  ['water','供水亭',8.9,5.3,4.56,2.72,.94,'RDR','RRR','pot tubs'],
  ['basket','箩筐行',9.2,4.9,3.89,1.86,0,'SDO','RBB','bin straw'],
  ['transfer','换担门廊',12.1,4.9,4.38,2.08,.24,'RDO','ODR','pallet poles'],
  ['box','代封栈',11.3,6.2,4.72,2.59,.37,'WDS','BWB','bales seals'],
  ['guide','问渡楼',12.8,8.5,8.1,3.08,.83,'SRDOW','BWWWB','slips','flags']
]){
  const levels=rooms.length,over=levels>1?.86:.69,pitch=w/front.length
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.81,
    tint:levels>1?0x52666c:hip>.4?0x647372:0x80786c}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  const through=rear.includes('D'),deck=levels===1?[.16]:[.16,3.36]
  types.set(use,{use,name,w,d,h,rise,front,rear,through,levels,deck,over,pitch,roof,
    rooms:rooms.map(r=>r.split(' ')),prototype:'water-gate/'+use})
}
export function waterGatePoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function stroke(key,width,...points){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    line.id='water-gate/'+key+'/'+(width?'path':'wall')+'/'+i
    if(width)line.push(width)
    const list=width?waterGateWardPaths:waterGateWardWalls
    list.push(line)
  }
}
export function waterGateStair(l){
  return {x:l.w/2-1.25,z:3.21,span:1.8,run:4.8}
}
function tour(key,name,points){
  const path=[]
  points.forEach((p,i)=>{
    const [a,b]=points[i+1]??points[i-1]
    path.push(p.length>2?p:[...p,a,b,.06,0,0])
    if(!points[i+1])return
    const pieces=Math.ceil(Math.hypot(a-p[0],b-p[1])/22)
    for(let k=1;k<pieces;k++)path.push([p[0]+(a-p[0])*k/pieces,p[1]+(b-p[1])*k/pieces,a,b,.05])
  })
  waterGateWardWalks.push({id:'water-gate/walk/'+key,name,district:'东水门内外',path})
}
function visit(l){
  const at=(u,v)=>waterGatePoint(l,u,v),path=[]
  const study=i=>{
    const kind=l.rooms[i][0],height={bench:.41,bed:.55,shoes:.8,pallet:.57,tubs:.46,
      wheel:1.1,blocks:1.1,flags:1.25,drum:1.36,scale:1.64,coils:.93,tags:1.33,net:1.2,lamps:1.39,book:.78,slips:.83,poles:.57,twist:.85,sacks:.81}
    const z=kind==='sacks'?.49:kind==='book'||kind==='slips'?.39:0
    const x=1.32-l.w/2
    return [l.x,l.z,...at(x,z),Math.atan2((height[kind]??.93)-1.67,Math.hypot(x,z)),0,1.35]
  }
  path.push(study(0))
  if(l.levels>1){
    const {x,z}=waterGateStair(l)
    const climb=[at(0,z),at(x,z),at(x,-z),at(0,-z)]
    path.push(...climb,study(1),[l.x,l.z,...at(0,12),-.11,0,1.1])
    if(l.use==='watch')path.push([...at(-4.5,3.45),3291,471,-.03,0,1.8])
    path.push(...climb.reverse(),at(0,0))
  }
  return path
}

// Each strip follows one real polygon face. U goes downstream and V inland.
// Spacing, street breaks and rear courts are hand fitted to the two tree
// passes, existing alleys and the crooked landward ends of each reach.
const edges=new Map()
function yard(key,name,station,side,front,back,exit,wall,street=8){
  const i=bank.findIndex(pair=>pair[side][0]>station)
  const [a,b]=bank[i-1][side],[e,f]=bank[i][side],bearing=Math.atan2(f-b,e-a)
  const c=Math.cos(bearing),s=Math.sin(bearing),axis=[c,s],base=b+(station-a)*s/c
  const at=(u,v)=>[station+c*u-s*(side?v:-v),base+s*u+c*(side?v:-v)]
  const rear=21.8,old=station<3290
  // The old north towpath turns just west of the handover hall.
  const laneAt=u=>key==='inside'?Math.max(4.6,4.14-.138*u):street
  function row(pins,lane){
    return pins.map(([use,u,v])=>{
      const id='water-gate/'+key+'/'+use,[x,z]=at(u,v)
      const l={...types.get(use),id,x,z,u,v,axis,bearing,side:2*side}
      l.yaw=yawOf(l)
      waterGateWardLots.push(l)
      stroke(key+'/'+use,Math.min(1.94,l.pitch-1),at(u,old&&lane===street?laneAt(u)+2.47:lane),at(u,v-l.d/2-.26))
      if(l.through)stroke(key+'/'+use+'/out',Math.min(2.12,l.pitch-1),at(u,v+l.d/2+.26),at(u,rear))
      return l
    })
  }
  const shops=row(front,street),rooms=row(back,rear)
  const gate=shops.find(l=>l.through)
  const ends=[shops[0].u,shops.at(-1).u]
  if(!old){
    stroke(key+'/quay',2.8,...ends.map(u=>at(u,street)))
    edges.set(key,ends.map(u=>at(u,street)))
  }
  const route=[]
  // Pick up the existing east tow walk. Its surveyed 4.2 m road already
  // runs to the pavilion. Don't paint another strip on top of it.
  if(key==='papers')route.push(eastTowRoad(1).at(-1))
  const enter=(l,lane)=>[at(l.u,lane===street?laneAt(l.u):lane),...visit(l)]
  for(const l of shops)if(l!==gate)route.push(...enter(l,street),at(l.u,laneAt(l.u)))
  if(gate){
    const us=[...shops.filter(l=>l.through).map(l=>l.u),exit,...rooms.map(l=>l.u)]
    stroke(key+'/lane',2.44,at(Math.min(...us),rear),at(Math.max(...us),rear))
    stroke(key+'/cut',2.2,at(exit,rear),at(exit,old?laneAt(exit)+2.47:street))
    if(!old)stroke(key+'/return',2.3,at(exit,street),at(exit<0?ends[0]:ends[1],street))
    if(!old)edges.get(key)[exit<0?0:1]=at(exit,street)
    route.push(...enter(gate,street),at(gate.u,rear))
    for(const l of rooms)route.push(...enter(l,rear),at(l.u,rear))
    route.push(at(exit,rear),at(exit,laneAt(exit)))
  }
  if(key==='papers'){
    const post=riverPosts.find(p=>p.name==='东水门'&&p.hall)
    route.push([3197.68359,495.67597],[...post.point(0,-4.6),post.x,post.z,.08,0,1.65])
  }
  if(wall)stroke(key,0,...wall.map(p=>at(...p)))
  tour(key,name,route.filter(([x,z],i)=>!i||Math.hypot(x-route[i-1][0],z-route[i-1][1])>.01||route[i].length>2))
}

yard('inside','东纤道领搭膊入交班巷',3140,0,
  [['belts',-18,15.9],['tea',-6,14.5],['roll',6,14],['mend',19,13]],
  [['sleep',6,28]],-25,[[14,23.9],[14,32.6],[-2,32.6]],4.6)
yard('papers','南纤道对簿封记到验引亭',3165,1,[['seal',-10.6,14],['slip',1.4,13.6]],[],null,null,4.6)
yard('gate','入望闸楼听更鼓转关吏后巷',3380,1,
  [['signal',-23,13.65],['watch',-9,14.85],['lamp',4.2,14.2],['wait',17,13.8]],
  [['bond',-17,28.7],['clerk',-1,28.66],['clock',14,27.8]],26,
  [[-27,23],[-27,35],[22,35],[22,24]])
yard('check','过复秤棚与样粮楼',3490,0,
  [['hook',-27,13.7],['scale',-11,14.4],['weigh',3,13],['tag',15,14],['sack',28,13.7]],
  [['bin',-12,28.65],['seal',1,27.35]],37,[[-21,24],[-21,35],[8,35],[8,25]])
yard('shift','换班领牌晾蓑衣入通铺',3538,1,
  [['wash',-30,13.2],['haul',-16,14.9],['shoes',-2,13.8],['cloak',12,14.2],['tea',26,13]],
  [['rice',22,27.9],['bunk',5,28.8],['straw',-11,27.8],['sleep',-25,28]],-38,
  [[-33,24],[-33,35],[30,35],[30,24]])
yard('pause','歇担转入避雨货栈',3650,0,
  [['pole',-13,14.3],['rain',5,14.85],['rack',21,14]],
  [['cover',-13,28.1],['crib',2,28.5],['cradle',18,28]],31,
  [[-21,23.8],[-21,33.6],[26,33.6]])
yard('fibre','从拣麻到牵股入干麻楼',3755,1,
  [['hemp',-26,14.3],['spin',-12,13.9],['draw',4,14],['wax',19,13.6]],
  [['mend',-21,27.7],['twist',-5,28.3],['store',14,28.7]],31,
  [[-28,24],[-28,35],[23,35],[23,24]])
yard('rope','看接缆试索登绞盘楼',3830,0,
  [['test',-26,14],['eye',-10,13.8],['pulley',3,13.4],['splice',17,14],['peg',30,13.3]],
  [['wind',17,28.9],['net',2,27.7],['oil',-11,27.8],['hook',-25,28]],-38,
  [[-33,23.7],[-33,35.5],[27,35.5],[27,24]])
yard('cover','盘缆验收与苫布晾晒',3930,1,
  [['dry',-24,13.9],['cloth',-7,14.8],['basket',7,13.6],['line',22,14.5]],
  [['box',18,28.35],['cover',4,27.8],['net',-9,27.7],['twist',-26,28.4]],-36,
  [[-37,24],[-37,33.5],[26,33.5]])
yard('jars','卸瓮暂存换担入库',3990,0,
  [['cradle',-24,14.2],['transfer',-9,13.5],['sack',6,14],['box',21,14.6]],
  [['oil',-22,28]],-33,[[-29,24],[-29,33],[-15,33]])
yard('hostel','往虹桥歇脚投宿',4050,1,
  [['meal',-27,14],['pillow',-12,14.9],['water',3,13.9],['tag',16,13.3]],
  [['rice',-5,28],['clock',-19,27.7]],-36,[[-26,24],[-26,33],[2,33]],8.65)
yard('bend','河曲问渡看换担长棚',4060,0,
  [['guide',-17,14.9],['pole',1,14],['shoes',17,13.5]],
  [['rack',-18,27.8]],25,[[-25,24],[-25,32.4],[-11,32.4]])

// The old 4.2 m towpaths stop inside the city. Beyond the moat, skirt the
// existing trees and pass behind the occupied north-bank farm at X=3762.
const connections=new Map()
function link(from,to,...bends){
  const points=[edges.get(from)[1],...bends,edges.get(to)[0]]
  connections.set(from,bends)
  stroke(from+'/to-'+to,from==='check'?1.94:2.55,...points)
}
link('check','pause',[3561,509.3],[3593,515.8],[3617,520.8])
link('pause','rope',[3714,495.1],[3746,468.4],[3770,464.8])
link('rope','jars',[3871,476.5],[3883,457.4],[3907,451.7],[3927,451])
link('jars','bend')
link('gate','shift',[3432,522.4],[3452,540.7],[3468,544.4])
link('shift','fibre',[3596,561.9],[3628,563.3],[3660,562.1],[3692,565.2],[3716,547.5])
link('fibre','cover',[3823,527.1],[3843,525.2],[3875,522.2])
link('cover','hostel',[3985,501],[4005,497.3])

// Two continuous walks over the new dry lanes, including every bend.
// The existing tow-gate walks retain the exclusive crossing of the wall.
function riverside(key,name,chain){
  const points=[]
  for(const [i,stop] of chain.entries()){
    if(i)points.push(...connections.get(chain[i-1]))
    points.push(...edges.get(stop))
  }
  tour(key,name,points)
}
riverside('north','北岸绕村过修索巷往问渡楼',['check','pause','rope','jars','bend'])
riverside('south','南堤从望闸楼循河到脚客店',['gate','shift','fibre','cover','hostel'])

export function waterGateWardDaylight(field){
  for(const l of waterGateWardLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...waterGatePoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.4,-l.w/2,l.w/2)
  }
}

// Grass queries are frequent along the two ribbons. Bucket the actual
// rectangles along X instead of walking both banks for every plant.
const zones=new Map()
function clear(x,z,[c,s],w,d){
  const r=Math.abs(c)*w+Math.abs(s)*d
  for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++){
    if(!zones.has(i))zones.set(i,[])
    zones.get(i).push({x,z,c,s,w,d})
  }
}
for(const l of waterGateWardLots)clear(l.x,l.z,l.axis,l.roof.hw+.35,l.roof.hd+.35)
for(const [x,z,a,b,w=.7] of [...waterGateWardWalls,...waterGateWardPaths]){
  const len=Math.hypot(a-x,b-z)
  clear((x+a)/2,(z+b)/2,[(a-x)/len,(b-z)/len],len/2+.28,w/2+.32)
}
export function waterGateWardClearing(x,z){
  const local=zones.get(Math.floor(x/32))
  if(local)for(const o of local){
    const a=x-o.x,b=z-o.z
    if(Math.abs(o.c*a+o.s*b)<o.w&&Math.abs(o.c*b-o.s*a)<o.d)return true
  }
  return false
}
