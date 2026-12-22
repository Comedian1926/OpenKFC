import {facing,yawOf} from './bearing.js'
import {westResidencesLots,westPoint,westFlight} from './westResidencesPlan.js'

// Existing timber frames keep their prototype names, floor heights and
// fitted bays. The courts and street names below are for this game map.
const frames=new Map(westResidencesLots.map(l=>[l.use,l]))
export const southeastLinkLots=[],southeastLinkWalls=[],southeastLinkPaths=[],southeastLinkWalks=[]
const prefix='southeast-link/'
function wall(x,z,a,b){
  southeastLinkWalls.push(Object.assign([x,z,a,b],{id:prefix+'wall/'+[x,z,a,b].join('/')}))
}
// Several doors can open onto the same lane. Collect the straight
// stretches as intervals so the ground pass only gets each section once.
const runs=new Map()
function track(p,q){
  const key=[p.join('/'),q.join('/')].sort().join('/')
  const id=prefix+'lane/'+key
  if(!southeastLinkPaths.some(l=>l.id===id))southeastLinkPaths.push(Object.assign([...p,...q,1.36],{id}))
}
function lane(p,q){
  if(!p||Math.hypot(p[0]-q[0],p[1]-q[1])<.1)return
  const axis=p[0]===q[0]?0:p[1]===q[1]?1:null
  if(axis===null){track(p,q);return}
  const key=axis+'/'+p[axis]
  if(!runs.has(key))runs.set(key,{axis,fixed:p[axis],spans:[]})
  runs.get(key).spans.push([p[1-axis],q[1-axis]].sort((a,b)=>a-b))
}

// The first and last points in a yard are on existing roads. Only the
// section between the kerbs gets a track. A spur retraces the ground path
// from its last threshold, without taking the stairs twice.
const spur=(...visits)=>({visits})
function walk(key,name,start,...stages){
  const points=[start]
  function move(p){
    const [a,b]=points.at(-1),[x,z]=p,n=Math.ceil(Math.hypot(x-a,z-b)/26)
    for(let i=1;i<n;i++)points.push([a+(x-a)*i/n,b+(z-b)*i/n])
    if(n)points.push(p)
  }
  function visit(stops,prev,returning=false){
    const back=[]
    function step(p){
      move(p)
      if(returning)back.push(p.slice(0,2))
    }
    if(returning)back.push(prev)
    for(const stop of stops){
      if(stop.visits){visit(stop.visits,prev,true);continue}
      if(typeof stop[0]==='number'){
        lane(prev,stop)
        step(stop)
        prev=stop
        continue
      }
      const [use,x,z,side=0]=stop
      const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:prefix+key+'/'+x+'/'+z}
      southeastLinkLots.push(l)
      const {entry,exit,d,stair,rooms,w}=l,at=(u,v)=>westPoint(l,u,v)
      const front=at(entry,d/2+.96),mid=at(entry,0)
      const look=at((rooms[0][0]?-1:1)*(w/2-1.32),0)
      lane(prev,at(entry,d/2+.64))
      step(front)
      step(stair?mid:[...mid,...look,-.22,0,.54])
      if(stair){
        const flight=westFlight(l).path.map(p=>at(...p))
        for(const p of flight.slice(0,-1))move(p)
        move([...mid,...look,-.29,0,1])
        for(const p of flight.reverse().slice(1))move(p)
        move(mid)
      }
      if(exit==null){
        if(!returning)move(front)
        prev=at(entry,d/2+.64)
      }else{
        if(exit!==entry)step(at(exit,0))
        step(at(exit,-d/2-.96))
        prev=at(exit,-d/2-.64)
      }
    }
    if(returning)for(const p of back.reverse().slice(1))move(p)
  }
  for(const stage of stages){
    if(typeof stage[0]==='number'){move(stage);continue}
    const [street,...stops]=stage
    move(street)
    visit(stops.slice(0,-1))
    move(stops.at(-1))
  }
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=points[i+1]??points[i-1]
    return [...p,x,z,.035]
  })
  southeastLinkWalks.push({id:prefix+'walk/'+key,name,district:'东南横街',path,budget:180})
}

// Leave the old street tree at the narrow throat. The west and east
// ranges share the same entry, with a second passage round the loft.
walk('silk','横街西口·络丝院与绣楼',[505,1140],
  [[576,1140],[576,1133],[576,1120.8],
    spur([561.98,1120.8],['cook',562,1116.5]),
    [577,1120.8],['court',577,1116.7],[577,1111.4],
    spur([586.86,1111.4],['weft',586.8,1107.1]),
    [577,1101.2],['lease',575.7,1097],[577,1092.4],
    spur([573,1092.4],['loft',573,1087]),
    spur([580.9,1092.4],[580.9,1081.9],[573,1081.9],['weft',573,1077.4]),
    [580.9,1092.4],[580,1101],[580,1111.4],[582.7,1111.4],[582.7,1120.8],[576,1120.8],[576,1133],[576,1140]],
  [721,1140])
wall(568.2,1113.6,568.2,1119.5)
wall(581.45,1102.4,581.45,1109)
wall(579,1083.4,579,1090.5)

// Cross the carriageway between the two old rows. The south lane slips
// back beside the receiving house, keeping the goods door clear.
walk('bales','南北对巷·过货行入赁院',[721,1140],
  [[721,1140],[721,1133],[721,1120],[713,1120],['guest',713,1114.4],[713,1120],[721,1120],[721,1133],[721,1140]],
  [[719.5,1140],[719.5,1146.8],['bale',719.5,1151,2],[719.5,1156.4],
    spur([714.5,1156.4],['cook',714,1162,2]),
    spur([722,1156.4],['hemp',722.2,1163,2],[723.36,1170],['lease',724.6,1174,2],['sleep',722.1,1181,2]),
    [727.5,1156.4],[727.5,1146.8],[727.5,1140]],
  [859.994,1140])
wall(718.45,1159,718.45,1167.5)
wall(725.7,1147.8,725.7,1154.5)

// The north-south road follows a bend here. Enter off the actual leg
// and leave by the south opening, between the old row and the bend.
walk('weigh','斜街转角·会账楼与赁屋',[859.994,1140],
  [[864.77,1110],[872.6,1109.175],['ledger',876.92,1110,3],[883,1109.175],
    spur([886.46,1109.175],['rack',885.35,1114,2]),[881.9,1109.175],[881.9,1120.26],
    ['hemp',875.3,1118.9,1],[871.9,1120.26],[871.9,1122.7],
    ['lease',873.175,1127.8,2],[871.9,1133],[871.9,1140]],
  [916.5,1140])
wall(887.9,1117.4,887.9,1121)

// Reach the workshops through the gap between the original storefronts.
// Exit through a different opening on the east side of the block.
walk('cord','绳作夹巷·穿棚过后街',[916.5,1140],
  [[916.5,1140],[916.5,1133],[916.5,1119.6],[934.5,1119.6],
    spur(['rack',935.6,1116.5]),
    [944.5,1119.6],spur(['tea',944.5,1115.2]),
    [954,1119.6],spur(['weft',954,1115.2]),
    [961.7,1119.6],['hemp',961.7,1127,2],[963.06,1133],[963.06,1140]],
  [1004.2,1140])
wall(949.2,1112.2,949.2,1117.6)

// A deep, paired passage. Follow the party wall round the accounting
// house on the way back, leaving the garden boundary intact to the east.
walk('books','后巷邸院·门厅至账房',[1004.2,1140],
  [[1004.2,1140],[1004.2,1133],['court',1004.2,1127.4],[1004.2,1120.2],[1008.3,1120.2],
    ['lease',1007.9,1114.8],[1009.175,1109.6],[1009.875,1109.6],['ledger',1010.7,1104.8],[1009.875,1099.4],
    [1012.8,1099.4],['bale',1012.8,1095],[1012.8,1089.9],['guest',1013.4,1080.7],
    [1012.8,1089.9],[1006.1,1090.8],[1006.1,1099.4],[1009.875,1099.4],
    [1016.95,1099.4],[1016.95,1109.1],[1012.4,1109.1],[1012.4,1120.2],[999.1,1120.2],[999.1,1133],[999.1,1140]],
  [1041,1140])
wall(1008.1,1074,1008.1,1088)
wall(1019,1076.8,1019,1087.4)

walk('rice','东口米行·磨坊后巷与绣楼',[1041,1140],
  [[1041,1140],[1041.1,1146.6],['mill',1041.2,1150.8,2],[1041.1,1146.6],[1051.11,1146.5],
    ['rack',1050,1149.8,2],[1051.11,1146.5],[1051.11,1140]],
  [[1145.3,1140],[1145.3,1146.8],['weigh',1144,1150.8,2],[1142.6,1155.7],
    spur([1143.525,1155.7],['loft',1142.9,1160.6,2]),
    [1150.4,1155.7],[1150.4,1165.8],[1145.125,1165.8],['lease',1146.4,1170.4,2],[1145.125,1174.9],
    [1147.1,1174.9],['cook',1147.08,1178.9,2],[1147.1,1174.9],[1151.4,1174.9],
    [1151.4,1166],[1151.7,1155.7],[1151.7,1146.8],[1151.7,1140]],
  [1175,1140])
wall(1148.6,1157,1148.6,1164)

for(const {axis,fixed,spans} of runs.values()){
  const at=t=>axis?[t,fixed]:[fixed,t]
  spans.sort((a,b)=>a[0]-b[0])
  let [lo,hi]=spans[0]
  for(const [a,b] of spans.slice(1)){
    if(a>hi){track(at(lo),at(hi));lo=a}
    hi=Math.max(hi,b)
  }
  track(at(lo),at(hi))
}

export function southeastLinkDaylight(field){
  for(const l of southeastLinkLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++){
        if(!'DCR'.includes(row[i]))continue
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...westPoint(l,u,sign*l.d/2),sign*c,sign*s,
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
for(const {x,z,side,roof:{hw,hd}} of southeastLinkLots)
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
for(const [x,z,a,b,width=.64] of [...southeastLinkPaths,...southeastLinkWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function southeastLinkClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}
