// Main camera only. Never constrain the sun, reflections or a secondary eye.
// Ward selection covers an entire aisle. This more precise test uses the
// current eye and only skips draws already eligible for world-box trimming.
const windows=new WeakMap()
export function setShopWindow(camera,door){
  if(!door){windows.delete(camera);return}
  const {x,y,z}=camera.position
  const {c,s,half}=door
  const depth=(door.x-x)*s+(door.z-z)*c
  const u=(x-door.x)*c-(z-door.z)*s
  const size=half+.12
  const base=door.floor
  const openings=door.openings?.map(({lo,hi,bottom,top})=>({
    left:(lo-u-.12)/depth,right:(hi-u+.12)/depth,
    bottom:(base+bottom-y-.08)/depth,top:(base+top-y+.08)/depth
  }))
  windows.set(camera,{door,x,y,z,depth,openings,
    left:(-size-u)/depth,right:(size-u)/depth,
    bottom:(base+.1-y)/depth,top:(base+2.86-y)/depth})
}

export function shopWindow(camera){
  const window=windows.get(camera)
  if(!window||camera.parent||camera.near>.13)return
  const e=camera.matrixWorld.elements
  if(e[12]===window.x&&e[13]===window.y&&e[14]===window.z)return window
}

// Only narrow the current colour pass, never the turn-independent ward
// list. A ray through a recessed entry has to pass both the inner jamb
// and the outer opening. Its point on the outer wall must also be on screen.
export function framedWindow(q,frustum){
  if(!q?.openings)return q
  const {door,depth}=q,{c,s,reveal}=door
  const openings=[]
  for(const [i,cone] of q.openings.entries()){
    let {left,right,bottom,top}=cone
    if(i===0&&reveal&&depth>reveal.depth+.2){
      const u=(q.x-door.x)*c-(q.z-door.z)*s,d=depth-reveal.depth
      left=Math.max(left,(reveal.lo-u-.12)/d)
      right=Math.min(right,(reveal.hi-u+.12)/d)
      top=Math.min(top,(door.floor+reveal.top-q.y+.08)/d)
    }
    // Bound the projection of the clipped rectangle by its extrema.
    // For each constraint, let the other axis take its most visible value.
    for(const plane of frustum.planes){
      const {x,y,z}=plane.normal,a=c*x-s*z
      const b=s*x+c*z+(plane.distanceToPoint(q)+.04)/depth
      const along=b+y*(y>0?top:bottom)
      if(a>1e-7)left=Math.max(left,-along/a)
      if(a< -1e-7)right=Math.min(right,-along/a)
      const high=b+a*(a>0?right:left)
      if(y>1e-7)bottom=Math.max(bottom,-high/y)
      if(y< -1e-7)top=Math.min(top,-high/y)
    }
    if(left<=right&&bottom<=top)openings.push({left,right,bottom,top})
  }
  return {...q,openings}
}

// Project the whole AABB onto the wall normal and tangent. Intersect
// intervals independently so that uncertain boxes are always retained.
export function behindShopWall(q,px,py,pz,rx,ry,rz){
  const {c,s,x,z,floor,width}=q.door
  const dx=px-x,dz=pz-z
  const u=c*dx-s*dz,v=s*dx+c*dz
  const a=Math.abs(c)*rx+Math.abs(s)*rz,b=Math.abs(s)*rx+Math.abs(c)*rz
  if(Math.abs(u+(q.door.offset??0))<=width/2+a+.25&&v-b<=.35&&v+b>=-(q.door.depth??5)-.36&&
    py+ry>=floor-.1&&py-ry<=floor+(q.door.ceiling??3.2))return false
  if(v+b<-.12)return true
  const near=q.depth+Math.max(0,v-b),far=q.depth+Math.max(0,v+b)
  const along=c*(px-q.x)-s*(pz-q.z)
  if(q.openings){
    for(const o of q.openings)
      if(!outside(o,along,a,near,far,py-q.y,ry))return false
    return true
  }
  return outside(q,along,a,near,far,py-q.y,ry)
}

function outside(q,along,a,near,far,y,ry){
  return along+a<q.left*(q.left<0?far:near)||
    along-a>q.right*(q.right>0?far:near)||
    y+ry<q.bottom*(q.bottom<0?far:near)||y-ry>q.top*(q.top>0?far:near)
}
