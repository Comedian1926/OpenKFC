// The old four sides are local to a parcel. Its +X points along (cos A, sin A)
// in map coordinates. Three.js uses the opposite sign for positive Y rotation.
// w,d stay half-extents in this frame, including on the collision volumes.
export const flat=[1,0]
const along=[[1,0],[0,1],[-1,0],[0,-1]]
export function facing(o,turn=0){
  const [a,b]=along[(o.side+turn+4)%4]
  if(!o.axis)return along[(o.side+turn+4)%4]
  const [c,s]=o.axis
  return [a*c+b*s,b*c-a*s]
}
export function yawOf(o,turn=0){
  return (o.side+turn)*Math.PI/2-(o.bearing??0)
}
export function within(o,x,z,w,d){
  const a=x-o.x,b=z-o.z
  if(!o.axis)return Math.abs(a)<w&&Math.abs(b)<d
  const [u,v]=o.axis
  return Math.abs(a*u+b*v)<w&&Math.abs(b*u-a*v)<d
}
export function extents(w,d,axis){
  if(!axis)return [w,d]
  const a=Math.abs(axis[0]),b=Math.abs(axis[1])
  return [a*w+b*d,b*w+a*d]
}
export function parcelFrame(i,j,bearing,bank){
  const x=(i+.5)*144,z=(j+.5)*144,c=Math.cos(bearing),s=Math.sin(bearing)
  const axis=bearing?[c,s]:undefined
  const world=(u,v)=>[x+c*(u-x)-s*(v-z),z+s*(u-x)+c*(v-z)]
  const local=(u,v)=>[x+c*(u-x)+s*(v-z),z-s*(u-x)+c*(v-z)]
  function inside(u,v,w,d,margin=0){
    const a=u-x,b=v-z,t=72-margin
    return Math.abs(c*a-s*b)+c*w+Math.abs(s)*d<t&&Math.abs(s*a+c*b)+Math.abs(s)*w+c*d<t
  }
  function orient(o){
    if(!o||!axis)return o
    const [u,v]=world(o.x,o.z)
    o.x=u;o.z=v
    if(o.yaw!==undefined)o.yaw-=bearing
    o.axis=axis
    o.bearing=bearing
    return o
  }
  function place(lot){
    orient(lot)
    orient(lot.apron)
    orient(lot.plot)
    orient(lot.service)
    orient(lot.passage)
    lot.yard?.forEach(orient)
    lot.stoops?.forEach(orient)
    if(lot.stand){
      orient(lot.stand)
      orient(lot.stand.seller)
      orient(lot.stand.visitor)
      lot.stand.parts.forEach(orient)
    }
  }
  return {i,j,x,z,c,s,bearing,axis,bank,world,local,inside,orient,place}
}

// Separating-axis test for differently oriented street and building boxes.
export function overlaps(a,b){
  const [c,s]=a.axis??flat,[u,v]=b.axis??flat
  const x=Math.abs(c*u+s*v),z=Math.abs(c*v-s*u)
  return within(a,b.x,b.z,a.w+x*b.w+z*b.d,a.d+x*b.d+z*b.w)&&
    within(b,a.x,a.z,b.w+x*a.w+z*a.d,b.d+x*a.d+z*a.w)
}
