import {facing} from './bearing.js'
import {households,householdLanes,householdRooms} from './householdPlan.js'
import {householdRangePrototypes} from './householdRangePlan.js'
import {postLots} from './postRoadPlan.js'
import {westLots} from './westPort.js'

// Local +Z faces the street or yard. Look across the working aisle at
// the loom, stove, tea service, grain bins, manger or wheel rack.
const furnishings={
  loom:[0,.15,2.42,-.46,-.12],
  range:[0,.2,-1.87,-.91,-.17],
  hall:[.6,0,3.65,.21,-.21],
  loft:[0,0,5.04,.21,-.14],
  granary:[0,0,3.81,-1.72,-.16],
  stable:[0,1.5,3.86,-3.45,-.13],
  wain:[0,0,4.88,2.68,.06],
  hostel:[0,.65,-4.48,.86,-.15],
  press:[0,2.6,-3.91,2.78,-.17]
}

function room(lot){
  const {x,z,d,use}=lot,[c,s]=facing(lot)
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const stop=(u,v,a,b,pitch)=>[...at(u,v),...at(a,b),pitch,0,1.35]
  // Turn clear of the four granary steps before taking a side lane.
  const porch=at(0,d/2+(use==='granary'?2.65:1.35))
  const path=[porch]
  if(use==='loft')path.push(at(0,3.15))
  path.push(stop(...furnishings[use]))
  if(use==='press')path.push(stop(0,-1.65,3.91,-2.55,.06))
  if(use==='hostel')path.push(at(0,-1.24),stop(5,-1.24,5.14,-3.98,-.12),at(0,-1.24))
  if(use==='loft'){
    // The stair rises towards +X. Approach the bed from behind the
    // partition, then retrace the landing and all seventeen treads.
    path.push(at(-5.7,0),[...at(-5.7,-2.46),...at(.64,-2.46),.31],
      [...at(1.5,-2.46),...at(5.8,-2.46),.23],stop(5.8,-2.46,6.27,.05,-.36),
      [...at(1.5,-2.46),...at(-5.7,-2.46),-.36],
      [...at(-5.7,-2.46),...at(-5.7,0),-.27],at(-5.7,0),at(0,0))
  }
  return [...path,lot.through?at(0,-d/2-1.35):porch]
}

// Each itinerary alternates surveyed lane bends with lots. At an
// ordinary bend, turn towards the following point, including on exit.
function visit(id,name,steps){
  const points=steps.flatMap(p=>Array.isArray(p)?[p]:room(p))
  const path=points.map(([x,z,a,b,pitch=.06,height=0,wait=0],i)=>{
    if(a===undefined){
      const [u,v]=points[i+1]??points[i-1]
      a=i+1<points.length?u:2*x-u
      b=i+1<points.length?v:2*z-v
    }
    return [x,z,a,b,pitch,height,wait]
  })
  return {id:'legacy-home/'+id,name,path}
}

// Keep the existing six remodelled main-room tours and the original
// west loom/loft tour. Their unvisited wings join neighbouring households.
function yard(x,z){
  const {id,gx,gz,side}=households.find(h=>h.x===x&&h.z===z)
  const [lane]=householdLanes.find(([,,a,b])=>a===gx&&b===gz)
  const rooms=householdRooms.filter(r=>r.id.startsWith(id+'/')&&!householdRangePrototypes[r.id]&&
    (id!=='li/-342/-191'||r.use==='range'))
  const order=rooms.filter(r=>r.side!==side),main=rooms.find(r=>r.side===side)
  const street=[lane,gz],gate=[gx,gz],court=[x+(side===1?3.6:-3.6),z]
  if(main)order.splice(1,0,main)
  return [street,gate,court,...order,court,gate,street]
}

function neighbours(name,...homes){
  const steps=[]
  for(const home of homes){
    const lane=yard(...home)
    const last=steps.at(-1)
    if(last&&last[1]===lane[0][1])lane.shift()
    steps.push(...lane)
  }
  return visit('li/'+homes[0].join('/'),name,steps)
}

const post=(x,z)=>postLots.find(l=>l.x===x&&l.z===z)
const port=id=>westLots.find(l=>l.id==='west-port/'+id)

export const legacyHomeVisits=[
  neighbours('西坊北口过灶间登寝楼',[-342,-368],[-303,-364]),
  neighbours('西坊纸坊旁访两家织厢',[-342,-335],[-303,-333]),
  neighbours('西坊横街南看织机登楼',[-342,-296],[-303,-290]),
  neighbours('西坊北巷登楼过街访灶',[-342,-254],[-303,-251]),
  neighbours('西坊药圃旁穿灶访织',[-342,-223],[-303,-220]),
  neighbours('西坊中巷穿四院访织登楼',[-342,-191],[-303,-190],[-342,-151],[-303,-152]),
  neighbours('西坊巷尾两家堂寝',[-342,-124],[-303,-124]),
  neighbours('西坊南巷从灶火到茶席',[-342,108]),
  neighbours('西坊南巷织厢上寝楼',[-342,135]),
  neighbours('西坊晒廊旁访织过灶登楼',[-342,172],[-342,205]),
  neighbours('西坊南尽头绕堂看双厢',[-342,244]),
  neighbours('东坊北口过织堂访寝楼',[342,-344],[303,-339]),
  neighbours('东坊北巷织楼对灶院',[342,-311],[303,-304]),
  neighbours('东坊长巷从灶棚穿堂看织机',[342,-272]),
  neighbours('东坊长巷双厢登寝楼',[342,-234]),
  neighbours('东坊街角由灶入堂',[342,-201]),
  neighbours('东坊短巷由灶登楼访织院',[342,-161],[303,-134],[342,-133]),
  neighbours('东坊南口两家寝楼',[303,92],[342,96]),
  neighbours('东坊南巷从织堂到灶院',[303,128],[342,131]),

  visit('post/relay','南郊驿站过灶入堂登寝楼',[
    [0,2796],[-17,2796],post(-17,2807),[-17,2796],[-32,2796],post(-32,2813),
    [-32,2796],post(-39,2796),[0,2796]
  ]),
  visit('post/east','南郊东院绕堂巡谷廒访两灶',[
    [0,2796],[11,2796],[11,2794],post(18,2794),[11,2794],[11,2784],[26,2784],
    [29,2794],[31,2794],post(32,2778),post(30,2807),[29,2794],[26,2784],
    [11,2784],[11,2796],[0,2796],[0,2816],[0,2836],post(17,2836),[0,2836]
  ]),
  visit('post/wheat','南郊麦场过马厩访双廒',[
    [0,2849],[-10,2849],[-29,2843],[-34,2843],post(-35,2828),[-55,2832.95],
    post(-55,2828),[-35,2832.95],[-34,2843],post(-46,2843),[-29,2843],post(-29,2853),
    [-29,2843],[-10,2849],[-10,2838],post(-19,2838),[-10,2838],[-10,2849],[0,2849]
  ]),
  visit('post/west-farm','南郊西田过堂入灶看织机',[
    [0,2890],[-11,2890],post(-19,2890),[-11,2890],[-13,2899],
    post(-34,2903),post(-46,2889),[-34,2899],[-13,2899],[-11,2890],[0,2890]
  ]),
  visit('post/east-farm','南郊东田从织厢巡廒登寝楼',[
    [0,2910],post(20,2910),[0,2910],[0,2887],[10,2887],[11,2899],[29,2899],
    [29,2909],post(35,2909),[29,2909],[29,2899],[32,2892],
    // Pass west of the parked cart at (34,2883) on both legs.
    [32,2881],post(34,2875),[32,2881],[32,2892],post(40,2892),
    [29,2899],[11,2899],[10,2887],post(19,2887),[0,2887]
  ]),
  visit('post/garden','南郊菜畦访两堂与织厢',[
    [0,2947],[-11,2947],post(-19,2947),[-11,2947],[-11,2954],[-33.5,2952.6],
    post(-32,2937),[-33.5,2952.6],post(-49,2952),[-33.5,2952.6],post(-35,2966),
    [-33.5,2952.6],[-11,2954],[-11,2947],[0,2947],[0,2972],post(-16,2972),[0,2972]
  ]),
  // The cart track runs through both portals of the stable.
  visit('post/fork','南郊岔道穿厩入堂巡双廒',[
    [0,2951],{...post(22,2951),through:true},[29,2951],[39,2952],post(45,2952),[39,2952],post(38,2965),
    [39,2952],post(40,2938),[39,2952],[29,2951],[22,2951],[15,2951],[0,2951],
    [0,2986],post(17,2986),[0,2986]
  ]),

  visit('port/west','西渡绕平粜仓访堂寝与马厩',[
    [-4787,-171],[-4800,-171],[-4800,-157],[-4800,-150],[-4815.6,-150],port('west-home'),[-4815.6,-150],
    [-4815.6,-135.7],port('west-bin'),[-4815.6,-126.8],[-4800,-126.8],[-4800,-105],
    [-4817,-105],port('north-cart'),[-4817,-105],[-4800,-105]
  ]),
  visit('port/inn','西渡北岸入脚店登寝楼',[
    [-4800,-105],[-4779,-105],port('north-inn'),[-4779,-105],[-4758,-105],
    port('north-house'),[-4758,-105],[-4744,-105]
  ]),
  visit('port/press','西渡北岸看石碾过灶访车棚',[
    [-4744,-105],[-4728,-105],port('north-press'),[-4728,-105],[-4701,-105],
    port('north-fuel'),[-4701,-105],[-4681,-105],port('north-shed'),[-4681,-105]
  ]),
  visit('port/mill','西渡北路过车棚访双织厢与榨房',[
    [-4787,-171],port('return-shed'),[-4787,-171],[-4770,-171],port('return-loom'),
    [-4770,-171],[-4744,-171],[-4744,-136],port('mill'),[-4744,-136],
    [-4744,-133.4],[-4734,-133.4],port('north-loom'),[-4734,-133.4],[-4744,-133.4],[-4744,-105]
  ]),
  visit('port/return','西渡北路从马厩到谷廒',[
    [-4694,-105],[-4694,-126.8],[-4694,-144.8],[-4694,-171],[-4707,-171],port('return-stable'),
    [-4707,-171],[-4727,-171],port('return-grain'),[-4727,-171],[-4744,-171]
  ]),
  visit('port/south-west','西渡南岸西巷登楼看谷廒',[
    [-4744,19],[-4744,-8.3],[-4744,-38],[-4759,-38],port('south-cook'),[-4759,-38],
    [-4762,-38],port('south-hall'),[-4762,-38],[-4776,-38],port('south-west'),[-4776,-38],
    [-4774,-38],[-4774,-44],port('south-grain'),[-4774,-44],[-4774,-38],
    [-4744,-38],[-4744,-8.3],[-4744,19]
  ]),
  visit('port/south-east','西渡南岸东巷过脚店看榨织',[
    [-4744,19],[-4744,-8.3],[-4744,-23],port('south-shed'),[-4744,-23],[-4744,-37.5],
    [-4723,-37.5],port('south-east'),[-4723,-37.5],[-4702,-37.5],port('south-press'),
    [-4702,-37.5],[-4692,-37.5],port('orchard'),[-4692,-37.5],[-4707,-37.5],
    port('south-weave'),[-4707,-37.5],[-4744,-37.5],[-4744,-8.3],[-4744,19]
  ]),
  visit('port/carters','西渡南街入堂登楼访车棚',[
    [-4800,19],[-4800,3],port('south-court'),[-4800,3],[-4800,-8.3],
    [-4789,-8.3],port('south-loft'),[-4789,-8.3],[-4759,-8.3],port('south-carters'),
    [-4759,-8.3],[-4744,-8.3],[-4744,19]
  ]),
  visit('port/stores','西渡南街从堂寝到双廒',[
    [-4680,19],[-4680,-12.7],[-4692,-12.7],[-4692,-8.3],[-4690,-8.3],
    port('south-house'),[-4690,-8.3],[-4714,-8.3],port('south-grain-east'),[-4714,-8.3],
    [-4730,-8.3],port('south-stores'),[-4730,-8.3],[-4744,-8.3],[-4744,19]
  ])
]
