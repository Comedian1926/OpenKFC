import {facing} from './bearing.js'
import {distance} from './survey.js'

// One gate, two scales of trade. Full dimensions in the local +Z storefront
// frame. The two carriage openings have no raised sill or centre post.
export const fairFloor=.14, fairUpper=3.54
export const gateFairTypes={
  change:{name:'辕架换车堂',w:15,d:8.4,h:5.19,rise:2.66,hip:.35,wing:.43,bays:3,span:4.66,through:true},
  beam:{name:'悬衡过秤所',w:11.4,d:6.4,h:4.62,rise:2.08,hip:.79,wing:.56,bays:3,span:3.46,through:true},
  letter:{name:'传书夹道廊',w:10.2,d:5.4,h:3.83,rise:1.49,hip:0,wing:0,bays:3,span:3.06,through:true},
  tally:{name:'缄封寄货栈',w:11.2,d:6.6,h:4.26,rise:1.93,hip:.18,wing:.19,bays:4,door:-1.4,recess:1.26},
  wait:{name:'长凳候行廊',w:13,d:4.2,h:3.64,rise:1.14,hip:.52,wing:.37,bays:5,open:true},
  broth:{name:'双灶汤饼铺',w:9.6,d:6,h:3.97,rise:1.77,hip:.44,wing:.29,bays:3,recess:.83},
  pickle:{name:'酱瓮小肆',w:6.2,d:4,h:3.38,rise:1.37,hip:0,wing:0,bays:2,door:1.55},
  steam:{name:'笼蒸食棚',w:7.5,d:4.6,h:3.55,rise:1.26,hip:.64,wing:.23,bays:3,open:true},
  watch:{name:'望桥歇脚楼',w:14,d:8.6,h:7.11,rise:3.13,hip:.71,wing:.73,bays:5,recess:1.18,levels:2}
}
export function fairPoint(lot,u,v){
  const [c,s]=facing(lot)
  return [lot.x+c*u+s*v,lot.z-s*u+c*v]
}

// Each court faces a cross lane. The first/last station are at the old
// road edge and the head of the court. Leave the 10 m trunk untouched.
// A longitudinal shop faces the lane directly. A transverse hall either
// straddles it or closes the view at the far end.
function court(key,name,start,end,width,rows,runs=[]){
  const id='gate-fair/'+key,paths=[],axis=start[1]===end[1]?0:1
  const along=p=>(p[axis]-start[axis])*Math.sign(end[axis]-start[axis])
  const length=along(end),point=t=>start.map((a,i)=>a+(end[i]-a)*t/length)
  function path(a,b,w){
    if(Math.hypot(a[0]-b[0],a[1]-b[1])>.01)paths.push([...a,...b,w])
  }
  const gaps=[]
  const lots=rows.map(([unit,use,x,z,side])=>{
    const type=gateFairTypes[use],{w,d,bays,door=0,span=w/bays-.34,recess=0,through}=type
    const lot={...type,id:id+'/'+unit,site:id,use,x,z,side,door,span,recess,levels:type.levels??1}
    lot.entry=fairPoint(lot,door,d/2+.78)
    const t=Math.max(0,Math.min(length,along(lot.entry)))
    lot.junction=point(t)
    if(through){
      lot.exit=fairPoint(lot,door,-d/2-.78)
      gaps.push([t,along(lot.exit)])
    }else path(lot.junction,lot.entry,Math.min(span,2.7))
    return lot
  })
  let last=0
  for(const [a,b] of gaps.sort(([a],[b])=>a-b)){
    path(point(last),point(a),key==='elm'?7.8:width)
    last=b
  }
  path(point(last),end,width)
  if(axis===1)path([-905,start[1]],start,width)
  const walls=runs.flatMap(r=>r.slice(1).map((p,j)=>[...r[j],...p]))
  return {id,name,start,end,lots,paths,walls,stops:lots.slice().sort((a,b)=>along(a.junction)-along(b.junction))}
}

export const gateFairCourts=[
  court('shafts','晒场南口换车寄货',[-905,-5283],[-933,-5283],4.55,[
    ['cart','change',-914,-5283,1],['account','tally',-929,-5296,0],
    ['shed','wait',-937,-5283,1],['hearth','broth',-929,-5270,2]
  ],[[[-921,-5302],[-941,-5302],[-941,-5274]]]),
  court('ridge','田埂西侧笼食行',[-906.9,-5305],[-906.9,-5257],2.8,[
    ['pickle','pickle',-914,-5301,1],['steam','steam',-915,-5264,1]
  ]),
  court('ford','东田口送货行',[-895,-5258],[-860,-5258],3.1,[
    ['seal','tally',-879,-5266,0],['pot','pickle',-864,-5263,0]
  ]),
  court('scale','绕渠过秤入货栈',[-905,-5218],[-934,-5218],3.36,[
    ['scale','beam',-914,-5218,1],['rear','wait',-938,-5218,1],
    ['supper','broth',-929,-5205,2],['store','tally',-929,-5231,0]
  ],[[[-938,-5209],[-945,-5209],[-945,-5204]]]),
  court('bank','筒车南候客',[-905,-5238.6],[-936,-5238.6],3.2,[
    ['rest','wait',-914,-5233,2],['bun','steam',-934,-5243.7,0]
  ]),
  court('turn','东行卸载院',[-895,-5228],[-865,-5228],4.25,[
    ['wain','change',-885,-5228,3],['shelter','wait',-867,-5240,0],
    ['stove','steam',-870,-5217,2]
  ],[[[-877,-5245],[-857,-5245],[-857,-5238]]]),
  court('elm','老树下候行场',[-905,-5183],[-968,-5183],3.4,[
    ['seat','wait',-916,-5171,2],['look','watch',-918,-5193,0],
    ['baggage','tally',-943,-5171,2],['ticket','beam',-961,-5183,1],
    ['food','broth',-947,-5196,0]
  ],[[[-933,-5164],[-954,-5164],[-954,-5175]],[[-954,-5190],[-954,-5202],[-939,-5202]]]),
  court('east','东秤台后望桥楼',[-895,-5200],[-855,-5200],3.4,[
    ['beam','beam',-885,-5200,3],['store','tally',-869,-5190,2],
    ['snack','pickle',-872,-5208,0],['look','watch',-846,-5200,3]
  ],[[[-839,-5210],[-839,-5180],[-855,-5180]]]),
  court('bridge','官桥东汤市',[-895,-5178],[-863,-5178],3.9,[
    ['soup','broth',-887,-5188,0],['bun','steam',-880,-5169,2],
    ['seat','wait',-858,-5178,3],['pot','pickle',-867,-5167,2]
  ]),
  court('gate','门里西街食铺',[-906.8,-5086],[-906.8,-5066],2.6,[
    ['soup','broth',-913,-5078,1],['vat','pickle',-914,-5067,1]
  ]),
  court('west','西巷秤台到蒸棚',[-905,-5046],[-925,-5046],3.1,[
    ['beam','beam',-914,-5046,1],['bun','steam',-932,-5046,1]
  ]),
  court('lane','东巷传书进食',[-895,-5045],[-864,-5045],3.1,[
    ['letter','letter',-887,-5045,3],['soup','broth',-866,-5056,0]
  ])
]
export const gateFairLots=gateFairCourts.flatMap(c=>c.lots)
export const gateFairPaths=gateFairCourts.flatMap(c=>c.paths)
export const gateFairWalls=gateFairCourts.flatMap(c=>c.walls)

export function gateFairDaylight(field){
  for(const lot of gateFairLots){
    const [c,s]=facing(lot),{door,d,w,bays,recess,span,through,open}=lot
    function light(u,width,sign){
      field.opening(...fairPoint(lot,u,sign*(d/2-recess)),sign*c,sign*s,width,-w/2-u*sign,w/2-u*sign)
    }
    if(open)for(let i=0;i<bays;i++)light(w*((i+.5)/bays-.5),span,1)
    else light(door,span,1)
    if(through)light(0,span,-1)
  }
}

// Called only after consuming the original grass/crop transforms.
const clear=gateFairLots.map(({x,z,w,d,side})=>[x,z,(side%2?d:w)/2+1.23,(side%2?w:d)/2+1.23])
const lanes=[...gateFairPaths,...gateFairWalls]
export function gateFairClearing(x,z){
  if(x< -971||x> -833||z< -5310||z> -5036)return false
  for(const [a,b,w,d] of clear)if(Math.abs(x-a)<w&&Math.abs(z-b)<d)return true
  for(const l of lanes)if(distance(x,z,l)<(l[4]??.5)/2+.56)return true
  return false
}

// Stops on each branch are in walking order. Return through the carriage
// halls in reverse, keeping every leg under the controller's timeout.
function tour(name,points,lots=[]){
  const path=[]
  for(let i=0;i<points.length;i++){
    const [x,z,look,pitch]=points[i],[a,b]=points[i+1]??points[i-1]
    const n=i===points.length-1?1:Math.ceil(Math.hypot(a-x,b-z)/21)
    for(let j=0;j<n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n
      path.push([u,v,...(!j&&look?look:[a,b]),pitch??.11,0,!j&&look ? .83 : 0])
    }
  }
  return {name,path,lotIds:lots.map(l=>l.id)}
}

function visit({name,start,end,stops,lots}){
  const street=[-900,start[1]],points=[street,start],retreat=[start,street]
  for(const lot of stops){
    const point=(a,b)=>fairPoint(lot,a,b)
    points.push(lot.junction)
    if(lot.through){
      points.push([...point(0,0),point(-lot.w*.33,0),-.12],lot.exit)
      continue
    }
    const front=point(lot.door,0)
    points.push(lot.entry,[...front,point(lot.door>0?-1.6:lot.w*.31,-.56),-.18])
    if(lot.levels===2){
      const foot=point(-4.6,-2.93),head=point(4.6,-2.93)
      points.push(point(-4.6,0),[...foot,head,.34],head,point(4.6,1),
        [...point(0,3.33),[-900,-5145],-.21],point(4.6,1),[...head,foot,-.34],foot,point(-4.6,0),front)
    }
    points.push(lot.entry,lot.junction)
  }
  return tour('卫州门·'+name,[...points,end,...retreat],lots)
}

export const gateFairWalks=[
  tour('卫州门·沿驿路过官桥入城',[
    [-900,-5311],[-900,-5283,[-914,-5283]],[-900,-5250],[-900,-5228,[-885,-5228]],
    [-900,-5200],[-900,-5183,[-918,-5193],.29],[-900,-5160,[-900,-5104],.19],
    [-900,-5145],[-900,-5128],[-900,-5104],[-900,-5086,[-913,-5078]],
    [-900,-5064],[-900,-5046,[-887,-5045]],[-900,-5030,[-900,-5104],.21]
  ]),
  ...gateFairCourts.map(visit)
]
