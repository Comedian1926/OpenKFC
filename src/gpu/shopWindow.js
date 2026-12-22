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
  windows.set(camera,{door,x,y,z,depth,
    left:(-size-u)/depth,right:(size-u)/depth,
    bottom:(base+.1-y)/depth,top:(base+2.86-y)/depth})
}

export function shopWindow(camera){
  const window=windows.get(camera)
  if(!window||camera.parent||camera.near>.13)return
  const e=camera.matrixWorld.elements
  if(e[12]===window.x&&e[13]===window.y&&e[14]===window.z)return window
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
  return along+a<q.left*(q.left<0?far:near)||
    along-a>q.right*(q.right>0?far:near)||
    py+ry-q.y<q.bottom*(q.bottom<0?far:near)||py-ry-q.y>q.top*(q.top>0?far:near)
}
