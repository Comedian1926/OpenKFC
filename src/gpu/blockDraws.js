import {BufferAttribute,BufferGeometry,Matrix4,Mesh,Object3D,StaticDrawUsage} from 'three/webgpu'
import {sharedSurfaces} from './sharedDraw.js'
import {viewSelections} from '../capital/passBounds.js'

const identity=new Matrix4()
const districts=new Set(['汴京','细部','市集','里坊'])
const plain=Object3D.prototype

// Only immutable, world-space meshes from the baked core. Never retain
// vertex data from the evictable residential/ward pages or an animated prop.
function layout(o){
  const g=o.geometry,m=o.material
  if(!o.isMesh||o.isInstancedMesh||o.isBatchedMesh||o.isSkinnedMesh||o.morphTargetInfluences||
     o.matrixAutoUpdate||!o.matrix.equals(identity)||o.count!==1||!sharedSurfaces.has(m)||
     m.transparent||m.wireframe||m.positionNode||!m.depthWrite||!m.depthTest||m.polygonOffset||
     g.indirect||!g.index||g.isInstancedBufferGeometry||g.index.count%3||g.drawRange.start||
     g.drawRange.count!==Infinity||g.attributes.position.count>12000||
     !viewSelections.has(o)&&(o.onBeforeRender!==plain.onBeforeRender||o.onAfterRender!==plain.onAfterRender))return
  const keys=Object.keys(g.attributes).sort()
  if(keys.some(k=>{
    const a=g.attributes[k]
    return !['position','normal','uv','color','kilnOffset'].includes(k)||!a.isBufferAttribute||
      a.isInstancedBufferAttribute||a.isInterleavedBufferAttribute||a.usage!==StaticDrawUsage||
      a.count!==g.attributes.position.count
  }))return
  if(!g.boundingSphere)g.computeBoundingSphere()
  const {x,z}=g.boundingSphere.center
  const cell=n=>Math.floor((n+96)/192)
  return [cell(x),cell(z),m.id,o.receiveShadow,o.renderOrder,o.layers.mask,
    ...keys.map(k=>{
      const a=g.attributes[k]
      return [k,a.array.constructor.name,a.itemSize,a.normalized,a.gpuType,!!a.isFloat16BufferAttribute].join(':')
    })].join('/')
}

function assemble(parts){
  const first=parts[0],g=new BufferGeometry()
  let n=0,length=0
  for(const part of parts){
    part.offset=n
    n+=part.geometry.attributes.position.count
    length+=part.geometry.index.count
  }
  for(const [key,src] of Object.entries(first.geometry.attributes)){
    const array=new src.array.constructor(n*src.itemSize)
    for(const p of parts)array.set(p.geometry.attributes[key].array,p.offset*src.itemSize)
    const a=new src.constructor(array,src.itemSize,src.normalized)
    a.gpuType=src.gpuType
    g.setAttribute(key,a)
  }
  g.setIndex(new BufferAttribute(n<65535?new Uint16Array(length):new Uint32Array(length),1))
  const mesh=new Mesh(g,first.material)
  mesh.receiveShadow=first.receiveShadow
  mesh.frustumCulled=mesh.matrixAutoUpdate=false
  return {object:mesh,geometry:g,material:first.material,group:null,clippingContext:null}
}

// Build only the list of visible indices. Keep the camera-specific trim
// and back-face selection on the originals, including their restore hooks.
// The depth pass and collision system never see the merged proxy.
export function blockDraws(scene,renderer,camera,prefix,preserveOrder=false){
  const batches=new WeakMap(),active=[],output=[]
  const stats={saved:0,uploads:0,groups:0,bytes:0}
  for(const parent of scene.children){
    if(!districts.has(parent.name))continue
    const sets=new Map()
    for(const mesh of parent.children){
      const key=layout(mesh)
      if(!key)continue
      let group=sets.get(key)
      if(!group){group=[];sets.set(key,group)}
      group.push({mesh,geometry:mesh.geometry,index:mesh.geometry.index,material:mesh.material,
        receiveShadow:mesh.receiveShadow,order:mesh.renderOrder})
    }
    for(const parts of sets.values()){
      if(parts.length<2)continue
      const batch={parts,used:[],last:[],item:null,runs:[],size:0}
      for(const part of parts){
        part.batch=batch
        part.attrs=Object.entries(part.geometry.attributes).map(([k,a])=>({k,a,version:a.version}))
        batches.set(part.mesh,part)
      }
    }
  }
  function build(b){
    const {used,last}=b
    if(!b.item){
      b.item=assemble(b.parts)
      const g=b.item.geometry
      stats.bytes+=g.index.array.byteLength
      for(const a of Object.values(g.attributes))stats.bytes+=a.array.byteLength
      stats.groups++
    }
    let dirty=used.length!==last.length
    for(let i=0;i<used.length;i++){
      const p=used[i]
      if(p!==last[i]||p.src!==p.prev||p.src.version!==p.version||p.start!==p.oldStart||p.count!==p.oldCount)dirty=true
    }
    if(!dirty)return
    const {geometry:g}=b.item,dst=g.index.array
    let n=0
    for(let i=0;i<used.length;i++){
      const p=used[i],src=p.src.array
      for(let j=p.start,end=j+p.count;j<end;j++)dst[n++]=src[j]+p.offset
      p.prev=p.src;p.version=p.src.version;p.oldStart=p.start;p.oldCount=p.count
      last[i]=p
    }
    last.length=used.length
    g.setDrawRange(0,n)
    g.index.clearUpdateRanges()
    g.index.addUpdateRange(0,n)
    g.index.needsUpdate=true
    stats.uploads++
  }
  // Every contiguous run has its own draw range, but all runs share
  // the same packed attributes and one index upload. Never reorder a
  // pair across another draw, even if their material IDs are identical.
  function publish(b){
    build(b)
    let offset=0
    for(let i=0;i<b.size;i++){
      const run=b.runs[i]
      if(!run.item){
        if(!i)run.item=b.item
        else{
          const source=b.item.geometry,g=new BufferGeometry()
          for(const [key,attr] of Object.entries(source.attributes))g.setAttribute(key,attr)
          g.setIndex(source.index)
          const mesh=new Mesh(g,b.item.material)
          mesh.receiveShadow=b.item.object.receiveShadow
          mesh.frustumCulled=mesh.matrixAutoUpdate=false
          run.item={...b.item,object:mesh,geometry:g}
        }
      }
      run.item.geometry.setDrawRange(offset,run.count)
      run.item.clippingContext=run.clip
      output[run.slot]=run.item
      offset+=run.count
    }
  }
  function changed(p,g){
    for(const {k,a,version} of p.attrs)if(g.attributes[k]!==a||a.version!==version)return true
    return false
  }
  function select(list){
    stats.saved=stats.uploads=0
    for(const b of active)b.used.length=b.size=0
    output.length=active.length=0
    for(let i=0;i<list.length;i++){
      const item=list[i]
      const {object:o,geometry:g,material:m}=item
      const p=batches.get(o)
      if(!p||p.geometry!==g||g.index!==p.index||item.group||m!==o.material||m!==p.material||
        o.receiveShadow!==p.receiveShadow||o.renderOrder!==p.order||o.count!==1||
        m.transparent||m.wireframe||m.positionNode||!m.depthWrite||!m.depthTest||m.polygonOffset||
        !o.matrixWorld.equals(identity)||changed(p,g)){
        output.push(item)
        continue
      }
      const b=p.batch
      const run=b.runs[b.size-1]
      const adjacent=run&&run.clip===item.clippingContext&&(!preserveOrder||run.slot===output.length-1)
      // Leave isolated draws on their existing fast path.
      if(!adjacent&&preserveOrder&&batches.get(list[i+1]?.object)?.batch!==b){
        output.push(item)
        continue
      }
      if(!prefix(o,camera,g,m))continue
      if(viewSelections.has(o))o.onBeforeRender(renderer,scene,camera,g,m,null)
      try{
        const {start,count}=g.drawRange
        p.src=g.index;p.start=start;p.count=Math.min(count,g.index.count-start)
        if(p.count<=0)continue
        if(!adjacent){
          if(!b.size)active.push(b)
          const next=b.runs[b.size]??={item:null}
          b.size++
          next.slot=output.length
          next.clip=item.clippingContext
          next.count=0
          output.push(null)
        }else stats.saved++
        b.runs[b.size-1].count+=p.count
        b.used.push(p)
      }finally{if(viewSelections.has(o))o.onAfterRender(renderer,scene,camera,g,m,null)}
    }
    for(const b of active)publish(b)
    return output
  }
  return {select,stats}
}
