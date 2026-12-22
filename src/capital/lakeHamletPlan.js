import {dwellingTypes} from './householdPlan.js'
import {facing} from './bearing.js'
import {distance} from './survey.js'
import {trackField} from './districtTracks.js'

// The Chen road is west of this survey. Follow its existing outer patrol
// track to a bare interval between the scarp willows and the moat rushes.
export const hamletBridge={x:2732,z:3100.65,span:14,width:4.8}
const landing=[2732,3070.49]
const spine=[landing,[2732,3101],[2732,3137],[2732,3187],[2747,3203],
  [2750,3246],[2778,3274],[2778,3331],[2770,3360],[2770,3402],
  [2794,3427],[2826,3440],[2850,3458],[2850,3508],[2810,3544],
  [2810,3590],[2794,3615],[2794,3642],[2806,3657],[2847,3657],
  [2854,3681],[2854,3716],[2864,3716]]
const east=[[2826,3440],[2866,3424],[2909,3424],[2940,3424],[2980,3400],
  [3029,3396],[3058,3396],[3079.18,3396],[3079.18,3383]]
const west=[[2778,3331],[2721,3331],[2707,3316],[2682,3311]]
const shore=[[2854,3681],[2897,3661],[2932,3653],[2988,3653],[3015,3638]]
export const lakeHamletPaths=[]
function trace(width,points){
  for(let i=1;i<points.length;i++)lakeHamletPaths.push([...points[i-1],...points[i],width])
}
trace(3.6,spine)
trace(3.2,east)
trace(2.9,west)
trace(3.1,shore)
trace(3,[[2732,3187],[2686,3187],[2686,3141]])
trace(2.65,[[2830.13,3578],[2834,3578],[2834,3558],[2826.13,3558]])
trace(2.4,[[2834,3558],[2834,3552]])

export const lakeHamletTypes={
  ...dwellingTypes,
  pound:{name:'踏碓谷棚',w:14.6,d:8.2,h:4.53,half:2.31,rise:2.42,hip:.21,wing:.24,tint:0x71736b},
  net:{name:'晒网长廊',w:16.8,d:4.6,h:3.48,half:2.16,rise:1.08,hip:.54,wing:.36,tint:0x938777},
  fry:{name:'鱼苗槽屋',w:10.8,d:8.6,h:3.93,half:1.91,rise:1.85,hip:.72,wing:.44,tint:0x677772}
}

// Each row gives a stable door address, kit, pin, orientation and the
// coordinate of the lane it faces. Omit the last value for a passage
// straddling the lane. Fence runs are open on the working side.
function court(key,name,rows,fences){
  const id='lake-hamlet/'+key
  const lots=rows.map(([unit,use,x,z,side,lane])=>{
    const type=lakeHamletTypes[use],{w,d,half,bays}=type
    const [c,s]=facing({side}),v=d/2+.83
    const setback=half||use==='range'?0:use==='loft'?1.41:.79
    const width=half?2*half-.26:use==='range'?w-.25:w/bays-.23
    const entry=[x+s*v,z+c*v]
    if(lane!==undefined)lakeHamletPaths.push([...entry,s?lane:x,c?lane:z,Math.min(2.65,width)])
    return {...type,id:id+'/'+unit,site:id,use,x,z,side,entry,setback,width,through:!!half,levels:use==='loft'?2:1}
  })
  const walls=fences.flatMap(run=>run.slice(1).map((p,i)=>[...run[i],...p]))
  return {id,name,lots,walls}
}
export const lakeHamletCourts=[
  court('head','濠头碓坊',[
    ['gate','pound',2732,3132,2],
    ['family','hall',2746,3150,3,2732],['stove','range',2742,3163,3,2732],
    ['shed','net',2720,3160,1,2732],['weaver','loom',2718,3176,1,2732],
    ['upper','loft',2747,3180,3,2732]
  ],[
    [[2740,3140],[2753,3140],[2753,3169],[2748,3169]],
    [[2711,3184],[2711,3149],[2724,3149]],[[2754,3173],[2754,3191],[2742,3191]]
  ]),
  court('hook','折巷稻院',[
    ['entry','pound',2704,3187,1],['stove','range',2698,3164,3,2686],
    ['mat','net',2674,3174,1,2686],['home','hall',2674,3153,1,2686],
    ['east','loom',2698,3149,3,2686],['sleep','loft',2686,3128,0,3141]
  ],[
    [[2667,3184],[2667,3150]],[[2693,3173],[2704,3173],[2704,3145]],
    [[2698,3137],[2698,3121],[2674,3121],[2674,3137]]
  ]),
  court('fork','双埂晒场',[
    ['granary','pound',2778,3290,0],['stove','range',2765,3304,1,2778],
    ['family','hall',2793,3304,3,2778],['weaver','loom',2790,3320,3,2778],
    ['north','loft',2763,3318,0,3331],['south','net',2754,3342,2,3331],
    ['vat','fry',2725,3345,2,3331],['sleep','hall',2730,3313,0,3331]
  ],[
    [[2770,3298],[2757,3298],[2757,3309]],[[2788,3294],[2800,3294],[2800,3326],[2790,3326]],
    [[2743,3306],[2719,3306],[2719,3322]],[[2717,3338],[2717,3352],[2723,3352]],[[2727,3352],[2737,3352]],
    [[2743,3338],[2743,3349],[2765,3349]]
  ]),
  court('bend','桑曲织院',[
    ['upper','loft',2756,3371,1,2770],['kitchen','range',2759,3387,1,2770],
    ['silk','loom',2782,3368,3,2770],['hemp','loom',2782,3380,3,2770],
    ['brood','fry',2786,3395,3,2770],['rack','net',2756,3402,1,2770]
  ],[
    [[2763,3359],[2749,3359],[2749,3393]],[[2777,3359],[2789,3359],[2789,3387]],
    [[2793,3388],[2793,3393]],[[2793,3397],[2793,3405],[2783,3405]]
  ]),
  court('east','横塘分苗院',[
    ['west','hall',2874,3411,0,3424],['nursery','fry',2875,3438,2,3424],
    ['shade','net',2896,3414,0,3424],['basket','loom',2907,3437,2,3424],
    ['mill','pound',2919,3424,3],['loft','loft',2933,3409,0,3424],
    ['cook','range',2934,3435,2,3424]
  ],[
    [[2864,3418],[2864,3404],[2907,3404],[2907,3415]],
    [[2867,3432],[2867,3445],[2873,3445]],[[2877,3445],[2882,3445]],[[2901,3443],[2914,3443],[2914,3433]],
    [[2923,3413],[2923,3402],[2944,3402],[2944,3414]]
  ]),
  court('old','东庄前场',[
    ['net','net',3038,3385,0,3396],['family','hall',3059,3410,2,3396],
    ['stove','range',3073,3406,2,3396],['pond','fry',3036,3412,2,3396]
  ],[
    [[3028,3405],[3028,3420],[3034,3420]],[[3038,3420],[3046,3420]],[[3050,3404],[3050,3417],[3079,3417],[3079,3404]]
  ]),
  court('sieve','南埂舂米场',[
    ['barn','pound',2850,3471,2],['kitchen','range',2835,3462,1,2850],
    ['weaver','loom',2836,3477,1,2850],['sleep','hall',2831,3496,1,2850],
    ['rack','net',2875,3482,3,2850],['upper','loft',2878,3508,3,2850]
  ],[
    [[2828,3455],[2828,3484],[2842,3484]],[[2824,3489],[2824,3507],[2838,3507]],
    [[2871,3469],[2882,3469],[2882,3480]],[[2882,3484],[2882,3494]],[[2885,3496],[2885,3519],[2875,3519]]
  ]),
  court('elm','榆下双宅',[
    ['family','hall',2794,3548,1,2810],['stove','range',2800,3562,1,2810],
    ['net','net',2823,3558,3,2810],['loom','loom',2794,3578,1,2810],
    ['brood','fry',2825,3578,3,2810],['house','hall',2845,3578,3,2834],
    ['stalls','range',2844,3564,3,2834],['rear','loom',2846,3552,3,2834]
  ],[
    [[2801,3538],[2787,3538],[2787,3564]],[[2818,3547],[2830,3547],[2830,3555]],[[2830,3561],[2830,3567]],
    [[2787,3571],[2787,3586],[2803,3586]]
  ]),
  court('bank','北汀网户',[
    ['stove','range',2779,3619,1,2794],['nursery','fry',2776,3635,1,2794],
    ['home','hall',2809,3631,3,2794],['mill','pound',2827,3657,1],
    ['upper','loft',2844,3641,0,3657],['loom','loom',2836,3670,2,3657],
    ['rack','net',2866,3689,3,2854],['fish','fry',2840,3692,1,2854],
    ['gate','net',2854,3708,2]
  ],[
    [[2785,3611],[2770,3611],[2770,3633]],[[2770,3637],[2770,3644],[2785,3644]],
    [[2802,3621],[2816,3621],[2816,3647]],[[2832,3646],[2832,3634],[2856,3634]],
    [[2829,3667],[2829,3677],[2843,3677]],[[2833,3684],[2833,3690]],[[2833,3694],[2833,3700],[2843,3700]],
    [[2872,3678],[2872,3687]],[[2872,3691],[2872,3700],[2864,3700]]
  ]),
  court('tail','东汀鱼梁',[
    ['loft','loft',2945,3637,0,3653],['stove','range',2960,3643,0,3653],
    ['loom','loom',2941,3665,2,3653],['vat','fry',2958,3669,2,3653],
    ['long','net',2977,3639,0,3653],['family','hall',2979,3664,2,3653]
  ],[
    [[2933,3646],[2933,3630],[2966,3630],[2966,3644]],
    [[2934,3660],[2934,3677],[2956,3677]],[[2960,3677],[2967,3677],[2967,3663]],
    [[2971,3671],[2989,3671],[2989,3659]]
  ])
]

export const lakeHamletLots=lakeHamletCourts.flatMap(c=>c.lots)
export const lakeHamletWalls=lakeHamletCourts.flatMap(c=>c.walls)
export const lakeHamletOpenings=lakeHamletLots.flatMap(l=>{
  const [c,s]=facing(l),v=l.d/2-l.setback
  return (l.through?[1,-1]:[1]).map(t=>[l.x+t*s*v,l.z+t*c*v,t*c,t*s,l.width,-l.w/2,l.w/2])
})
export function lakeHamletDaylight(field){
  for(const opening of lakeHamletOpenings)field.opening(...opening)
}

// Keep the parcel and plant streams intact. Query only after consuming the
// normal crop or meadow seed. Meadow uses four draws after its existing
// three-draw rejection branch (height and RGB). Filter generated roots,
// leaving that branch unchanged. Small bins avoid a survey per root.
const clearCells=new Map(),key=(x,z)=>Math.floor(x/24)*1024+Math.floor(z/24)
function reserve(x,z,w,d,line){
  for(let i=Math.floor((x-w)/24);i<=Math.floor((x+w)/24);i++)
    for(let j=Math.floor((z-d)/24);j<=Math.floor((z+d)/24);j++){
      const k=i*1024+j
      if(!clearCells.has(k))clearCells.set(k,[])
      clearCells.get(k).push({x,z,w,d,line})
    }
}
for(const {x,z,w,d,side} of lakeHamletLots)
  reserve(x,z,(side%2?d:w)/2+1.46,(side%2?w:d)/2+1.46)
// Keep the landings behind open sheds usable without clearing whole fields.
for(const lot of lakeHamletLots)if(lot.through){
  const [c,s]=facing(lot),v=lot.d/2+1.9
  reserve(lot.x-s*v,lot.z-c*v,2.46,2.46)
}
for(const line of [...lakeHamletPaths,...lakeHamletWalls]){
  const [x,z,a,b,width=.45]=line,r=width/2+.81
  reserve((x+a)/2,(z+b)/2,Math.abs(x-a)/2+r,Math.abs(z-b)/2+r,line)
}
export function lakeHamletClearing(x,z){
  if(x<2660||x>3090||z<3060||z>3725)return false
  const cells=clearCells.get(key(x,z))
  if(cells)for(const p of cells){
    if(Math.abs(x-p.x)>p.w||Math.abs(z-p.z)>p.d)continue
    if(!p.line||distance(x,z,p.line)<(p.line[4]??.45)/2+.81)return true
  }
  return false
}
// Add track wear to the scrolling half-metre field after roadside() has
// finished. Running its verge planter down these lanes would put grass
// inside the through sheds and change the old patrol track's seed draws.
export const addLakeHamletTracks=trackField(lakeHamletPaths)

export const lakeHamletWalks=[
  {name:'过濠访踏碓',path:[
    [...landing,2732,3132,.09],[2732,3088,2732,3132,.06],
    [2732,3101,2747,3103,-.17,0,.55],[2732,3118,2732,3132,.14],
    [2732,3132,2728,3134,-.16,0,.9],[2732,3150,2746,3150,.04],
    [2746,3150,2746,3146,-.14,0,.62],[2732,3150,2720,3160,.06],
    [2732,3160,2720,3160,.08],[2720,3160,2720,3164,-.13,0,.74],
    [2732,3160,2732,3185,.06],[2732,3187,2704,3187,.14],
    [2715,3187,2704,3187,.12],[2704,3187,2705,3183,-.15,0,.8],
    [2686,3187,2686,3130,.19]
  ]},
  {name:'横塘访东庄',path:[
    [2866,3424,2896,3414,.08],[2875,3424,2875,3438,.08],
    [2875,3438,2872,3436,-.31,0,.8],[2875,3424,2896,3414,.08],
    [2897,3424,2919,3424,.12],[2919,3424,2918,3429,-.11,0,.72],
    [2933,3424,2933,3409,.21],[2933,3409,2939,3409,.03,0,.56],
    [2933,3424,2980,3400,.03],[2940,3424,2980,3400,.03],
    [2960,3412,2980,3400,.03],[2980,3400,3038,3385,.06],
    [3004,3398,3038,3385,.08],[3029,3396,3036,3412,.08],
    [3054,3396,3079,3379,.12],[3079.18,3396,3079,3379,.06],
    [3079.18,3383,3079,3357,.12,0,.76]
  ]},
  {name:'穿网廊看鱼苗',path:[
    [2810,3546,2823,3558,.03],[2810,3558,2823,3558,.07],
    [2823,3558,2824,3553,-.12,0,.56],[2834,3558,2844,3565,.05],
    [2834,3578,2825,3578,.04],[2825,3578,2825,3581,-.35,0,.9],
    [2810,3578,2810,3590,.01],[2810,3590,2794,3615,.08],
    [2802,3603,2794,3615,.02],[2794,3615,2776,3635,.05],
    [2794,3642,2827,3657,.13],[2806,3657,2827,3657,.14],
    [2827,3657,2825,3652,-.14,0,.7],[2847,3657,2844,3641,.21],
    [2854,3681,2840,3692,.02],[2854,3692,2840,3692,.03],
    [2840,3692,2837,3692,-.36,0,.82],[2854,3692,2854,3708,.09],
    [2854,3708,2850,3709,-.09,0,.69],[2854,3716,2864,3736,-.04],
    [2864,3716,2848,3784,-.04,0,1.2]
  ]}
]
