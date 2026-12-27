// Consecutive runs in a packed index buffer. A new street can reveal tens
// of thousands of runs at once. Store six scalars per run, with no per-run
// Box3/Vector3 allocations. Restore into the caller's scratch box on demand.
export class RunBounds {
  constructor(index,position,start,end,step){
    this.length=Math.ceil((end-start)/step)
    const raw=position.itemSize===3&&!position.normalized&&!position.isInterleavedBufferAttribute&&
      position.array instanceof Float32Array
    const dst=this.values=raw?new Float32Array(this.length*6):new Float64Array(this.length*6)
    const points=position.array,ids=index.array
    for(let i=start,k=0;i<end;i+=step,k+=6){
      const stop=Math.min(i+step,end)
      let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
      for(let j=i;j<stop;j++){
        const id=ids[j],n=id*3
        const x=raw?points[n]:position.getX(id)
        const y=raw?points[n+1]:position.getY(id)
        const z=raw?points[n+2]:position.getZ(id)
        x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z)
        x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
      }
      dst[k]=x0;dst[k+1]=y0;dst[k+2]=z0
      dst[k+3]=x1;dst[k+4]=y1;dst[k+5]=z1
    }
  }
  // Same support point and operation order as Box3.expandByScalar
  // followed by Frustum.intersectsBox. Keep the hot loop in packed storage.
  intersects(i,frustum,margin){
    const v=this.values,k=6*i,planes=frustum.planes
    const x0=v[k]-margin,y0=v[k+1]-margin,z0=v[k+2]-margin
    const x1=v[k+3]+margin,y1=v[k+4]+margin,z1=v[k+5]+margin
    for(let j=0;j<6;j++){
      const plane=planes[j],{x,y,z}=plane.normal
      if(x*(x>0?x1:x0)+y*(y>0?y1:y0)+z*(z>0?z1:z0)+plane.constant<0)return false
    }
    return true
  }
  // The outermost runs already intersect, but holes between them can be
  // arbitrarily close to the eye. Test their planes only for a new minimum.
  nearestVisible(first,last,eye,frustum,margin){
    const v=this.values,{x,y,z}=eye
    let best=Infinity
    for(let i=first;i<=last;i++){
      const k=6*i
      const dx=Math.max(0,v[k]-x,x-v[k+3])
      const dy=Math.max(0,v[k+1]-y,y-v[k+4])
      const dz=Math.max(0,v[k+2]-z,z-v[k+5])
      const d=dx*dx+dy*dy+dz*dz
      if(d<best&&this.intersects(i,frustum,margin)){
        if(d===0)return 0
        best=d
      }
    }
    return Math.sqrt(best)
  }
  read(i,box){
    box.min.fromArray(this.values,i*6)
    box.max.fromArray(this.values,i*6+3)
    return box
  }
}

// A pass trims in 192-triangle spans, then the facing selector works in
// groups of 48. Both see the same static positions and full LOD index.
// Share immutable local bounds, never a camera's selected index stream.
const fullRuns=new WeakMap()
export const fineStride=48*3
export function fineBounds(index,position){
  const cached=fullRuns.get(index)
  if(cached?.position===position&&cached.pv===position.version&&cached.iv===index.version)return cached.boxes
  const boxes=new RunBounds(index,position,0,index.count,fineStride)
  fullRuns.set(index,{position,pv:position.version,iv:index.version,boxes})
  return boxes
}

export function coarseBounds(index,position){
  const fine=fineBounds(index,position)
  const result=Object.create(RunBounds.prototype)
  result.fine=fine
  result.length=Math.ceil(fine.length/4)
  const src=fine.values,dst=result.values=new src.constructor(result.length*6)
  for(let i=0,k=0;i<src.length;i+=24,k+=6){
    let a=src[i],b=src[i+1],c=src[i+2],d=src[i+3],e=src[i+4],f=src[i+5]
    for(let j=i+6;j<Math.min(i+24,src.length);j+=6){
      a=Math.min(a,src[j]);b=Math.min(b,src[j+1]);c=Math.min(c,src[j+2])
      d=Math.max(d,src[j+3]);e=Math.max(e,src[j+4]);f=Math.max(f,src[j+5])
    }
    dst[k]=a;dst[k+1]=b;dst[k+2]=c;dst[k+3]=d;dst[k+4]=e;dst[k+5]=f
  }
  return result
}
