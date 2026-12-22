import {Vector3} from 'three'
import {float,modelWorldMatrix,normalGeometry,normalLocal,positionGeometry,positionLocal,
  smoothstep,uniform,uniformArray,varying,vec2,vec3,vec4,vertexIndex} from 'three/tsl'
import {bakedLayers} from '../architecture/baked.js'

// The construction and node conversion passes see the same document switch.
// Never put a finish on the shared elm itself: a desk can use that same draw.
const enabled=new URLSearchParams(globalThis.location?.search).get('courtPatina')==='1'
const frames=new WeakMap(),profiles=new WeakMap()
const lime='街铺·灰泥',elm='木作·榆木',atlas='远坊·梁架灰墙'

// meshWriter appends independent faces. Snapshot the boundary before the
// stock, furnishings and roof are appended, without extending a vertex buffer.
export function frameEnd(writer,start){
  if(enabled)return {start,[elm]:writer.indexCount('wood'),[lime]:writer.indexCount('lime')}
}

export function courtFrame(group,eave,ends,active=enabled){
  if(active)for(const {geometry:g,material:m} of group.children){
    if(!g||![lime,elm,atlas].includes(m.name))continue
    const stop=ends?.[m.name]??g.index.count
    const first=ends?.start?.[m.name]??0
    if(stop<=first)continue
    const begin=first?g.index.getX(first):0
    const end=stop===g.index.count?g.attributes.position.count:g.index.getX(stop)
    frames.set(g,{source:m,spans:[new Vector3(begin,end,eave)]})
  }
  return group
}

export function courtKit(kit,eave,ends,shell){
  if(enabled){
    courtFrame(kit.body,eave,ends)
    if(kit.shell)courtFrame(kit.shell,eave,shell)
  }
  return kit
}

// Both mergeGeometries and the ward BatchedMesh append whole prototypes
// in source order, without reserved vertices. Keep gaps (e.g. a desk)
// unmarked. Culling and reordering instances never changes these indices.
export function mergeCourtFrames(target,parts,active=enabled){
  if(!active)return
  let start=0,source
  const spans=[]
  for(const part of parts){
    const g=part.geometry??part,frame=frames.get(g)
    if(frame){
      source=frame.source
      for(const span of frame.spans){
        const last=spans.at(-1),lo=start+span.x,hi=start+span.y
        if(last?.y===lo&&last.z===span.z)last.y=hi
        else spans.push(new Vector3(lo,hi,span.z))
      }
    }
    start+=g.attributes.position.count
  }
  if(source)frames.set(target,{source,spans})
}

export function courtProfile(mesh,active=enabled){
  if(!active)return
  const frame=frames.get(mesh.geometry),m=mesh.material
  if(!frame||frame.source!==m||m.userData.courtFinish||!m.vertexColors||
    !m.isMeshStandardMaterial||mesh.isSkinnedMesh||m.transparent||m.alphaTest)return
  if(m.name!==atlas&&!bakedLayers.has(m))return
  // The converter caches by this object. Reuse identical spans across kits
  // (and all full-height faces of the same eave), even with different counts.
  if(frame.spans.length!==1)return frame
  const {x,y,z}=frame.spans[0]
  const end=y===mesh.geometry.attributes.position.count?16777216:y
  const key=x+'/'+end+'/'+z
  if(!profiles.has(m))profiles.set(m,new Map())
  const byShape=profiles.get(m)
  if(!byShape.has(key))byShape.set(key,{source:m,spans:[new Vector3(x,end,z)]})
  return byShape.get(key)
}

// Ordinary instancing needs one immutable vec3 per prototype. The optional
// multi-draw path uses a sorted span table and logarithmic vertex lookups.
function frameAt(spans){
  if(spans.length===1)return uniform(spans[0])
  const table=uniformArray(spans)
  let index=float(0)
  for(let step=2**Math.floor(Math.log2(spans.length-1));step>=1;step/=2){
    const next=index.add(step).min(spans.length-1)
    index=table.element(next.toInt()).x.lessThanEqual(vertexIndex.toFloat()).select(next,index)
  }
  return table.element(index.toInt())
}

// A continuous triangular wave avoids a floor/hash discontinuity along
// a corner. Both sides recover the same plan origin from the rigid yaw.
const wave=t=>t.fract().sub(.5).abs().mul(4).sub(1)
export function courtAddress(x,z){
  return wave(x.mul(.061).add(z.mul(.037))).mul(.68)
    .add(wave(z.mul(.073).sub(x.mul(.046))).mul(.32))
}

function facadeData(spans,wood){
  const span=frameAt(spans),i=vertexIndex.toFloat()
  const p=positionGeometry,n=normalGeometry.xz,r=normalLocal.xz
  const c=n.dot(r),s=n.x.mul(r.y).sub(n.y.mul(r.x))
  const offset=p.xz.mul(c).add(vec2(p.z.negate(),p.x).mul(s))
  const origin=positionLocal.xz.sub(offset)
  const world=modelWorldMatrix.mul(vec4(origin.x,0,origin.y,1))
  const address=courtAddress(world.x,world.z)
  // The west timber lane's tapered shafts lose 14 mm over a storey.
  const side=normalGeometry.y.abs().lessThan(.015)
  const face=wood?side:side.and(n.dot(p.xz).greaterThan(0))
  const mask=face.and(i.greaterThanEqual(span.x)).and(i.lessThan(span.y))
  return varying(vec4(p.y,span.z.sub(p.y),address,mask.select(1,0)),'vCourtFrame')
}

// Height and clearance in metres, even on a hillside. Break up the
// rain line with the low-frequency runoff or the existing elm pigment.
export function courtResponse(wood,y,clearance,address,grain){
  const mottling=grain.clamp(-1,1)
  const under=smoothstep(.06,1.55,clearance.add(mottling.mul(.14))).oneMinus()
  const base=smoothstep(.22,1.27,y.add(mottling.mul(.18))).oneMinus()
  const drift=address.mul(wood?.135:.19).add(wood?.014:.032)
  const gain=drift.sub(under.mul(wood?.105:.172)).sub(base.mul(wood?.145:.045))
  return [gain,base]
}

export function courtPatina(frame,tint,grain){
  if(!frame)return tint
  const wood=frame.source.name===elm
  const v=facadeData(frame.spans,wood)
  const [gain,foot]=courtResponse(wood,v.x,v.y,v.z,grain)
  // Damp grey fibres lose a little red near the plinth. Preserve existing
  // AO, normal relief, wet roughness and all lighting and seasonal terms.
  const lift=wood?vec3(-.051,.012,.079).mul(foot).add(gain):gain
  return tint.mul(lift.mul(v.w).add(1))
}
