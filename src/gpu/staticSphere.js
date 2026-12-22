import {BufferAttribute,BufferGeometry,Sphere,StaticDrawUsage} from 'three/webgpu'

// r185 first finds the AABB centre, then the furthest vertex. For plain
// packed xyz the two passes can read the typed array without three virtual
// attribute reads per vertex. Keep the same arithmetic and vertex order.
export function staticSphere(){
  const p=this.attributes.position
  if(!p||p.itemSize!==3||!p.count||p.normalized||p.usage!==StaticDrawUsage||
     !(p.array instanceof Float32Array)||p.isInterleavedBufferAttribute||
     p.getX!==BufferAttribute.prototype.getX||p.getY!==BufferAttribute.prototype.getY||
     p.getZ!==BufferAttribute.prototype.getZ||this.morphAttributes.position)
    return BufferGeometry.prototype.computeBoundingSphere.call(this)
  const v=p.array
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(let i=0;i<v.length;i+=3){
    const x=v[i],y=v[i+1],z=v[i+2]
    x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z)
    x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
  }
  const x=(x0+x1)*.5,y=(y0+y1)*.5,z=(z0+z1)*.5
  let r=0
  for(let i=0;i<v.length;i+=3){
    const dx=x-v[i],dy=y-v[i+1],dz=z-v[i+2]
    r=Math.max(r,dx*dx+dy*dy+dz*dz)
  }
  if(!Number.isFinite(r))return BufferGeometry.prototype.computeBoundingSphere.call(this)
  const sphere=this.boundingSphere??=new Sphere()
  sphere.center.set(x,y,z)
  sphere.radius=Math.sqrt(r)
}

// Install only on unmeasured geometries in this city. Do not change Three's
// prototype, touch pre-baked bounds, or scan distant vertices at startup.
export function prepareSphere(g){
  if(g?.boundingSphere===null&&g.attributes.position?.array instanceof Float32Array&&
     g.computeBoundingSphere===BufferGeometry.prototype.computeBoundingSphere)
    g.computeBoundingSphere=staticSphere
}
