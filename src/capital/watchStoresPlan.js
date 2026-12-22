import {facing,yawOf} from './bearing.js'
import {storeFrame} from './watchStoresFrames.js'
import {watchVisits} from './watchStoresVisits.js'

// Fictional guard stores in the two gaps inside the existing ramparts.
// Pitches in metres, +Z faces the court. The two stair hands keep
// the open bay on the centreline of the porter route.
const frames=new Map()
function frame(use,name,spans,d,h,rise,hip,over,front,rear,stock,stair=0,upper=''){
  const posts=[0]
  for(const span of spans)posts.push(posts.at(-1)+span)
  const w=posts.at(-1)
  for(let i=0;i<posts.length;i++)posts[i]-=w/2
  const door=row=>{
    const i=row.indexOf('D')
    return i<0?null:(posts[i]+posts[i+1])/2
  }
  const deck=stair?[.14,3.34]:[.14]
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,cap:.179,wing:hip*.66,
    tint:stair?0x515f62:hip>.4?0x757568:0x726859}
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  if(stair)roof.sweep=.17
  const rooms=stock.split('/').map(pair=>pair.split(' '))
  const lot={use,name,w,d,h,rise,roof,over,posts,bays:spans.length,front,rear,upper,
    entry:door(front),exit:door(rear),through:rear.includes('D'),rooms,levels:deck.length,deck,stair,
    prototype:'watch-stores/'+use}
  // Retain the surveyed step and planting envelope. The construction
  // plan supersedes the regular grid for both openings and geometry.
  const frame=storeFrame(lot)
  if(frame){
    lot.joinery=frame
    lot.prototype+='/court'
  }
  frames.set(use,lot)
}
// D open bay, C trading sill, R rail, B infill, W lattice.

frame('check','验筹穿堂',[2,2.8,2],4.1,4.16,1.8,0,.58,'CDW','BDR','tally tags')
frame('relay','交担棚',[1.82,2.56,1.82],3.75,3.76,1.48,.57,.54,'RDR','RDR','yoke slings')
frame('lift','绞盘过楼',[3.64,2.82,3.64],6.12,7.18,2.31,.56,.72,'RDB','WDW','wheel -/blocks -',1,'RRW')
frame('drums','更鼓楼',[2,1.86,2.8,1.86,2],6,7.12,2.48,.76,.74,'WBDCR','BWBWW','- flags/- drum',-1,'WRRRR')
frame('rest','替直铺',[3.54,2.72,3.54],6,6.94,2.17,0,.69,'WDB','WWB','coats -/bunk -',1,'WRW')
frame('arms','弓矢库',[2.25,2.7,2.25],4.65,4.49,2.1,0,.6,'WDW','BBB','bows arrows')
frame('shaft','理杆作',[2,2.56,2],4,4.1,1.22,.13,.52,'CDR','BWW','arrows poles')
frame('rack','戈架廊',[1.88,2.72,1.88],3.92,4.31,1.85,.44,.56,'RDR','WBB','poles shields')
frame('rig','鞍具间',[2.21,2.62,2.21],4.3,4.16,1.85,.26,.56,'WDR','BWB','saddle belts')
frame('pack','装驮棚',[2.06,2.76,2.06],4.1,4.01,1.72,.62,.6,'RDC','WDR','saddle yoke')
frame('water','备水房',[1.9,2.5,1.9],3.82,3.64,1.38,.46,.53,'CDR','BBW','vats hooks')
frame('fodder','草料厢',[2.28,2.68,2.28],4.32,4.24,1.86,0,.54,'BDR','WBB','hay crib')
frame('light','巡灯房',[1.84,2.48,1.84],3.7,3.83,1.7,.68,.54,'WDC','BWB','lamps tags')
frame('rice','值夜汤房',[2.18,2.56,2.18],4.04,4.02,1.58,.21,.56,'CDC','WBW','rice bowls')
frame('coat','解甲间',[2,2.6,2],4.2,4.22,1.92,.37,.55,'WDR','WWB','shields coats')
frame('sign','传旗廊',[1.95,2.7,1.95],4.1,4.36,2,.69,.56,'RDC','WDR','signal flags')
export const watchStoresLots=[],watchStoresPaths=[],watchStoresWalls=[]
const watchCourts=[]
export function watchStoresPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function line(lines,kind,a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return
  const id='watch-stores/'+kind+'/'+a.join('/')+'/'+b.join('/')
  if(lines.some(l=>l.id===id||l[0]===b[0]&&l[1]===b[1]&&l[2]===a[0]&&l[3]===a[1]))return
  lines.push(Object.assign([...a,...b,...(width?[width]:[])],{id}))
}
function wall(...points){
  for(let i=1;i<points.length;i++)line(watchStoresWalls,'wall',points[i-1],points[i])
}
// A plain point is paved. A point with a view target is a stop on
// existing ground. Never pave inside a building, a stair or the street.
function court(key,name,...route){
  let prev
  const lane=(a,b)=>line(watchStoresPaths,'lane',a,b,1.52)
  const stops=route.map(p=>{
    if(typeof p[0]==='number'){
      if(prev&&p.length===2)lane(prev,p)
      prev=p.length===2?p:null
      return p
    }
    const [use,x,z,side=0]=p,id='watch-stores/'+key+'/'+use
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id}
    watchStoresLots.push(l)
    if(prev)lane(prev,watchStoresPoint(l,l.entry,l.d/2+.64))
    if(l.through)prev=watchStoresPoint(l,l.exit,-l.d/2-.64)
    return l
  })
  watchCourts.push({key,name,stops})
}

// North street to the north parapet. Thread the existing gap between
// the two houses and turn behind the old copse before laying paving.
court('receive','北街尽头·入验筹堂看装驮',[1260,-2130,1261.6,-2145,.08],
  [1261.6,-2135,1261.6,-2146,.09],[1261.6,-2146,1265,-2154,.08],
  [1264,-2149,1265,-2161,.12],[1264.5,-2155],[1265,-2157],
  ['check',1265,-2163.35],[1265,-2167.7],[1259.8,-2167.7],['water',1255.7,-2165.7,1],[1265,-2167.7],
  [1270,-2167.7],[1275,-2166],['rig',1275,-2161.7,2],[1285,-2166],['fodder',1285,-2161.7,2],
  [1289.8,-2166],[1289.8,-2160],[1296,-2160],['rest',1296,-2165],['rice',1296,-2156.6,2],
  [1301.5,-2160])
wall([1259.6,-2161.4],[1260.5,-2161.4])
wall([1289.6,-2158],[1289.6,-2154])
wall([1301,-2154.2],[1301,-2157.6])

court('arms','东垣备料·过担棚入弓矢库',[1301.5,-2160],
  ['relay',1305,-2161.9,3],[1309,-2161.9],[1314,-2161.9],['rack',1314,-2165.9],
  [1324,-2161.9],['shaft',1324,-2166.2],[1334,-2161.9],['arms',1334,-2166.2],
  [1340,-2161.9],['check',1343.6,-2161.9,3],[1348,-2161.9],
  [1353,-2161.9],['coat',1353,-2165.9],['light',1353,-2158.2,2],[1358,-2161.9])
wall([1305,-2166.3],[1305,-2169.2])
wall([1343.6,-2166.2],[1343.6,-2169.1])
wall([1358,-2155.6],[1358,-2159.7])

court('signal','北巡铺下·登更鼓楼过传旗廊',[1358,-2161.9],[1364,-2161.6],
  ['drums',1364,-2166],['water',1364,-2157.6,2],
  [1369.9,-2161.6],['sign',1373,-2161.6,3],[1377,-2161.6],[1382,-2160.2],
  ['rig',1382,-2165.4],[1392,-2160.2],['fodder',1392,-2164.6],[1400,-2160.2])
wall([1373,-2166],[1373,-2169.1])
wall([1377.1,-2168.6],[1377.1,-2163.4])

// The old north patrol stair remains open on the north side of this turn.
court('windlass','角台转运·穿绞盘楼看收担',[1400,-2160.2],[1405,-2159.8],
  ['coat',1405,-2155.1,2],[1416,-2160.1],[1416,-2163.2],
  ['lift',1421,-2163.2,3],[1425.4,-2163.2],[1430,-2164.6],['rice',1430,-2160.2,2],
  [1439,-2164.6],['shaft',1439,-2160.2,2],[1443,-2164.6])
wall([1399.7,-2158],[1399.7,-2153])
wall([1410.4,-2157.9],[1410.4,-2153])
wall([1426,-2166.4],[1426,-2169.3])

court('change','东北角·由替直铺登东垣巡铺',[1443,-2164.6],['pack',1446.7,-2164,3],
  [1450.6,-2164],[1450.6,-2160],[1457,-2160],['rest',1457,-2165.4],
  [1467,-2160],['light',1467,-2165.1],[1476,-2160],['arms',1475,-2165],
  ['rack',1476,-2155.7,2],[1481,-2160],['water',1485,-2160,3],
  [1481,-2150.3],[1485.7,-2148.34,1492.07,-2148.34,.22])
wall([1446.7,-2159.7],[1446.7,-2157])
wall([1471,-2155.2],[1471,-2158])

// Old Cao gate. Enter from both sides of the actual cart road. Leave
// the gatehouse stair and the approach to the Wuzhang landing untouched.
court('north','旧曹门北·穿交担棚看鞍具',[1478,-114,1478,-123,.11],[1478,-120.5],
  ['relay',1478,-123.9],[1478,-129.7],[1482.9,-129.7],[1482.9,-123.4],
  ['water',1486.1,-123.4,3],[1482.9,-129.7],[1482.9,-135.4],['rig',1486.2,-135.4,3],
  [1476,-135.4],['light',1476,-139.5],[1476,-135.4],[1478,-129.7],
  [1478,-123.9,1478,-114,.06],[1478,-114,1478,-105,.12])
wall([1489.3,-126.5],[1489.3,-120.5])
wall([1471.4,-134.1],[1471.4,-141.7])

court('south','旧曹门南·登更楼出城门',[1478,-114,1478,-105,.12],[1478,-107.9],
  ['check',1478,-104.6,2],[1478,-100.8],[1478,-97],['coat',1473.5,-97,1],
  ['rack',1486.2,-97,3],['drums',1477.5,-88.6,2],[1478,-100.8],
  [1478,-104.6,1478,-114,.06],[1478,-114,1500,-114,.12],
  [1491,-114,1500,-114,.28,0,.9],[1500,-114,1518,-114,.09],[1512,-114,1500,-114,.24,0,1])
wall([1482.8,-107.3],[1486.5,-107.3])
wall([1489.3,-104.3],[1489.3,-93.2])
export function watchStoresDaylight(field){
  for(const l of watchStoresLots){
    const [c,s]=facing(l)
    if(l.joinery){
      // The offset lintels leave the original approach open even where
      // there is no pair of posts on the outermost line.
      const a=l.w/2,b=l.d/2
      field.opening(...watchStoresPoint(l,l.entry,b),c,s,l.posts[2]-l.posts[1]-.28,-a,a)
      for(const {x,z,turn,kind,span} of l.joinery.walls){
        if(!'OCR'.includes(kind)||span<.65)continue
        if(turn?Math.abs(x)!==a:Math.abs(z)!==b&&kind!=='C'&&kind!=='O')continue
        const sign=Math.sign(turn?x:z),u=sign*(turn?-z:x),r=turn?b:a
        field.opening(...watchStoresPoint(l,x,z),sign*(turn?-s:c),sign*(turn?c:s),
          span-.28,-r-u,r-u,turn?Math.min(4.5,l.w):l.d)
      }
      continue
    }
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++){
        if(!'DCR'.includes(row[i]))continue
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...watchStoresPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

const cells=new Map()
function reserve(x,z,w,d){
  for(let i=Math.floor((x-w)/32);i<=Math.floor((x+w)/32);i++)
    for(let j=Math.floor((z-d)/32);j<=Math.floor((z+d)/32);j++){
      const key=i*1024+j
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push([x,z,w,d])
    }
}
for(const {x,z,side,roof:{hw,hd}} of watchStoresLots)
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
for(const [x,z,a,b,width=.64] of [...watchStoresPaths,...watchStoresWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function watchStoresClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}

export const watchStoresWalks=watchVisits(watchCourts,watchStoresPoint)
