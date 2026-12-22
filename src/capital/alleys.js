import {gardenSites,gardenPlot} from './gardenSites.js'
import {plotBarriers} from './lineIndex.js'
import {streetBearing,nearbyRoads} from './course.js'
import {within,parcelFrame} from './bearing.js'
import {waterfront,traceBanks,connectors} from './towpaths.js'
import {addressKey} from './trades.js'
import {contains,distance,circuit,palace,nearWater} from './plan.js'

// Keep the composition of the already authored walks and courtyard interiors.
// These parcels still use the original court and street generators.
const stops=new Set(['-28,0','-14,-1','-13,-1','-12,0','-10,8','-9,-17','-9,-16',
  '-7,-20','-7,-19','-5,11','-1,-11','-1,-10','-1,4','-1,19','0,-14','0,-12',
  '0,-11','0,-10','0,18','0,19','1,-12','5,12','6,11','7,-4','11,-2','15,13','20,22'])
// Established work sites and alley walks retain the original build order.
// These pages still have their local streets, including rotated ones.
const walks=new Set(['-11,5','-11,6','7,8','-8,-22','15,11','-15,1','8,-10','3,13','-10,9',
  '6,7','-10,-19','13,14','-15,3','7,-10'])
export const savedWalk=(i,j)=>stops.has(i+','+j)||walks.has(i+','+j)
const pages=new Map()
export function neighbourhood(i,j){
  const key=i+','+j
  if(pages.has(key))return pages.get(key)
  const x=i*144+72,z=j*144+72
  let mode='fixed'
  if(!stops.has(key)&&contains(circuit,x,z)&&!contains(palace,x,z)&&!nearWater(x,z)&&
    (Math.abs(x)>455||z< -470||z>352)&&plotBarriers(x,z).every(l=>distance(x,z,l)>106+l[4])){
    mode=nearbyRoads(x,z).some(l=>distance(x,z,l)<110+l[4]/2)?'front':'lanes'
  }
  pages.set(key,mode)
  return mode
}

// Coordinates on a shared edge depend only on that edge. Rotate the plan
// before choosing the local spine, so east-west and north-south plans join.
const entry=(i,j,axis)=>38+addressKey(i*2+axis,j)%69
const cache=new Map()
function plan(i,j){
  const key=i+','+j
  if(cache.has(key))return cache.get(key)
  const mode=neighbourhood(i,j)
  const x=144*i+72,z=144*j+72,protectedWalk=i===-11&&(j===5||j===6)
  const bank=mode==='fixed'&&!stops.has(key)&&(Math.abs(x)>462||z< -470||z>364)
    ?waterfront(i,j):null
  // Broad neighbourhoods share a fall line. Modest changes of alignment
  // happen at junctions, never between a hall and its two wings.
  const bias=.118*Math.sin(.0031*x+.0023*z)+.104*Math.cos(.0041*z-.0015*x)
  const angle=mode==='front'&&!savedWalk(i,j)?streetBearing(x,z):
    mode==='lanes'&&!protectedWalk&&Math.abs(bias)>.027?bias:0
  const frame=bank??parcelFrame(i,j,angle)
  const links=mode==='fixed'?connectors(frame):[]
  const lines=[...links],local=[]
  const result={frame,lines,local,links}
  cache.set(key,result)
  const snap=v=>Math.abs(v-Math.round(v))<1e-8?Math.round(v):v
  function add(a,b,c,d,width,extra){
    if(Math.abs(a-c)+Math.abs(b-d)<1e-6)return
    const l={x:(a+c)/2,z:(b+d)/2,w:Math.abs(c-a)/2,d:Math.abs(d-b)/2,width,...extra}
    local.push(l)
    const ends=[...frame.world(a,b),...frame.world(c,d)].map(snap)
    lines.push(frame.orient({...l,ends}))
  }
  if(bank){
    traceBanks(frame,add)
    return result
  }
  if(mode!=='lanes')return result
  const seed=addressKey(i+11,j-13),swap=seed&1
  const point=(u,v)=>[144*i+(swap?v:u),144*j+(swap?u:v)]
  const edge=(u,v)=>neighbourhood(i+(swap?v:u),j+(swap?u:v))==='lanes'?0:15
  // Unrotate the shared mouth first. The local straight segment ends
  // exactly on the world seam, irrespective of the next street's bearing.
  function mouth(u,v){
    const [a,b]=frame.local(...point(u,v)),r=a-144*i,s=b-144*j
    return swap?[s,r]:[r,s]
  }
  const [start,lo]=mouth(entry(i,j,swap),edge(0,-1))
  const [end,hi]=mouth(entry(i+swap,j+1-swap,swap),144-edge(0,1))
  const bend=59+(seed>>>3)%27
  const run=(u,v,a,b,width)=>add(...point(u,v),...point(a,b),width)
  run(start,lo,start,bend,3.6)
  run(start,bend,end,bend,3.6)
  run(end,bend,end,hi,3.6)
  for(const sign of [-1,1]){
    const north=sign*((seed&2)?1:-1)<0
    const v=north?bend-17-(seed>>>10)%16:bend+16+(seed>>>18)%18
    const target=north?start:end
    const [a,b]=sign<0?mouth(edge(-1,0),entry(i,j,1-swap)):mouth(144-edge(1,0),entry(i+1-swap,j+swap,1-swap))
    const at=Math.round(a*.55+(sign<0?Math.min(start,end):Math.max(start,end))*.45)
    run(a,b,at,b,2.8)
    run(at,b,at,v,2.8)
    run(at,v,target,v,2.8)
  }
  // A back lane returns to the same spine, without moving the shared mouths.
  // Choose the side opposite its cross street. Leave the block ends open.
  if(!savedWalk(i,j)){
    const north=bend-lo>hi-bend
    const side=(seed&2)?1:-1
    const dir=north?-side:side
    const spine=north?start:end
    const a=north?lo+16:bend+13,b=north?bend-13:hi-16
    const outer=spine+dir*(24+(seed>>>22)%11)
    const corners=[[spine,a],[outer,a],[outer,b],[spine,b]].map(([u,v])=>point(u,v))
    const gardens=gardenSites(i,j).map(site=>gardenPlot(frame,site))
    const clear=corners.slice(1).every(([x,z],k)=>{
      const [u,v]=corners[k]
      return gardens.every(g=>Math.abs((x+u)/2-g.x)>g.w+Math.abs(x-u)/2+2||
        Math.abs((z+v)/2-g.z)>g.d+Math.abs(z-v)/2+2)
    })
    if(clear&&b-a>21&&corners.every(([x,z])=>frame.inside(x,z,2,2))){
      for(let k=1;k<4;k++)add(...corners[k-1],...corners[k],2.65,{backLane:true})
    }
  }
  return result
}
export const alleys=(i,j)=>plan(i,j).lines
export const localPlan=(i,j)=>plan(i,j)
export function occupiedLane(lines,x,z,w,d){
  return lines.some(l=>within(l,x,z,w+l.w+l.width/2+.25,d+l.d+l.width/2+.25))
}

// Short runs use a shared setback, with breaks for yards and a deeper
// forecourt at the end of a run. +Z points towards the walking line.
export function terraces(lines,forms,random,add){
  for(const l of lines){
    const vertical=l.w===0,half=l.d+l.w
    if(half<7)continue
    for(const sign of l.bank?[l.land]:[-1,1]){
      const side=vertical?(sign<0?1:3):(sign<0?0:2)
      const offset=l.width/2+1.6+random()*1.35
      const family=random()<.48?[5,2,0,5,5]:[0,1,4,3,2]
      let along=-half+random()*2
      while(along<half-5){
        const type=family[Math.floor(random()*family.length)]
        const [w,d]=forms[type],t=along+w/2
        const cross=sign*(offset+d/2+random()*.74)
        const placed=add(l.x+(vertical?cross:t),l.z+(vertical?t:cross),type,side,'terrace')
        along+=placed?w+2.34+random()*1.29:4.1
      }
    }
  }
}
