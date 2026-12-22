import {facing,yawOf} from './bearing.js'
import {westFlight,westPoint} from './westResidencesPlan.js'

// Fictional service yards off the two routed cross streets. Use the west
// houses' timberwork and stair well, with bay pitches fitted to these gaps.
// D passage, C trade counter, R open rail, W lattice, B solid panel.
const frames=new Map()
function frame(use,name,spans,d,h,rise,hip,front,rear,stock,stair=0,upper=''){
  const w=spans.reduce((a,b)=>a+b),posts=[-w/2]
  for(const span of spans)posts.push(posts.at(-1)+span)
  const i=front.indexOf('D'),entry=(posts[i]+posts[i+1])/2,through=rear.includes('D')
  const deck=stair?[.14,3.34]:[.14],over=stair?.68:w>7?.61:.52
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.66,
    tint:stair?0x516268:hip>.45?0x797a70:0x716658}
  if(stair)roof.sweep=.17
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  const rooms=stock.split('/').map(pair=>{
    const row=[]
    pair.split(' ').forEach((kind,j)=>{if(kind!=='-')row[j]=kind})
    return row
  })
  frames.set(use,{use,name,prototype:'northwestern-lanes/'+use,w,d,h,rise,over,roof,posts,bays:spans.length,
    entry,through,exit:through?entry:null,levels:deck.length,deck,stair,rooms,front,rear,upper})
}
frame('yoke','过车棚',[1.88,3.28,1.88],4.6,4.46,1.73,.63,'RDR','RDR','poles slings')
frame('gate','里巷门房',[1.67,2.46,1.67],3.8,3.67,1.52,0,'WDR','BDW','bench tags')
frame('relay','递具穿堂',[2.2,2.8,2.2],4.16,4.18,1.88,.31,'CDW','WDR','hooks blocks')
frame('porch','纳凉过厅',[1.56,2.28,1.56],3.6,3.49,1.36,.78,'RDW','RDR','bench cups')
frame('wheel','辐轮作',[2.41,2.78,2.41],4.4,4.21,2.11,0,'WDC','BWB','wheel pegs')
frame('axle','车轴料栈',[2.22,2.02,2.72,2.02,2.22],4.9,4.74,2.2,.38,'BRDRB','BWBBW','poles blocks')
frame('strap','挽带行',[2.04,2.52,2.04],3.8,3.76,1.62,.29,'CDR','WBB','belts hooks')
frame('rope','盘绳铺',[2.62,2.38],3.46,3.52,1.32,0,'DC','BW','- coils')
frame('sew','补篷铺',[2.4,2.6],3.6,3.63,1.49,.24,'CD','WB','sew')
frame('tea','车脚茶店',[2.25,2.7,2.25],4.12,3.94,1.81,.81,'RDC','WRW','bench cups')
frame('cook','里灶',[2,2.4,2],4,3.87,1.64,.37,'CDW','BBW','pot jars')
frame('bed','侧寝',[2.72,2.48],4.1,3.65,1.58,0,'DW','BW','- bed')
frame('lease','赁家堂屋',[2.46,2.56,2.46],4.57,4.08,1.93,.2,'WDW','WBB','chest bed')
frame('guest','车夫歇宿楼',[3.52,2.66,3.52],6.1,6.9,2.35,0,'BDR','BBW','- cups/- bed',-1,'WRW')
frame('ledger','车行交割楼',[2.2,1.86,2.84,1.86,2.2],6.2,7.26,2.68,.74,'WCDWB','BWDWB','slips/seals',1,'WRRRW')
frame('loft','绳匠家楼',[3.38,2.6,3.38],6,6.84,2.21,.32,'WDB','WBB','splice/bed',1,'RRW')

export const northwesternLanesLots=[],northwesternLanesPaths=[],northwesternLanesWalls=[],northwesternLanesWalks=[]
function segment(a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.1)return
  const list=width?northwesternLanesPaths:northwesternLanesWalls
  const line=[...a,...b]
  line.id='northwestern-lanes/'+(width?'lane/':'wall/')+line.join('/')
  if(width)line.push(width)
  list.push(line)
}
function wall(...points){
  for(let i=1;i<points.length;i++)segment(points[i-1],points[i])
}

// First and last points are on the old centre lines. Mark tracks between
// their shoulders. A side door returns to its approach, a through hall
// advances the lane to the rear threshold. Never pave across a floor.
function lane(key,name,start,stops,end,width=1.84){
  const points=[start]
  let prev
  for(const stop of stops){
    if(typeof stop[0]==='number'){
      if(prev)segment(prev,stop,width)
      points.push(stop)
      prev=stop
      continue
    }
    const [use,x,z,side]=stop
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:'northwestern-lanes/'+key+'/'+x+'/'+z}
    northwesternLanesLots.push(l)
    const {entry,d,stair,through}=l,at=(u,v)=>westPoint(l,u,v)
    const front=at(entry,d/2+1),mid=at(entry,0)
    const focus=i=>at((l.rooms[i][0]?-1:1)*(l.w/2-1.32),0)
    segment(prev,at(entry,d/2+.63),through?width:1.48)
    points.push(front,[...mid,...focus(0),-.24,0,stair||use==='wheel'?.8:.32])
    if(stair){
      const climb=westFlight(l).path.slice(0,-1).map(p=>at(...p))
      points.push(...climb,[...mid,...focus(1),-.23,0,1],...climb.reverse(),mid)
    }
    if(through){
      prev=at(entry,-d/2-.63)
      points.push(at(entry,-d/2-1))
    }else points.push(front,prev)
  }
  points.push(end)
  const marks=points.filter(([x,z],i)=>!i||Math.hypot(x-points[i-1][0],z-points[i-1][1])>.08)
  const path=marks.map((p,i)=>{
    if(p.length>2)return p
    const [a,b]=marks[i+1]??marks[i-1]
    return [...p,a,b,.04]
  })
  northwesternLanesWalks.push({id:'northwestern-lanes/walk/'+key,name,district:'西北车巷',path,budget:255})
}

// From the south cross street to the bent alley beside the old yards.
// The wheel shop and axle yard open onto the turn below the rope loft.
lane('wright','沿辕铺入绳匠里',[-2305,-2760.41],[
  [-2305,-2767.3],['yoke',-2305.5,-2772,0],
  [-2304,-2782],['sew',-2309.5,-2780.8,1],
  [-2302.5,-2788],[-2302.5,-2797],['gate',-2301.5,-2803,0],
  [-2305,-2812],[-2306,-2820],['guest',-2312,-2820,1],
  [-2306,-2827],['gate',-2305.6,-2834,0],
  [-2306,-2843],[-2306,-2850],['strap',-2310,-2850,1],
  [-2307,-2859],['bed',-2313,-2859.25,1],
  [-2307,-2867],['wheel',-2297,-2867,3],
  [-2307,-2876],['axle',-2290.5,-2876.5,3],
  [-2306,-2881],['loft',-2306,-2887,0],
  [-2313,-2876],['cook',-2315.8,-2866,2],
  [-2322.01,-2876],['rope',-2323.2,-2870.5,2],
  [-2327,-2877],[-2334,-2881],['tea',-2334,-2887,0],
  [-2343,-2881],['bed',-2344.24,-2876.4,2],
  [-2352,-2881],['porch',-2357,-2881,1],
  [-2365,-2881],['bed',-2363.76,-2887,0],
  [-2371,-2881],['gate',-2377,-2881.8,1],
  [-2385,-2881.8],[-2395,-2882],['strap',-2396,-2878.1,2],
  [-2396,-2886],[-2401,-2886],[-2401,-2892],[-2404,-2892]
],[-2404,-2895])

// The northern trade street turns south behind the first row. Keep the
// narrow crossing between the two existing yards free of doors and walls.
lane('relay','从北横街穿车行到西口',[-1294.5,-3215.95],[
  [-1294.5,-3209],['gate',-1295.6,-3199.8,2],
  [-1294,-3191],['rope',-1299,-3192.2,1],
  [-1297,-3187],['yoke',-1297.2,-3182,2],
  [-1297,-3171],['wheel',-1303,-3170,1],
  ['relay',-1296,-3161,2],
  [-1297,-3151],['bed',-1292.7,-3149.76,3],
  [-1297,-3145.6],[-1294,-3145.6],[-1294,-3143],['sew',-1298.6,-3141.8,1],
  [-1294,-3135],['rope',-1302,-3133.9,1],
  [-1293,-3129],['porch',-1293.3,-3122,2],
  [-1293.5,-3112],[-1299,-3111],['cook',-1304,-3111,1],
  [-1299,-3105],[-1299,-3093],['sew',-1292,-3094.2,3],
  [-1299,-3086],['lease',-1309,-3085.5,1],
  [-1298.5,-3084],['wheel',-1298.5,-3078,2],
  [-1293,-3084],[-1293,-3074],['gate',-1292.5,-3068,2],
  [-1294.8,-3061],[-1294.8,-3049],['porch',-1297,-3041,2],
  [-1297,-3031],[-1297,-3026],['ledger',-1297,-3017,2],
  [-1297,-3011],[-1305,-3011],[-1305,-3023],[-1305,-3027],
  [-1305,-3030],['gate',-1312,-3029,1],[-1316,-3029],[-1316,-3027],[-1321,-3027]
],[-1328.15,-3027])

// The wheel shop and axle store flank a return passage from the west
// gate of the court. The two old shop doors on either side stay clear.
lane('hub','车轴院看轮架',[-1588.6,-3205.92],[
  [-1588.6,-3198.4],['porch',-1588,-3194,2],[-1588,-3183],
  ['strap',-1581.6,-3183,3],[-1588,-3172],
  ['axle',-1579,-3172,3],[-1588,-3166],['lease',-1587,-3161,2],
  [-1596,-3167.5],['wheel',-1596,-3172,0],[-1584,-3167.5],[-1585.6,-3176],
  [-1585.6,-3187],[-1583.6,-3189],[-1584,-3198.5]
],[-1584,-3206.18],1.65)

// Turn at the transverse receiving shed, then follow the inside of the
// old row eastwards to the radial road. Leave its corner trees standing.
lane('tally','北街验车过夹道',[-1013,-3247.14],[
  [-1013,-3254.8],['relay',-1013,-3260,0],
  [-1013,-3271],['rope',-1016.5,-3272.19,1],
  [-1013,-3278],[-1009,-3282],[-1006,-3284],
  ['wheel',-999,-3285,3],[-1006,-3290],
  [-1009,-3295],['yoke',-1009.5,-3301,0],
  [-1010,-3310],[-1019,-3310],['bed',-1020.24,-3306,2],
  [-1010,-3310.5],[-995,-3310.5],[-983,-3310.5],
  [-976,-3311],['sew',-974.8,-3317,0],[-966,-3313.5],
  ['porch',-960,-3314.1,3],[-952,-3313.5]
],[-944.81,-3313.5],1.56)

lane('rest','南街客舍与转运院',[-961,-2730],[
  [-961,-2723.5],[-961,-2713],[-961,-2703],[-957,-2703],
  ['cook',-956,-2708,0],['guest',-957,-2697.4,2],
  [-946,-2703],['strap',-946,-2707.8,0],['tea',-946,-2697,2],
  [-936,-2703],['sew',-937.2,-2707.8,0],
  [-935,-2699],['gate',-934.5,-2694,2],[-934,-2690],[-927,-2690]
],[-919.8,-2690],2.15)

lane('wrightsHome','轮匠前铺后寝',[-2444.8,-2730.53],[
  [-2444.8,-2737.6],['yoke',-2445,-2742.5,0],
  [-2445,-2754.5],['wheel',-2453,-2754.5,1],
  [-2444,-2756],['cook',-2444.8,-2765.5,0],
  [-2442,-2756],['bed',-2438,-2754.76,3],
  [-2442,-2750],[-2438,-2748],
  [-2438,-2737.6]
],[-2438,-2730.97],1.6)

// Opposite entrances at the straight stretch of the southern street.
// Each returns on the other side of the gatehouse, without paving over
// the old carriageway or extending into the planted yard to the north.
lane('cord','北院制索穿堂',[-1445,-2730],[
  [-1445,-2736.7],['gate',-1444.3,-2742,0],
  [-1444.3,-2746],[-1441.5,-2747],[-1441.5,-2752.2],['sew',-1445.5,-2751,1],
  [-1441.5,-2756],[-1445,-2763],['loft',-1451.5,-2763,1],
  [-1445,-2767],['rope',-1440,-2765.81,3],
  [-1445,-2761],[-1440,-2761],[-1439.5,-2755],
  [-1439.5,-2749],[-1439.5,-2736.7]
],[-1439.5,-2730],1.66)
lane('lodging','南院进门访赁户',[-1445,-2730],[
  [-1445,-2723.3],['porch',-1444.8,-2718.5,2],
  [-1444,-2711],[-1443,-2700],['guest',-1448.5,-2700,1],
  [-1441,-2700],['cook',-1440.2,-2693,2],
  [-1441,-2706],[-1439.5,-2711],[-1439.5,-2723.3]
],[-1439.5,-2730],1.66)

wall([-2310.35,-2775.8],[-2310.35,-2769.1])
wall([-2314,-2813.5],[-2309,-2813.5])
wall([-2313,-2892],[-2313,-2881])
wall([-2358,-2885],[-2350,-2885])
wall([-1300,-3202],[-1300,-3196])
wall([-1306.5,-3175],[-1306.5,-3167])
wall([-1290,-3146],[-1290,-3137])
wall([-1301.5,-3104],[-1301.5,-3098])
wall([-1290,-3085],[-1290,-3076])
wall([-1300.95,-3045],[-1300.95,-3036])
wall([-1308,-3023],[-1308,-3014])
wall([-1289,-3023],[-1289,-3012])
wall([-1591,-3191],[-1591,-3187])
wall([-1574.9,-3177],[-1574.9,-3167])
wall([-2449.8,-2747],[-2449.8,-2740])
wall([-1447.5,-2714],[-1447.5,-2707])

export function northwesternLanesDaylight(field){
  for(const l of northwesternLanesLots){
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

// Keep the clearance local to each eave and strip, including at the turns.
const cells=new Map()
function reserve(x,z,w,d){
  for(let i=Math.floor((x-w)/32);i<=Math.floor((x+w)/32);i++)
    for(let j=Math.floor((z-d)/32);j<=Math.floor((z+d)/32);j++){
      const key=i*1024+j
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push([x,z,w,d])
    }
}
for(const {x,z,side,roof:{hw,hd}} of northwesternLanesLots)
  reserve(x,z,(side%2?hd:hw)+.16,(side%2?hw:hd)+.16)
for(const [x,z,a,b,width=.64] of [...northwesternLanesPaths,...northwesternLanesWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)),r=width/2+.12
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function northwesternLanesClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}
