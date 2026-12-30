import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {datum} from './relief.js'
import {moatRuns,gateBridges} from './moatPlan.js'
import {horseRamps} from './barbicanPlan.js'

// X is eastward. The two lips change slope at different abscissae, and
// neither continues across the Yongshun sluice. Setbacks are measured south.
const lips=[[],[]]
for(const {edge,loop:[a,b,c,d]} of moatRuns){
  if(edge!==0)continue
  for(const [side,p,q] of [[0,a,b],[1,d,c]]){
    const slope=(q[1]-p[1])/(q[0]-p[0])
    lips[side].push({from:p[0],to:q[0],yaw:-Math.atan(slope),at:x=>p[1]+slope*(x-p[0])})
  }
}
const bank=(x,side=0)=>lips[side].find(l=>l.from<=x&&x<=l.to)

// Open intervals surveyed on uncropped ground, against the copse atlas,
// streamed houses, north grove crowns, irrigation, watch track and gate roads.
// Leave the bridge fans open, including both returns of the relay market.
const field=[
  [-2940,-2862],[-2853,-2680],[-2675,-2629],[-2599,-2528],[-2523,-2436],[-2431,-2262],[-2241,-2064],
  [-2045,-2008],[-1987,-1744],[-1724,-1715],[-1701,-1530],[-1509,-1359],[-1345,-1326],[-1316,-1191],
  [-1171,-1003],[-985,-923],[-873,-837],[-817,-790],[-785,-730],[-725,-690],[-630,-622],
  [-617,-542],[-537,-502],[-497,-438],[-433,-423],[-377,-363],[-342,-252],[-240,241],
  [246,340],[345,377],[423,627],[632,640],[661,699],[704,743],[750,758],
  [763,836],[841,1077],[1128,1193],[1198,1253],[1258,1331],[1336,1354],[1368,1376],
  [1397,1478],[1499,1549],[1567,1619],[1626,1742],[1762,1807],[1812,1888],[1905,1950],
  [1955,1970],[1988,2035],[2040,2092],[2113,2191],[2211,2254],[2274,2447],[2461,2640],
  [2645,2737],[2742,2806],[2811,2845],[2880,2898],[2903,3057],[3062,3079],[3107,3115],
  [3137,3164],[3169,3225],[3230,3490],[3494,3741],[3746,3785],[3803,3863],[3868,3894]
]
const fringe=[
  [-2940,-2930],[-2908,-2871],[-2827,-2795],[-2742,-2731],[-2702,-2690],[-2676,-2669],[-2601,-2586],
  [-2570,-2559],[-2524,-2499],[-2451,-2440],[-2400,-2347],[-2208,-2198],[-2143,-2108],[-2083,-2061],
  [-1925,-1917],[-1835,-1827],[-1766,-1752],[-1699,-1664],[-1616,-1585],[-1442,-1436],[-1419,-1409],
  [-1384,-1348],[-1334,-1325],[-1305,-1259],[-1250,-1220],[-1150,-1135],[-1094,-1083],[-1017,-1000],
  [-996,-984],[-864,-854],[-703,-690],[-576,-546],[-488,-439],[-320,-289],[-259,-252],
  [-219,-138],[-86,-80],[-2,9],[52,58],[118,143],[189,201],[225,240],
  [323,330],[356,364],[463,473],[520,555],[569,606],[703,736],[816,834],
  [880,936],[970,985],[1139,1168],[1216,1229],[1286,1300],[1404,1420],[1428,1436],
  [1481,1490],[1505,1519],[1782,1788],[1812,1825],[1874,1889],[1894,1948],[2013,2023],
  [2069,2093],[2162,2168],[2244,2268],[2304,2315],[2331,2367],[2377,2383],[2632,2639],
  [2644,2650],[2714,2736],[2741,2775],[2795,2803],[2831,2837],[2874,2887],[2951,2965],
  [3013,3021],[3061,3083],[3102,3113],[3148,3154],[3235,3245],[3307,3330],[3385,3407],
  [3446,3459],[3481,3487],[3549,3575],[3644,3652],[3673,3694],[3705,3712],[3761,3767],
  [3821,3844],[3867,3893]
]
const willows=[
  [-2940,-2934],[-2901,-2875],[-2826,-2800],[-2740,-2733],[-2597,-2589],[-2523,-2502],[-2448,-2442],
  [-2398,-2353],[-2141,-2115],[-2081,-2065],[-1697,-1672],[-1382,-1353],[-1304,-1266],[-1244,-1225],
  [-1147,-1141],[-1091,-1085],[-574,-548],[-485,-456],[-445,-439],[-218,-146],[120,138],
  [190,197],[227,240],[357,364],[524,532],[573,603],[817,834],[881,931],
  [1287,1295],[1876,1889],[1894,1948],[2071,2088],[2257,2265],[2305,2311],[2334,2360],
  [2716,2724],[2876,2886],[3062,3080],[3102,3110],[3308,3327],[3388,3404],[3551,3570],
  [3679,3688],[3827,3839],[3867,3886]
]
const rear=[
  [-2900,-2875],[-2831,-2801],[-2742,-2731],[-2702,-2696],[-2597,-2587],[-2522,-2501],[-2450,-2441],
  [-2402,-2364],[-2208,-2199],[-2144,-2116],[-2083,-2065],[-1700,-1674],[-1385,-1353],[-1331,-1325],
  [-1308,-1267],[-1245,-1228],[-1150,-1142],[-1094,-1083],[-707,-701],[-577,-544],[-475,-458],
  [-445,-439],[-221,-148],[116,137],[186,197],[224,240],[357,364],[524,531],
  [571,604],[813,834],[877,930],[1284,1295],[1479,1485],[2068,2087],[2300,2311],
  [2332,2359],[2875,2884],[2956,2963],[3014,3021],[3060,3081],[3097,3104],[3304,3329],
  [3387,3405],[3549,3569],[3679,3687],[3867,3883]
]

// Timber cribs of ballast and lashings of cut willow for flood repairs.
// Leave a working gap at the ends of a train. Everything sits ashore.
const yards=[
  [-2897,'CB'],[-2517,'BBC'],[-2391,'BC'],[-2134,'CCB'],[-1687,'B'],
  [-1361,'C'],[-1296,'BCC'],[-1238,'B'],[-570,'CB'],[-477,'BBC'],
  [-208,'B'],[-181,'CCB'],[126,'BC'],[580,'CC'],[824,'B'],[905,'BBC'],
  [1880,'CB'],[1915,'BCCB'],[2076,'C'],[2342,'BC'],[2720,'B'],
  [3068,'CCB'],[3313,'CB'],[3394,'B'],[3559,'BC'],[3831,'C'],[3872,'BC']
]
export function northMoatPlanting(){
  const items=[],works=[]
  for(const [start,train] of yards){
    for(let i=0;i<train.length;i++){
      const crib=train[i]==='C',kind=crib?'crib':'bundle'
      const x=start+i*3.54,{at,yaw}=bank(x),z=at(x)+5.5
      const axis=[Math.cos(yaw),-Math.sin(yaw)]
      const contact={id:'north-moat/'+kind+'/'+x,x,z,axis,min:0,
        w:crib?1.34:1.48,d:crib?.68:.58,h:crib?.92:.76}
      works.push({kind,x,y:datum(x,z),z,yaw,contact,width:1,height:1,tone:.83+.27*rng(addressKey(x,z))()})
    }
  }
  items.push(...works)
  function plant(kind,x,z,width,height,r){
    items.push({kind,x,y:datum(x,z),z,width,height,yaw:6.283*r(),tone:.78+.39*r(),age:r()})
  }
  // Older stools behind the towpath have arching, hanging shoots. Let
  // smaller second-year rods and new suckers step down towards the cut.
  for(const [strip,step] of [[rear,12],[willows,5.5]]){
    for(const [a,b] of strip){
      const r=rng(addressKey(a,step)),{at}=bank(a)
      for(let x=a+1;x<b;x+=2.8+2.1*r()){
        if(step<6&&works.some(o=>Math.abs(x-o.x)<3.9))continue
        const mature=step>6?r()<.72:r()<.29
        const w=.67+.32*r(),z=at(x)+step+.54*(r()-.5)
        plant(mature?'arch':'rod',x,z,w,w*(.89+.27*r()),r)
        for(const sign of [-1,1]){
          const u=x+sign*(1.06+.32*r())
          if(u<a||u>b||r()<.3)continue
          plant('shoot',u,at(u)+step+.77*(r()-.5),.56+.41*r(),.65+.4*r(),r)
        }
      }
    }
  }
  for(const [strip,side] of [[field,1],[fringe,0]]){
    for(const [a,b] of strip){
      const r=rng(addressKey(a,side)),{at}=bank(a,side)
      for(let start=a+.4;start<b;){
        const end=Math.min(b,start+6+22*r()),seed=r(),lush=.48+.45*r()
        for(let x=start;x<end;x+=.52+.52*r()){
          const f=(x-start)/(end-start),edge=Math.sin(Math.PI*f)
          const w=(.57+.43*edge)*(.75+.25*r())*(side?1:.73)
          const z=at(x)+(side?-1.85+.54*Math.sin(f*6+seed*5):1.05+.12*(r()-.5))
          const height=w*(lush+.34*r())
          const kind=side&&r()<.075*edge?'shoot':r()<seed*edge?'plume':'rush'
          plant(kind,x,z,w,height,r)
          if(side&&r()<edge*.7)plant('rush',x+.18,z+(z>at(x)-1.85?-.88:.88),w*.83,height*.72,r)
        }
        start=end+1.5+9*r()
      }
    }
  }
  return items
}

function guide(id,name,path,budget=120){
  return {id:'north-moat/'+id,name,district:'北城濠',path,budget}
}
function tow(x,dx,dz,pitch=.05){
  const z=bank(x).at(x)+1.52
  return [x,z,x+dx,z+dz,pitch,0,pitch===.05?0:1.1]
}
function crossing(id,name,gate,sign,steps){
  const {x,z}=gateBridges.find(b=>b.name===gate)
  const path=steps.map(([k,a,b,p])=>tow(x+sign*k,a,b,p))
  // Turn behind the last lamp and rail, then use the actual road axis.
  path.push(tow(x+sign*11,-11*sign,4),[x+sign*9,z+10.8,x,z-10,.08],
    [x,z+10.8,x,z-32,.06],[x,z,x+sign*33,z+sign*4,-.065,0,1.3],
    [x,z-12,x,z-44,.06],[x,z-23,x,z+41,.21,0,1.7])
  return guide(id,name,path)
}
function lookout(id,name,gate){
  const {point,foot,turn,lane}=horseRamps.find(r=>r.name===gate)
  const {x,z}=gateBridges.find(b=>b.name===gate)
  const path=[]
  for(const k of [foot-4,foot+7,foot+26,foot+45,turn]){
    path.push([...point(k,lane),...point(turn,0),.14])
  }
  for(const [k,d,target,pitch] of [[turn,1,[x,z],-.15],[turn,-2.15,point(turn,-43),-.29],
    [turn-8,-2.15,[x,z],-.15],[turn-8,-2.15,point(0,0),.09],
    [turn,-2.15,point(turn+12,-42),-.3],[turn,lane,point(foot,lane),-.16]]){
    path.push([...point(k,d),...target,pitch,0,1.5])
  }
  for(const k of [foot+45,foot+26,foot+7,foot-4])path.push([...point(k,lane),...point(foot-12,lane),-.13])
  return guide(id,name,path,150)
}
export const northMoatWalks=[
  guide('west','护龙河·北濠西段东行看压石木框',[tow(-2402,21,3),tow(-2395,7,5,-.21),tow(-2376,12,-6,-.12),
    tow(-2357,-19,16,.16),tow(-2346,14,-4)]),
  crossing('weizhou','循芦岸出卫州门回看双梯','卫州门',-1,[[89,20,2],[68,9,-6,-.16],[47,22,5],[26,26,19,.17]]),
  guide('sluice','永顺水门东堤望柳料',[tow(-540,-18,-2),tow(-556,-12,3,-.16),
    tow(-574,-21,-4),tow(-593,-22,-7,-.085),tow(-614,-46,29,.16)]),
  crossing('suanzao','柳料场经折堤过新酸枣桥','新酸枣门',-1,[[91,15,3],[81,7,5,-.18],[61,17,4],[42,13,-4,-.11],[36,17,4],[23,22,14,.21]]),
  guide('carr','穿北濠柳汀看石笼',[tow(-218,21,4),tow(-203,12,-7,-.12),
    tow(-185,6,5,-.19),tow(-168,21,3),tow(-148,-23,18,.17)]),
  crossing('fengqiu','新封丘东汀到石桥','新封丘门',1,[[127,-18,-3],[105,-9,-7,-.12],[83,-24,-4],[61,-18,5,.14],[38,-25,-2],[22,-20,17,.21]]),
  lookout('fengqiu-ramp','登新封丘马道俯瞰石桥草滩','新封丘门'),
  guide('bend','陈桥西弯回看城上巡铺',[tow(877,24,2),tow(897,11,5,-.18),
    tow(912,7,-8,-.14),tow(926,-20,26,.17),tow(941,18,2)]),
  crossing('chenqiao','东堤沿草滩出陈桥门','陈桥门',1,[[119,-23,-2],[98,-12,-6,-.09],[75,-22,-2],[52,-24,7,.11],[29,-29,19,.22]]),
  lookout('chenqiao-ramp','陈桥马道望瓮城与长濠','陈桥门'),
  guide('east','东窄岸看备汛排木',[tow(1895,19,2),tow(1910,7,5,-.16),
    tow(1928,15,-4,-.09),tow(1946,-9,19,.22),tow(1965,22,3)]),
  guide('return','东北折岸遥看长垣',[tow(3797,23,4),tow(3818,12,-6,-.13),
    tow(3836,-8,8,-.08),tow(3858,25,6),tow(3878,-33,26,.17)])
]
