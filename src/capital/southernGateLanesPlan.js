import {facing} from './bearing.js'
import {rainbowSouthLots} from './rainbowSouthPlan.js'
import {rainbowSouthPoint as point,tour} from './rainbowSouthVisits.js'
import {roomX,stair} from './bridgeBackstreetVisits.js'
import {waterGateStair} from './waterGateWardPlan.js'
import {distance} from './survey.js'

export {point as southernGateLanesPoint}
export const southernGateLanesLots=[],southernGateLanesPaths=[],southernGateLanesWalls=[],southernGateLanesWalks=[]

// Reuse timber frames, fittings and stair wells, never the original placements.
// The six sites bridge breaks in the local alleys inside the sloping south wall.
const frames=new Map()
for(const l of rainbowSouthLots){
  const {use,prototype,name,w,d,h,rise,front,rear,through,levels,over,pitch,roof,rooms,deck,freight}=l
  frames.set(use,{use,prototype,name,w,d,h,rise,front,rear,through,levels,over,pitch,roof,rooms,deck,freight})
}
const prefix='southern-gate-lanes/'
function line(width,a,b){
  if(a[0]===b[0]&&a[1]===b[1])return
  const edge=[...a,...b]
  edge.id=prefix+(width?'path/':'wall/')+edge.join('/')
  if(width)edge.push(width)
  const list=width?southernGateLanesPaths:southernGateLanesWalls
  list.push(edge)
}
const wall=(a,b)=>line(0,a,b)

// The lane coordinate is the centre of the approach, perpendicular to the
// door. At the double doorway keep the paving outside both thresholds.
function door(use,x,z,side,lane){
  const l={...frames.get(use),x,z,side,yaw:side*Math.PI/2}
  const start=side%2?[lane,z]:[x,lane]
  const width=Math.min(2.25,l.pitch-.82)
  line(width,start,point(l,0,l.d/2+.26))
  return {l,start}
}
function visit(l){
  const at=(u,v)=>point(l,u,v),centre=at(0,0),up=[],down=[]
  for(let i=0;i<l.levels;i++){
    if(i){
      const {x,z,turn=z}=l.freight?waterGateStair(l):stair(l,i)
      const steps=[at(0,turn),at(x,turn),at(x,-turn),at(0,-turn)]
      up.push(...steps)
      down.unshift(...steps.reverse(),centre)
    }
    const u=l.freight?1.32-l.w/2:roomX(l,i)
    up.push([...centre,...at(u,0),Math.atan2(-.78,-u),0,1.15])
  }
  return [...up,...down]
}

// A walk reaches the old street centres. Its paved part stops at the two
// verges. Walking back along a branch does not add
// a second copy of its surface.
function lane(site,name,from,to,...steps){
  const stops=[from],seen=new Set()
  let last
  for(const step of steps){
    const {l,start=step}=step
    if(last){
      const key=[last.join(),start.join()].sort().join('/')
      if(!seen.has(key))line(2.2,last,start)
      seen.add(key)
    }
    stops.push(start)
    last=start
    if(!l)continue
    l.site=site
    l.id=prefix+site+'/'+l.use
    southernGateLanesLots.push(l)
    stops.push(...visit(l))
    if(l.through){
      last=point(l,0,-l.d/2-.26)
      stops.push(last)
    }else stops.push(start)
  }
  stops.push(to)
  const {path}=tour(site,name,stops)
  const length=path.reduce((s,[x,z],i)=>i?s+Math.hypot(x-path[i-1][0],z-path[i-1][1]):0,0)
  southernGateLanesWalks.push({id:prefix+'walk/'+site,district:'南墙内巷',name,path,
    budget:Math.ceil(length/3+path.length+25)})
}

// Two dead ends of the inner wall lane, north of the rampart and its guards.
lane('needle','从墙根进补衣院沿树行回城巷',[1722.147,2883.953],[1783.669,2883.998],
  [1722.4,2881.2],[1725.8,2880],
  door('patch',1732,2873,3,1725.8),door('mat',1719.7,2873,1,1725.8),
  door('brush',1719.7,2862,1,1725.8),door('quilt',1732,2862,3,1725.8),
  [1725.8,2873],[1725.8,2880],[1779.5,2880],[1782.2,2882.4])
wall([1716,2855.2],[1726,2855.2])

lane('chess','从棋阁转入小食院出东巷',[1823,2736],[1872,2794],
  [1825.2,2736],door('tiles',1852.7,2729,0,2736),[1875.4,2736],
  door('cake',1869.4,2746,1,1875.4),door('rice',1881.7,2748,3,1875.4),
  [1875.4,2764],[1872,2770],[1872,2791.7])
wall([1866,2754],[1873,2754])

lane('bundle','登楼库经担篮铺出东里',[2316.895,2571.474],[2343.351,2596.485],
  [2314.8,2571.5],[2309.6,2571.5],door('store',2301.5,2572,1,2309.6),
  door('basket',2300.5,2586.5,1,2309.6),[2309.6,2592.4],
  [2333,2592.4],[2341.3,2596.2])

// The back court is entered through the cloth gallery. The return goes
// around its west gable. Keep the old grove to the south completely open.
lane('cloth','由西巷穿晒帛楼到绞布院再往东街',[2533.492,2733.349],[2630.847,2731.77],
  [2535.8,2733.8],[2540,2737.6],[2554,2737.6],[2562,2731],
  door('rope',2575.8,2723.4,0,2731),[2583.55,2731],door('loom',2592.6,2722,0,2731),
  [2592.6,2714.5],door('wring',2589,2705.6,0,2714.5),[2583.55,2714.5],[2583.55,2731],
  [2592.6,2731],door('rest',2608.5,2723.5,0,2731),
  door('shoe',2621.6,2724,0,2731),[2628.4,2731.3])
wall([2596,2700],[2596,2706])

lane('supper','从炭炉铺登通铺楼绕到东口',[2692.821,2703.425],[2754.975,2752.346],
  [2693,2705.5],[2696,2709],[2703,2710],[2708,2716],[2708,2735],
  door('stove',2698.8,2729,0,2735),[2708,2735],
  door('bowl',2715.5,2729,0,2735),door('bunk',2733,2725.7,0,2735),
  door('broth',2734,2744,2,2735),[2744,2735],[2746,2751],[2752.9,2752.1])

lane('timber','由北巷经木作院到灯铺南口',[2865,2543],[2861.4,2642.325],
  [2867.6,2541.1],[2876,2541.1],[2876,2545],[2881,2550],[2881,2580],
  door('nail',2874.8,2586,1,2881),door('cooper',2888.5,2587.5,3,2881),
  door('glue',2875.3,2597.3,1,2881),door('saw',2888,2601.5,3,2881),
  [2881,2605],[2877.2,2610],door('lamp',2882.8,2615.2,3,2877.2),[2877.2,2624],[2881,2627],[2881,2636],
  [2877,2639],[2862,2639],[2861.8,2640.15])

export function southernGateLanesDaylight(field){
  for(const l of southernGateLanesLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...point(l,0,t*l.d/2),c*t,s*t,l.pitch-.42,-l.w/2,l.w/2)
  }
}
export function southernGateLanesClearing(x,z){
  for(const l of southernGateLanesLots){
    const [c,s]=facing(l),u=x-l.x,v=z-l.z
    if(Math.abs(c*u-s*v)<l.roof.hw+.48&&Math.abs(s*u+c*v)<l.roof.hd+.48)return true
  }
  return southernGateLanesPaths.some(l=>distance(x,z,l)<l[4]/2+.42)||
    southernGateLanesWalls.some(l=>distance(x,z,l)<.78)
}
