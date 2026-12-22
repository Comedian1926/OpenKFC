import {facing} from './bearing.js'

// 拱宸门外北苑是游戏推演。世界坐标，门轴 x=120，宫墙 z=-2090，
// 旧横街 z=-2130。西口借两旧宅之间的空隙，不穿过院墙或旧屋。
// Elevations read in local +X, D open bay, R low rail, W lattice, B plaster.
export const northPalaceLots=[
  // use, name, x, z, side, w, d, front, rear, eave, rise, hip, projection
  ['pass','验符值舍',135,-2120,2,12.6,5.4,'WDW','BDW',5.28,2.52,.58,.88],
  ['cloak','更衣直廊',129,-2110,3,8.4,3.6,'RDW','WDR',4.34,1.46,.29,.62],
  ['rest','侍从憩室',141,-2110,3,8.4,4,'WDW','BWB',4.02,1.83,.43,.66],
  ['tea','温汤茶房',135,-2099.5,2,10.5,5.2,'RDW','WBB',4.72,2.26,.34,.72],
  ['water','汲水分盏轩',154,-2100,3,9,6,'RDR','WWW',4.39,2.38,.72,.78],
  ['seed','苑门收种房',109,-2101,1,9.6,4.8,'WDW','RDW',5.14,2.38,.61,.89],
  ['shade','荫苗廊',99,-2105.85,0,10.2,3.4,'RDR','WWW',3.81,1.43,.24,.58],
  ['sun','曝种廊',99,-2096.15,2,10.2,3.4,'RDR','BBB',3.63,1.3,.43,.56],
  ['tools','修枝器库',89,-2101,1,9.3,4.6,'WDW','BDW',4.32,1.88,.25,.65],
  ['view','望苑阁',77,-2101,1,10.5,10.8,'WDW','WDW',11.66,3.32,.78,1.09],
  ['graft','接木长廊',60,-2105.95,0,10.2,3.6,'RDR','WBW',3.92,1.51,.32,.58],
  ['pots','分盆作堂',49,-2101,1,11.7,6,'WRDRW','BWWWB',4.86,2.48,.49,.83]
].map(([use,name,x,z,side,w,d,front,rear,eave,rise,hip,over])=>{
  const tower=use==='view',deck=tower?[.16,3.76,7.36]:[.16],bays=front.length,pitch=w/bays
  const doors=[],ends=use==='graft',formal=tower||use==='pass'||use==='seed'
  for(const t of [-1,1]){
    if((t>0?front:rear).includes('D'))doors.push([0,t*d/2,0,t,pitch-.46])
    if(ends)doors.push([t*w/2,0,t,0,d-.46])
  }
  const roof={hw:w/2+over,hd:d/2+over,eave,rise,hip,wing:tower?.84:formal?.55:.31,
    tint:tower?0x3e6263:formal?0x526568:0x6a7271,cap:.2325,bell:tower}
  return {id:'north-palace/'+use,prototype:'north-palace/type/'+use,use,name,x,z,w,d,side,yaw:side*Math.PI/2,
    front,rear,bays,pitch,doors,ends,formal,tower,roof,over,deck,levels:deck.length}
})

export const northStair={x:3.22,width:1.96,half:2.7,steps:18,landing:4}
export function northPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
export function northPalaceDaylight(field){
  for(const l of northPalaceLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const half=(a?l.d:l.w)/2
      field.opening(...northPoint(l,u,v),c*b-s*a,s*b+c*a,width,-half,half)
    }
  }
}

export const northPalaceWalls=[],northPalacePaths=[]
function lines(list,key,size,points){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    line.id='north-palace/'+key+'/'+i
    if(list===northPalaceWalls)line.height=size
    else line.push(size)
    list.push(line)
  }
}
const wall=(key,h,...p)=>lines(northPalaceWalls,'wall/'+key,h,p)
const path=(key,w,...p)=>lines(northPalacePaths,'path/'+key,w,p)
wall('east',2.48,[141.3,-2120],[144,-2120],[144,-2106],[158.5,-2106],[158.5,-2095.25],[127,-2095.25],[127,-2103.5])
wall('turn',2.12,[128.7,-2120],[126.1,-2120],[126.1,-2113.5],[127.2,-2113.5])
wall('north',2.34,[109,-2105.8],[109,-2108.52],[67.96,-2108.52])
wall('back',2.16,[65.58,-2108.52],[44.5,-2108.52],[44.5,-2093.63],[109,-2093.63],[109,-2096.2])
for(const x of [77,89]){
  const d=x===77?5.25:4.65
  wall('pier-n'+x,2.22,[x,-2108.52],[x,-2101-d])
  wall('pier-s'+x,2.22,[x,-2093.63],[x,-2101+d])
}
// Paving stops at the stone thresholds and the irregular street shoulders.
path('street',2.46,[135,-2125.16],[135,-2122.95])
path('duty',2.06,[135,-2117.06],[135,-2102.34])
path('coat',2.02,[125.19,-2110],[126.95,-2110])
path('change',1.86,[131.04,-2110],[138.76,-2110])
path('tea',1.8,[135,-2104.52],[147.7,-2104.52],[147.7,-2100],[150.76,-2100])
path('gate',2.42,[114.83,-2101],[111.64,-2101])
path('yard',2.16,[106.36,-2101],[91.54,-2101])
path('nursery',1.86,[99,-2103.91],[99,-2098.09])
path('tower',2.14,[86.46,-2101],[82.64,-2101])
path('work',1.62,[71.36,-2101],[52.24,-2101])
path('west',1.78,[66.78,-2125.2],[66.78,-2101])
path('graft',1.6,[66.78,-2105.95],[65.34,-2105.95])
path('return',1.6,[60,-2103.91],[60,-2101])

export const northBeds=[
  ['cuttings',95.75,-2102.84,2.76,1.02],['reed',102.77,-2099.12,3.32,1.12],
  ['pine',58.8,-2096.66,5.4,2.28],['shoots',66.3,-2096.66,4.2,1.52],
  ['fern',145.42,-2098.24,1.6,3.6],['bamboo',129.51,-2116.05,3.14,1.22]
].map(([key,x,z,w,d])=>({key,id:'north-palace/bed/'+key,x,z,w,d,side:0}))

export function northPalaceClearing(x,z){
  return x>=44&&x<=114.94&&z>=-2108.94&&z<=-2093.26||
    x>=65.54&&x<=68.02&&z>=-2125.34&&z<=-2108.94||
    x>=125.08&&x<=159&&z>=(x<144.4?-2125.27:-2106.41)&&z<=-2094
}

const lots=new Map(northPalaceLots.map(l=>[l.use,l]))
function look(use,u,v,h){
  const l=lots.get(use)
  return [l.x,l.z,...northPoint(l,u,v),Math.atan2(h-1.67,Math.hypot(u,v)),0,1.27]
}
function tour(key,name,points){
  const path=points.map((p,i)=>p.length>2?p:[...p,...(points[i+1]??points[i-1]).slice(0,2),.04,0,0])
  return {id:'north-palace/walk/'+key,district:'拱宸门外北苑',name,path}
}
const {x,landing:v}=northStair
const flight=[[0,v],[x,v],[x,-v],[0,-v]].map(p=>northPoint(lots.get('view'),...p))
const down=flight.slice().reverse()
const gate=[120,-2101],cross=[99,-2101],branch=[135,-2110],bend=[135,-2104.52]
const seed=look('seed',-2.86,0,.89),tools=look('tools',-3,0,1.39)
const view=look('view',-3.5,0,.79),middle=look('view',-3,0,1.53)
const lane=[[66.78,-2101],[66.78,-2105.95],[66.78,-2120],[66.78,-2130]]
export const northPalaceWalks=[
  tour('attendants','拱宸门外·验符更衣，入直舍分茶',[
    [120,-2081],[120,-2090],[120,-2110],look('cloak',-2.6,0,1.48),branch,
    look('rest',-2.58,0,.73),branch,bend,[147.7,-2104.52],[147.7,-2100],
    look('water',-2.85,0,1.13),[147.7,-2100],[147.7,-2104.52],bend,
    look('tea',-3.12,0,1.13),bend,branch,look('pass',-4.2,0,.79),[135,-2130],[120,-2130,120,-2090,.23]
  ]),
  tour('loft','北苑·穿收种房，循复梯登阁望宫墙',[
    [120,-2130,120,-2090,.22],[120,-2112],gate,seed,cross,tools,view,
    ...flight,middle,...flight,[77,-2101,77,-2089,.02,0,1.65],[77,-2097.3,120,-2090,.055,0,1.95],
    [77,-2101],...down,middle,...down,view,...lane
  ]),
  tour('garden','北苑·接木分盆，过修枝库看荫苗曝种',[
    ...lane.slice(1).reverse(),look('graft',-2.36,-1.18,1.07),[60,-2101],look('pots',-3.67,0,1.04),
    [56,-2101],[61,-2101,58.3,-2096.66,-.084,0,1.7],lane[0],view,tools,cross,
    look('shade',-2.77,0,1.06),cross,look('sun',-3,0,1.02),cross,seed,gate,[120,-2090],[120,-2081]
  ])
]
