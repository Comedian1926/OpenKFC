import {Box3} from 'three'

export const waterRange=400,stoneRange=125

// The ground at y=-.032 has an opening for each river and the pond.
// Project the displaced water bounds onto that plane. A ray that meets
// the opaque ground first cannot contribute to the reflection.
export function waterSight(parts){
  const openings=parts.map(({box,channel})=>{
    const hole=box.clone()
    hole.min.y=-1.29;hole.max.y=-.032
    return {hole,channel}
  })
  const projected=new Box3()
  const inView=Array.from({length:1+Math.max(...parts.map(p=>p.channel))},()=>[])
  let x,z,near,far
  function crosses(channel,a,b,c,d,lo,hi){
    projected.min.set(x+a*(a<0?hi:lo)-.05,-.032,z+c*(c<0?hi:lo)-.05)
    projected.max.set(x+b*(b>0?hi:lo)+.05,-.032,z+d*(d>0?hi:lo)+.05)
    for(const hole of inView[channel])if(projected.intersectsBox(hole))return true
    return false
  }
  return {
    begin(camera,frustum){
      const p=camera.position
      x=p.x;z=p.z
      // A near-plane intersection can clip the occluder. In that case
      // fall back to ordinary frustum culling, including underwater views.
      near=0
      if(!camera.isPerspectiveCamera||p.y<camera.near*4||p.y<.3||
        Math.abs(x)>6100||Math.abs(z)>6100)return
      // Wave amplitudes total .113 m. Maximum wind multiplies by 1.72.
      near=(p.y+.032)/(p.y+1.29)
      far=(p.y+.032)/(p.y+.89)
      for(const list of inView)list.length=0
      for(const {hole,channel} of openings)if(frustum.intersectsBox(hole))inView[channel].push(hole)
    },
    visible({box:{min,max},channel}){
      if(!near)return true
      const a=min.x-x,b=max.x-x,c=min.z-z,d=max.z-z
      if(!crosses(channel,a,b,c,d,near,far))return false
      // Past the latest possible ground crossing the ray must stay inside
      // this channel. The continuous lining blocks shortcuts across bends.
      for(let i=1;i<=3;i++){
        const t=far+(1-far)*i*.25
        if(!crosses(channel,a,b,c,d,t,t))return false
      }
      return true
    }
  }
}
