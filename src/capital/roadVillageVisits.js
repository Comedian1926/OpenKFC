import {facing} from './bearing.js'
import {villages,villageGear} from './roadVillages.js'

// The six early roads only. The later northern pair has its own through
// routes in villageVisits. Old guides 37 and 38 already serve six doors.
const gates=['新封丘门','陈桥门','新宋门','陈州门','戴楼门','顺天门']
const titles={
  relay:'驿院登楼望马厩',smith:'修车棚看轮架与轴木',mill:'双廒院看石碾与木榨',
  fair:'集院访脚店与车马棚',granary:'粮院登寝楼看双廒',orchard:'梨园井边访织户',
  croft:'小院看织机与粮囤',farm:'田院分访两间织厢',inn:'脚店后院登楼望马厩',
  loom:'织院双机与寝楼'
}
const sideTrips={
  'road/cq-fair':{title:'集院两翼访灶棚与堂寝',skip:['hostel','stable','wain']},
  'road/cq-smith':{title:'车棚旁访织厢与马厩',skip:['wain']},
  'road/xs-orchard':{title:'梨园侧巷看灶与织机',skip:['hall','press']}
}

function roomPoint(lot,u,v){
  const [c,s]=facing(lot)
  return [lot.x+c*u+s*v,lot.z-s*u+c*v]
}

// Stand in the clear aisle. The two granaries and paired weaving rooms
// show different sides of the stock and looms on the same circuit.
function enter(step,lot,hand,centre,lots){
  const p=(u,v)=>roomPoint(lot,u,v)
  const look=(u,v,a,b,pitch,wait=1.25)=>step(p(u,v),p(a,b),pitch,wait)
  switch(lot.use){
    case 'range':
      look(.2,1.15,1.96,-.73,-.34,.65)
      look(0,.12,-1.87,-.91,-.26)
      break
    case 'loom':
      look(0,.18,hand*2.42,-.46,-.13)
      break
    case 'hall':
      look(.65,.1,3.65,.21,-.22)
      break
    case 'granary':
      look(0,-.3,hand*3.81,hand>0?-1.72:.79,-.17)
      break
    case 'stable':
      look(0,.7,hand*5.53,-3.45,-.13)
      break
    case 'wain':
      look(0,1.25,hand*4.88,2.68,.06)
      look(0,-1.4,hand*6,-3.57,-.09,1)
      break
    case 'press':
      look(0,2.7,hand*3.91,2.78,-.18,1)
      look(0,-1.85,hand*3.91,-2.55,.06)
      break
    case 'hostel':
      look(0,.6,-4.48,.86,-.17)
      look(0,-1.55,5.14,-3.98,-.12,1)
      break
    case 'loft':{
      look(0,0,5.04,.21,-.15)
      // The flight climbs to room +X even on a mirrored branch. Clear
      // the stair rail before turning through the central gallery door.
      step(p(-5.7,0),p(-5.7,-2.46))
      step(p(-5.7,-2.46),p(1.5,-2.46),.23)
      step(p(1.5,-2.46),p(3,-2.46),.42)
      const view=lots.find(l=>l.use==='stable'||l.use==='granary'||l.use==='loom')
      step(p(0,2.8),roomPoint(view,0,view.d/2),-.23,1.7)
      step(p(1.5,-2.46),p(-5.7,-2.46),-.24)
      step(p(-5.7,-2.46),p(-7,-2.46),-.48)
      step(p(-5.7,0),p(0,0))
      step(p(0,0),centre)
      break
    }
  }
}

const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)
function visit({id,gate,type,main,elbow,point,lots,lanes,trees,sign}){
  const centre=point(0,0),[x,z]=centre,[u,v]=point(1,0)
  // Sweep around the yard from the entrance. The two outside wings
  // branch off ten metres before the centre, on the way in and out.
  const {title=titles[type],skip=[]}=sideTrips[id]??{}
  const stops=lots.filter(l=>!skip.includes(l.use)).map(lot=>{
    const door=roomPoint(lot,0,lot.d/2)
    const [a,b,c,d]=lanes.find(([,,c,d])=>distance(door,[c,d])<2.55)
    const dx=lot.x-x,dz=lot.z-z
    const angle=Math.atan2((u-x)*dz-(v-z)*dx,(u-x)*dx+(v-z)*dz)
    return {lot,joint:[a,b],porch:[c,d],angle}
  }).sort((a,b)=>a.angle-b.angle)

  const path=[]
  function step(at,look,pitch=.06,wait=0){
    path.push([...at,...look,pitch,0,wait])
  }
  // Split long field roads in both directions for the 15 s segment limit.
  const mid=[(main[0]+elbow[0])/2,(main[1]+elbow[1])/2]
  const long=distance(main,elbow)>38
  step(main,elbow)
  if(long)step(mid,elbow)
  step(elbow,centre)
  const seen=new Set()
  for(const [i,{lot,joint,porch}] of stops.entries()){
    step(joint,porch)
    step(porch,[lot.x,lot.z])
    enter(step,lot,seen.has(lot.use)?-sign:sign,centre,lots)
    seen.add(lot.use)
    step(porch,joint)
    const next=stops[i+1]?.joint
    if(next&&distance(joint,next)>0)step(joint,next)
  }
  // Look across the pear rows before the loom wing hides them. In the
  // other yards the work gear stands along the way back to the elbow.
  const last=stops.at(-1).joint
  const pear=trees.find(t=>t[2]==='pear')
  if(pear){
    step(last,pear.slice(0,2),.13,1)
    step(elbow,main)
  }else{
    step(last,elbow)
    const gear=villageGear.find(o=>o.id===id&&o.model!=='fence')
    step(elbow,[gear.x,gear.z],-.11,1)
  }
  if(long)step(mid,main)
  const [a,b]=point(0,12)
  step(main,[main[0]+a-x,main[1]+b-z])
  const route={id:id.replace('road/','road-village/'),name:gate+title,path}
  if(type==='granary'||(type==='relay'&&long))route.budget=150
  return route
}

export const roadVillageVisits=gates.flatMap(gate=>villages.filter(v=>v.gate===gate).map(visit))
