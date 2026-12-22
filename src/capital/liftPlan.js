// The millrace is the straight reach between the sluice and the road bridge.
// X follows the current, +Z goes out to the raised beds. Farm IDs, not array
// indices, select a wheel, so opening another channel cannot change a phase.
import {ditches} from './irrigationPlan.js'

export const liftTypes={
  drum:{radius:2.54,count:16,axle:2.44,twin:false},
  rim:{radius:3.36,count:24,axle:3.26,twin:true}
}
const placements=[
  ['wz-turn','rim',-8.5,.17,.212],['sz-east','drum',-7.5,1.7,.257],
  ['sz-north','rim',-9,2.62,.193],['sz-west','drum',-7.8,3.7,.24],
  ['cq-west','rim',-8.3,5.73,.204],['xs-south','drum',-7.8,2.46,.286],
  ['dl-west','rim',-8.4,3.56,.221],['cz-east','drum',-7.4,1.31,.271]
]
export const fieldLifts=placements.map(([site,type,u,phase,speed])=>{
  const farm=ditches.find(f=>f.id===site)
  const at=(a,b)=>farm.point(a+u,b)
  const [x,z]=at(0,0),[a,b]=at(1,0),[c,d]=at(0,1)
  const yaw=Math.atan2(z-b,a-x),hand=Math.sign((a-x)*(d-z)-(b-z)*(c-x))
  return {id:'lift/'+site,x,z,yaw,hand,at,farm,phase,speed,type,u,...liftTypes[type]}
})

// Cross both branches and return on the towing bank. The last viewpoint
// is on the dry shoulder of the head pond, facing its stoplog gate.
export function liftWalk(site){
  const {farm,u}=fieldLifts.find(l=>l.farm.id===site)
  const {point,bridges,reach}=farm
  const [, [turn],[feed],[arm]]=bridges
  const path=[[0,-reach,0,0,.11]]
  for(let j=Math.ceil(reach/24)-1;j>0;j--)path.push([0,-j*24,0,0,.06])
  path.push([0,-7,u,0,.14,.5],[0,0,u,0,.19,1.18],[0,7,feed,7,.04],
    [feed,7,feed,15,-.18,.61],[turn,7,turn,0,-.09],[turn,0,36,0,-.13,.62],
    [turn,-7,0,-7,.03],[0,-7,u,0,.19],[u,-7,u,0,.18,1.65],
    [arm,-7,-23,0,.07,.67],[-23,-7,-33,0,.04],[farm.layout===4?-26:-31,farm.layout===4?-5:-11,-32,4,-.12,1.1])
  return path.map(([x,z,a,b,pitch,rest=0])=>[...point(x,z),...point(a,b),pitch,0,rest])
}
