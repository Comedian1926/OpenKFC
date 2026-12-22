import {countryVillages} from './roadVillages.js'

// Room coordinates follow the kits in households, postRoad and roadKits.
// +Z faces the yard. The flight always climbs to local +X, even across
// the road where the yard layout (but not the furniture) is mirrored.
function local({side,x,z}){
  const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
  return (u,v)=>[x+c*u+s*v,z-s*u+c*v]
}

// Stand in the aisle and turn towards the work, clear of the benches.
const views={
  loom:[0,.15,2.42,-.46,-.12],
  range:[0,.24,-1.87,-.91,-.17],
  hall:[.6,0,3.65,.21,-.19],
  granary:[0,0,3.81,-1.72,-.15],
  stable:[0,.5,5.53,-3.45,-.09],
  wain:[0,0,4.88,2.68,.06],
  hostel:[0,.65,-4.48,.86,-.15],
  press:[0,-1.8,3.91,-2.55,.08],
  loft:[0,0,5.04,.21,-.12]
}
function inside(step,lot){
  const p=local(lot)
  const pose=(u,v,a,b,pitch,wait)=>step(p(u,v),p(a,b),pitch,wait)
  if(lot.use==='loom')pose(-.2,1.2,-2.42,-.46,-.08,.6)
  if(lot.use==='range')pose(.18,1.2,1.96,-.73,-.24,.6)
  pose(...views[lot.use],1.15)
  if(lot.use==='press')pose(0,2.6,-3.91,2.78,-.18,.9)
  if(lot.use==='hostel')pose(0,-1.22,5.14,-3.98,-.1,.9)
  if(lot.use!=='loft')return
  pose(-5.7,0,-5.7,-2.46,.03)
  pose(-5.7,-2.46,1.5,-2.46,.22)
  pose(1.5,-2.46,3,-2.46,.44)
  pose(1.5,2,0,12,-.29,1.4)
  pose(1.5,-2.46,-5.7,-2.46,-.22)
  pose(-5.7,-2.46,-7,-2.46,-.44)
  pose(-5.7,0,0,0,.03)
  pose(0,0,0,8,.04)
}

// Find each doorway's spur from the surveyed paving. The longest
// approach stops 2.54 m out, at the foot of the granary steps.
function branch(court,lot){
  const [u,v]=local(lot)(0,lot.d/2)
  const [x,z,a,b]=court.lanes.find(([,,a,b])=>Math.hypot(a-u,b-v)<2.55)
  return {lot,joint:[x,z],porch:[a,b]}
}

function visit(id,title){
  const yard=countryVillages.find(v=>v.id==='road/'+id)
  const {gate,main,elbow,point}=yard
  const path=[]
  function step(at,look,pitch=.09,wait=0){
    path.push([...at,...look,pitch,0,wait])
  }
  function visitRooms(court,rooms,exit){
    const stops=rooms.map(lot=>branch(court,lot))
    for(const [i,{lot,joint,porch}] of stops.entries()){
      step(joint,porch)
      step(porch,[lot.x,lot.z])
      inside(step,lot)
      step(porch,joint)
      const next=stops[i+1]
      if(!next)step(joint,exit)
      else if(joint[0]!==next.joint[0]||joint[1]!==next.joint[1])step(joint,next.joint)
    }
  }
  // Split the long east farm approach well before the 15 s segment limit.
  function lane(from,to,look){
    if(Math.hypot(from[0]-to[0],from[1]-to[1])>40)
      step([(from[0]+to[0])/2,(from[1]+to[1])/2],to)
    step(to,look)
  }
  // The long grain circuit starts directly at the crossroads.
  if(yard.type!=='granary')step([main[0],main[1]+12],main)
  step(main,elbow)
  lane(main,elbow,point(0,0))
  let court=yard
  if(yard.type==='cart'){
    // Cross both open sheds, then follow the wagon track to the two bins.
    const shed=use=>yard.lots.find(l=>l.use===use)
    inside(step,shed('wain'))
    const stable=shed('stable')
    visitRooms(yard,[shed('hostel'),shed('granary')],[stable.x,stable.z])
    inside(step,stable)
    court=countryVillages.find(v=>v.gate===gate&&v.type==='thresh')
    const [x,z,a,b]=yard.lanes.at(-1)
    step([x,z],[a,b])
    step([a,b],court.point(0,0))
  }
  // Sweep from the city-side wing around the court to the far wing.
  // The threshing yard's two grain stores belong to the cart route.
  const [x,z]=court.point(0,0)
  const angle=lot=>Math.atan2(z-lot.z,(x-lot.x)*court.sign)
  const rooms=court.lots.filter(lot=>{
    if(court.type!=='thresh')return true
    return yard.type==='cart'?lot.use==='granary':lot.use!=='granary'
  })
  visitRooms(court,rooms.sort((a,b)=>angle(a)-angle(b)),court.elbow)
  step(court.elbow,court.main)
  lane(court.elbow,court.main,[court.main[0],court.main[1]-15])
  return {name:gate+title,path}
}

export const villageVisits=[
  visit('sz-cart','穿车棚过马厩访双廒'),
  visit('sz-inn','过灶棚访脚店'),
  visit('sz-thresh','从织厢登晒场寝楼'),
  visit('sz-loom','看双织机上寝楼'),
  visit('sz-farm','东田院访堂寝'),
  visit('sz-croft','西小院看织作'),
  visit('sz-grain','粮院登楼巡双廒'),
  visit('sz-mill','入榨房看石碾'),
  visit('wz-cart','过脚店穿厩到双廒'),
  visit('wz-thresh','晒场访织厢登楼'),
  visit('wz-farm','入田院访两织厢'),
  visit('wz-relay','北驿登楼看马厩')
]
