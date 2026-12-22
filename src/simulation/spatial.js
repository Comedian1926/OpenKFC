// Stream points into a fresh grid for one scan. Each unordered pair in
// horizontal range is reported once. Callers handle levels and intent.
export function nearbyPairs(radius,visit){
  const grid=new Map(),limit=radius*radius
  return function insert(point,queryOnly=false){
    const {x,z}=point
    const col=Math.floor(x/radius),line=Math.floor(z/radius)
    for(let i=col-1;i<=col+1;i++)for(let j=line-1;j<=line+1;j++){
      const bucket=grid.get(i*65536+j)
      if(!bucket)continue
      for(const other of bucket){
        if((other.x-x)**2+(other.z-z)**2<=limit)visit(point,other)
      }
    }
    // A second population can query the grid without pairing with itself.
    if(queryOnly)return
    const key=col*65536+line
    const bucket=grid.get(key)
    if(bucket)bucket.push(point)
    else grid.set(key,[point])
  }
}

// Closest approach during this tick, in the moving target's frame.
// Both paths must use world heights. The caller chooses dimensions and
// decides how to respond to contact.
export function sweptContact(path,from,to,radius,height){
  const x=from.x-path.x,z=from.z-path.z
  if(x*path.dx+z*path.dz<=0)return null
  const dx=path.dx-(to.x-from.x),dz=path.dz-(to.z-from.z)
  const closing=x*dx+z*dz
  if(closing<=0)return null
  const t=Math.min(1,closing/(dx*dx+dz*dz))
  const rx=x-t*dx,rz=z-t*dz
  if(rx*rx+rz*rz>radius*radius)return null
  const targetY=(1-t)*from.y+t*to.y
  const dy=path.y+path.dy*t-targetY
  if(Math.abs(dy)>=height)return null
  const axis=Math.hypot(path.dx,path.dz)
  const side=(rz*path.dx-rx*path.dz)/axis
  const along=((to.x-from.x)*path.dx+(to.z-from.z)*path.dz)/(axis*path.dt)
  return {side,dy,along}
}
