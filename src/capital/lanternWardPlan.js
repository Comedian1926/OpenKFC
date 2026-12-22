import {facing} from './bearing.js'
import {northWardTypes} from './northWardPlan.js'
import {dwellingTypes} from './householdPlan.js'
import {wardCourtTypes} from './wardCourtPlan.js'

// The first point is the street end of an empty rectangle. The remaining
// points run out to an old alley centre. A second list opens a rear exit.
// Keep the surveyed bends independent of page traversal and of other sites.
const sites=[
  ['grove','槐影','estate',0,28,46,[[1437,-4009],[1447,-3973],[1463,-3967],[1471.139,-3964.9884]]],
  ['silk','东绫','estate',3,24,51,[[2415,-1589],[2394,-1584]]],
  ['moon','月塘','estate',3,22,55,[[2566,-4182],[2544,-4176]]],
  ['spring','长春','estate',0,27,40,[[1450.5,-3861],[1449.5,-3861],[1433.5,-3826],[1429.5658,-3824.0989]]],
  ['bamboo','竹帘','estate',1,22,46,[[3197,-2586],[3213.3716,-2600.6394]]],
  ['cassia','桂井','estate',0,25,40,[[2301.5,-2558],[2306.5,-2535],[2319,-2529]]],
  ['bridge','新桥','estate',0,26,36,[[2306,-2147],[2305,-2146],[2304,-2132],[2308,-2105],[2319,-2100]]],
  ['swallow','双燕','estate',2,25,37,[[2443.5,-4336],[2445.5,-4337],[2446.5,-4340],[2442.7093,-4361.2462]]],
  ['cage','熏笼','estate',0,23,40,[[2456.5,-4163],[2448.5,-4158],[2447.5,-4157],[2446.5,-4141],[2454.5,-4110],[2455.5,-4109],[2460.2978,-4107.9421]]],
  ['lute','琴台','estate',0,24,36,[[2014,-3433],[2016,-3401],[2018.8489,-3397.4073]]],
  ['bough','南枝','estate',1,23,36,[[3040,-2589.5],[3075,-2593.5],[3081,-2599.5],[3090,-2602.5],[3095.0485,-2603.6232]]],
  ['pine','松风','estate',2,22,35,[[1730,-3333],[1727,-3362],[1722.3445,-3367.2116]]],
  ['festival','灯棚','weavers',1,19,63,[[3070,-3601.5],[3086,-3603.5],[3089,-3600.5],[3089,-3594.5],[3086.1068,-3589.5713]],[[3007,-3601.5],[2981,-3599.5],[2937.9368,-3605.7926]]],
  ['linen','布市','weavers',3,20,53,[[2840,-2735],[2840,-2763]],[[2893,-2735],[2906,-2735],[2908,-2736],[2919,-2736],[2932,-2723],[2935.0694,-2710.7114]]],
  ['north','北灯','weavers',3,20,50,[[2430,-4465],[2395,-4466],[2379.8445,-4458.0723]],[[2480,-4465],[2515,-4462],[2526,-4451],[2530,-4449]]],
  ['peace','安居','weavers',0,18,55,[[2878,-4304],[2881,-4277],[2885.3831,-4272.9317]],[[2878,-4359],[2880,-4363],[2875,-4384],[2871.2539,-4388.0669]]],
  ['hemp','麻线','weavers',2,17,58,[[3024.5,-4342],[3025.5,-4348],[3022.5,-4355],[3014.5,-4356],[3011.4341,-4354.6125]],[[3024.5,-4284],[3024,-4264]]],
  ['gauze','纱巷','weavers',1,17,58,[[2331,-1725.5],[2354,-1728]]],
  ['basket','箩筐','weavers',1,20,47,[[2756,-4186],[2758,-4179],[2773,-4177],[2775,-4175],[2786,-4177],[2794.4945,-4184.9078]],[[2709,-4186],[2672,-4175],[2662,-4175],[2659,-4177],[2639,-4176],[2635,-4176]]],
  ['paper','油纸','weavers',0,18,46,[[2737,-1569],[2753,-1565],[2762.3323,-1567.1924]],[[2737,-1615],[2740,-1673],[2751,-1684]]],
  ['scarf','方巾','weavers',2,18,44,[[2162,-3632],[2158,-3683],[2160,-3685],[2160,-3698]],[[2162,-3588],[2148,-3586],[2145,-3583],[2141.5907,-3578.5336]]],
  ['oil','桐油','weavers',2,19,40,[[1873.5,-3346],[1873.5,-3405],[1866.1622,-3413.0428]]],
  ['reeds','箬叶','weavers',2,19,40,[[2735.5,-1744],[2737.5,-1768],[2739.5,-1770],[2745.5,-1774],[2749.5,-1774],[2751.5,-1776],[2751,-1787]]],
  ['mat','苇箔','weavers',0,18,39,[[3168,-3584],[3169,-3578],[3169,-3515],[3165.155,-3506.6304]]],
  ['stove','小炊','tenants',3,13,84,[[2850,-3172.5],[2850,-3177.5],[2847.8655,-3179.6986]],[[2934,-3172.5],[2944,-3173.5],[2946,-3175.5],[2954.9336,-3188.4338]]],
  ['elm','榆钱','tenants',2,14,69,[[2735,-4348],[2727.503,-4350.3237]],[[2735,-4279],[2744.2254,-4269.6717]]],
  ['kiln','红炉','tenants',0,16,60,[[2882,-1404],[2881,-1404],[2879,-1384],[2880,-1380]],[[2882,-1464],[2878,-1493],[2874.1905,-1497.062]]],
  ['willow','柳箧','tenants',0,13,68,[[1725.5,-3841],[1716.3829,-3826.5771]],[[1725.5,-3909],[1729.5,-3948],[1733.5742,-3952.1685]]],
  ['eaves','连檐','tenants',2,14,61,[[1582,-3485],[1582,-3500],[1584,-3504]],[[1582,-3424],[1581.0992,-3398.7098]]],
  ['grain','麦饭','tenants',0,13,65,[[3025.5,-3693],[3024,-3670]],[[3025.5,-3758],[3029.5,-3771],[3044.5,-3780],[3049.7237,-3785.463]]],
  ['coat','短褐','tenants',1,14,57,[[1764,-4038],[1798,-4032],[1802,-4032]],[[1707,-4038],[1706,-4035],[1703,-4034],[1667,-4032],[1662.5939,-4034.9071]]],
  ['rope','井绳','tenants',3,15,50,[[1842,-4028.5],[1832,-4035.5],[1829.214,-4043.8489]],[[1892,-4028.5],[1908,-4031.5],[1920,-4032]]],
  ['purse','荷包','tenants',1,15,49,[[2906,-4174.5],[2943,-4176.5],[2952.6962,-4186.8201]]],
  ['needle','针头','tenants',3,13,56,[[2407,-1439.5],[2406,-1440.5],[2380,-1442.5],[2367,-1455]]],
  ['line','晒衣','tenants',2,13,55,[[2300.5,-3064],[2319,-3066]]],
  ['cotton','旧棉','tenants',1,13,54,[[3060,-2159.5],[3080,-2165.5],[3084.3061,-2168.7098]]],
  ['porch','廊下','court',1,29,32,[[1752,-4177.5],[1767,-4176]],[[1720,-4177.5],[1701,-4175.5],[1651,-4177.5],[1645.9669,-4181.6566]]],
  ['sun','斜日','court',0,29,31,[[3166.5,-3436],[3168.5,-3420],[3168.5,-3400],[3165.1165,-3395.6232]],[[3166.5,-3467],[3167.5,-3490],[3170.8572,-3505.412]]],
  ['south','南纸','court',2,27,33,[[3172.5,-2470],[3170.5,-2498],[3156.6326,-2506.8969]],[[3172.5,-2437],[3165.5,-2427],[3160.5,-2413],[3148.156,-2401.7694]]],
  ['wave','水纹','court',3,23,34,[[2865,-3456.5],[2842,-3458.5],[2837.946,-3461.5729]],[[2899,-3456.5],[2944,-3459.5],[2977,-3451.5],[2981.1942,-3447.2884]]],
  ['cup','陶盏','court',1,24,32,[[1590,-4023],[1603,-4032],[1620,-4042],[1641,-4065],[1645.4013,-4069.4217]],[[1558,-4023],[1518.6266,-4034.8179]]],
  ['mulberry','桑榆','court',2,24,32,[[3173,-1610],[3170,-1619],[3168,-1630]],[[3173,-1578],[3169,-1570],[3169,-1536],[3165.0995,-1531.8986]]],
  ['full','小满','court',2,27,28,[[2308.5,-3470],[2318,-3472]],[[2308.5,-3442],[2305.5,-3439],[2304,-3403]]],
  ['tea','茶汤','court',3,25,30,[[3151,-4175.5],[3141,-4168.5],[3137.0678,-4162.1872]],[[3181,-4175.5],[3182,-4173.5],[3200,-4175.5],[3203,-4177.5],[3214.4083,-4184.7006]]],
]

// Offset, clear span, recess of each open bay, in facade coordinates.
export const lanternWardTypes={
  hearth:{name:'临街灶座堂',w:8.4,d:4.6,h:3.86,bays:3,front:[[0,2.56,.92]],back:[[0,2.56,.24]]},
  turn:{name:'四间错门会客厅',w:9.6,d:5.2,h:4.45,bays:4,front:[[-1.2,2.16,.54]],back:[[1.2,2.16,.54]]},
  gallery:{name:'五间内梯起居楼',w:13,d:8.6,h:7.12,bays:5,front:[[0,2.36,.64]],levels:2},
  pair:{name:'一脊双租间',w:7.6,d:3.8,h:3.13,bays:4,front:[[-.95,1.66,.32],[.95,1.66,.32]]},
  receiving:{...northWardTypes.receiving,front:[[0,4.05,0]],back:[[0,4.05,0]]},
  teaHall:{...wardCourtTypes.teaHall,front:[[0,3.25,.43]],back:[[0,3.25,.43]]},
  chamber:{...wardCourtTypes.chamber,front:[[0,2.01,.29]]},
  school:{...wardCourtTypes.school,front:[[0,2.69,.94]]},
  range:{...dwellingTypes.range,front:[[0,6.35,0]]},
  loom:{...dwellingTypes.loom,front:[[0,2.57,.79]]}
}

function layout([key,name,kind,side,width,depth,entry,exit]){
  const id='lantern-ward/'+key,[[x,z]]=entry,[c,s]=facing({side})
  const point=(u,t)=>[x+c*u-s*t,z-s*u-c*t]
  const lots=[],walls=[],paths=[],route=[],spurs=[],spine=[]
  const edge=width/2-.48
  const hand=side===1||side===2?-1:1
  function house(label,use,u,t,turn=0){
    const [x,z]=point(u,t)
    const lot={...lanternWardTypes[use],id:id+'/'+label,side:(side+turn)%4,x,z,use,levels:use==='gallery'?2:1}
    lots.push(lot)
    return lot
  }
  function wall(a,b,u,t){
    const line=[...point(a,b),...point(u,t)]
    line.id=id+'/wall/'+[a,b,u,t].join('/')
    walls.push(line)
  }
  function pave(p,q,w){
    if(Math.hypot(p[0]-q[0],p[1]-q[1])<.01)return
    const line=[...p,...q,w]
    line.id=id+'/path/'+[...p,...q].join('/')
    paths.push(line)
  }
  function approach(points){
    for(let j=1;j<points.length;j++)pave(points[j-1],points[j],1.92)
  }
  approach(entry)
  route.push(...entry.slice().reverse())
  let last=[0,0]
  function lane(u,t,w=1.76){
    spine.push([...last,u,t,route.length])
    pave(point(...last),point(u,t),w)
    route.push(point(u,t))
    last=[u,t]
  }
  function cross(label,use,t,u=0){
    const lot=house(label,use,u,t),a=u+lot.front[0][0],b=u+lot.back[0][0],r=lot.d/2+.27
    if(last[0]!==a)lane(a,t-r-.95,1.52)
    lane(a,t-r)
    // Step off the paving and turn inside the hall, between its two screens.
    route.push(point(a,t))
    if(a!==b)route.push(point(b,t))
    last=[b,t+r]
    route.push(point(...last))
    if(b!==0||kind==='tenants'&&label==='street')lane(b,t+r+.91)
    for(const sign of [-1,1])wall(u+sign*lot.w/2,t,sign*edge,t)
  }
  // Place whole wings between successive cross roofs. A short court may
  // fit a guest room but not a loom. Each tenant gets a separate spur.
  function row(sign,start,end,uses){
    const spans=uses.map(use=>lanternWardTypes[use].w+({pair:1.65,loom:2.65,range:1.8}[use]??2.14))
    const space=end-start-spans.reduce((a,b)=>a+b,0)
    if(space<0)return
    const margin=space/(uses.length+1)
    let cursor=start+margin
    for(const [j,use] of uses.entries()){
      const t=cursor+spans[j]/2,u=sign*(edge-lanternWardTypes[use].d/2-1.26)
      const wing=(sign>0?'right':'left')+(start<9?'-outer':'-inner')
      const lot=house(wing+'-'+j,use,u,t,sign>0?3:1)
      for(const [shift] of lot.front){
        const at=t-sign*shift
        spurs.push({at,u,sign,lot,shift})
      }
      cursor+=spans[j]+margin
    }
  }
  const estate=kind==='estate',tenants=kind==='tenants',short=kind==='court'
  const tea=estate&&depth>=40
  const start=tea?4.15:3.6,tail=depth-(estate?5.7:exit?4:3.9)
  cross('street',tea?'teaHall':kind==='weavers'?'receiving':'hearth',start)
  for(const sign of [-1,1])wall(sign*edge,start,sign*edge,exit?tail:depth-.47)
  if(estate){
    const outer=tea?8.25:7
    const mid=Math.max(outer+12.35,(tail+start)/2)
    row(hand,outer,mid-3.7,[mid-outer>=14.8?'loom':'chamber'])
    row(-hand,outer,mid-3.7,['range'])
    lane(0,mid-5.4)
    cross('middle','turn',mid)
    lane(0,Math.min(mid+5.4,tail-5.45),1.48)
    row(hand,mid+3.7,tail-5.4,['chamber'])
    if(tail-mid>=19.9)row(-hand,mid+3.7,tail-5.4,['school'])
    house('rear','gallery',0,tail)
    lane(0,tail-4.57)
    // Front landing, inside flight, window seat. Retrace the open well.
    const ascent=[[0,tail-2.98],[4.98,tail-2.98],[4.98,tail+3.53],[2.3,tail+3.53],[0,tail-2.92]]
    route.push(...ascent.map(p=>point(...p)))
  }else{
    const end=tail-(exit&&!short||tenants?3.55:4.12)
    if(tenants){
      // A shared stove at the elbow. The second row changes bank, leaving
      // a clear turning pocket and breaking the long view from the street.
      const n=Math.floor((end-6.9)/9.54),split=Math.ceil(n/2)
      const span=(end-6.9)/n,elbow=6.9+split*span
      row(hand,6.9,elbow,Array.from({length:split},(_,j)=>j===split-1?'range':'pair'))
      row(-hand,elbow,end,Array(n-split).fill('pair'))
      lane(-hand*1.6,9)
      lane(-hand*1.6,elbow-1.12)
      lane(hand*1.6,elbow+1.85,1.55)
      lane(hand*1.6,end-1)
    }else{
      const split=!short&&depth>=50
      const mid=(start+tail)/2
      function yard(a,b,inner){
        const room=b-a
        const west=room>=27?['pair','range','pair']:room>=18?['pair','range']:room>=16.6?['chamber','range']:[inner?'pair':'range']
        const east=room>=30?['loom','chamber','pair']:room>=19.3?['chamber','loom']:room>=16.35?['chamber','chamber']:[inner||room<11.05?'chamber':'loom']
        row(inner?-hand:hand,a,b,west)
        row(inner?hand:-hand,a,b,east)
      }
      yard(6.9,split?mid-3.72:end,false)
      if(split){
        lane(0,mid-5.4)
        cross('middle','turn',mid)
        lane(0,mid+5.4,1.48)
        yard(mid+3.72,end,true)
      }
      if(short){
        // A screen separates the common yard from the rear lane.
        const bend=tail-6.18
        wall(1.3,bend,edge-7.8,bend)
        lane(0,bend)
        lane(-2.4,tail-4.38)
      }
    }
    if(tenants)lane(0,tail-3.67)
    if(exit){
      cross('rear',short?'turn':'hearth',tail,short?-1.2:0)
      lane(0,depth)
      approach(exit)
      route.push(...exit.slice(1))
    }else{
      const rear=house('rear',tenants?'chamber':'school',0,tail)
      lane(0,tail-rear.d/2-.27,1.48)
      route.push(point(0,tail))
    }
  }
  if(!exit){
    wall(-edge,depth-.47,edge,depth-.47)
    route.push(...route.slice(0,-1).reverse())
  }
  const visits=[]
  for(const {at,u,sign,lot,shift} of spurs){
    const [a,b,h,k,index]=spine.find(([,b,,k])=>b<=at&&at<=k)
    const junction=point(a+(h-a)*(at-b)/(k-b),at)
    pave(junction,point(u-sign*(lot.d/2+.27),at),lot.use==='pair'?1.22:1.62)
    // A guide can leave the street at the exact junction and look across
    // the cot, stove or loom, then rejoin the same segment.
    const target=lot.use==='pair'?Math.sign(shift)*2.88:lot.use==='range'?-1.87:2.42
    visits.push({index,at,junction,room:point(u,at),look:point(u,at+sign*(shift-target)),use:lot.use})
  }
  return {id,name,kind,side,width,depth,x,z,lots,walls,paths,route,visits}
}
export const lanternWards=sites.map(layout)
export const lanternWardLots=lanternWards.flatMap(o=>o.lots)
export const lanternWardWalls=lanternWards.flatMap(o=>o.walls)
export const lanternWardPaths=lanternWards.flatMap(o=>o.paths)

export function lanternWardDaylight(field){
  for(const lot of lanternWardLots){
    const [c,s]=facing(lot),a=lot.w/2
    for(const sign of [1,-1]){
      for(const [u,width,recess] of (sign>0?lot.front:lot.back)??[]){
        const v=sign*(lot.d/2-recess)
        // The common party wall clips the lobes of the two rented rooms.
        const left=lot.use==='pair'&&u>0?0:-a,right=lot.use==='pair'&&u<0?0:a
        field.opening(lot.x+c*u+s*v,lot.z-s*u+c*v,c*sign,s*sign,width,left-sign*u,right-sign*u)
      }
    }
  }
}

// Split long approaches so even a slow turn stays inside the walk timeout.
export function lanternWardWalk(court,title=court.name,rooms=[]){
  const {id}=court,path=[],route=court.route.slice(),tower=court.lots.find(l=>l.use==='gallery')
  const stops=rooms.map(use=>court.visits.find(v=>v.use===use))
  for(const {index,junction,room,look} of stops.sort((a,b)=>b.index-a.index||b.at-a.at))
    route.splice(index,0,junction,[...room,look],junction)
  for(const [i,[x,z,gaze]] of route.entries()){
    const [a,b]=route[i+1]??route[i-1],n=i===route.length-1?1:Math.ceil(Math.hypot(a-x,b-z)/24)
    for(let j=0;j<n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n
      const look=court.lots.some(l=>l.back&&Math.hypot(l.x-u,l.z-v)<.15)
      const inside=tower&&Math.hypot(tower.x-u,tower.z-v)<7
      const pitch=inside?(Math.hypot(a-u,b-v)>6?(i<route.length/2?.33:-.32):-.08):.13
      if(gaze)path.push([u,v,...gaze,-.22,0,.88])
      else if(inside&&i===(route.length-1)/2)path.push([u,v,court.x,court.z,-.18,0,1.2])
      else path.push([u,v,a,b,pitch,0,look ? .35 : 0])
    }
  }
  return {id:id+'/walk',courtId:id,name:title,path}
}
export const lanternWardWalks=[
  ['silk','东绫巷过错门厅登寝楼'],['festival','灯棚后街穿两重院',['loom']],
  ['elm','榆钱巷双租间过共灶',['pair','range']],['full','小满巷绕墙访后堂',['range']]
].map(([key,title,rooms])=>lanternWardWalk(lanternWards.find(c=>c.id==='lantern-ward/'+key),title,rooms))

// Called only after the old grass cell has drawn its random transform.
// Index the pockets and approaches here, outside the parcel generator.
const clearings=new Map()
function reserve(x,z,w,d,line){
  for(let i=Math.floor((x-w)/64);i<=Math.floor((x+w)/64);i++)
    for(let j=Math.floor((z-d)/64);j<=Math.floor((z+d)/64);j++){
      const key=i*1024+j
      if(!clearings.has(key))clearings.set(key,[])
      clearings.get(key).push({x,z,w,d,line})
    }
}
for(const court of lanternWards){
  const {x,z,width,depth}=court,[c,s]=facing(court)
  reserve(x-s*depth/2,z-c*depth/2,(s?depth:width)/2+.6,(s?width:depth)/2+.6)
  for(const line of court.paths){
    const [a,b,u,v]=line
    reserve((a+u)/2,(b+v)/2,Math.abs(a-u)/2+2,Math.abs(b-v)/2+2,line)
  }
}
export function lanternWardClearing(x,z){
  const list=clearings.get(Math.floor(x/64)*1024+Math.floor(z/64))
  if(!list)return false
  for(const o of list){
    if(Math.abs(x-o.x)>o.w||Math.abs(z-o.z)>o.d)continue
    if(!o.line)return true
    const [a,b,u,v,w]=o.line,dx=u-a,dz=v-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    if((x-a-t*dx)**2+(z-b-t*dz)**2<(w/2+.8)**2)return true
  }
  return false
}
