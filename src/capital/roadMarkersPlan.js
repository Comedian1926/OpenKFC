import {gateBridges} from './moatPlan.js'
import {villages} from './roadVillages.js'
import {nearbyRoads} from './course.js'
import {distance} from './survey.js'
import {streetSection,shoulder} from './verges.js'
import {datum} from './relief.js'

// Stations are metres along the real carriageway from the centre of the
// crossing. Signed hands use bridge.point, not the skew city wall frame.
// Inside the wall the choice is the radial street vs the wall lane. On the
// plain it is the bridge vs the bank, then the working yards vs the trunk.
// Names describe destinations in this map. No historical distances implied.
const approaches=[
  // gate, city destination, city station/hand, country destination, bank station/hand
  ['卫州门','天波门',-61.5,-1,'腳店',20,1],
  ['新酸枣门','景龙门',-61.5,1,'腳店',20,-1],
  ['新封丘门','旧封丘门',-59.5,-1,'腳店',16,1],
  ['陈桥门','旧封丘门',-65.5,1,'糧院',16,-1], // turn west on the north cross street
  ['新曹门','旧曹门',-83,-1,'新宋门',16,-1], // north entrance of Shangqing, then south on the far bank
  ['新宋门','旧宋门',-61.5,-1,'腳店',16,1],
  ['陈州门','保康门',-61.5,-1,'糧院',16,1],
  ['南薰门','朱雀门',-55,1,'南市',25,1], // no verge between the barbican and stone bridge
  ['戴楼门','崇明门',-61.5,-1,'糧院',16,1],
  ['顺天门','旧郑门',-61.5,-1,'金明池',16,1],
  ['万胜门','梁门',-61.5,1,'渡口',17,-1],
  ['固子门','望汴客邸',-61.5,1,'糧倉',16,-1]
]

// Confirm the turn at the actual mouths, before the lane disappears behind
// the first shed. Keep the original road, reservations and village seeds.
const turns=['wz-cart','sz-inn','fq-relay','cq-fair','cq-granary','xs-fair',
  'cz-relay','cz-granary','dl-inn','dl-granary','st-fair']
const bridgeFor=name=>gateBridges.find(b=>b.name===name)
export const roadMarkerSites=[]
function site(bridge,key,station,hand,inward,outward,target){
  const {sx,sz,name,point}=bridge
  const [u,v]=point(0,station)
  const road=streetSection(nearbyRoads(u,v).find(l=>distance(u,v,l)<.001))
  const k=(u-road.x)*road.c+(v-road.z)*road.s
  const edge=Math.max(road.half,shoulder(road,k,-hand))
  // Keep clear of the gutter inside and the first seeded furrow outside.
  const offset=key==='city'||name==='万胜门'?1.55:name==='新曹门'?.95:1.25
  const [x,z]=point(hand*(edge+offset),station)
  const [tx,tz]=target??[x+sx,z+sz]
  const len=Math.hypot(tx-x,tz-z)
  const arms=[
    {text:inward,axis:[-sx,-sz],level:2.11},
    {text:outward,axis:[(tx-x)/len,(tz-z)/len],level:2.58}
  ]
  const id='road-marker/'+name+'/'+key
  roadMarkerSites.push({id,gate:name,key,x,z,y:datum(x,z),axis:[sx,sz],arms,station,hand,
    // Leave the shoulder open beside the existing waiting halls.
    seat:key==='bank'&&!['卫州门','南薰门'].includes(name),view:[...point(0,station-(target?5:0)),x,z,.08]})
}
for(const [name,city,a,s,country,b,t] of approaches){
  const bridge=bridgeFor(name)
  site(bridge,'city',a,s,city,name)
  site(bridge,'bank',b,t,name,country,name==='新曹门'?bridgeFor(country).point(0,16):null)
}
for(const key of turns){
  const {gate,main,elbow,type}=villages.find(v=>v.id==='road/'+key)
  const b=bridgeFor(gate),[x,z]=main
  const station=(x-b.x)*b.sx+(z-b.z)*b.sz
  const hand=Math.sign((elbow[0]-x)*b.sz-(elbow[1]-z)*b.sx)
  site(b,key,station-(key==='cz-relay'?5.25:4.9),hand,gate,type==='granary'?'糧院':'腳店',elbow)
}
