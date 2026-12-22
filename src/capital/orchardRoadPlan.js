import {yawOf} from './bearing.js'
import {fruitHamletLots,fruitHamletDaylight,fruitHamletVisit} from './fruitHamletPlan.js'
import {westResidencesLots,westResidencesDaylight,westFlight,westPoint} from './westResidencesPlan.js'
import {groveReturn,groveStrips} from './fruitGrovePlan.js'

// Leave the last cross alley of Rainbow South on the actual furrow edge.
// The northern footpath is narrow. It widens when it reaches the fallow
// column (parcel i=94), which runs into the old orchard's ridge track.
const narrows=[[4754.17,657.49],[4752.65,662.26],[4751.28,667.4],[4749.1,671.79],[4747.35,676.54]]
const ridge=[
  [4721,644.72],[4726.9,645.82],[4732.89,646.63],[4739,647.14],[4751.42,647.64],
  [4757.61,647.98],...narrows,[4753.29,677.17],[4759.07,678.23],
  [4764.66,679.78],[4770.09,681.8],[4780.6,686.73],[4776.97,696.11],
  [4773.16,705.43],[4787.16,711.93],[4782.68,722.77],[4778.51,733.7],
  [4775.02,744.82],[4787,764],[4795.18,771.9],[4803.51,780.59],
  [4803.1,791.77],[4803.1,803.07],[4809.7,806.82],[4815,810.3],[4817,815]
]
const inn=[4770,886],yard=[4681,969],gateA=[4627.103950967314,983],gateB=[4627.081677669659,1045]
const oldLane=[4610,1030],mill=[4578,1080.64],rest=[4436,1213],sheds=[4267,1366.3]
const first=[ridge.at(-1),[4815,842],inn,[4749,911],[4720,936],yard]
const homes=[yard,[4645,983],gateA,[4610,1025],oldLane,[4610,1036],[4615,1042],gateB]
const bend=[gateB,[4606,1056],mill,[4561,1093],[4502,1148],rest]
const slopes=[rest,[4389,1253],[4323,1312],sheds]
const grove=[sheds,[4252,1377],[4191,1440],[4184,1441],[4149,1462],[4146,1465],groveReturn[0]]
export const orchardRoadLots=[],orchardRoadPaths=[],orchardRoadWalls=[],orchardRoadWalks=[]
const prefix='orchard-road/'
function trace(points,width=1.86){
  const edges=width?orchardRoadPaths:orchardRoadWalls
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i]
    if(x===a&&z===b)continue
    const line=[x,z,a,b]
    if(width)line.push(width)
    line.id=prefix+(width?'lane/':'fence/')+edges.length
    edges.push(line)
  }
}
trace(ridge.slice(0,ridge.indexOf(narrows[0])+1),1.14)
trace(narrows,.91)
trace(ridge.slice(ridge.indexOf(narrows.at(-1))),1.14)
for(const leg of [first,homes,bend,slopes,grove])trace(leg,2.32)
// Both existing gates face south. Meet the last centimetre of the old yard
// path outside each gate, leaving the old boundary walls and lots intact.
trace([gateA,[gateA[0],969.2420717912726]],1.32)
trace([gateB,[gateB[0],1040.7812934931833]],1.68)

const farmTypes=new Map(fruitHamletLots.map(l=>[l.use,l]))
const marketTypes=new Map(westResidencesLots.map(l=>[l.use,l]))
function house(site,use,x,z,side,name){
  const farm=farmTypes.has(use),source=(farm?farmTypes:marketTypes).get(use)
  const id=prefix+site+'/'+use
  const lot={...source,id,site:prefix+site,name,x,z,side,yaw:yawOf({side}),farm}
  if(farm){
    lot.entry=westPoint(lot,0,lot.d/2+1)
    delete lot.junction
  }
  orchardRoadLots.push(lot)
  return lot
}
function visit(lot){
  const {entry,exit,d,stair,w}=lot,at=(u,v)=>westPoint(lot,u,v)
  let points
  if(lot.farm)points=fruitHamletVisit(lot)
  else{
    const steps=[[entry,d/2+.95],[entry,0]]
    if(stair)steps.push(...westFlight(lot).path)
    else if(exit!=null){
      if(exit!==entry)steps.push([exit,0])
      steps.push([exit,-d/2-.95])
    }
    points=[...steps,...steps.slice(0,-1).reverse()].map(([u,v])=>at(u,v))
  }
  const focus=at(lot.farm?w*.29:(lot.rooms[0][0]?-1:1)*(w/2-1.32),0)
  points[1]=[...points[1],...focus,-.18,0,.86]
  if(lot.levels===2){
    const i=(points.length-1)/2
    points[i]=[...points[i],...at(0,13),-.24,0,1.04]
  }
  return points
}

// A through hall is part of the path. Pave only the runs on either side
// of it, leaving its timber floor, threshold and rear landing uncovered.
function court(street,via,portal,centre,stops,exit){
  const through=visit(portal),half=through.slice(0,(through.length+1)/2)
  trace([street,...via,half[0]],2.1)
  trace([half.at(-1),centre],2.1)
  const approach=[...via,...half,centre],path=[...approach]
  for(const [lot,...turns] of stops){
    const trip=visit(lot)
    trace([centre,...turns,trip[0]])
    path.push(...turns,...trip,...turns.reverse(),centre)
  }
  if(exit){
    const [door,...tail]=exit,pts=visit(door)
    const outgoing=pts.slice(0,(pts.length+1)/2)
    trace([centre,outgoing[0]],2)
    trace([outgoing.at(-1),...tail],2)
    path.push(...outgoing,...tail)
  }else path.push(...approach.slice(0,-1).reverse(),street)
  return path
}

// From town to farm the street changes from an inn around a receiving
// courtyard to an open threshing yard, a mill hamlet and two field stops.
const lodge=court(inn,[[4778,898]],house('inn','hall',4787,898,3,'果客穿堂'),[4797,898],[
  [house('inn','ledger',4798,886,0,'果行会账楼')],
  [house('inn','cook',4809,891,3,'邸厨'),[4800,891]],
  [house('inn','guest',4809,905,3,'南市客邸'),[4800,905]],
  [house('inn','cart',4794,911,2,'留车棚')]
])
trace([[4781,892],[4781,880],[4815,880],[4815,913],[4806,913]],0)
const load=court(yard,[[4683,973]],house('loads','cart',4683,980,2,'山货穿棚'),[4683,991],[
  [house('loads','rack',4671,990,1,'摊晒间')],
  [house('loads','store',4696,990,3,'收果仓楼')],
  [house('loads','bale',4683,1004,2,'交运行')]
])
trace([[4665,983],[4665,1009],[4676,1009]],0)
trace([[4702,982],[4702,999]],0)
const grind=court(oldLane,[[4603,1030]],house('mill','shade',4592,1030,1,'入坊长廊'),[4578,1030],[
  [house('mill','guest',4563,1029,1,'磨坊客舍')],
  [house('mill','mill',4563,1045,1,'双扇磨坊'),[4574,1045]],
  [house('mill','tea',4593,1045,3,'槐南茶寮'),[4584,1045]],
  [house('mill','weigh',4578,1017,0,'过秤行')]
],[house('mill','hall',4578,1052,2,'垄上穿堂'),[4578,1067],mill])
trace([[4556,1054],[4556,1009],[4570,1009]],0)
trace([[4586,1009],[4599,1009],[4599,1025]],0)
trace([[4599,1036],[4599,1054],[4587,1054]],0)
const tea=court(rest,[[4432,1197]],house('rest','shade',4425,1197,1,'担夫歇脚廊'),[4418,1197],[
  [house('rest','tea',4418,1190,0,'垄边茶铺')]
])
const sort=court(sheds,[[4267,1353]],house('fork','cart',4267,1346,0,'换担棚'),[4267,1332],[
  [house('fork','rack',4276,1332,3,'拣果晒架')],
  [house('fork','store',4258,1332,1,'入园果仓楼')],
  [house('fork','cook',4268.5,1321.5,0,'收果人家灶舍')]
])
trace([[4252,1342],[4252,1319],[4260,1319]],0)

function walk(key,name,points){
  const path=[]
  for(let i=0;i<points.length;i++){
    const p=points[i],[x,z]=p,next=points[i+1]??points[i-1]
    path.push(p.length>2?p:[x,z,next[0],next[1],.035])
    if(i===points.length-1)break
    const [a,b]=next,n=Math.ceil(Math.hypot(a-x,b-z)/29)
    for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.035])
  }
  orchardRoadWalks.push({id:prefix+'walk/'+key,name,district:'东郊果行道',budget:240,path})
}
walk('ridge','虹桥南街出市循田埂',[[4721,632],...ridge])
walk('inn','过南市果行登客邸',[...first.slice(0,3),...lodge,...first.slice(3)])
function enterYard(gate,z){
  const [x]=gate
  return [gate,[x,z,x,z-5,-.14,0,1.4],gate]
}
walk('loads','访交运行和双院门径',[yard,...load,homes[1],...enterYard(gateA,965),
  ...homes.slice(3,-1),...enterYard(gateB,1036)])
walk('mill','从老院入磨坊穿堂回垄',[gateB,...homes.slice(4,-1).reverse(),...grind,...bend.slice(3)])
walk('rest','穿茶廊下南坡',[rest,...tea,...slopes.slice(1)])
walk('grove','经果仓回接五院柿林',[sheds,...sort,...grove.slice(1),
  ...groveReturn.slice(1),[4131,1536]])

export function orchardRoadDaylight(field){
  fruitHamletDaylight(field,orchardRoadLots.filter(l=>l.farm))
  westResidencesDaylight(field,orchardRoadLots.filter(l=>!l.farm))
}

// Reserve only each footprint and worn strip. In the narrow upper fields
// a wider verge would also suppress roots in the adjacent row.
const verges=groveStrips([...orchardRoadPaths,...orchardRoadWalls])
const yards=orchardRoadLots.map(({x,z,side,w,d})=>({
  x,z,w:(side%2?d:w)/2+1,d:(side%2?w:d)/2+1
}))
export function orchardRoadClearing(x,z){
  return verges(x,z,.15)||yards.some(o=>Math.abs(o.x-x)<o.w&&Math.abs(o.z-z)<o.d)
}
