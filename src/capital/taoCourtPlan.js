import {facing} from './bearing.js'

// The old north door looks across the street at the observatory. East of
// the old walls the long arcade shares the bearing of the inhabited alley.
// Both elevations read in local +X. D clear, P unlit passage, R rail, C counter, W lattice,
// B plaster. An open gable is a separate entrance, not a painted doorway.
const bearing=Math.atan2(7.9551845275306,58.31227493481586)
const incense=['incense',9.6,4.6,'CDW','BDB',3.96,1.82,.38]
const cups=['cups',10.2,5.4,'WDC','WWB',4.41,2.08,0]
export const taoCourtLots=[
  ['guest','山门东知客楼',3346,-29.6,0,'guest',7.8,8,'WDW','BDW',7.81,3.16,.91,2],
  // The second bay leads across the gallery to the east wall patrol stair.
  // Leave space at the wash pavilion’s northeast corner for the gate approach.
  ['stars','二十八宿游廊',3353.46,-69.17,3,'stars',54,2.9,'DPRDRRDRDRDRRDRRD','RDWRBWRRWRRWRBWWR',3.86,1.47,.34,1,true],
  ['water','净盥穿亭',3355,-105,0,'water',7.2,5.3,'RDR','WDW',4.55,2.75,.94],
  ['drums','云板乐堂',3341,-105,2,'drums',12.2,5.4,'RWDWR','BWWWB',5.53,2.83,.78],
  ['lamps','星灯行廊',3345,-122,0,'lamps',23.6,4.2,'RCDRDRDCR','BWBWRWBWB',4.08,1.77,.45,1,true],
  ['register','授箓前廊',3319.4,-123,0,'register',17.6,5.2,'WRDRW','BRDRB',4.72,2.13,.66,1,true],
  ['sky','候极观象阁',3319.4,-135.45,0,'sky',15.6,10.7,'WWDWW','BWWWB',14.65,2.31,.84,4],
  ['seals','印篆作',3284,-123.5,0,'seals',13.8,6.3,'WCDCW','BWDWB',4.37,2.24,0],
  ['library','藏尺校历楼',3284,-136.35,0,'library',13.5,9.6,'BWDWB','WWWWW',8.14,3.42,.69,2],
  ['wash','临水濯笔轩',3300,-139.8,2,'wash',10.2,3.36,'RDR','BRW',3.66,1.64,.26],
  // Street between the palace and the west herb courts. The south
  // frontages stop short of the original yards and their service doors.
  ['bundles','束香铺',3261,-106.7,2,...incense],
  ['flute','洞箫工房',3249,-106.5,2,'flute',10.1,4.3,'WDR','BBW',4.06,1.71,.2],
  ['strings','斫琴长屋',3231,-105.45,2,'strings',15.6,5.9,'RCDWW','WBBBW',4.83,2.39,.57],
  ['brush','毫笔肆',3214,-107.5,2,'brush',12,5.3,'CDR','WBB',3.87,2.04,0],
  ['tea','煮泉茶棚',3199.7,-108.7,2,...cups],
  ['dew','承露亭',3186,-109,2,'dew',10.2,5.5,'RDR','RRR',5.22,2.86,.87,1,true],
  // Two connected yards. The east and west wings open into the same
  // cross lane through the drying walk. Keep the old tree at its head.
  ['herbs','本草药肆',3157,-129.1,0,'herbs',10.5,5.6,'CDC','WDW',4.17,1.96,.54],
  ['pots','煎汤房',3145.5,-134.8,1,'pots',15.2,7.2,'RWDWC','BWBBW',5.13,2.94,.27],
  ['press','捣药间',3157,-140.4,0,'press',10.8,6.1,'WDW','BRB',4.4,2.62,.85],
  ['dry','晒药夹廊',3167.5,-135,1,'dry',18.2,3.8,'RWRDRWR','BRRDRRB',3.92,1.68,.18,1,true],
  ['kiln','丹炉院',3164.7,-150.8,0,'kiln',8.5,7.6,'BDR','WBW',6.63,3.21,.86],
  ['pharmacy','合和药楼',3179.5,-147.4,0,'pharmacy',14.7,10.3,'WCDWW','BWWWB',8.55,3.68,.58,2],
  ['quiet','静修琴楼',3197,-145,0,'quiet',13.8,8.7,'RWDWR','BWBWB',7.7,3.33,.9,2],
  ['weights','分剂衡房',3189.6,-131.4,3,'weights',12,6.5,'RCDCR','WWBWW',4.48,2.08,.47],
  ['parcel','裹药行',3177.9,-128.7,0,'parcel',10.6,5.8,'WDC','RDR',3.98,1.93,.29],
  // The old road bends south here, exposing successively deeper plots.
  ['resin','乳香行',3229,-35,0,...incense],
  ['bowl','茶盏铺',3241.5,-32.5,0,...cups],
  ['banner','绣幡楼',3256,-29.5,0,'banner',11.7,8,'WDC','BWB',7.52,2.76,.45,2]
].map(([key,name,x,z,side,use,w,d,front,rear,eave,rise,hip,levels=1,ends=false])=>{
  const tower=use==='sky',arcade=use==='stars',over=tower?1.23:arcade?.49:levels>1?.8:.62
  const bays=front.length,pitch=w/bays,doors=[]
  for(const t of [-1,1]){
    const row=t>0?front:rear
    for(let i=0;i<bays;i++)if(row[i]==='D'||row[i]==='P')doors.push([(i-(bays-1)/2)*pitch,t*d/2,0,t,pitch-.42])
    if(ends)doors.push([t*w/2,0,t,0,d-.42])
  }
  const roof={hw:w/2+over,hd:d/2+over,eave,rise,hip,wing:hip?Math.min(.94,.14+hip*.94):0,
    tint:tower?0x456965:levels>1?0x596e70:0x747673}
  if(!hip)Object.assign(roof,{gable:use==='brush'?'round':'loft',local:true,lined:true})
  if(tower)roof.collar=[4.9,3.35]
  const deck=Array.from({length:levels},(_,i)=>+(.16+3.4*i).toFixed(2))
  const slope=arcade?{bearing,axis:[Math.cos(bearing),Math.sin(bearing)]}:{}
  return {id:'tao-court/'+key,prototype:'tao/'+use,key,use,name,x,z,side,yaw:side*Math.PI/2-(slope.bearing??0),...slope,w,d,bays,pitch,
    levels,deck,front,rear,ends,doors,over,roof}
})

const lots=new Map(taoCourtLots.map(l=>[l.key,l]))
export function taoPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
export function taoCourtDaylight(field){
  for(const l of taoCourtLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const half=(a?l.d:l.w)/2,offset=b*u-a*v
      field.opening(...taoPoint(l,u,v),c*b-s*a,s*b+c*a,width,-half-offset,half-offset)
    }
  }
}

export const taoCourtPaths=[],taoCourtWalls=[]
function line(width,...points){
  const lines=width?taoCourtPaths:taoCourtWalls
  for(let i=1;i<points.length;i++){
    const segment=[...points[i-1],...points[i]].map(v=>+v.toFixed(4))
    segment.id='tao-court/'+(width?'path/':'wall/')+segment.join('/')
    if(width)segment.push(width)
    lines.push(segment)
  }
}
const wall=(...points)=>line(0,...points)
function edge(key,t=1,along=false,extra=.25){
  const l=lots.get(key)
  return taoPoint(l,along?t*(l.w/2+extra):0,along?0:t*(l.d/2+extra))
}
line(1.8,[3346,-23.2],edge('guest'))
line(1.8,edge('guest',-1),[3346,-37],[3349.4,-39],edge('stars',1,true))
line(1.83,edge('stars',-1,true),[3357.5,-100],[3355,-100])
line(1.56,[3355,-100],edge('water'))
line(1.56,edge('water',-1),[3355,-109.9])
line(1.62,edge('drums'),[3341,-109.9])
line(1.8,[3345,-118.2],edge('lamps'))
line(1.72,edge('lamps',-1,true),[3330.4,-122],[3330.4,-123],edge('register',1,true))
line(2.63,[3319.4,-118.3],edge('register'))
line(2.35,edge('register',-1),edge('sky'))
line(1.85,edge('seals'),[3284,-118.2])
line(1.94,edge('seals',-1),edge('library'))
line(1.77,edge('wash'),[3300,-143.1])
wall([3341.6,-36.3],[3344,-36.3])
wall([3333.55,-108],[3333.55,-101.1],[3346,-101.1])
wall([3348.6,-107.9],[3348.6,-101.5])
wall([3309.5,-127.2],[3309.5,-142.83],[3316,-142.83])
wall([3329.4,-128.35],[3329.4,-142.83],[3323,-142.83])
wall([3275.8,-120],[3275.8,-142.82],[3292.45,-142.82],[3292.45,-135])
for(const [key,z] of [['bundles',-109.9],['flute',-109.9],['strings',-111.6],['brush',-112.9],
  ['tea',-113.9],['dew',-114.4],['resin',-28.8],['bowl',-26],['banner',-23.3]])
  line(1.83,edge(key),[lots.get(key).x,z])
wall([3193.2,-105.4],[3193.2,-112])
wall([3206.5,-104.2],[3206.5,-111.7])
wall([3221.4,-103.1],[3221.4,-109.4])
wall([3242.3,-103.4],[3242.3,-108.3])
wall([3235.2,-38.2],[3235.2,-31.5])
wall([3248.4,-35.8],[3248.4,-25.7])
line(2,edge('herbs'),[3157,-124.3])
line(2,edge('herbs',-1),[3157,-135],edge('press'))
line(1.91,edge('pots'),[3157,-135],edge('dry',-1))
line(1.74,edge('dry',-1,true),[3167.5,-124.1])
line(1.78,edge('dry',1,true),[3167.5,-145.3],[3164.7,-145.3],edge('kiln'))
line(1.61,edge('dry'),[3177.9,-135],[3184.5,-135],[3184.5,-131.4],edge('weights'))
line(2.24,edge('parcel'),[3177.9,-123.5])
line(1.95,edge('parcel',-1),[3177.9,-135],[3179.5,-135],edge('pharmacy'))
line(1.72,[3179.5,-138.7],[3197,-138.7],edge('quiet'))
wall([3140.4,-126.4],[3140.4,-144.65],[3163.6,-144.65],[3163.6,-137])
wall([3150.5,-132.9],[3150.5,-125.8])
wall([3163.8,-133.6],[3163.8,-125.4])
wall([3158.95,-146.5],[3158.95,-156],[3170.25,-156],[3170.25,-145])
wall([3171.1,-154.34],[3188.35,-154.34],[3188.35,-140])
wall([3185,-129.6],[3185,-124.7])
wall([3194.5,-125],[3194.5,-137])
wall([3205.5,-138.8],[3205.5,-150.8],[3190,-150.8])

const clear=[]
for(const l of taoCourtLots){
  const [c,s]=facing(l)
  clear.push([l.x,l.z,c,-s,l.roof.hw+.22,l.roof.hd+.22])
}
for(const [x,z,a,b,width=.65] of [...taoCourtPaths,...taoCourtWalls]){
  const length=Math.hypot(a-x,b-z)
  clear.push([(x+a)/2,(z+b)/2,(a-x)/length,(b-z)/length,length/2+.4,width/2+.4])
}
export function taoCourtClearing(x,z){
  return x>3139&&x<3362&&z> -157&&z< -22&&clear.some(([a,b,c,s,w,d])=>
    Math.abs((x-a)*c+(z-b)*s)<w&&Math.abs((z-b)*c-(x-a)*s)<d)
}

// Successive flights swap sides and direction. Each landing also leads
// back to the centre of the floor, clear of the next stair opening.
export function taoFlight(l,i){
  const hand=(i%2?-1:1)*(['banner','quiet'].includes(l.use)?-1:1)
  return {x:hand*(l.w/2-1.36),hand,landing:hand*3.22,half:2.55,span:1.8}
}
export function taoExhibit(l,i){
  if(l.use==='stars')return [.925,-1.24,1.63]
  if(l.ends)return [-l.pitch-.12,-l.d/2+(l.use==='dry'?.63:.9),l.use==='register'?.77:l.use==='dew'?.85:1.45]
  const hand=taoFlight(l,0).hand
  const sign=l.use==='sky'&&i>0?1:-hand
  const x=sign*(l.use==='sky'?3.21:Math.min(l.w/2-1.08,l.pitch+.38))
  const high=['kiln','drums','flute','library','pharmacy','herbs'].includes(l.use)||l.use==='banner'&&!i||l.use==='quiet'&&i
  return [x,0,l.use==='sky'?[1.07,1.5,1.4,1.58][i]:high?1.37:.77]
}
function visit(key,exit=1,along=false){
  const l=lots.get(key)
  const stop=i=>{
    const [x,z,h]=taoExhibit(l,i)
    return [l.x,l.z,...taoPoint(l,x,z),Math.atan2(h-1.67,Math.hypot(x,z)),0,1.35]
  }
  const path=[edge(key,1,along,1),stop(0)],down=[]
  for(let i=0;i<l.levels-1;i++){
    const {x,landing:v}=taoFlight(l,i)
    const up=[[0,v],[x,v],[x,-v],[0,-v]].map(([u,v])=>taoPoint(l,u,v))
    path.push(...up,stop(i+1))
    down.unshift(...up.reverse(),[l.x,l.z])
  }
  return [...path,...down,edge(key,exit,along,1)]
}
function tour(key,name,points){
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    if(p.length>2)path.push(p)
    else path.push([x,z,a,b,.09,0,0])
    if(i===points.length-1)break
    const n=Math.ceil(Math.hypot(a-x,b-z)/22)
    for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.07,0,0])
  }
  return {id:'tao-court/walk/'+key,name,district:'上清宫外院',path}
}
export const taoCourtWalks=[
  tour('east','山门过知客楼穿二十八宿廊',[
    [3315.7,-19],[3346,-19],...visit('guest',-1),[3346,-37],[3349.4,-39],
    ...visit('stars',-1,true),[3357.5,-100],[3355,-100],...visit('water',-1),[3355,-114]
  ]),
  tour('music','云板乐堂过灯廊至旧北门',[
    [3355,-114],[3341,-114],...visit('drums'),[3341,-114],[3345,-114],...visit('lamps'),
    [3345,-114],[3319.4,-114],[3319.4,-110]
  ]),
  tour('north','北门对街授箓登四层候极阁',[
    [3319.4,-110],[3319.4,-114],...visit('register',-1),...visit('sky'),
    [3319.4,-127.3],[3330.45,-127.3],[3330.45,-114],[3284,-114]
  ]),
  tour('calendar','穿篆印作登楼校历至河街',[
    [3284,-114],...visit('seals',-1),...visit('library'),[3284,-128.8],[3291.6,-128.8],
    [3291.6,-114],[3275.1,-114],[3275.1,-146],[3300,-145.4],...visit('wash'),[3300,-145.4],[3275.1,-146],[3275.1,-114]
  ]),
  tour('musicRow','束香铺向西试箫听琴',[
    [3275.1,-114],[3261,-114],...visit('bundles'),[3261,-114],[3249,-114.8],...visit('flute'),
    [3249,-114.8],[3231,-116.1],...visit('strings'),[3231,-116.1]
  ]),
  tour('spring','过笔肆茶棚至承露亭',[
    [3231,-116.1],[3214,-117.4],...visit('brush'),[3214,-117.4],[3199.7,-118.45],...visit('tea'),
    [3199.7,-118.45],[3186,-118.9],...visit('dew'),[3186,-118.9],[3157,-120]
  ]),
  tour('herb','本草铺入煎汤院穿晒药廊',[
    [3157,-120],...visit('herbs',-1),[3157,-134.8],...visit('pots'),[3157,-134.8],...visit('press'),
    [3157,-135],...visit('dry',-1).reverse(),[3177.9,-135]
  ]),
  tour('medicine','分剂衡房登合和楼与静修楼',[
    [3177.9,-135],[3184.5,-135],[3184.5,-131.4],...visit('weights'),[3184.5,-131.4],
    [3184.5,-138.7],[3197,-138.7],...visit('quiet'),[3197,-138.7],[3179.5,-138.7],
    ...visit('pharmacy'),[3179.5,-135],[3177.9,-135],...visit('parcel',-1).reverse(),[3177.9,-119.3]
  ]),
  tour('fire','穿药廊北上看丹炉',[
    [3177.9,-119.3],[3167.5,-119.5],edge('dry',-1,true,1),edge('dry',1,true,1),
    [3167.5,-145.3],[3164.7,-145.3],...visit('kiln'),[3164.7,-145.3],[3167.5,-145.3],
    [3167.5,-135],[3172,-135],[3172,-119.4]
  ]),
  tour('south','沿新宋门里街入绣幡楼回山门',[
    [3214,-28.3],[3229,-24.4],...visit('resin'),[3229,-24.4],[3241.5,-21.2],...visit('bowl'),
    [3241.5,-21.2],[3250,-19],[3256,-19],...visit('banner'),[3256,-19],[3315.7,-19]
  ])
]
