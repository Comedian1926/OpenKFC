import {portals} from './survey.js'
import {gateBridges} from './moatPlan.js'

// Inferred second lines, set square to the road. Leave the entire scarp
// track behind them and land each stair across the approach. +Z faces the city.
// [gate, setback from wall, deck height, bays, stair sides, projecting spur]
const sites=[
  ['卫州门',23.4,6.48,5,[-1,1],0],
  ['新酸枣门',22.1,6.12,4,[-1],5.3], // keep the east tree
  ['固子门',20.8,5.94,4,[-1,1],0],
  ['新曹门',23,6.3,5,[1],4.1], // short return facing the Wuzhang sluice
  ['万胜门',21.6,5.76,2,[1],4.8] // the opposite pier would block the towpath
]

export const gateReturns=sites.map(([name,reach,top,bays,sides,spur])=>{
  const gate=portals.find(p=>!p.ring&&p.name===name)
  const bridge=gateBridges.find(p=>p.name===name)
  const {sx,sz}=bridge,u=-sz,v=sx,x=gate.x+sx*reach,z=gate.z+sz*reach
  const point=(a,b)=>[x+u*a-v*b,z+v*a+u*b]
  const bank=name==='万胜门'
  const prototype=bank?'bank-tower':spur?'elbow-gallery':'twin-stair'
  const jamb=bridge.w/2+.58,edge=bank?13.4:11.4
  const left=bank?jamb:-edge,right=edge
  const tower=bank?(left+right)/2:0,half=bank?(right-left)/2-1:7.05
  const piers=bank?[[left,right]]:[[left,-jamb],[jamb,right]]
  const steps=Math.round(top/.18)
  const stairs=sides.map(side=>({side,head:side*edge,foot:side*(edge+steps*.31)}))
  const wing=spur?(bank?[left,right]:sides[0]<0?[half,right]:[left,-half]):null
  const front=-2.6-spur
  // Ground plan for the atlas. Keep the road gap even under a full roof.
  const outline=(a,b,c,d)=>[point(a,b),point(c,b),point(c,d),point(a,d)]
  const footprints=piers.map(([a,c])=>outline(a,-2.6,c,2.6))
  if(wing)footprints.push(outline(wing[0],front,wing[1],-2.6))
  const flights=stairs.map(({foot,head})=>[point(foot,0),point(head,0)])
  return {id:'gate-return/'+name,name,prototype,x,z,axis:[u,v],yaw:Math.atan2(-v,u),point,
    reach,top,bays,bank,jamb,edge,left,right,tower,half,piers,steps,stairs,wing,front,footprints,flights}
})

// Enter from the official bridge and leave through the original gate.
// The single-ended galleries return down their own flight.
export function gateReturnWalk(name){
  const {point,stairs,reach,wing,front,tower,bank,half}=gateReturns.find(g=>g.name===name)
  const bridge=gateBridges.find(b=>b.name===name)
  const start=stairs[0].foot+stairs[0].side*1.4
  const exit=stairs.at(-1).foot+stairs.at(-1).side*1.4
  const path=[[0,-7,0,0,.29],[0,5,start,0,.14],[start,5,start,0,.14],
    [start,0,tower,0,.38],[stairs[0].head,0,tower,0,.12],[tower,0,0,-19,-.11,0,.85]]
  if(wing){
    // Pass to the river side of the centre post in the two-bay tower.
    const mid=bank?tower-half/2:(wing[0]+wing[1])/2
    path.push([mid,0,mid,front,.1])
    path.push([mid,front+1.4,0,-24,-.15,0,1],[mid,0,exit,0,.04])
  }
  path.push([stairs.at(-1).head,0,exit,0,-.38],[exit,0,0,reach,.17],
    [exit,5,0,0,.23],[0,5,0,reach,.31],[0,reach+8,0,0,.23,0,.8])
  return [[...bridge.point(0,0),...point(tower,0),.34],
    ...path.map(([a,b,c,d,...pose])=>[...point(a,b),...point(c,d),...pose])]
}

// Append these entries to the shared tour list at integration time.
export const gateReturnWalks=[
  {name:'卫州门双梯巡楼',path:gateReturnWalk('卫州门')},
  {name:'万胜门临汴望栈',path:gateReturnWalk('万胜门')}
]
