import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {datum} from './relief.js'
import {circuit,contains,distance,nearWater} from './survey.js'
import {fieldUV,groundXZ,parcel} from './tilth.js'
import {pageLots,span} from './compounds.js'
import {gardenPages} from './gardenPlan.js'
import {lineIndex} from './lineIndex.js'
import {nearbyRoads} from './course.js'
import {tracks} from './scarp.js'
import {inMoat} from './moatPlan.js'
import {byIrrigation} from './irrigationPlan.js'
import {poolDepth} from './hollows.js'

// j = 11 mod 23 cancels the i term in the field hash. The two through
// walks follow those unplanted strips, weaving around the old trees.
// Stations are along the furrow, not world X. Keep the detours at both
// ends of a cut identical so the next walk picks up in the same place.
function traverse(j,stops){
  const at=(u,v=0)=>groundXZ(u,27*j+13+v)
  let last
  return stops.map(([name,points,budget])=>{
    const section=last?[last]:[]
    for(const [u,v,look,side,pitch=.06] of points){
      const point=[...at(u,v),...at(look??u+17,side??v),pitch,0,look===undefined?0:.78]
      last=point
      section.push(point)
    }
    return {id:'northeast-woods/'+j+'/'+points[0][0],district:'东北郊林野',name,path:section,budget}
  })
}

export const northeastWoodsWalks=[
  ...traverse(-219,[
    ['北野·出柴门循白杨护田带',[
      [1075,4,1070,-12,.11],[1092,5],[1110,3],[1128,1,1141,10,.26],
      [1145,-3],[1162,-7],[1178,-8,1188,6,.14],[1194,-3],[1213,1],
      [1231,4,1241,-14,.22],[1250,5],[1268,3],[1286,0],[1305,-3],
      [1324,-5],[1342,-4,1357,9,.12],[1360,0],[1378,2],[1396,-1],[1414,-2]
    ]],
    ['北野·穿老槐林看银杏梢',[
      [1432,2],[1448,4,1460,-7,.25],[1465,3],[1484,-1],[1501,-3],
      [1519,-2,1531,12,.29],[1537,2],[1556,4],[1575,6],[1592,5,1603,-11,.28],
      [1611,0],[1630,-3],[1648,1],[1666,5],[1684,4,1698,-4,.17],
      [1702,0],[1721,-3],[1739,-4],[1757,-1]
    ]],
    ['北野·风草坡回望两家院',[
      [1775,2,1770,29,.06],[1792,5],[1809,3,1822,-5,-.08],[1827,0],
      [1846,-1],[1864,3],[1882,6,1891,16,-.06],[1900,5],[1917,1,1920,-24,.08],
      [1935,-3],[1954,-4],[1972,-1],[1990,3,2001,10,.09],[2009,5],[2026,6],[2044,-2]
    ]],
    ['北野·桑苗成片到东头农舍',[
      [2062,-4],[2080,-1,2089,9,.07],[2098,3],[2116,6],[2134,5],[2152,2],
      [2170,-2,2180,-10,.12],[2188,-4],[2206,-3],[2224,1],[2242,-1],
      [2260,-4,2267,14,.11],[2278,-5],[2296,-4],[2314,0],[2332,3],
      [2350,4,2359,-12,.18],[2368,1],[2386,-2],[2404,0],[2420,2,2430,-5,.1]
    ],150]
  ]),
  ...traverse(-196,[
    ['东北岗·上枫坡回看城角',[
      [2706,3],[2723,5],[2740,2,2751,-4,.18],[2758,0],[2776,3],[2794,6],
      [2812,6,2824,12,.21],[2830,2],[2848,0],[2865,1],[2883,5,2890,-4,-.08],
      [2901,7,2563,-123,.02],[2919,5],[2937,1],[2955,-2],[2972,-1]
    ]],
    ['东北岗·芒穗与晚林下坡',[
      [2990,2],[3008,5,3015,15,-.06],[3026,7],[3044,5],[3062,2],
      [3080,0,3087,-13,.14],[3098,1],[3116,5],[3134,7,3147,-4,.22],
      [3152,6],[3170,0],[3188,-2],[3205,0,3221,4,.11]
    ]]
  ])
]
const paths=lineIndex(northeastWoodsWalks.flatMap(({path})=>
  path.slice(1).map(([x,z],i)=>[...path[i].slice(0,2),x,z])))

// Interrupted belts, lobes of old woodland, regeneration and open
// ground. Neighbouring empty fields let a stand widen across a boundary.
// j, first/last chainage, lateral radius in metres (not a parcel claim).
const stands={
  old:[
    [-211,175,415,38],[-204,185,377,34],[-203,650,770,29],[-212,889,977,27],
    [-211,1248,1452,35],[-204,1314,1492,31],[-219,1417,1714,38],
    [-227,1685,1884,38],[-212,1996,2103,34],[-219,2235,2389,38],
    [-211,2368,2575,40],[-204,2340,2602,42],[-219,2570,2768,40],
    [-227,2718,2974,43],[-234,2754,2948,39],[-242,2915,3064,33],
    [-196,2702,2857,26],[-196,3050,3188,29],[-212,3095,3216,35],
    [-197,3333,3492,33]
  ],
  young:[
    [-214,486,583,25],[-206,558,640,32],[-196,742,864,23],[-219,704,831,28],
    [-208,1016,1076,25],[-203,1222,1322,28],[-226,1595,1705,25],
    [-206,1652,1740,32],[-219,1980,2216,24],[-230,2040,2120,32],
    [-217,2199,2280,27],[-235,2396,2508,23],[-207,2430,2503,28],
    [-213,2764,2860,31],[-199,2930,3012,24],[-219,2964,3050,31],
    [-230,3138,3220,30]
  ],
  shelter:[
    [-196,191,365],[-196,457,635],[-219,887,1030],
    [-219,1094,1392],[-219,2438,2539],[-219,2800,2925],[-242,2730,2850],
    [-196,3238,3334]
  ],
  meadow:[
    [-196,369,448,17],[-196,650,725,16],[-204,330,393,14],[-219,622,699,17],
    [-219,1215,1310,15],[-219,1704,1978,26],[-218,1864,1925,17],
    [-219,2194,2254,14],[-219,2528,2598,20],[-219,2740,2815,15],
    [-196,2830,3056,19],[-195,2975,3024,17],[-211,2460,2550,19],
    [-234,2870,2950,19],[-242,2837,2921,17],[-196,3342,3420,17]
  ]
}

const species={
  scholar:[.51,7.7],maple:[.39,6.3],ginkgo:[.38,9.5],
  poplar:[.25,9.24],young:[.096,1.38]
}
const vista=[...groundXZ(2901,-5272),...circuit[1]]
const edges=circuit.map((p,i)=>[...p,...circuit[(i+1)%4]])
// Keep the entire northeast bastion and the line of the patrol track
// clear, including views across the moat from the existing bank walks.
function survey(){
  const pages=new Map()
  return (x,z,grass)=>{
    if(x<1662||x>4858||z< -5498||z> -4082||contains(circuit,x,z)||
      edges.some(l=>distance(x,z,l)<112)||nearWater(x,z)||inMoat(x,z,6)||
      byIrrigation(x,z,6)||poolDepth(x,z)>-.05)return false
    if(!grass&&distance(x,z,vista)<12)return false
    if(nearbyRoads(x,z).some(l=>distance(x,z,l)<l[4]/2+10)||
      tracks(x,z).some(l=>distance(x,z,l)<l[4]/2+10))return false
    if(paths(x,z).some(l=>distance(x,z,l)<(grass?1.62:3.65)))return false
    for(let i=Math.floor((x-32)/span);i<=Math.floor((x+32)/span);i++)
      for(let j=Math.floor((z-32)/span);j<=Math.floor((z+32)/span);j++){
        const key=i*1024+j
        if(!pages.has(key)){
          const sites=[...gardenPages(i,j)]
          for(const o of pageLots(i,j)){
            sites.push(o,...o.yard??[],...o.stoops??[],...o.stand?.parts??[])
            for(const part of [o.apron,o.service,o.passage,o.plot])if(part)sites.push(part)
          }
          pages.set(key,sites)
        }
        for(const o of pages.get(key)){
          const pad=o.type<0?(grass?2.6:8.2):Math.hypot(o.w,o.d)+(grass?5:11)
          if((x-o.x)**2+(z-o.z)**2<pad*pad)return false
        }
      }
    return true
  }
}

export function northeastPlanting(){
  const clear=survey(),plants=[],grid=new Map()
  function place(stand,j,start,k,u,v){
    if(parcel(u,v).crop>=4)return
    const grass=stand==='meadow',[x,z]=groundXZ(u,v)
    const r=grass?1.45:3.55
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      if(parcel(...fieldUV(x+r*Math.cos(a),z+r*Math.sin(a))).crop>=4)return
    }
    if(!clear(x,z,grass))return
    const rand=rng(addressKey(x,z)),y=datum(x,z),roll=rand()
    const kind=grass?'grass':stand==='young'?(roll<.21?'poplar':'young'):stand==='shelter'?
      (roll<.66?'poplar':roll<.87?'ginkgo':'scholar'):
      roll<(y>2?.38:.13)?'maple':roll>.83?'ginkgo':'scholar'
    const age=grass?.78+.51*rand():kind==='young'?.71+.6*rand():stand==='young'?.29+.16*rand():.87+.36*rand()
    const width=age*(.82+.21*rand()),height=age*(.91+.21*rand())
    const space=grass?.43:stand==='young'?1.32:kind==='poplar'?1.94:2.52*width
    const a=Math.floor(x/8),b=Math.floor(z/8)
    for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
      const row=grid.get(i*2048+j)
      if(row)for(const o of row)if((x-o.x)**2+(z-o.z)**2<(space+o.space)**2)return
    }
    const plot=stand+'/'+j+'/'+start,id='ne/'+plot+'/'+k
    const plant={id,plot,stand,kind,x,y,z,width,height,space,
      variant:kind==='scholar'&&rand()<.5?2:1,yaw:rand()*Math.PI*2,tone:.75+rand()*.44}
    if(!grass){
      const [radius,stem]=species[kind],w=radius*width
      plant.contact={id,x,z,w,d:w,min:0,h:stem*height}
    }
    plants.push(plant)
    const key=a*2048+b
    if(!grid.has(key))grid.set(key,[])
    grid.get(key).push(plant)
  }
  for(const [stand,plots] of Object.entries(stands))for(const [j,start,end,spread] of plots){
    const v=j*27+13
    if(stand==='shelter'){
      // Broken pairs of rows on opposite shoulders, with cart gaps.
      for(const side of [-1,1])for(let k=0;start+k*5<end;k++){
        const u=start+k*5,rand=rng(addressKey(u,v+side))
        if(rand()<.16+.24*Math.sin(u*.105+side))continue
        place(stand,j,start,side+'/'+k,u+rand()*2.3,v+side*(6.2+rand()*4.2))
      }
      continue
    }
    // Linked groups of unequal size. On the flanks leave larger gaps
    // between seed trees. Grass follows lower, narrower fans of seed.
    const grass=stand==='meadow',young=stand==='young'
    for(let i=0;i<(end-start)/(grass?3.2:young?6:8);i++){
      const rand=rng(addressKey(start+i,v+spread))
      const t=rand(),u=start+t*(end-start)
      const mid=v+(rand()-.5)*spread*(.6+.4*Math.sin(t*Math.PI))
      const size=.54+.66*rand(),run=size*(grass?8:young?14:22)
      const rise=size*(grass?5:young?9:15),slope=.7*rand()-.35
      for(let n=0;n<(grass?20:young?33:42)*size;n++){
        const a=rand()*Math.PI*2,r=Math.sqrt(rand()),dx=r*run*Math.cos(a)
        place(stand,j,start,i+'/'+n,u+dx,mid+slope*dx+r*rise*Math.sin(a))
      }
    }
  }
  return plants
}
