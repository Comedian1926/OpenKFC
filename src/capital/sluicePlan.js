import {portals} from './survey.js'

// The three secondary channels run square to the inner walls. At the
// skew outer wall, stay parallel to the actual water, even under the gate.
// Local +b runs through the water gate from the outside to the city.
export const sluices=portals.filter(p=>p.water&&p.w<14).map(({x,z,edge,name,ring,w})=>{
  const u=[1,0,-1,0][edge],v=[0,1,0,-1][edge]
  const point=(a,b)=>[x+u*a-v*b,z+v*a+u*b]
  const r=w<10?3.5:5,span=r+6.63,foot=span+6.6
  const kind=r===3.5?'sill':ring===0?'hoist':'office'
  const label=['外城','内城'][ring]+name
  const title=label+{sill:'·量水桥',hoist:'·提栅桥',office:'·勘船廊桥'}[kind]
  return {id:'water/'+ring+'/'+name,x,z,u,v,name,ring,r,span,foot,point,title,label,kind,
    lane:r-(ring?.79:1.02),yaw:Math.atan2(-v,u)}
})
export const landing=18.43,deck=3.8
// Cross planks from the towpath to the sloping city's stair approaches.
// The current route book and the builders use the same physical edges.
export const towTurns=[[-9.04,-8.72],[11,9.96]]
export const turnHeight=.102,turnDepth=2.41
export function stairLanding(x,z){
  for(const {x:cx,z:cz,u,v,r,lane} of sluices){
    const a=Math.abs((x-cx)*u+(z-cz)*v),b=(z-cz)*u-(x-cx)*v
    if(a>=lane+.855&&a<=r+1.85&&towTurns.some(([mid])=>Math.abs(b-mid)<=turnDepth/2))return turnHeight
  }
}
export function sluiceCircuit(lot,s=1){
  const {point,lane,r,span,foot}=lot,z=landing,q=r+4.47
  return [
    [q,-24,0,0,.28],[q,-9,0,-4,.18],[lane,-9,lane,6,.11],
    [lane,-4,0,15,.06],[lane,6,0,17,.12],[lane,11,lane+5,14,.1],
    [q,11,q,20,.14],[q,15,0,z,.25],[foot+1.48,15,span,z,.11],
    [foot+1.48,z,0,z,.35],[span,z,0,z,.08],[0,z,0,0,.23,0,.73],
    [-r*.52,z,0,33,-.22,0,.88],[-span,z,-foot,z,-.37],[-foot-1.48,z,0,z,.23],
    [-foot-1.48,15,-q,12,.12],[-q,15,-lane,6,.22],[-q,11,-lane,8,.12],
    [-lane,11,-lane,-5,.13],[-lane,-9,-q,-9,.09],[-q,-9,0,-3,.23],[-q,-24,0,0,.34,0,.84]
  ].map(([a,b,k,j,...pose])=>[...point(s*a,b),...point(s*k,j),...pose])
}
