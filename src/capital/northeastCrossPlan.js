import {yawOf} from './bearing.js'
import {westResidencesLots,westFlight,westPoint,westResidencesDaylight} from './westResidencesPlan.js'
import {bambooWardLots} from './bambooWardPlan.js'

// Fictional grain trade and household passages behind the northeast streets.
// Keep the original schedules and prototype ids, including the offset rear
// door of the weigh house and the reverse stair in the embroidery loft.
const frames=new Map([...bambooWardLots,...westResidencesLots].map(l=>[l.use,l]))
export const northeastCrossLots=[],northeastCrossPaths=[],northeastCrossWalls=[],northeastCrossWalks=[]
const prefix='northeast-cross/'
function line(p,q,width){
  if(Math.hypot(p[0]-q[0],p[1]-q[1])<.1)return
  const edge=[...p,...q]
  edge.id=prefix+(width?'lane/':'wall/')+edge.join('/')
  if(width)edge.push(width)
  const list=width?northeastCrossPaths:northeastCrossWalls
  list.push(edge)
}
const wall=(x,z,a,b)=>line([x,z],[a,b])

// Endpoints on old road axes are navigation marks only. The track stops
// at each stone step, resumes at the back of a through hall, and doubles
// back along the same spur for side rooms without paving them twice.
function lane(key,name,start,end,steps){
  let turn,width=1.86
  const marks=[start]
  function track(p){
    if(turn&&width)line(turn,p,width)
    turn=p
    marks.push(p)
  }
  for(const step of steps){
    if(typeof step==='number'){width=step;continue}
    if(typeof step[0]==='number'){track(step);continue}
    const [use,x,z,side=0]=step
    const lot={...frames.get(use),id:prefix+key+'/'+x+'/'+z,x,z,side,yaw:yawOf({side})}
    northeastCrossLots.push(lot)
    const {entry,exit,d,w,rooms,through,stair}=lot,at=(u,v)=>westPoint(lot,u,v)
    const door=at(entry,d/2+.96),inside=at(entry,0)
    const look=i=>at((rooms[i][0]&&rooms[i][0]!=='-'?-1:1)*(w/2-1.32),0)
    line(turn,at(entry,d/2+.64),through?width:1.46)
    marks.push(door,through&&use!=='weigh'?inside:[...inside,...look(0),-.22,0,.52])
    if(stair){
      const flight=westFlight(lot).path.slice(0,-1).map(p=>at(...p))
      marks.push(...flight,[...inside,...look(1),-.26,0,1],...flight.reverse(),inside)
    }
    if(through){
      if(exit!==entry)marks.push(at(exit,0))
      marks.push(at(exit,-d/2-.96))
      turn=at(exit,-d/2-.64)
    }else marks.push(door,turn)
  }
  marks.push(end)
  const path=marks.map((p,i)=>{
    if(p.length>2)return p
    const [a,b]=marks[i+1]??marks[i-1]
    return [...p,a,b,.04]
  })
  northeastCrossWalks.push({id:prefix+'walk/'+key,name,district:'东北横街',path,budget:185})
}

// Both entrances face the same sloping street. A mill shares its back
// court with a baker, with the kitchen wing set back behind the gate.
lane('flour','横街西口穿秤行，访磨坊与饼灶',[1576,-2745.85],[1592,-2742.95],[
  [1578,-2739],['weigh',1576.8,-2734,2],[1575.4,-2727],
  [1570,-2726],['soup',1565,-2726,1],[1576,-2725],
  [1585,-2725],['court',1585,-2717,2],[1585,-2711],
  [1586,-2703],['mill',1591,-2703,3],[1586,-2698],
  ['steam',1587,-2692,2],0,[1586,-2703],[1585,-2711],[1585,-2717],[1585,-2725],
  1.86,[1590,-2725],
  ['bale',1590,-2731],[1590,-2736]
])
wall(1575,-2722,1580,-2722)
wall(1590,-2721,1590,-2714)

// Two narrow gaps in the shop row lead to a cross lane. Keep its central
// stretch between the old gables clear, with a residential court at east.
lane('grain','转粮巷登账楼，过食廊回横街',[1871.5,-2702.43],[1946.8,-2701.16],[
  [1871.5,-2709],1.44,[1871,-2721],[1871,-2736],1.96,
  [1858,-2737],['tea',1857,-2742],
  [1869,-2739],[1878,-2739],['ledger',1879,-2747],[1878,-2756],
  ['mill',1883,-2756,3],[1872,-2761],['cook',1867,-2761,1],
  [1870,-2773],['guest',1870,-2786],
  0,[1872,-2761],1.5,[1871,-2757],[1873,-2757],1.42,
  [1873,-2753],[1873,-2741],[1875,-2737],1.84,[1884,-2736],
  ['supper',1890,-2736,3],[1903,-2736],1.58,[1913,-2736],
  ['light',1920,-2736,3],[1931,-2737],['sleep',1930,-2733,2],
  [1946.8,-2736],['cot',1956,-2736,3],1.42,[1946.8,-2720],[1946.8,-2714],[1946.8,-2708]
])
wall(1864,-2744,1864,-2739)
wall(1874,-2779,1874,-2775)
wall(1953,-2741,1956,-2741)

// The north alley ends against an old garden. Turn along the western
// boundary, cross the courtyard, then skirt the occupied compound at east.
lane('sacks','从装粮棚入绣户，绕旧院出东巷',[1887,-3075],[1938.84,-2963.32],[
  [1883.6,-3074],[1875,-3073],['bind',1875,-3068,2],
  [1875,-3062],['basket',1885,-3065,3],['wash',1869,-3061,1],
  [1875,-3059],['lease',1876,-3054,2],[1875,-3048],
  ['bale',1875,-3044,2],[1875,-3038],['weft',1869,-3036,1],
  [1874,-3032],['loft',1875,-3026,2],1.38,[1881,-3031],[1881,-3021],1.86,
  ['cook',1866,-3022,1],[1886,-3021],['quilt',1886,-3026],[1893,-3021],['guest',1893,-3014,2],
  [1896,-3021],['tea',1896,-3026],[1903,-3021],['court',1910,-3021,3],
  [1920,-3021],1.38,[1929.8,-3020],[1930.4,-3014],[1934,-3010],
  [1935,-3001],[1936,-2992],[1939,-2986],[1938,-2979],[1938,-2975],[1937.6,-2973],[1937.6,-2967]
])
wall(1880,-3059,1880,-3055)
wall(1866,-3030,1870,-3030)
wall(1900,-3014,1900,-3018)

lane('measure','过量米铺，穿树间小径到南院',[2319,-2949],[2355,-2895],[
  [2316,-2949],[2313,-2952],['mill',2308,-2953,1],
  1.36,[2313,-2947.8],[2302,-2947.8],['tea',2300,-2954],
  1.58,[2303,-2936],[2303.6,-2923],[2304,-2916],['soup',2311,-2918,3],
  [2304,-2911],['rack',2313,-2911,3],[2299,-2911],
  [2299,-2904],['basket',2295,-2905,1],[2299,-2892],
  [2299,-2887],['court',2299,-2883,2],[2299,-2878.9],
  1.26,[2324,-2878.9],1.8,[2328,-2880],['guest',2328.6,-2892],
  [2338,-2881],['cook',2339,-2886],[2348,-2884],['sleep',2354,-2883,3],
  [2348,-2888],[2353,-2891.6]
])
wall(2295,-2947,2295,-2943)
wall(2344,-2890,2344,-2884)

// Continue across the same old lane at 3024. The long turn to the south
// leaves the two trees on opposite sides of the passage undisturbed.
lane('load','东巷入转运行，转账楼下夹院',[2979,-3312],[3024,-3223],[
  [2982.5,-3313],[2995,-3314],['bale',3006,-3314,3],
  [3014,-3314],['rack',3012,-3325],[3023,-3314],
  ['ledger',3024.4,-3325.3],[3023,-3337],['basket',3028,-3336,3],
  0,[3023.575,-3329.7],[3023.575,-3325.3],[3023.575,-3321.1],[3023,-3314],1.86,
  [3022,-3308],['steam',3028,-3306,3],[3022,-3304],['tea',3015,-3304,1],
  [3023,-3298],['court',3024,-3290,2],[3024,-3284],[3024,-3277],
  ['home',3034,-3277,3],[3024,-3267],['cook',3030,-3265,3],
  [3024,-3259],['lease',3024,-3252,2],[3022,-3246],
  [3021,-3239],['cot',3027,-3239,3],['light',3021,-3232,2],[3021,-3227]
])
wall(3019,-3313,3019,-3309)
wall(3030,-3270,3035,-3270)
wall(3016,-3244,3016,-3235)

lane('home','穿南夹院，经食廊至里坊支巷',[3024,-3223],[3026,-3118.84],[
  [3021,-3219.5],['bale',3021,-3215,2],[3021,-3210],
  [3021,-3204],['hamper',3017,-3204,1],[3021,-3195],['mill',3028,-3194.6,3],
  [3015,-3195],['guest',3005,-3194,1],
  [3015,-3189],['wash',3009,-3186,1],[3017,-3184],
  1.46,[3017,-3174],[3017,-3167],1.84,[3025,-3167],
  ['supper',3033,-3168,3],[3038,-3168],[3041,-3171],
  ['cot',3041,-3179],['cook',3050,-3175,3],[3042,-3171],[3038,-3173],
  1.5,[3025,-3173],[3024,-3157],['sleep',3019,-3158,1],
  [3025,-3158],['quilt',3031,-3157,3],[3026,-3151],
  1.46,[3026,-3135],[3029,-3127],['basket',3033,-3125.6,3],[3026,-3123]
])
wall(3000,-3188,3006,-3188)
wall(3036,-3175,3036,-3183)
wall(3022,-3153,3016,-3153)

export const northeastCrossDaylight=field=>westResidencesDaylight(field,northeastCrossLots)
const cover=northeastCrossLots.map(({x,z,side,roof:{hw,hd}})=>
  [x,z,side%2?hd:hw,side%2?hw:hd,1,0])
for(const [x,z,a,b,w=.64] of [...northeastCrossWalls,...northeastCrossPaths]){
  const len=Math.hypot(a-x,b-z)
  cover.push([(a+x)/2,(b+z)/2,len/2,w/2,(a-x)/len,(b-z)/len])
}
export function northeastCrossClearing(x,z){
  return cover.some(([a,b,w,d,c,s])=>Math.abs((x-a)*c+(z-b)*s)<w+.16&&Math.abs((z-b)*c-(x-a)*s)<d+.16)
}
