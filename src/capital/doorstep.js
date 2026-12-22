// Find a view in the actual street, checking both the footprint and the
// line of sight. Very narrow back lanes may need an elevated view.
import {facingWard} from './neighbourhoods.js'
export function doorstep(fronts,b,travel){
  const u=Math.sin(b.yaw),v=Math.cos(b.yaw)
  for(const distance of [7.7,6.7,5.8,4.8,3.8,3,2.3,1.7,1.25]){
    for(const across of [1.55,-1.55,0,2.75,-2.75]){
      const x=b.x+distance*u+across*v,z=b.z+distance*v-across*u
      const y=travel.height(x,z,.1,.36)
      if(y<-.15||y>1)continue
      // A wider clearance probe can touch a neighbouring shop plinth.
      // Only publish a stance supported at the player’s actual radius.
      if(travel.height(x,z,y)!==y)continue
      const yaw=Math.atan2(b.x-x,z-b.z),pitch=Math.atan2(b.base+1.12,distance)
      if(facingWard(fronts,{p:{x,y,z},yaw,pitch})!==b)continue
      let clear=true
      for(let t=.14;t<.94;t+=.09){
        if(travel.height(x+(b.x-x)*t,z+(b.z-z)*t,y,.09)>y+1.37){clear=false;break}
      }
      if(clear)return {feet:[x,y,z],yaw,pitch,place:8,phase:1}
    }
  }
  const height=b.base+b.design.profile.eave+b.design.profile.rise
  return {feet:[b.x+u*4,height+6,b.z+v*4],yaw:-b.yaw,pitch:-.92,place:8,phase:1,flight:true}
}
