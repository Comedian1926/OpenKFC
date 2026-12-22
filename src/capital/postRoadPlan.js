import {portClearing} from './westPort.js'
import {stationTypes,villageClearing} from './roadVillages.js'
import {distance} from './survey.js'

// Gate market -> relay yard -> threshing yards -> scattered farmsteads.
// All coordinates are in the existing south road frame, outside the wall.
export const postLots=[
  ['relay',-39,2796,1,'loft'],['relay',-22,2783,0,'stable'],['relay',-17,2807,2,'range'],
  ['relay',-32,2813,2,'hall'],['relay',-55,2796,1,'granary'],
  ['east',18,2794,3,'hall'],['east',32,2778,0,'granary'],['east',40,2795,3,'stable'],
  ['east',30,2807,2,'range'],['east',17,2836,3,'range'],
  ['wheat',-19,2838,1,'granary'],['wheat',-35,2828,0,'hall'],['wheat',-46,2843,1,'stable'],
  ['wheat',-29,2853,2,'granary'],['wheat',-55,2828,0,'range'],
  ['south',-19,2890,1,'hall'],['south',-34,2903,2,'range'],['south',-46,2889,1,'loom'],
  ['south',19,2887,3,'loft'],['south',34,2875,0,'range'],['south',40,2892,3,'granary'],
  ['south',20,2910,3,'hall'],['south',35,2909,3,'loom'],
  ['garden',-19,2947,1,'range'],['garden',-32,2937,0,'hall'],['garden',-49,2952,1,'granary'],
  ['garden',-35,2966,2,'loom'],['garden',-16,2972,1,'hall'],
  ['fork',22,2951,3,'stable'],['fork',40,2938,0,'granary'],['fork',45,2952,3,'hall'],
  ['fork',38,2965,2,'range'],['fork',17,2986,3,'granary']
].map(([site,x,z,side,use])=>({id:'post/'+site+'/'+x+'/'+z,site,x,z,side,use,...stationTypes[use]}))

export const postLanes=[
  [-35,2796,14,2796,5.5],[-22,2773,-22,2803,3.9],[-32,2796,-32,2809.4,3.2],
  [-32,2806.8,-48,2806.8,3.8],[-48,2819,-48,2796,3.4],[-48,2796,-51,2796,3],
  [11,2796,11,2784,3.5],[11,2784,26,2784,3.5],[26,2784,29,2794,3.5],[29,2794,35.6,2795,4.5],
  [32,2781.5,30,2804.6,3.2],[0,2836,14.6,2836,3],
  [-41.6,2843,-29,2843,4.6],[-29,2843,-10,2849,3.2],[-10,2849,0,2849,3.4],
  [-35,2831.6,-34,2843,3.1],[-29,2843,-29,2849,3.6],[-9,2849,-10,2838,3],[-10,2838,-15.5,2838,3],
  [-15,2890,15,2887,4.1],[-11,2890,-13,2899,3],[-13,2899,-34,2899,3.6],
  [-34,2899,-42,2889,3.1],[10,2887,11,2899,3.6],[11,2899,29,2899,3.2],
  [29,2899,34,2892,3.2],[34,2892,36,2892,3.2],[34,2892,34,2877.4,3],
  [29,2899,29,2909,2.6],[29,2909,32,2909,2.6],[0,2910,16,2910,3],
  [0,2947,-16.6,2947,3.4],[-11,2947,-11,2954,3],[-11,2954,-45,2952,3.4],
  [-32,2941,-35,2963,3],[-12,2972,0,2972,3.1],
  [0,2951,41,2952,4.6],[40,2942,38,2962,3.7],[0,2986,13,2986,3.1]
]
export const fieldBeds=[
  [-53,2812,4,1],[39,2814,4,2],[-54,2856,3,1],[16,2857,4,2],
  [-34,2876,5,1],[32,2919,5,2],[-15,2920,4,2],[-49,2921,5,2],
  [20,2935,5,1],[-30,2984,5,2],[40,2975,4,2]
]

// Test at the end of seeded plant generation, keeping the unedited parts
// of each 12 m tile bit-identical even if a house or track moves.
export function postClearing(x,z){
  if(x< -4650&&x> -4850&&z<45&&z> -193)return portClearing(x,z)
  if(z<2769||z>2998||Math.abs(x)>66)return villageClearing(x,z)
  for(const o of postLots){
    const a=o.side%2?o.d:o.w,b=o.side%2?o.w:o.d
    if(Math.abs(x-o.x)<a/2+1.44&&Math.abs(z-o.z)<b/2+1.44)return true
  }
  if(fieldBeds.some(([a,b,n,rows])=>Math.abs(x-a)<n+1.1&&Math.abs(z-b)<rows*2.2+.5))return true
  return postLanes.some(l=>distance(x,z,l)<l[4]/2+.47)
}
