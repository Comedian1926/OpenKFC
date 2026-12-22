import {barbicans,horseRamps} from './barbicanPlan.js'
import {gateBridges} from './moatPlan.js'
import {northGrovesWalks} from './northGrovesPlan.js'
import {villages} from './roadVillages.js'
import {watchLanes} from './scarp.js'
import {distance,portals,walls} from './survey.js'

// Positions and views are independent. Split the long open roads for the
// 15 s watchdog, facing ahead between the deliberately held views.
const view=(at,look,pitch=.08,wait=1)=>({at,look,pitch,wait})
function guide(key,name,stops,budget){
  const path=[]
  for(const [i,{at,look,pitch,wait}] of stops.entries()){
    if(i){
      const [x,z]=stops[i-1].at,dx=at[0]-x,dz=at[1]-z
      const n=Math.ceil(Math.hypot(dx,dz)/32)
      for(let j=1;j<n;j++)path.push([x+dx*j/n,z+dz*j/n,...at,.065,0,0])
    }
    path.push([...at,...look,pitch,0,i?wait:0])
  }
  const route={id:'bridge-approach/'+key,name,district:'外城官桥与驿路',path}
  if(budget)route.budget=budget
  return route
}

// The carriageway is cardinal. The wall, its inner lane and the patrol
// track are skew. Intersect the road with each wall offset independently.
function crossing(name,hand,inbound=false){
  const bridge=gateBridges.find(b=>b.name===name)
  const {point,sx,sz,edge,run}=bridge
  const gate=portals.find(p=>!p.ring&&p.name===name)
  const {u,v}=walls.find(w=>!w.ring&&w.edge===edge)
  const road=d=>[gate.x+sx*d,gate.z+sz*d]
  const wall=(k,r)=>[gate.x+k*u-r*v,gate.z+k*v+r*u]
  const junction=r=>road(r/(sz*u-sx*v))
  const court=barbicans.find(g=>g.name===name)
  const patrol=junction(court?-court.reach-5.8:-10.1)
  const inner=junction(16.8)
  const span=[
    view(inner,road(0),.29,.65),
    view(road(0),inbound?road(-31):point(0,12),.065,0),
    view(patrol,wall(hand*23,-10.1),.21,.85),
    view(point(0,-run-1),inbound?road(0):point(0,24),inbound?.19:.04,0),
    view(point(0,0),point(hand*32,-5),-.055,1.2),
    view(point(0,run+3),wall(0,0),.25,1.15)
  ]
  if(inbound)span.reverse()
  return {span,wall,road,patrol,inner}
}

const cao=crossing('新曹门',1,true),song=crossing('新宋门',-1)
const chen=crossing('陈州门',1,true),dai=crossing('戴楼门',-1)
const shun=crossing('顺天门',1,true),wan=crossing('万胜门',-1,true),gu=crossing('固子门',1)

// Turn off the inner lane before the kerbs start. Stop on the level
// horse platform, leaving the narrow stair and crosswalk to pedestrians.
const ramp=horseRamps.find(r=>r.name==='陈州门')
const {foot,turn,lane,point}=ramp
const rise=[
  view(point(foot-12,16.8),point(foot,10),.07,0),
  view(point(foot-5,9),point(turn,lane),.17,0),
  view(point(foot-1,lane),point(turn,lane),.19,.5),
  view(point(turn,lane),chen.road(42),-.1,1.5)
]

// The watch lane bends round the north shoulder of the Song barbican.
// Take its surveyed corners, not the chord across the masonry.
const trackIndex=p=>watchLanes.findIndex(l=>distance(...p,l)<.001)
const shoulder=watchLanes.slice(trackIndex(cao.patrol)+1,trackIndex(song.patrol)+1)
const patrol=[
  view(cao.patrol,song.patrol),
  ...shoulder.map(([x,z],i)=>view([x,z],i?song.road(40):song.road(0),i?.09:.23,i?.3:1)),
  view(song.patrol,song.road(0),.29)
]
// Meet halfway along the same inner lane between the western gates.
const west=wan.wall(33,16.8)

// Stop at public junctions only. A look down the branch hands off to
// roadVillageVisits or villageVisits without entering the yard.
function fork(key){
  const {main,elbow}=villages.find(v=>v.id==='road/'+key)
  return view(main,elbow,.075,.85)
}
function tail(gate){
  const end=northGrovesWalks.find(w=>w.name.startsWith(gate)).path.at(-1)
  return view(end.slice(0,2),[end[0],end[1]-24])
}

export const bridgeApproaches=[
  guide('cao','新曹门从五丈河畔过濠望上清宫',[
    view(cao.road(115),[3450,-155]),view(cao.road(72),cao.road(0),.16),
    ...cao.span,view([3319.4,-114],[3319.4,-105.4],.23)
  ]),
  guide('east-patrol','新曹门沿东濠巡道绕新宋门瓮城',patrol),
  guide('song','新宋门从军院街口过桥到梨园与脚店',[
    view([3327.4,-19],song.road(0),.19),...song.span,
    fork('xs-smith'),fork('xs-relay'),view([3570,-19],[3570,110],.04),
    fork('xs-fair'),fork('xs-loom'),fork('xs-orchard'),fork('xs-croft'),fork('xs-inn')
  ],180),
  guide('chenzhou','陈州门从梨园过濠循马道登墙台',[
    fork('cz-orchard'),fork('cz-loom'),fork('cz-farm'),fork('cz-granary'),fork('cz-croft'),
    fork('cz-mill'),fork('cz-relay'),fork('cz-inn'),...chen.span,...rise
  ],210),
  guide('dailou','戴楼门从城根巷过桥到织院与田庄',[
    view(dai.wall(26,16.8),dai.inner),...dai.span,
    fork('dl-fair'),fork('dl-loom'),fork('dl-inn'),fork('dl-smith'),
    fork('dl-granary'),fork('dl-mill'),fork('dl-orchard'),fork('dl-farm')
  ],180),
  guide('shuntian','顺天门从西田沿金明池南岸过石桥入城',[
    fork('st-farm'),fork('st-mill'),fork('st-inn'),view([-4170,19],[-4170,-29],.16),
    fork('st-loom'),fork('st-orchard'),fork('st-croft'),view([-4031,19],[-4000,-28]),
    view([-3890,19],[-3890,-29]),fork('st-fair'),fork('st-smith'),
    ...shun.span,view(shun.wall(-34,16.8),shun.road(0),.22)
  ],270),
  guide('wansheng','万胜门循汴河北岸过桥转城根巷',[
    view(wan.road(120),[-3730,-83]),view(wan.road(77),wan.wall(10,-22),.13),
    ...wan.span,view(west,gu.inner)
  ]),
  guide('guzi','固子门从西城墙下穿双梯楼望郊田',[
    view(west,gu.inner),...gu.span,view(gu.road(82),gu.wall(-24,0),.14),
    view(gu.road(117),gu.road(172),.035)
  ]),
  // The four northern bridges and Nanxun already have through walks.
  // Only two of those northern roads stop short of their last villages.
  guide('weizhou-relay','卫州门从竹坞续行至北驿岔口',[
    tail('卫州门'),view([-900,-5430],[-1030,-5430],.04),fork('wz-relay')
  ]),
  guide('suanzao-mill','新酸枣门从白杨道经两田院至碾坊',[
    tail('新酸枣门'),fork('sz-loom'),fork('sz-farm'),fork('sz-croft'),
    fork('sz-grain'),fork('sz-mill')
  ])
]
