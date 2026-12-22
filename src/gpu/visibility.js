import {elevationHeight} from '../capital/facadeAtlas.js'
import {reserveInstances} from '../capital/instanceRoom.js'
import {IntType,Mesh,StorageBufferAttribute,IndirectStorageBufferAttribute,Matrix4,Frustum,Vector4} from 'three/webgpu'
import {Fn,If,uniform,storage,instanceIndex,atomicStore,atomicAdd,uint,vec4,varying,
  positionGeometry,normalGeometry,transformNormal,transformNormalToView,materialColor,
  attribute,uv,texture,vec2,smoothstep,fract,fwidth} from 'three/tsl'

// All skyline transforms are yaw + positive scale in world space. Store a
// conservative sphere around each piece, including the upturned ridge.
export function encodeBatch(mesh,id,start,matrices,tints,bounds){
  const g=mesh.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  const {center:c,radius}=g.boundingSphere
  const a=mesh.instanceMatrix.array,colors=mesh.instanceColor?.array
  matrices.set(a.subarray(0,mesh.count*16),16*start)
  for(let i=0;i<mesh.count;i++){
    const j=i*16,k=(start+i)*4
    for(let axis=0;axis<3;axis++){
      bounds[k+axis]=a[j+12+axis]+c.x*a[j+axis]+c.y*a[j+4+axis]+c.z*a[j+8+axis]
      tints[k+axis]=colors?.[3*i+axis]??1
    }
    bounds[k+3]=radius*Math.max(Math.hypot(a[j],a[j+2]),Math.abs(a[j+5]),Math.hypot(a[j+8],a[j+10]))+.3
    // The integral part indexes the indirect command. A six-bit fraction
    // keeps the address's wall atlas row on the same compacted instance.
    const type=g.attributes.houseType?.getX(i)??0
    tints[k+3]=id+type/64
  }
}

// The lower storeys share the mid-distance 128px facade atlas. Face id is
// encoded in UV.x. Compute the lookup per vertex, before interpolation,
// and clamp mip selection to the eight-pixel overscan around each panel.
function facadeColor(map,type){
  const face=uv().x.mul(.5).floor()
  const row=type.mul(.5).floor()
  const column=type.sub(row.mul(2)).mul(4).add(face)
  const size=vec2(1024,elevationHeight)
  const cell=vec2(column,row.negate().add(elevationHeight/128-1))
  const panel=vec2(uv().x.sub(face.mul(2)),uv().y)
  const st=varying(cell.mul(128).add(8).add(panel.mul(112)).div(size))
  const extent=fwidth(st).mul(size)
  const lod=extent.x.max(extent.y).max(1).log2().min(4)
  return texture(map,st).level(lod).rgb
}

function upperWindows(){
  // Every lantern storey in roofPlan fits one row of paired windows.
  const span=fwidth(uv()).mul(.5).clamp(.001,.35)
  const offset=uv().sub(.5).abs()
  const distance=vec2(offset.x.sub(.265).abs(),offset.y)
  const panes=smoothstep(vec2(.15,.21).sub(span),vec2(.15,.21).add(span),distance).oneMinus()
  const beam=smoothstep(span.y.negate().add(.36),span.y.add(.36),distance.y)
  return materialColor.rgb.mul(beam.max(panes.x.mul(panes.y)).mul(-.64).add(1))
}

export function skylineVisibility(renderer,scene,camera,mirror,low){
  const meshes=[]
  scene.traverse(o=>{if(o.userData.skylineBatch&&!o.castShadow&&o.geometry.index)meshes.push(o)})
  if(!meshes.length)return null
  // The original instance list serves WebGL 2, overflow and reflections.
  // NodeMaterial does not run the old onBeforeCompile GLSL hooks.
  for(const mesh of meshes){
    if(mesh.geometry.attributes.houseType&&mesh.material.map){
      // A byte-sized, unnormalized attribute still needs an integer input
      // pointer on WebGL 2 to match the unsigned shader declaration.
      mesh.geometry.attributes.houseType.gpuType=IntType
      mesh.material.colorNode=facadeColor(mesh.material.map,attribute('houseType','uint').toFloat())
    }else if(mesh.material.name==='远厢·梁窗'){
      mesh.material.colorNode=upperWindows()
    }
  }
  if(!renderer.backend.isWebGPUBackend)return null
  // The original, uncompressed instance lists are still used by the river.
  // Clone its camera before enabling the main-only layer.
  const reflected=mirror?.reflector.getVirtualCamera(camera)
  reflected?.layers.enable(4)
  reflected?.layers.disable(3)
  camera.layers.enable(3)
  const capacity=low?16384:32768,n=meshes.length
  // Three caches the reflected meshes' first vertex bindings. Keep matrix,
  // tint and house type storage stable when the camera rises over the city.
  for(const mesh of meshes){
    const room=mesh.geometry.attributes.houseType?capacity/2:capacity/4
    reserveInstances(mesh,room-mesh.count)
  }
  const matrices=new StorageBufferAttribute(capacity,16)
  const colors=new StorageBufferAttribute(capacity,4)
  const spheres=new StorageBufferAttribute(capacity,4)
  const bases=new StorageBufferAttribute(n,1,Uint32Array)
  const indices=new StorageBufferAttribute(capacity,1,Uint32Array)
  const commands=new IndirectStorageBufferAttribute(n*5,1)
  const input=storage(matrices,'mat4',capacity).toReadOnly()
  const tint=storage(colors,'vec4',capacity).toReadOnly()
  const bounds=storage(spheres,'vec4',capacity).toReadOnly()
  const base=storage(bases,'uint',n).toReadOnly()
  const args=storage(commands,'uint',n*5).toAtomic()
  const output=storage(indices,'uint',capacity)
  const visible=storage(indices,'uint',capacity).toReadOnly()
  const planes=Array.from({length:6},()=>uniform(new Vector4()))
  const reset=Fn(()=>{atomicStore(args.element(instanceIndex.mul(5).add(1)),uint(0))})().compute(n)
  const compact=Fn(()=>{
    const b=bounds.element(instanceIndex)
    const test=plane=>plane.dot(vec4(b.xyz,1)).greaterThanEqual(b.w.negate())
    If(planes.map(test).reduce((a,b)=>a.and(b)),()=>{
      const group=uint(tint.element(instanceIndex).w)
      const slot=atomicAdd(args.element(group.mul(5).add(1)),uint(1)).toVar()
      output.element(base.element(group).add(slot)).assign(instanceIndex)
    })
  })().compute(capacity)
  const entries=meshes.map((mesh,id)=>{
    const geo=mesh.geometry.clone()
    geo.deleteAttribute('houseType')
    geo.setIndirect(commands,id*20)
    commands.array[5*id]=geo.index.count
    const m=mesh.material.clone()
    const index=visible.element(base.element(uint(id)).add(instanceIndex))
    const matrix=input.element(index)
    m.positionNode=matrix.mul(vec4(positionGeometry,1)).xyz
    m.normalNode=varying(transformNormalToView(transformNormal(normalGeometry,matrix))).normalize()
    const color=tint.element(index)
    const pigment=mesh.geometry.attributes.houseType&&m.map?
      facadeColor(m.map,fract(color.w).mul(64)):mesh.material.colorNode??materialColor.rgb
    m.colorNode=pigment.mul(varying(color.rgb))
    const proxy=new Mesh(geo,m)
    proxy.name='视锥裁剪·'+mesh.name
    proxy.layers.set(3)
    proxy.frustumCulled=false
    proxy.visible=false
    mesh.parent.add(proxy)
    return {mesh,proxy,version:-1}
  })
  const frustum=new Frustum(),clip=new Matrix4(),previous=new Matrix4()
  let active=0,system,reversed
  return {
    get active(){return active},
    update(){
      const total=meshes.reduce((sum,o)=>sum+(o.visible?o.count:0),0)
      const enabled=total>0&&total<=capacity
      let changed=total!==active
      for(const e of entries){
        const {mesh,proxy}=e
        mesh.layers.set(enabled?4:1)
        if(!enabled)mesh.layers.enable(4)
        proxy.visible=enabled&&mesh.visible&&mesh.count>0
        changed||=e.visible!==mesh.visible||proxy.count!==mesh.count||e.version!==mesh.instanceMatrix.version||e.attribute!==mesh.instanceMatrix||
          e.tint!==mesh.instanceColor||e.tintVersion!==mesh.instanceColor?.version||
          e.types!==mesh.geometry.attributes.houseType||e.typeVersion!==mesh.geometry.attributes.houseType?.version
        proxy.count=mesh.count
      }
      active=enabled?total:0
      if(!enabled)return
      if(changed){
        let start=0
        entries.forEach((e,id)=>{
          const {mesh}=e
          bases.array[id]=start
          e.visible=mesh.visible
          e.tint=mesh.instanceColor
          e.types=mesh.geometry.attributes.houseType
          e.tintVersion=mesh.instanceColor?.version
          e.typeVersion=mesh.geometry.attributes.houseType?.version
          e.attribute=mesh.instanceMatrix
          e.version=e.attribute.version
          if(!mesh.visible)return
          encodeBatch(mesh,id,start,matrices.array,colors.array,spheres.array)
          start+=mesh.count
        })
        for(const buffer of [matrices,colors,spheres,bases]){
          buffer.clearUpdateRanges()
          buffer.addUpdateRange(0,buffer===bases?n:active*buffer.itemSize)
          buffer.needsUpdate=true
        }
      }
      camera.updateMatrixWorld()
      // The indirect commands and compacted instance IDs persist on the
      // device. Wind and lighting do not affect these rigid roof bounds.
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      if(!changed&&system===camera.coordinateSystem&&reversed===camera.reversedDepth&&previous.equals(clip))return
      system=camera.coordinateSystem
      reversed=camera.reversedDepth
      previous.copy(clip)
      frustum.setFromProjectionMatrix(clip,system,reversed)
      frustum.planes.forEach(({normal,constant},i)=>planes[i].value.set(normal.x,normal.y,normal.z,constant))
      compact.count=active
      renderer.compute([reset,compact])
    },
    // Only QA reads back counters, never the interactive loop.
    async inspect(){
      if(!active)return null
      const values=new Uint32Array(await renderer.getArrayBufferAsync(commands))
      let submitted=0,expected=0
      for(let i=0;i<n;i++)submitted+=values[5*i+1]
      for(let i=0;i<active;i++){
        const b=new Vector4().fromArray(spheres.array,i*4)
        if(frustum.planes.every(p=>p.normal.dot(b)+p.constant>=-b.w))expected++
      }
      return {active,submitted,expected}
    }
  }
}
