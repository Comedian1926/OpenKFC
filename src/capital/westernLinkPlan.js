import {facing,yawOf} from './bearing.js'
import {westResidencesLots,westPoint,westFlight} from './westResidencesPlan.js'

// Extend the west bridge trades inland. Keep the kit identities of the
// original houses, without inheriting their addresses or orientation.
const frames=new Map(westResidencesLots.map(l=>[l.use,l]))
export const westernLinkLots=[],westernLinkWalls=[],westernLinkPaths=[],westernLinkWalks=[]

function segment(a,b,width){
  if(Math.hypot(b[0]-a[0],b[1]-a[1])<.1)return
  const line=[...a,...b]
  line.id='western-link/'+(width?'lane/':'wall/')+line.join('/')
  if(width)line.push(width)
  const list=width?westernLinkPaths:westernLinkWalls
  list.push(line)
}
const wall=(x,z,a,b)=>segment([x,z],[a,b])

// A zero width follows an existing street or returns along a laid lane.
// Each shop visit returns to its turn-off unless the rear bay opens onto
// the next section. Only the ground outside the thresholds needs paving.
function link(key,name,steps){
  const path=[]
  let anchor
  function mark(p,look,pitch=-.24){
    const last=path.at(-1)
    if(last&&last[0]===p[0]&&last[1]===p[1])return
    path.push(look?[...p,...look,pitch,0,.85]:p)
  }
  for(const step of steps){
    if(typeof step[0]==='number'){
      const [x,z,width=2.2]=step,next=[x,z]
      if(anchor&&width)segment(anchor,next,width)
      anchor=next
      mark(next)
      continue
    }
    const [use,x,z,side,pass=false]=step
    const id='western-link/'+key+'/'+x+'/'+z
    const lot={...frames.get(use),x,z,side,id,pass,yaw:yawOf({side})}
    westernLinkLots.push(lot)
    const {entry,exit,d,w,rooms}=lot,at=(u,v)=>westPoint(lot,u,v)
    const mid=at(entry,0),front=at(entry,d/2+.94)
    const focus=at((rooms[0][0]?-1:1)*(w/2-1.32),0)
    segment(anchor,at(entry,d/2+.64),1.48)
    mark(front)
    mark(mid,!lot.stair&&use!=='court'?focus:null)
    if(lot.stair){
      const flight=westFlight(lot).path.map(p=>at(...p))
      for(const p of flight.slice(0,-1))mark(p)
      mark(mid,focus,-.32)
      for(const p of flight.reverse().slice(1))mark(p)
      mark(mid)
    }
    if(pass){
      mark(at(exit,0))
      mark(at(exit,-d/2-.94))
      anchor=at(exit,-d/2-.64)
    }else{
      mark(front)
      mark(anchor)
    }
  }
  const route=path.map((p,i)=>{
    if(p.length>2)return p
    const [a,b]=path[i+1]??path[i-1]
    return [...p,a,b,.03]
  })
  westernLinkWalks.push({id:'western-link/walk/'+key,name,district:'西桥北街',path:route,budget:180})
}

// The western approach is opposite the spur on the opposite side of the
// street. Turn past the lodging house, then round the old tree to reach
// the last bay of the north alley at (-2532,-1599).
link('north','北折巷·客舍过绣院到北坊',[
  [-2635,-1587],[-2629,-1587,0],[-2606,-1587,3],[-2591.5,-1587,3],
  [-2591.5,-1575.5],['guest',-2596.7,-1575.75,1],['tea',-2586,-1576,3],
  [-2591.5,-1567.23],['sleep',-2586.6,-1566,3],[-2591.5,-1565],['weft',-2596,-1565,1],
  [-2591.5,-1557],['cook',-2587,-1557,3],[-2592.375,-1553],
  ['loft',-2593,-1547,2],[-2591.5,-1557,0],[-2591.5,-1575.5,0],[-2591.5,-1587,0],
  [-2591,-1594,1.8],[-2587.5,-1601.5,1.8],[-2578,-1601.5,2],[-2567,-1590.5],
  [-2566,-1588],['tea',-2566,-1584,2],[-2561,-1587,1.7],[-2558,-1584.8,1.7],[-2546,-1583.5,1.8],
  [-2539,-1584,1.8],[-2532,-1592,2],[-2532,-1597,2],[-2532,-1599,0]
])

// Enter at the break below the trees. Follow the old stepped 2.8 m
// alley between the two new ends, sharing its turn with the south tour.
const turn=[-2518.43,-918.5,0]
link('accounts','西桥北街·穿会账楼到西坊横巷',[
  [-2628.1,-1006],[-2621,-1006,0],[-2600,-1006,1.8],[-2591.18,-1005],
  ['guest',-2582,-1004,3],['ledger',-2592,-997,2,true],[-2590,-987],
  ['tea',-2595,-987,1],[-2590,-985],['court',-2590,-980,2,true],
  [-2590,-975],[-2587.5,-973],[-2587.5,-965],[-2593,-965,1.55],['cook',-2593,-961.7,2],
  [-2587.5,-965,0],[-2587.5,-959.5,1.8],[-2591,-958,1.65],[-2591,-943,1.8],
  [-2588,-941,1.65],[-2581,-941.5,1.65],[-2578,-943,1.65],
  [-2577,-945,0],[-2549.7,-940.5,0],[-2552.4,-924.1,0],[-2535,-921.23,0],turn
])
link('silk','西桥北街·绕树巷入络丝院',[
  turn,[-2518.65,-910,0],[-2518.65,-905,0],[-2521.7,-898,0],[-2525,-879,0],[-2522,-877,0],[-2522,-861,1.8],
  [-2523,-859,1.7],[-2531,-858.7,1.65],[-2542,-859,1.5],[-2548,-864,1.7],
  [-2553,-864],['rack',-2554.11,-860.5,2],[-2564,-864.6,2.25],
  [-2575,-864,2],['tea',-2575,-867.7,0],[-2581,-864,2],[-2590,-865.5,2],
  [-2589.7,-873],['loft',-2595,-873,1],[-2590.3,-882],['sleep',-2596,-883,1],
  [-2590.3,-892,1.8],['cook',-2595,-894,1],[-2590.3,-882,0],[-2589.7,-873,0],
  [-2590,-865.5,0],[-2592.06,-865.5],['weft',-2592,-861,2],[-2610,-865.5,2.6],[-2629,-865.5,2.6],[-2636,-865.5,0]
])

// The south row serves the rear doors of the old street. Keep the lane
// on the west side of the tree at the turn into the cooking court.
link('grain','磨坊里·从街口过转运行到茶寮',[
  [-2630,-721],[-2624,-721,0],[-2606,-721,2.8],[-2594,-721,2.8],
  ['bale',-2594,-716,2,true],[-2594,-700],[-2592.7,-685.89],
  ['rack',-2597,-687,1],[-2591,-685],['mill',-2585,-685,3],
  [-2592,-672],[-2590,-661],[-2590,-650],['hemp',-2596,-650,1],
  [-2593,-645],[-2593,-640],[-2590,-636],[-2590,-631],
  ['guest',-2595,-631,1],[-2590.6,-625],['cook',-2586.5,-625,3],
  [-2590,-617],['weft',-2596,-618,1],['tea',-2586,-616,3],
  [-2591,-612]
])
link('homes','磨坊里·入绣户访炊房回西桥街',[
  [-2591,-612],[-2590,-604],['sleep',-2595,-604,1],
  [-2590,-593],['loft',-2595,-593,1],[-2590,-577],
  [-2581,-577],['mill',-2581,-581,0],['cook',-2581,-573,2],
  [-2590,-577,0],['weft',-2590,-572,2],[-2600,-577],
  ['tea',-2601,-572,2],[-2608,-576.1],[-2612,-576,1.42],[-2614,-576,1.42],[-2620,-575.5,1.45],[-2628,-575.5,0]
])

link('east','中桥西里·沿背街登邸舍穿门厅',[
  [-2135,-966.25],[-2141,-966.25,0],[-2158.7,-966.25,1.45],
  [-2158.7,-955.89],['rack',-2162.4,-957,1],[-2159,-946],['cook',-2163,-946,1],
  [-2159,-936],['guest',-2165,-935,1],[-2159,-924],['weft',-2165.5,-924,1],
  [-2159,-913],['loft',-2165,-912,1],[-2159.5,-906,1.85],[-2164.7,-905,1.85],[-2164.7,-902.55,1.65],
  ['mill',-2169,-902.5,1],[-2164.7,-905,0],[-2162,-905,0],
  ['court',-2162,-899,2,true],[-2162,-893],[-2156,-893,1.85],
  [-2146,-893,1.85],[-2140,-893,0]
])

// Short cross walls separate the houses from the work bays. Leave
// the openings in the centre of the courts clear from both directions.
wall(-2599,-1569.84,-2593,-1569.84)
wall(-2589,-1561.5,-2584,-1561.5)
wall(-2597,-982.3,-2594.5,-982.3)
wall(-2600,-878,-2592,-878)
wall(-2587.5,-880,-2587.5,-868)
wall(-2598,-624,-2592.6,-624)
wall(-2598,-599,-2592,-599)
wall(-2586,-583,-2586,-579)
wall(-2169,-929,-2162,-929)
wall(-2169,-918,-2162,-918)

export function westernLinkDaylight(field){
  for(const l of westernLinkLots){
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

// Exact oriented strips at the doglegs, without clearing the trees or
// yards inside their bounding rectangles.
const cover=westernLinkLots.map(({x,z,side,roof:{hw,hd}})=>
  ({x,z,c:1,s:0,w:(side%2?hd:hw)+.18,d:(side%2?hw:hd)+.18}))
for(const [x,z,a,b,width=.64] of [...westernLinkPaths,...westernLinkWalls]){
  const length=Math.hypot(a-x,b-z)
  cover.push({x:(x+a)/2,z:(z+b)/2,c:(a-x)/length,s:(b-z)/length,w:length/2+.12,d:width/2+.12})
}
export function westernLinkClearing(x,z){
  return cover.some(o=>{
    const a=x-o.x,b=z-o.z
    return Math.abs(a*o.c+b*o.s)<o.w&&Math.abs(b*o.c-a*o.s)<o.d
  })
}
