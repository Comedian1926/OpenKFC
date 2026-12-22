import {facing} from './bearing.js'

// Fictional street addresses. The bridge watch uses a stack of one-way
// flights with a return aisle. The drum tower turns on alternate landings.
// Flight endpoints, floor cuts, guardrails and the tour share these lines.
export const patrolFloor=.16,run=2.36,landing=3.23
function flights(count,turn){
  return Array.from({length:count},(_,i)=>{
    const sign=turn&&i%2?-1:1,steps=turn?18:17
    return {x:turn?-1.91*sign:-2,sign,steps,y:patrolFloor+i*steps*.2}
  })
}
export const firePatrolTypes={
  bell:{name:'回廊望火楼',w:8.2,d:9.2,bays:3,width:2.52,stairs:flights(4,false)},
  drum:{name:'挑台更鼓楼',w:8.2,d:9.2,bays:3,width:2.52,stairs:flights(3,true)},
  duty:{name:'军巡铺',w:7.6,d:4.2,bays:3,width:2.48,eave:3.84},
  tools:{name:'梯索穿棚',w:7.2,d:3.6,bays:3,width:2.28,eave:3.52,through:true},
  cart:{name:'水车库',w:7.2,d:5.6,bays:2,width:6.86,eave:4.08}
}

function court(key,name,sites,walls,paths){
  const id='fire-patrol/'+key
  const lots=sites.map(([use,x,z,side])=>{
    const type=firePatrolTypes[use],levels=1+(type.stairs?.length??0)
    return {...type,id:id+'/'+use,name:name+'·'+type.name,use,x,z,side,levels}
  })
  const lines=(kind,rows)=>rows.map(line=>Object.assign(line,{id:id+'/'+kind+'/'+line.slice(0,4).join('/')}))
  return {id,name,lots,walls:lines('wall',walls),paths:lines('lane',paths)}
}

// The alley between the inn and the lookout still reaches the towpath.
// Do not occupy the bridge approach or the existing stall on the inn side.
const bridge=court('bian','汴河北桥头',[
  ['bell',-1811.5,-91.75,2],['duty',-1824,-95.9,2],['tools',-1824,-87.5,2]
],[
  [-1829.3,-98,-1829.3,-84],[-1829.3,-84,-1825.6,-84],
  [-1822.4,-84,-1818.9,-84],[-1815.9,-84,-1806,-84],[-1806,-84,-1806,-85.35]
],[
  [-1811.5,-105,-1811.5,-96.6,2.22],[-1824,-105,-1824,-98.25,2],
  [-1817.4,-105,-1817.4,-80.6,2.12],[-1817.4,-91.6,-1824,-91.6,2],
  [-1824,-91.6,-1824,-89.55,1.84],[-1824,-85.45,-1824,-80.6,1.84]
])
const market=court('market','南横街',[
  ['drum',-1450.2,1151.7,2],['duty',-1429.7,1150.6,2],['tools',-1439.9,1157.4,2]
],[
  [-1445.1,1158.2,-1445.1,1160.8],[-1445.1,1160.8,-1441.7,1160.8],
  [-1438.7,1160.8,-1434.8,1160.8],[-1434.8,1160.8,-1434.8,1154.6],
  [-1434.8,1154.6,-1424.35,1154.6],[-1424.35,1154.6,-1424.35,1151]
],[
  [-1450.2,1140,-1450.2,1146.85,2.22],[-1429.7,1140,-1429.7,1148.25,2],
  [-1439.9,1140,-1439.9,1155.35,1.84],[-1439.9,1159.45,-1439.9,1163,1.84]
])
// Split the third station across the old street. A laden cart can leave
// the yard through the open centre of the ladder store.
const depot=court('depot','脚店街',[
  ['duty',-2190.4,-426,1],['tools',-2169,-426,3],['cart',-2158.5,-426,3]
],[
  [-2194.6,-431,-2194.6,-420.55],[-2194.6,-420.55,-2189,-420.55],
  [-2172.6,-431.2,-2154,-431.2],[-2154,-431.2,-2154,-420.9],
  [-2154,-420.9,-2172.6,-420.9],[-2172.6,-420.9,-2172.6,-422.4],[-2172.6,-431.2,-2172.6,-429.6]
],[
  [-2180,-426,-2188.05,-426,2],[-2180,-426,-2171.05,-426,1.84],
  [-2166.95,-426,-2161.55,-426,1.84]
])
export const firePatrolCourts=[bridge,market,depot]
export const firePatrolLots=firePatrolCourts.flatMap(c=>c.lots)
export const firePatrolPaths=firePatrolCourts.flatMap(c=>c.paths)
export const firePatrolWalls=firePatrolCourts.flatMap(c=>c.walls)

export function firePatrolDaylight(field){
  for(const lot of firePatrolLots){
    const {x,z,w,d,width,through,stairs}=lot,[c,s]=facing(lot)
    for(const sign of through?[1,-1]:[1]){
      const v=sign*(d/2-(stairs?.2:0))
      field.opening(x+s*v,z+c*v,sign*c,sign*s,width,-w/2,w/2)
    }
  }
}

function climb(lot){
  const {x,z,stairs}=lot
  // Both towers look north. The route retraces the actual stairs without
  // crossing a void on the way down or jumping off the balcony.
  const up=[[0,landing]]
  for(const {x:u,sign} of stairs){
    const start=landing*sign
    if(up.at(-1)[1]!==start)up.push([0,-start],[0,start])
    up.push([u,start],[u,-start])
  }
  const bell=lot.use==='bell'
  up.push([0,-landing])
  const down=up.slice().reverse()
  if(bell)up.push([0,-4.08])
  up.push([0,0],[0,bell?4.09:4.81])
  const path=[...up,[0,0],...down]
  return path.map(([u,v],i)=>{
    const [a,b]=path[i+1]??[0,12]
    const roof=i===up.length-1
    if(roof)return bell?[x,z-v,-1800,-117,-.51,0,1.6]:[x,z-v,-1460,1138,-.72,0,1.6]
    if(v< -landing)return [x,z-v,-1800,-67,-.53,0,1.4]
    const steep=u===a&&u!==0
    return [x-u,z-v,x-a,z-b,steep?(i<up.length?.48:-.51):.01,0,steep?.16:0]
  })
}

export const firePatrolWalks=[
  {id:bridge.id+'/walk',name:'酒肆旁登楼看汴桥',path:[
    [-1837,-105,-1811,-92,.39],[-1824,-105,-1824,-96,.16],
    [-1824,-95.9,-1827,-96,-.17,0,.6],[-1824,-105,-1811,-92,.53],
    [-1811.5,-105,-1811.5,-92,.23],[-1811.5,-91.75,-1814,-92,-.23,0,.6],...climb(bridge.lots[0]),
    [-1811.5,-105,-1817,-92,.11],[-1817.4,-105,-1817.4,-81,.05],
    [-1817.4,-91.6,-1824,-87,.06],[-1824,-91.6,-1824,-87,.09],
    [-1824,-87.5,-1827,-87,-.06,0,.62],[-1824,-80.6,-1800,-68,.04],
    [-1817.4,-80.6,-1811,-92,.66,0,.7],[-1817.4,-105,-1837,-95,.14]
  ]},
  {id:market.id+'/walk',name:'南横街穿梯棚上鼓台',path:[
    [-1420,1140,-1430,1150,.08],[-1429.7,1140,-1429.7,1151,.12],
    [-1429.7,1150.6,-1427,1151,-.17,0,.6],[-1429.7,1140,-1440,1157,.12],
    [-1439.9,1140,-1439.9,1157,.07],[-1439.9,1157.4,-1437,1158,.02,0,.6],
    [-1439.9,1163,-1440,1157,.14],[-1439.9,1140,-1450,1152,.42],
    [-1450.2,1140,-1450.2,1152,.19],[-1450.2,1151.7,-1453,1151,-.25,0,.6],...climb(market.lots[0]),
    [-1450.2,1140,-1460,1151,.1],[-1460,1140,-1450,1151,.49,0,.7]
  ]},
  {id:depot.id+'/walk',name:'脚店街军巡铺访水车库',path:[
    [-2180,-449,-2180,-424,.04],[-2180,-426,-2190,-426,.14],
    [-2190.4,-426,-2190,-429,-.15,0,.67],[-2180,-426,-2169,-426,.2],
    [-2169,-426,-2169,-423,.04,0,.66],[-2164,-426,-2158,-426,.13],
    [-2158.5,-426,-2158,-428,-.17,0,.9],[-2164,-426,-2169,-426,.1],
    [-2169,-426,-2169,-429,.01,0,.5],[-2180,-426,-2180,-411,.03],
    [-2180,-413,-2180,-426,.07]
  ]}
]
