import {Box3,BufferAttribute,BufferGeometry,Float16BufferAttribute,Frustum,Matrix4,Mesh,Object3D,Sphere,Vector3} from 'three'
import {sunCoverage,sunDistance} from '../lighting/sunCoverage.js'
import {boundPasses,noteResident} from '../capital/passBounds.js'
import {decodeStream,streamBytes,inflatePage} from './buildingStreams.js'

// A page contains all opaque material draws in one residential cell. The
// bounds stay in the scene, so Three can choose a page independently for
// the sun, river reflection and main view before any vertex upload.
function bounds({box,sphere}){
  const g=new BufferGeometry()
  g.boundingBox=new Box3()
  g.boundingBox.min.fromArray(box)
  g.boundingBox.max.fromArray(box,3)
  g.boundingSphere=new Sphere()
  g.boundingSphere.center.fromArray(sphere)
  g.boundingSphere.radius=sphere[3]
  return g
}

export function vertex(array,type,size,count){
  if(type==='float')return new BufferAttribute(array,size)
  const Type=type==='snorm'?Int16Array:Uint16Array
  const values=new Type(array.buffer,array.byteOffset,size*count)
  if(type==='half'){
    const half=new Float16BufferAttribute([],size)
    half.array=values
    half.count=count
    return half
  }
  return new BufferAttribute(values,size,true)
}

export function residentialCells(data,start,pages,createWorker,limit=270,returnBudget=0,packed){
  const stats={total:pages.length,workers:0,sync:0,syncMs:0,staged:0,stagedBytes:0,stagedPeak:0,adopted:0,resident:0,bytes:0,peak:0,evicted:0,failures:0}
  const jobs=new Map(),loaders=new WeakMap()
  let worker,queue=[],sequence=0,closed=false,waiting
  const cells=pages.map(({id,parts})=>{
    const streams=parts.flatMap(p=>[...Object.values(p.attrs).map(a=>a[0]),p.index])
    const first=streams[0][2],last=streams.at(-1),end=last[2]+last[3]
    const page=packed?.get(first)
    if(packed&&page?.length!==end-first)throw Error('Missing district geometry')
    const bytes=streams.reduce((sum,info)=>{
      if(info[2]<first)throw Error('Invalid cell offset')
      return sum+Math.ceil(streamBytes(info,page?end:data.length-start)/4)*4
    },0)
    // Keep independent gzip records until a view requests this page.
    // Original archives retain only the selected Meshopt range.
    const source=page?.bytes??new Uint8Array(data.subarray(start+first,start+end))
    return {id,parts,streams,bytes,first,source,rawSize:page?.length,meshes:[],sphere:new Sphere(),ready:false}
  })
  if(packed){
    stats.deferredBytes=cells.reduce((n,c)=>n+c.rawSize,0)
    stats.bootBytes=data.length
  }
  function install(cell,arrays){
    if(cell.ready)return
    let j=0
    for(const [i,p] of cell.parts.entries()){
      const g=cell.meshes[i].geometry
      for(const [name,[,type,size]] of Object.entries(p.attrs))
        g.setAttribute(name,vertex(arrays[j++],type,size,p.count))
      p.relocate?.(g.attributes.position)
      const index=arrays[j++]
      g.setIndex(new BufferAttribute(p.selectIndices?p.selectIndices(index):index,1))
    }
    cell.ready=true
    for(const mesh of cell.meshes){
      const hook=loaders.get(mesh)
      if(hook)noteResident(mesh,hook)
    }
    stats.resident++
    stats.bytes+=cell.bytes
    stats.peak=Math.max(stats.peak,stats.bytes)
  }
  function discard(cell){
    if(!cell.staged)return
    cell.staged=null
    stats.staged--
    stats.stagedBytes-=cell.bytes
  }
  function adopt(cell){
    install(cell,cell.staged)
    discard(cell)
    stats.workers++
    stats.adopted++
  }
  function ensure(cell){
    if(cell.ready)return
    if(cell.staged)return adopt(cell)
    const start=performance.now()
    // The camera can jump anywhere without a loading screen. Fulfil a
    // missed deadline synchronously before Three sees an incomplete draw.
    const source=inflatePage(cell.source,cell.rawSize)
    install(cell,cell.streams.map(info=>decodeStream(source,-cell.first,info)))
    stats.syncMs+=performance.now()-start
    stats.sync++
  }
  function evict(cell){
    for(const mesh of cell.meshes)noteResident(mesh,null)
    if(cell.mounts){
      cell.meshes[0].geometry.dispose()
      const geometry=bounds(cell.parts[0])
      cell.section.geo=geometry
      for(const m of cell.meshes)m.geometry=geometry
    }else for(const [i,m] of cell.meshes.entries()){
      m.geometry.dispose()
      m.geometry=bounds(cell.parts[i])
    }
    cell.ready=false
    stats.resident--
    stats.bytes-=cell.bytes
    stats.evicted++
  }
  function bind(mesh,part,cell){
    boundPasses(mesh,part.index[1])
    const view=mesh.onBeforeRender,sun=mesh.onBeforeShadow
    mesh.onBeforeRender=function(...args){ensure(cell);view.apply(this,args)}
    if(view===Object3D.prototype.onBeforeRender)loaders.set(mesh,mesh.onBeforeRender)
    mesh.onBeforeShadow=function(...args){ensure(cell);sun.apply(this,args)}
  }
  // An identical fitted section may stand at many distant positions.
  // Share a single geometry and keep it until its last mount is out of range.
  function sharedSections(ids){
    const lookup=new Map()
    const sections=cells.map((c,i)=>{
      const geo=bounds(c.parts[0])
      c.mounts=[]
      lookup.set(geo,c)
      c.section={geo,width:pages[i].width}
      return c.section
    })
    const result=ids.map(i=>sections[i])
    result.attach=group=>{
      for(const mesh of group.children){
        const c=lookup.get(mesh.geometry)
        if(!c)continue
        c.meshes.push(mesh)
        c.mounts.push(mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrix))
        bind(mesh,c.parts[0],c)
      }
      lookup.clear()
    }
    return result
  }
  function nearest(c,position){
    if(!c.mounts)return c.sphere.distanceToPoint(position)
    let best=Infinity
    for(const sphere of c.mounts)best=Math.min(best,sphere.distanceToPoint(position))
    return best
  }
  function attach(root,materials){
    for(const cell of cells)for(const p of cell.parts){
      const mat=materials[p.slot],mesh=new Mesh(bounds(p),mat)
      mesh.matrix.fromArray(p.matrix)
      mesh.matrix.decompose(mesh.position,mesh.quaternion,mesh.scale)
      mesh.matrixAutoUpdate=false
      mesh.matrixWorldNeedsUpdate=true
      mesh.castShadow=!mat.transparent&&!mat.isMeshBasicMaterial&&!mat.userData.noShadow
      mesh.receiveShadow=!mat.transparent
      if(mat.userData.depthMaterial)mesh.customDepthMaterial=mat.userData.depthMaterial
      bind(mesh,p,cell)
      root.add(mesh)
      cell.meshes.push(mesh)
      cell.sphere.union(mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrix))
    }
  }
  function close(){
    closed=true
    waiting?.finish(false)
    for(const c of cells)discard(c)
    ahead=[]
    for(const {timer} of jobs.values())clearTimeout(timer)
    jobs.clear()
    worker?.terminate()
    worker=null
    queue=[]
  }
  function fail(){
    if(closed)return
    stats.failures++
    close()
  }
  function receive({data:{id,arrays,error}}){
    const job=jobs.get(id)
    if(!job)return
    const {cell,timer}=job
    clearTimeout(timer)
    jobs.delete(id)
    cell.pending=false
    if(error||arrays?.length!==cell.streams.length){fail();return}
    if(cell.wanted&&!cell.ready){
      install(cell,arrays)
      stats.workers++
    }else if(cell.reserve&&!cell.ready){
      cell.staged=arrays
      stats.staged++
      stats.stagedBytes+=cell.bytes
      stats.stagedPeak=Math.max(stats.stagedPeak,stats.stagedBytes)
    }
    if(waiting&&ahead.every(c=>c.ready||c.staged))waiting.finish(true)
    pump()
  }
  function pump(){
    if(closed||!createWorker||!queue.length)return
    try{
      if(!worker){
        worker=createWorker()
        worker.onmessage=receive
        worker.onerror=e=>{e.preventDefault();fail()}
        worker.onmessageerror=fail
      }
      // One worker, three transfers at most. Continue decoding while the
      // main thread is building other streets or compiling the first pass.
      while(jobs.size<3&&queue.length){
        const cell=queue.shift()
        if(cell.ready||cell.pending||cell.staged)continue
        const {streams,first,bytes,rawSize}=cell,buffer=cell.source.slice()
        cell.pending=true
        const id=++sequence
        jobs.set(id,{cell,timer:setTimeout(fail,30000)})
        worker.postMessage({id,streams,source:buffer,first,bytes,rawSize},[buffer.buffer])
      }
    }catch{fail()}
  }
  const clip=new Matrix4(),frustum=new Frustum(),expanded=new Sphere()
  const light=new Frustum(),eye=new Vector3(),up=new Vector3(0,1,0),center=new Vector3()
  const {left,right,top,bottom,near,far}=sunCoverage
  const projection=new Matrix4().makeOrthographic(left,right,top,bottom,near,far)
  function project(camera,sun,anchor=center){
    if(sun){
      eye.fromArray(sun).normalize().multiplyScalar(sunDistance).add(anchor)
      clip.identity().lookAt(eye,anchor,up).setPosition(eye).invert().premultiply(projection)
      light.setFromProjectionMatrix(clip)
    }
    camera.updateMatrixWorld()
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
  }
  const range=(camera,low)=>limit*(low?.83:1)*Math.min(1.5,Math.max(1,camera.zoom))+Math.max(0,camera.position.y-32)*3.38
  // Standby holds only decoded CPU buffers. No GPU allocation or change of
  // live bounds/collision when moving the pointer across the map.
  let ahead=[],previewing=false,landing=false
  function reserve(candidates,budget){
    for(const c of ahead)c.reserve=false
    ahead=[]
    for(const c of candidates.sort((a,b)=>a.rank-b.rank)){
      if(c.bytes>budget)continue
      budget-=c.bytes
      c.reserve=true
      ahead.push(c)
    }
    for(const c of cells)if(!c.reserve)discard(c)
  }
  function schedule(){
    queue=cells.filter(c=>c.wanted&&!c.ready&&!c.pending).sort((a,b)=>a.priority-b.priority)
    for(const c of ahead)if(!c.wanted&&!c.pending&&!c.staged&&!c.ready)queue.push(c)
    pump()
  }
  function preview(camera,low,sun,anchor,committed=false){
    waiting?.finish(false)
    if(closed||!createWorker)return
    previewing=!!camera
    landing=false
    const candidates=[]
    if(camera){
      project(camera,sun,anchor)
      const radius=range(camera,low)
      for(const c of cells){
        const d=nearest(c,camera.position)
        if((c.ready&&!committed)||d>radius+40)continue
        c.rank=d+(c.mounts||frustum.intersectsSphere(c.sphere)||sun&&light.intersectsSphere(c.sphere)?0:300)
        candidates.push(c)
      }
    }
    const budget=(low?48:64)*1048576
    // A selected destination may spend the district's normal return budget.
    // Hover still uses the smaller cap. Ready pages remain pinned during
    // preparation even when the old camera is outside their eviction radius.
    reserve(candidates,committed?Math.max(budget,returnBudget):budget)
    schedule()
  }
  // Continue drawing the current pose while the destination is decoded.
  // Backpressure is event driven, never a loop of microtasks or RAF waits.
  function prepare(camera,low,sun,anchor,timeout=1800){
    preview(camera,low,sun,anchor,true)
    if(closed||!createWorker)return Promise.resolve(false)
    if(ahead.every(c=>c.ready||c.staged))return Promise.resolve(true)
    return new Promise(resolve=>{
      const timer=setTimeout(()=>finish(false),timeout)
      function finish(ready){
        clearTimeout(timer)
        waiting=null
        resolve(ready)
      }
      waiting={finish}
    })
  }
  function arrive(){
    waiting?.finish(false)
    landing=previewing
    previewing=false
  }
  function update(camera,low,sun,anchor,warmTurns=false,now=performance.now()){
    project(camera,sun,anchor)
    const radius=range(camera,low),turns=[]
    let retained=0
    for(const c of cells){
      const distance=nearest(c,camera.position)
      // Do not evict a reflection or shadow caster just because the main
      // view turned away. Far beyond the original distance gate all passes
      // agree on invisibility, including the 14 m hysteresis band.
      // Leaving a large hall and immediately coming back should not upload
      // its buffers a second time. Count retained pages as resident. This
      // grace window changes neither draw selection nor the prefetch radius.
      if(c.ready&&distance>radius+108&&!(previewing&&c.reserve)){
        c.departed??=now
        if(now-c.departed<3000&&retained+c.bytes<=returnBudget)retained+=c.bytes
        else evict(c)
      }else c.departed=undefined
      expanded.copy(c.sphere)
      expanded.radius+=38
      const cast=c.mounts!=null||sun&&light.intersectsSphere(c.sphere)
      c.wanted=distance<radius+40&&(cast||distance<84||frustum.intersectsSphere(expanded))
      if(c.wanted&&c.staged)adopt(c)
      if(c.ready)continue
      if(!previewing&&!c.wanted&&distance<radius+40&&(warmTurns||c.reserve)){
        c.rank=distance
        turns.push(c)
      }
      if(!c.wanted||c.pending)continue
      c.priority=distance+(cast||frustum.intersectsSphere(c.sphere)?0:140)
    }
    if(returnBudget)stats.retainedBytes=retained
    if(!previewing){
      if(!closed&&createWorker)reserve(turns,(landing?(low?48:64):(low?24:32))*1048576)
      landing=false
    }
    schedule()
  }
  function checkpoint(){
    // Repeated boosted scheduler.yield continuations can outrank every
    // Worker message until scene assembly ends. Yield a normal task while
    // requests are outstanding, without waiting for a particular page.
    if(jobs.size)return new Promise(resolve=>setTimeout(resolve,0))
  }
  return {attach,sharedSections,update,preview,prepare,arrive,close,stats,checkpoint}
}

// Each district keeps its own transfer budget and eviction distances. The
// travel controller drives both with the same camera, sun and map preview.
export function combineCells(first,second){
  if(!first||!second)return first||second
  return {
    update(...args){first.update(...args);second.update(...args)},
    preview(...args){first.preview(...args);second.preview(...args)},
    async prepare(...args){
      return (await Promise.all([first.prepare(...args),second.prepare(...args)])).every(Boolean)
    },
    arrive(){first.arrive();second.arrive()},
    close(){first.close();second.close()},
    checkpoint(){return first.checkpoint()??second.checkpoint()}
  }
}
