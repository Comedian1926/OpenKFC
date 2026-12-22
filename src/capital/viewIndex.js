import {riverWindows} from '../gpu/riverWindow.js'
// View-specific element lists for the large rigid meshes left after packing.
// Vertex streams, order within a list, and the actual LOD/shadow indices are
// immutable. A reflection camera gets its own selection, including its oblique
// near plane. Never read GPU results back into the game loop.
import * as T from 'three'
import {RunBounds,fineBounds,fineStride} from './runBounds.js'
import {StaticSight} from './staticSight.js'

const workingSets=new WeakMap(),originals=new WeakMap()
const limit=24*1024*1024
const inverse=new T.Matrix4(),eye=new T.Vector3()
const stride=fineStride

function workingSet(renderer){
  let w=workingSets.get(renderer)
  if(!w){
    w={enabled:!renderer.cityOptions?.noViewIndex,carry:!!renderer.backend?.isWebGPUBackend&&!renderer.cityOptions?.stockFacing,
      copied:0,scanned:0,borrowed:0,bytes:0,slots:new Map(),references:new WeakMap(),builds:0,hits:0,fallbacks:0,reuses:0}
    workingSets.set(renderer,w)
  }
  return w
}

// On a busy opaque pass the CPU scan and per-mesh index upload can cost
// more than drawing the original contiguous range. Keep the coarse bounds,
// LOD and batched-mesh tests. The two cameras have independent hysteresis.
export function classifyIndexPass(renderer,camera,count,mirror){
  if(!renderer.cityOptions?.denseRanges||!renderer.backend?.isWebGPUBackend)return false
  const w=workingSet(renderer)
  const dense=w.dense??=new WeakSet()
  const limit=mirror?600:900
  const bypass=count>=(dense.has(camera)?limit-150:limit)
  if(bypass){
    dense.add(camera)
    w.densePasses=(w.densePasses??0)+1
  }else dense.delete(camera)
  return bypass
}

export function viewStats(renderer,enabled){
  const w=workingSet(renderer)
  if(enabled!=null)w.enabled=enabled
  const {bytes,hits,builds,fallbacks,reuses}=w
  return {enabled:w.enabled,densePasses:w.densePasses??0,replayed:w.replayed??0,maskBytes:w.maskBytes??0,
    carried:w.carried??0,clearanceBytes:w.clearanceBytes??0,
    copied:w.copied,scanned:w.scanned,borrowed:w.borrowed,bytes,limit,hits,builds,fallbacks,reuses}
}

// Recycle the same BufferAttribute instead of leaking an element buffer on
// every change of address. A busy size class falls back to the normal draw.
function acquire(w,source,frame,count){
  // Four sizes per octave keep large blocks from monopolising the pool.
  const step=2**(Math.floor(Math.log2(count))-2)
  const length=count<=8192?2**Math.ceil(Math.log2(count)):Math.ceil(count/step)*step
  const type=source.array.constructor
  const bytes=length*source.array.BYTES_PER_ELEMENT
  const key=length+':'+source.array.BYTES_PER_ELEMENT
  let bin=w.slots.get(key)
  if(!bin){bin=[];w.slots.set(key,bin)}
  for(const slot of bin)if(frame-slot.last>8){
    slot.token++
    slot.last=frame
    w.reuses++
    return slot
  }
  if(w.bytes+bytes>limit){
    // Once the pool fills, a previous district may have left plenty of
    // idle space in adjacent size classes. Borrow the closest fit within
    // one octave without taking an in-flight or differently typed buffer.
    let best
    for(const other of w.slots.values()){
      if(!other.length||other===bin)continue
      const index=other[0].index
      if(index.array.constructor!==type||index.count<length||index.count>2*length||
        best&&index.count>=best.index.count)continue
      for(const slot of other)if(frame-slot.last>8){best=slot;break}
    }
    if(!best){w.fallbacks++;return null}
    best.token++
    best.last=frame
    w.reuses++
    w.borrowed++
    return best
  }
  // r185 uploads DynamicDrawUsage on every draw, including cache hits.
  // Rebuild explicitly versions the populated prefix, so leave updates
  // version-driven even when this slot is recycled for another address.
  const index=new T.BufferAttribute(new type(length),1)
  const slot={index,token:1,last:frame}
  bin.push(slot)
  w.bytes+=bytes
  return slot
}

function partition(index,position,start,end,step){
  const boxes=step===stride&&start===0&&end===index.count?fineBounds(index,position):new RunBounds(index,position,start,end,step)
  return {sight:new StaticSight(boxes),start,end,step,views:new WeakMap()}
}

// A perspective triangle is one-sided throughout a ball around the local
// eye iff its plane separates the whole ball. Keep a guard for subpixel
// slivers, rounding of the view matrix and movement within the reuse radius.
function collect(src,p,first,end,sign,radius,dst,n,centre,masks,offset,slack,run){
  let lower=0,upper=0,margin=64
  const {x,y,z}=centre
  for(let j=first;j<end;j+=3){
    const a=3*src[j],b=3*src[j+1],c=3*src[j+2]
    const ax=p[a],ay=p[a+1],az=p[a+2]
    const u=p[b]-ax,v=p[b+1]-ay,w=p[b+2]-az
    const r=p[c]-ax,s=p[c+1]-ay,t=p[c+2]-az
    const nx=v*t-w*s,ny=w*r-u*t,nz=u*s-v*r
    const dot=sign*((x-ax)*nx+(y-ay)*ny+(z-az)*nz)
    const norm=Math.abs(nx)+Math.abs(ny)+Math.abs(nz)
    const guard=radius*norm+
      .0001*(1+u*u+v*v+w*w+r*r+s*s+t*t)
    // Both kept and rejected faces must stay on the same side of the
    // guarded test. The L1 norm bounds the change per unit of L-infinity
    // eye travel or radius change. Degenerate faces cannot change sides.
    if(slack){
      const gap=Math.abs(dot+guard)
      if(gap<margin*norm)margin=gap/norm
    }
    if(dot < -guard)continue
    if(masks){
      const bit=(j-first)/3
      if(bit<32)lower|=1<<bit
      else upper|=1<<(bit-32)
    }
    dst[n++]=src[j]
    dst[n++]=src[j+1]
    dst[n++]=src[j+2]
  }
  if(slack)slack[run]=margin
  if(masks){
    masks[offset]=lower
    masks[offset+1]=upper|0x10000
  }
  return n
}

// Two words per 48-triangle run. Bit 16 of the second word distinguishes
// an entirely rejected run from a run that has never entered the lens.
function replay(src,first,bits,dst,n){
  while(bits){
    const j=first+3*(31-Math.clz32(bits&-bits))
    dst[n++]=src[j]
    dst[n++]=src[j+1]
    dst[n++]=src[j+2]
    bits&=bits-1
  }
  return n
}

// Only keep masks for stationary pans. A weak key cannot retain the mesh
// or camera. Drop the generation together when its CPU budget is reached.
function facingMasks(w,e,count,stable){
  if(!stable){w.masks?.delete(e);return}
  let masks=w.masks?.get(e)
  if(masks)return masks
  const bytes=count*8,cap=2*1024*1024
  if(bytes>cap)return
  if(!w.masks||w.maskBytes+bytes>cap){
    w.masks=new WeakMap()
    w.maskBytes=0
  }
  masks=new Uint32Array(count*2)
  w.maskBytes+=bytes
  w.masks.set(e,masks)
  return masks
}

function rebuild(w,frame,e,data,frustum,source,position,side,previous,masks,travel){
  const {sight,start,end,step}=data
  const {boxes}=sight
  const {first,last,radius}=e
  // Most of a city block can be outside this camera. Size its GPU slot
  // from the retained triangles, never from the entire source archive.
  // Stage in CPU memory so an overflowing rebuild can't corrupt a live draw.
  const capacity=end-start
  if(!w.scratch||w.scratch.length<capacity)w.scratch=new Uint32Array(capacity)
  e.omitted.length=0
  if(!previous||travel)e.centre.copy(eye)
  let slack=w.clearance?.get(e)
  if(w.carry&&!slack&&boxes.length*4<=2*1024*1024){
    if(!w.clearance||w.clearanceBytes+boxes.length*4>2*1024*1024){
      w.clearance=new WeakMap()
      w.clearanceBytes=0
    }
    slack=new Float32Array(boxes.length)
    w.clearanceBytes+=slack.byteLength
    w.clearance.set(e,slack)
  }
  e.side=side
  const sign=side===T.FrontSide?1:-1
  // During a pan the eye and facing guard can stay unchanged. Copy
  // contiguous runs already classified in the previous slot. The scratch
  // array stays separate until every old offset has been consumed.
  let n=0,begin=0,stop=0
  function flush(){
    if(begin===stop)return
    w.scratch.set(previous.subarray(begin,stop),n-(stop-begin))
    w.copied+=(stop-begin)/3
    begin=stop=0
  }
  for(let i=0;i<boxes.length;i++){
    // Include neighbours now. A rapid pan still checks every omitted run
    // against the current frustum before the result can be reused.
    if(!boxes.intersects(i,frustum,radius+.12)){
      const next=sight.find(i+1,boxes.length,1,frustum,radius+.12)
      e.omitted.push(i,next)
      if(next===i+1)first[i]=-1
      else first.fill(-1,i,next)
      if(next===boxes.length)break
      i=next
    }
    if(previous&&first[i]>=0&&(!travel||slack&&slack[i]>travel)){
      if(travel){
        slack[i]-=travel
        w.carried=(w.carried??0)+Math.min(step,end-start-i*step)/3
      }
      const from=first[i],to=last[i]
      if(stop!==from){flush();begin=from}
      stop=to
      first[i]=n
      n+=to-from
      last[i]=n
      continue
    }
    flush()
    first[i]=n
    const lo=start+i*step,hi=Math.min(lo+step,end)
    if(masks&&masks[2*i+1]){
      if(slack)slack[i]=0
      w.replayed=(w.replayed??0)+(hi-lo)/3
      n=replay(source.array,lo,masks[2*i],w.scratch,n)
      n=replay(source.array,lo+96,masks[2*i+1]&65535,w.scratch,n)
    }else{
      w.scanned+=(hi-lo)/3
      n=collect(source.array,position.array,lo,hi,
        sign,radius+.02,w.scratch,n,e.centre,masks,2*i,slack,i)
    }
    last[i]=n
  }
  flush()
  if(!e.slot||n>e.slot.index.count){
    // Keep small bins stable, and leave room for nearby camera changes.
    e.required=Math.min(capacity,Math.max(8192,Math.ceil(n*1.08)))
    e.slot=acquire(w,source,frame,e.required)
    if(!e.slot)return false
    e.token=e.slot.token
  }
  const index=e.slot.index
  index.clearUpdateRanges()
  if(n){
    index.array.set(w.scratch.subarray(0,n))
    index.addUpdateRange(0,n)
    index.needsUpdate=true
  }
  return true
}

export function selectViewIndex(mesh,renderer,camera,g,material,frustum,terrain=false){
  const source=g.index,position=g.attributes.position
  if(!renderer||!camera.isPerspectiveCamera||camera.isArrayCamera||!g.drawRange.count||
    !Number.isFinite(g.drawRange.count)||!material||material!==mesh.material||
    material.wireframe||material.side===T.DoubleSide||material.displacementMap||
    !(material.isMeshLambertMaterial||material.isMeshStandardMaterial)||
    /^(枝干|枝叶|窗台·藤叶|南门大街·近枝)/.test(material.name)||
    position.itemSize!==3||position.normalized||position.isInterleavedBufferAttribute||
    !(position.array instanceof Float32Array)||position.usage!==T.StaticDrawUsage||
    source.usage!==T.StaticDrawUsage||source.count%3||mesh.matrixWorld.determinant()===0)return
  const w=workingSet(renderer)
  if(!w.enabled||w.dense?.has(camera))return
  let record=w.references.get(source)
  if(!record||record.position!==position||record.revision!==position.version||record.topology!==source.version){
    record={position,revision:position.version,topology:source.version,levels:new Map()}
    w.references.set(source,record)
  }
  // Terrain tiles concatenate two independent levels. A coarse bank may
  // share vertices with its fine version but never its index spans.
  const start=terrain?g.drawRange.start:0,end=terrain?start+g.drawRange.count:source.count
  let data=record.levels.get(start)
  if(!data||data.end!==end){
    data=partition(source,position,start,end,terrain?3*16:stride)
    record.levels.set(start,data)
  }
  const {sight,views}=data
  const {boxes}=sight
  const frame=renderer.info.frame??renderer.info.render.frame
  let e=views.get(camera)
  // The same prototype may be drawn at many different addresses in one pass.
  if(e&&e.owner!==mesh.id)return
  inverse.copy(mesh.matrixWorld).invert()
  eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inverse)
  // An identical reflected or main view can reuse its exact range. Guard
  // against buffer recycling, local transforms and oblique projection changes.
  const valid=e?.slot&&e.token===e.slot.token&&e.side===material.side
  if(valid&&e.eye.equals(eye)&&e.clip.planes.every((plane,i)=>plane.equals(frustum.planes[i]))){
    e.slot.last=frame
    w.hits++
    originals.set(g,source)
    g.setIndex(e.slot.index)
    g.setDrawRange(e.offset,e.count)
    return
  }
  // Only the two outermost visible runs determine the draw range. Check
  // holes inside that range separately, including newly exposed runs.
  const a=sight.find(0,boxes.length,1,frustum,.05)
  if(a===boxes.length){g.setDrawRange(0,0);return}
  const b=sight.find(boxes.length-1,a,-1,frustum,.05)
  let dirty=!valid||e.centre.distanceToSquared(eye)>e.radius*e.radius
  // Omitted intervals are sorted, half-open and specific to this camera.
  if(!dirty)for(let i=0;i<e.omitted.length;i+=2){
    const from=Math.max(a,e.omitted[i]),to=Math.min(b+1,e.omitted[i+1])
    if(from>b)break
    if(from<to&&sight.find(from,to,1,frustum,.05)<to){dirty=true;break}
  }
  if(!e){
    if((end-start)*source.array.BYTES_PER_ELEMENT>limit){w.fallbacks++;return}
    e={owner:mesh.id,centre:new T.Vector3(),first:new Int32Array(boxes.length),
      last:new Int32Array(boxes.length),omitted:[],eye:new T.Vector3(),clip:new T.Frustum()}
    views.set(camera,e)
  }else if(!e.slot||e.token!==e.slot.token){
    // Retry the last size cheaply before scanning faces in a crowded view.
    e.slot=acquire(w,source,frame,e.required)
    if(!e.slot)return
    e.token=e.slot.token
  }
  if(dirty){
    // A new run can enter while walking inside the old facing guard.
    // Classify it at the original local eye too. Never translate that
    // centre on a partial rebuild, or small steps could accumulate.
    const moving=valid&&!e.centre.equals(eye)&&e.centre.distanceToSquared(eye)<=e.radius*e.radius
    const radius=moving?e.radius:terrain?2:
      .48+Math.min(4,boxes.nearestVisible(a,b,eye,frustum,.05)*.055)
    const stationary=e.side===material.side&&e.centre.equals(eye)&&radius===e.radius
    const previous=valid&&(moving||stationary||w.carry)?e.slot.index.array:null
    // Debit every change of centre, including reversals. 1e-5 covers
    // rounding when storing a Float32 margin capped at 64 local units.
    const travel=valid&&!moving&&!stationary?Math.max(Math.abs(eye.x-e.centre.x),
      Math.abs(eye.y-e.centre.y),Math.abs(eye.z-e.centre.z))+Math.abs(radius-e.radius)+1e-5:0
    const masks=facingMasks(w,e,boxes.length,stationary)
    e.radius=radius
    if(!rebuild(w,frame,e,data,frustum,source,position,material.side,previous,masks,travel))return
    w.builds++
  }else w.hits++
  e.slot.last=frame
  e.eye.copy(eye)
  e.clip.copy(frustum)
  e.offset=e.first[a]
  e.count=e.last[b]-e.offset
  originals.set(g,source)
  g.setIndex(e.slot.index)
  g.setDrawRange(e.offset,e.count)
}

export function restoreViewIndex(geometry){
  const source=originals.get(geometry)
  if(!source)return
  geometry.setIndex(source)
  originals.delete(geometry)
}

// BatchedMesh culls a whole address by sphere. Thin houses and barn walls
// often cross that sphere several metres outside the lens. Intersect the
// *current* transform at each surviving address with the actual box. Large
// baked ranges can also shed invisible batches of 48 triangles at both ends.
// Preserve instance IDs and order, especially for coincident plaster panels.
const clip=new T.Matrix4(),model=new T.Matrix4(),local=new T.Matrix4()
const planes=new T.Frustum(),bounds=new T.Box3()
export function bindBatchView(batch){
  const g=batch.geometry,m=batch.material
  if(!g.index||g.index.count<900||g.attributes.windBind||g.attributes.drop||
    g.attributes.rollSlot||m.displacementMap||m.transparent||m.alphaTest||
    /^(枝干|枝叶|窗台·藤叶|南门大街·近枝)/.test(m.name))return
  const before=batch.onBeforeRender,segments=new Map()
  function narrow(list,camera){
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(batch.matrixWorld)
    const crop=riverWindows.get(camera)?.crop
    if(crop)clip.premultiply(crop)
    let n=0
    for(const item of list){
      batch.getMatrixAt(item.index,model)
      local.multiplyMatrices(clip,model)
      planes.setFromProjectionMatrix(local,camera.coordinateSystem,camera.reversedDepth)
      batch.getBoundingBoxAt(batch.getGeometryIdAt(item.index),bounds)
      if(!planes.intersectsBox(bounds.expandByScalar(.05)))continue
      if(item.count>=stride*6){
        let sight=segments.get(item.start)
        if(!sight){
          sight=new StaticSight(new RunBounds(g.index,g.attributes.position,item.start,item.start+item.count,stride))
          segments.set(item.start,sight)
        }
        const end=sight.boxes.length,a=sight.find(0,end,1,planes,.05)
        if(a===end)continue
        const b=sight.find(end-1,a,-1,planes,.05)+1
        item.count=Math.min(b*stride,item.count)-a*stride
        item.start+=a*stride
      }
      list[n++]=item
    }
    list.length=n
  }
  batch.onBeforeRender=function(renderer,scene,camera,geometry,material){
    // Three also calls onBeforeRender from inside its shadow callback.
    if(!renderer||!camera.isPerspectiveCamera||camera.isArrayCamera||material!==m||
      m.wireframe||this.sortObjects||this.customSort||!workingSet(renderer).enabled)
      return before.apply(this,arguments)
    this.sortObjects=true
    this.setCustomSort(narrow)
    try{before.apply(this,arguments)}
    finally{this.sortObjects=false;this.setCustomSort(null)}
  }
}
