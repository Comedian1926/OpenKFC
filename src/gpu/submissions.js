import {shopWindow,framedWindow,behindShopWall} from './shopWindow.js'
import {glslClothDepths} from '../windCloth.js'
import {streetOcclusion} from './occlusion.js'
import {prepareSphere} from './staticSphere.js'
import {districtView} from './districtView.js'
import {blockDraws} from './blockDraws.js'
import {sharedSurfaces,canopySurfaces} from './sharedDraw.js'
import {Box3,InstancedMesh,DoubleSide,Frustum,Matrix4,MeshBasicNodeMaterial,PCFShadowMap,WebGPURenderer,InstancedBufferAttribute,InstancedBufferGeometry,InstancedInterleavedBuffer,InterleavedBufferAttribute,Mesh,Object3D,StaticDrawUsage,DynamicDrawUsage} from 'three/webgpu'
import {attribute,mat4,vec4,varyingProperty,Fn,normalLocal,transformNormal,positionLocal,materialColor,vertexColor} from 'three/tsl'
import {streamedRigid,wardMatrices} from '../capital/instanceRoom.js'
import {riverWindows} from './riverWindow.js'
import {classifyIndexPass} from '../capital/viewIndex.js'
import {viewSelections} from '../capital/passBounds.js'

// Three's standard InstancedMesh path binds the instance data to each node
// builder. Expose rigid city transforms as named geometry attributes
// instead. Separate batches can then reuse one TSL graph without sharing data.
const columns=['basisX','basisY','basisZ','originW']
const matrix=mat4(...columns.map(name=>attribute(name,'vec4')))
const place=Fn(()=>{
  normalLocal.assign(transformNormal(normalLocal,matrix))
  return matrix.mul(vec4(positionLocal,1)).xyz
})()

// Only register displacements authored for the transformed position.
// Masked shadows keep their native instance path and the original node.
const afterInstance=new WeakMap(),paintedWind=new WeakMap()
export const fabricBounds=new WeakMap()
export function canopyWind(node){
  afterInstance.set(node,Fn(()=>{
    positionLocal.assign(matrix.mul(positionLocal).xyz)
    normalLocal.assign(transformNormal(normalLocal,matrix))
    return node
  })())
  paintedWind.set(node,Fn(()=>{
    positionLocal.assign(matrix.mul(positionLocal).xyz)
    normalLocal.assign(transformNormal(normalLocal,matrix))
    wardColor.assign(wardTint)
    return node
  })())
  return node
}

// Reproduce NodeMaterial.setupDiffuseColor in its original multiplication
// order. The attribute binds the current ward's array, not the first ward
// seen by the node builder. VertexColorNode returns white on unpainted parts.
const wardTint=attribute('wardTint','vec3')
// Preserve r185's instance assignment order and colour interpolation
// while reading the current object's buffers by attribute name.
const wardColor=varyingProperty('vec3','vInstanceColor')
const paintedPosition=Fn(()=>{
  positionLocal.assign(matrix.mul(positionLocal).xyz)
  normalLocal.assign(transformNormal(normalLocal,matrix))
  wardColor.assign(wardTint)
  return positionLocal
})()
function tintSurface(mat,tint=wardTint){
  const base=mat.colorNode?vec4(mat.colorNode):materialColor
  mat.colorNode=tint.mul(mat.vertexColors?base.mul(vertexColor()):base)
  mat.vertexColors=false
}

function dirtyPrefix(buffer,size){
  buffer.clearUpdateRanges()
  if(size)buffer.addUpdateRange(0,size)
  buffer.needsUpdate=true
}

export function rigidDraws(library,renderer){
  const streams=new WeakMap()
  const copies=new WeakMap(),plain=new WeakMap(),painted=new WeakMap()
  function get(mesh,depthOnly=false){
    if(!mesh.isInstancedMesh)return
    const dynamic=mesh.instanceMatrix.usage===DynamicDrawUsage&&streamedRigid.has(mesh)
    if(!dynamic&&(mesh.instanceMatrix.usage!==StaticDrawUsage||mesh.matrixAutoUpdate))return
    const tint=mesh.instanceColor
    if(tint&&(!dynamic||tint.usage!==DynamicDrawUsage||tint.itemSize!==3||tint.normalized||
       !(tint.array instanceof Float32Array)||tint.meshPerAttribute!==1||tint.count!==mesh.instanceMatrix.count))return
    if(mesh.morphTargetInfluences||mesh.isSkinnedMesh||mesh.userData.skylineBatch||
       mesh.onBeforeRender!==Object3D.prototype.onBeforeRender||mesh.onAfterRender!==Object3D.prototype.onAfterRender)return
    const src=mesh.material,original=mesh.geometry
    const facade=tint&&renderer?.cityOptions?.wardTints&&src.isMeshStandardNodeMaterial&&
      (src.name==='木作·石灰'||src.name==='木作·榆木')
    // Ordinary, untinted ward plaster can use the existing rigid columns.
    // Keep shadow-only, mapped displacement and animated variants native.
    const plaster=dynamic&&!tint&&!depthOnly&&renderer?.cityOptions?.wardTints&&
      src.isMeshStandardNodeMaterial&&src.name==='木作·石灰'&&!src.positionNode&&
      !src.transparent&&!src.alphaTest
    if(dynamic&&src.name==='木作·石灰'&&!facade&&!plaster&&!(tint&&depthOnly))return
    // Keep bark on its native shader. Its mapped relief changes on
    // the proxy path even when the ground bounce is restored.
    const tree=tint&&renderer?.cityOptions?.treeTints&&src.isMeshLambertNodeMaterial&&
      src.name==='枝叶·冠层'&&paintedWind.has(src.positionNode)
    if(tint&&!tree&&(src.positionNode||!facade&&!depthOnly&&(src.isMeshLambertNodeMaterial||src.name==='木作·榆木')))return
    // The repacked contact decals rely on the native path at grazing
    // angles. Keep their depth bias and instance bindings unchanged.
    const basic=!dynamic&&library&&!src.isNodeMaterial&&src.type==='MeshBasicMaterial'&&src.isMeshBasicMaterial
    if(!(src.isNodeMaterial||basic)||(src.positionNode&&!afterInstance.has(src.positionNode))||src.vertexNode||src.displacementMap||
       !original.attributes.normal||original.isInstancedBufferGeometry)return
    const matrices=dynamic?wardMatrices(mesh):mesh.instanceMatrix
    let stream=dynamic&&streams.get(matrices)
    if(stream&&stream.version!==matrices.version){
      dirtyPrefix(stream.data,mesh.count*16)
      stream.version=matrices.version
    }
    let proxy=copies.get(mesh)
    if(proxy&&proxy.source===original&&proxy.matrices===matrices&&proxy.surface===src&&
       proxy.wind===src.positionNode&&proxy.tint===tint){
      if(tint&&proxy.tintRevision!==tint.version){
        dirtyPrefix(proxy.geometry.attributes.wardTint,mesh.count*3)
        proxy.tintRevision=tint.version
      }
      proxy.geometry.instanceCount=mesh.count
      proxy.geometry.index=original.index
      if(basic)proxy.material.opacity=src.opacity
      if(src.emissiveIntensity!==undefined)proxy.material.emissiveIntensity=src.emissiveIntensity
      return proxy
    }
    proxy?.release?.()
    if(dynamic)stream=streams.get(matrices)
    const geo=new InstancedBufferGeometry()
    geo.index=original.index
    geo.drawRange=original.drawRange
    geo.attributes={...original.attributes}
    geo.instanceCount=mesh.count
    const transforms=stream?.data??new InstancedInterleavedBuffer(matrices.array,16)
    if(dynamic){
      if(!stream){
        stream={data:transforms,version:matrices.version,users:0}
        streams.set(matrices,stream)
      }
      if(++stream.users>1)stream.shared=true
    }
    const inputs=stream?.inputs??columns.map((_,i)=>new InterleavedBufferAttribute(transforms,4,4*i))
    if(stream)stream.inputs=inputs
    columns.forEach((name,i)=>geo.setAttribute(name,inputs[i]))
    if(tint)geo.setAttribute('wardTint',new InstancedBufferAttribute(tint.array,3))
    const materials=tint?painted:plain
    let mat=materials.get(src)
    const position=facade||tree ? paintedWind.get(src.positionNode)??paintedPosition
      : afterInstance.get(src.positionNode)??place
    if(mat?.positionNode!==position){
      mat=basic?library.fromMaterial(src):src.clone()
      // NodeMaterial.copy in r185 skips the inherited _alphaTest field.
      // A leaf card must keep its cutout in both the view and reflection.
      if(src.positionNode||tint)mat.alphaTest=src.alphaTest
      mat.positionNode=position
      // r185's Lambert constructor does not declare emissiveNode, so
      // clone() silently loses the crown transmission term.
      if(tree&&src.emissiveNode)mat.emissiveNode=src.emissiveNode
      if(tint)tintSurface(mat,facade||tree?wardColor:wardTint)
      if(sharedSurfaces.has(src))sharedSurfaces.add(mat)
      if(canopySurfaces.has(src))canopySurfaces.add(mat)
      materials.set(src,mat)
    }
    if(basic)mat.opacity=src.opacity
    // A new shop can be the first user of an existing material after a
    // night-to-dawn teleport. Apply the new lamp level on that draw too.
    if(src.emissiveIntensity!==undefined)mat.emissiveIntensity=src.emissiveIntensity
    proxy=new Mesh(geo,mat)
    proxy.matrixWorld=mesh.matrixWorld
    proxy.receiveShadow=mesh.receiveShadow
    proxy.name=mesh.name
    proxy.source=original
    proxy.surface=src
    proxy.wind=src.positionNode
    proxy.tint=tint
    proxy.tintRevision=tint?.version
    proxy.matrices=matrices
    if(dynamic){
      // reserveInstances disposes a batch outside rendering before swapping
      // capacity. The replacement must receive fresh vertex bindings.
      const release=()=>{
        mesh.removeEventListener('dispose',release)
        if(copies.get(mesh)===proxy)copies.delete(mesh)
        // r185 disposes cached RenderObject inputs, even after an attribute
        // is detached from its geometry. Protect the four shared columns
        // for this synchronous disposal only. Other attributes retire now.
        const attrs=renderer?._attributes
        if(--stream.users){
          if(!attrs){geo.dispose();return}
          const remove=attrs.delete,own=Object.hasOwn(attrs,'delete')
          attrs.delete=function(a){
            if(!inputs.includes(a))return remove.call(this,a)
          }
          try{geo.dispose()}finally{
            if(own)attrs.delete=remove
            else delete attrs.delete
          }
        }else{
          streams.delete(matrices)
          geo.dispose()
          // The last proxy may have been culled before its first draw.
          if(stream.shared&&attrs)for(const input of inputs)attrs.delete(input)
        }
      }
      proxy.release=release
      mesh.addEventListener('dispose',release)
    }
    copies.set(mesh,proxy)
    return proxy
  }
  return get
}

// Only the city converter opts in. User-authored colour nodes can discard a
// fragment even when alphaTest is zero, so a generic opaque test is unsafe.
export const solidCasters=new WeakSet()

export function solidDepth(){
  const templates=new Map(),moving=new WeakMap()
  return (mesh,material,instanced)=>{
    if(!solidCasters.has(material)||!material.allowOverride||material.transparent||
      material.alphaTest||material.alphaMap||material.alphaHash||material.alphaToCoverage||
      material.alphaTestNode||material.opacityNode||material.maskNode||material.maskShadowNode||
      material.castShadowNode||material.castShadowPositionNode||material.depthNode||
      (material.positionNode&&!afterInstance.has(material.positionNode))||material.vertexNode||material.displacementMap||material.transmission||
      material.transmissionNode||material.backdropNode||material.fragmentNode||
      mesh.isSkinnedMesh||mesh.isBatchedMesh||mesh.morphTargetInfluences||
      (mesh.customDepthMaterial&&!glslClothDepths.has(mesh.customDepthMaterial))||
      (mesh.isInstancedMesh&&!instanced))return
    // ShadowNode still selects the face winding and owns the depth target.
    // Do not attach albedo maps or colour nodes to a depth-only PCF pass.
    const key=(material.shadowSide??-1)*8+material.side*2+Number(instanced)
    // The eye and depth pass must bend the same vertices. Only share
    // registered deformations, with a distinct template for each graph.
    const motion=material.positionNode
    let variants=templates
    if(motion){
      variants=moving.get(motion)
      if(!variants){variants=new Map();moving.set(motion,variants)}
    }
    let depth=variants.get(key)
    if(!depth){
      depth=new MeshBasicNodeMaterial()
      depth.side=material.side
      depth.shadowSide=material.shadowSide
      if(motion)depth.positionNode=instanced?afterInstance.get(motion):motion
      else if(instanced)depth.positionNode=place
      variants.set(key,depth)
    }
    return depth
  }
}

// ShadowNode installs its own render-object callback, then calls the public
// renderObject method between the original object's two shadow hooks. Share
// rigid instance data here too, without modifying renderer internals.
export class CityRenderer extends WebGPURenderer{
  rigidDraw=rigidDraws(this.library,this)
  depthFor=solidDepth()
  shadowStats={solid:0,rigid:0}
  projectStandard=(o,c,order,list,clip)=>super._projectObject(o,c,order,list,clip)
  _projectObject(object,camera,order,list,clip){
    if(object.isScene||object.isGroup){
      const main=this.sharedDraws
      const view=main?.camera===camera?main.districts:
        this.cityOptions?.reflectionReuse&&main?.reflection?.districts
      if(view&&camera===view.camera&&list.scene===view.scene&&!camera.isArrayCamera&&this.sortObjects){
        if(object===view.scene)view.begin()
        else if(view.project(object,order,list,clip,this.projectStandard))return
      }
    }
    super._projectObject(object,camera,order,list,clip)
  }
  _renderObjects(list,camera,scene,lights,id=null){
    const main=this.sharedDraws
    const shared=main?.camera===camera?main:this.cityOptions?.reflectionReuse&&main?.reflection
    if(!shared||shared.camera!==camera||scene.overrideMaterial||this._currentRenderBundle!==null||
      this._handleObjectFunction!==this._renderObjectDirect||id!==null||list[0]?.material.transparent)
      return super._renderObjects(list,camera,scene,lights,id)
    classifyIndexPass(this,camera,list.length,shared!==main)
    if(shared.bank){
      shared.bank.capture(list,lights)
      const footprint=riverWindows.get(camera)
      if(this.cityOptions.seedRiver&&footprint&&!footprint.full&&!footprint.active.length)
        shared.bank.seed(list)
    }
    shared.prepareBank?.(list)
    if(shared.warm&&list.length){
      warmTurn(this,shared.warm,scene,camera,lights,list[0].clippingContext)
      shared.warm=null
    }
    if(shared.arrival&&list.length)shared.arrival(this,scene,camera,lights,list[0].clippingContext)
    const {occlusion,blocks,bundles}=shared
    occlusion?.begin(list)
    try{
      if(blocks)list=blocks.select(list)
      const recording=bundles?.begin(this._currentRenderContext)
      try{return super._renderObjects(list,camera,scene,lights,id)}
      finally{if(recording)bundles.end()}
    }finally{occlusion?.end()}
  }
  _renderObjectDirect(object,material,scene,camera,lights,group,clipping,id){
    const main=this.sharedDraws
    const shared=main?.camera===camera?main:main?.reflection
    if(shared&&shared.camera===camera&&!scene.overrideMaterial&&!group&&this._currentRenderBundle===null&&
       shared.draw(object,material,scene,lights,clipping,id))return
    return super._renderObjectDirect(object,material,scene,camera,lights,group,clipping,id)
  }
  renderObject(object,scene,camera,geometry,material,group,lights,clipping,id){
    if(scene.overrideMaterial?.isShadowPassMaterial&&camera.isOrthographicCamera&&
      !group&&material===object.material&&this.shadowMap.type===PCFShadowMap&&
      !this.shadowMap.transmitted&&solidCasters.has(material)){
      const proxy=this.rigidDraw(object,true)
      const depth=this.depthFor(object,material,!!proxy)
      if(depth){
        this.shadowStats.solid++
        if(proxy){
          this.shadowStats.rigid++
          object=proxy
          geometry=proxy.geometry
        }
        material=depth
      }
    }
    return super.renderObject(object,scene,camera,geometry,material,group,lights,clipping,id)
  }
}

// Three admits a batch by one enclosing sphere. Test from the last address
// back to the first visible one. Clipping just the tail keeps instance IDs,
// tint, draw order and the existing GPU buffers unchanged.
function visiblePrefix(occlusion,native=false){
  const projection=new Matrix4(),view=new Matrix4(),clip=new Matrix4(),model=new Matrix4()
  const frustum=new Frustum(),box=new Box3(),identity=new Matrix4()
  const bounds=new WeakMap()
  let system,reversed,sourceWindow,framed
  return (o,c,g,m,proxy,opening)=>{
    const count=proxy?o.count:1
    const extent=m.positionNode&&fabricBounds.get(m.positionNode)
    // Skyline lists deliberately disable the shared cloud sphere. Each
    // individual roof still has a valid local box on the native path.
    if((!o.frustumCulled&&!(native&&o.userData.skylineBatch))||
      !c.isPerspectiveCamera||c.isArrayCamera||(m.positionNode&&!extent)||
      m.vertexNode||m.displacementMap||o.morphTargetInfluences||o.isSkinnedMesh||
      o.isBatchedMesh||g.isInstancedBufferGeometry||g.indirect||o.isInstancedMesh&&!proxy)return count
    if(!g.boundingBox){
      if(!proxy||!g.attributes.position)return count
      g.computeBoundingBox()
    }
    if(g.boundingBox.isEmpty())return count
    if(system!==c.coordinateSystem||reversed!==c.reversedDepth||
      !projection.equals(c.projectionMatrix)||!view.equals(c.matrixWorldInverse)){
      system=c.coordinateSystem
      reversed=c.reversedDepth
      projection.copy(c.projectionMatrix)
      view.copy(c.matrixWorldInverse)
      frustum.setFromProjectionMatrix(clip.multiplyMatrices(projection,view),system,reversed)
      sourceWindow=undefined
    }
    const current=!native&&!extent&&shopWindow(c)
    if(current&&current!==sourceWindow){
      sourceWindow=current
      framed=framedWindow(current,frustum)
    }
    const window=current&&framed
    const {min,max}=g.boundingBox
    const x=(min.x+max.x)*.5,y=(min.y+max.y)*.5,z=(min.z+max.z)*.5
    const dx=(max.x-min.x)*.5,dy=(max.y-min.y)*.5,dz=(max.z-min.z)*.5
    // Most packed street batches already store world-space transforms.
    // Read the live array each pass; repacking may replace it or its contents.
    const packed=proxy&&o.getMatrixAt===InstancedMesh.prototype.getMatrixAt&&o.matrixWorld.equals(identity)
    const e=packed?o.instanceMatrix.array:(proxy?model:o.matrixWorld).elements
    // Cache only the tail actually tested. The same affine bounds serve
    // the main eye and mirror, but neither visibility nor wind is shared.
    let cache
    if(packed&&count>=12){
      const attr=o.instanceMatrix
      cache=bounds.get(o)
      if(!cache||cache.data.length<count*6){
        cache={data:new Float64Array(count*6),blocks:[]}
        bounds.set(o,cache)
      }
      if(cache.attr!==attr||cache.array!==e||cache.version!==attr.version||
        cache.count!==count||cache.x!==x||cache.y!==y||cache.z!==z||
        cache.dx!==dx||cache.dy!==dy||cache.dz!==dz){
        Object.assign(cache,{attr,array:e,version:attr.version,count,x,y,z,dx,dy,dz,start:count,blockStart:count})
      }
    }
    for(let i=count-1;i>=0;i--){
      // A previous view may have scanned a long hidden tail. Build unions
      // lazily, only for whole groups of 16 already measured instances.
      // Retest each union against this pass, without any per-mesh index
      // selection or subdivision. A straddling union falls back to singles.
      if(cache&&(i&15)===15&&i-15>=cache.start){
        let block=cache.blocks[i>>4]
        if(i<cache.blockStart){
          if(!block)block=cache.blocks[i>>4]=new Box3()
          const a=cache.data
          block.makeEmpty()
          for(let k=(i-15)*6;k<=i*6;k+=6){
            box.min.set(a[k]-a[k+3],a[k+1]-a[k+4],a[k+2]-a[k+5])
            box.max.set(a[k]+a[k+3],a[k+1]+a[k+4],a[k+2]+a[k+5])
            block.union(box)
          }
          cache.blockStart=i-15
        }
        box.copy(block)
        if(extent)box.expandByScalar(extent())
        if(!frustum.intersectsBox(box)||opening?.missesBox(box)||occlusion?.rejects(c,o,m,box)){
          i-=15
          continue
        }
      }
      let px,py,pz,rx,ry,rz
      if(cache&&i>=cache.start){
        const a=cache.data,k=i*6
        px=a[k];py=a[k+1];pz=a[k+2];rx=a[k+3];ry=a[k+4];rz=a[k+5]
      }else{
        const j=packed?i*16:0
        if(proxy&&!packed){
          o.getMatrixAt(i,model)
          model.premultiply(o.matrixWorld)
        }
        // For affine transforms the world AABB half-extents are |M| * d.
        // This includes shear and negative scales, without eight corner transforms.
        px=e[j]*x+e[j+4]*y+e[j+8]*z+e[j+12]
        py=e[j+1]*x+e[j+5]*y+e[j+9]*z+e[j+13]
        pz=e[j+2]*x+e[j+6]*y+e[j+10]*z+e[j+14]
        rx=Math.abs(e[j])*dx+Math.abs(e[j+4])*dy+Math.abs(e[j+8])*dz+.05
        ry=Math.abs(e[j+1])*dx+Math.abs(e[j+5])*dy+Math.abs(e[j+9])*dz+.05
        rz=Math.abs(e[j+2])*dx+Math.abs(e[j+6])*dy+Math.abs(e[j+10])*dz+.05
        if(cache){
          const a=cache.data,k=i*6
          a[k]=px;a[k+1]=py;a[k+2]=pz;a[k+3]=rx;a[k+4]=ry;a[k+5]=rz
          cache.start=i
        }
      }
      box.min.set(px-rx,py-ry,pz-rz)
      box.max.set(px+rx,py+ry,pz+rz)
      if(extent)box.expandByScalar(extent())
      if(window&&behindShopWall(window,px,py,pz,rx,ry,rz))continue
      if(frustum.intersectsBox(box)&&!(proxy&&opening?.missesBox(box))&&!occlusion?.rejects(c,o,m,box,frustum))return i+1
    }
    return 0
  }
}

// Keep scene traversal, LOD, light overrides and shadow hooks on the original
// object. Dispatch only after the camera has selected its own index interval.
export function citySubmissions(renderer,scene,view,shared=null){
  const rigidDraw=renderer.rigidDraw??rigidDraws(),ranges=new WeakMap()
  const stats={skipped:0,trimmed:0,shared:0,streamed:0,shadow:renderer.shadowStats}
  if(shared&&renderer.cityOptions?.districts){
    shared.districts=districtView(scene,shared.camera)
    stats.districts=shared.districts.stats
    // The mirrored projection is oblique and can skip frames. It must never
    // inherit main-view depth keys, block merges or street occluders.
    if(shared.reflection){
      shared.reflection.districts=districtView(scene,shared.reflection.camera)
      stats.reflectedDistricts=shared.reflection.districts.stats
    }
    if(renderer.cityOptions.occlusion){
      shared.occlusion=streetOcclusion(shared.camera)
      if(renderer.cityOptions.reflectionReuse)renderer.cityOptions.hidesWater=shared.occlusion.hidesWater
      stats.occlusion=shared.occlusion.stats
    }
  }
  const prefix=visiblePrefix(shared?.occlusion)
  // WebGL skyline and the original gate meshes retain native instancing.
  // Only frustum tests apply here. Do not import street occlusion state.
  const nativePrefix=visiblePrefix(null,true)
  if(shared&&renderer.cityOptions?.blocks){
    shared.blocks=blockDraws(scene,renderer,shared.camera,prefix,!!shared.reflection)
    stats.blocks=shared.blocks.stats
  }
  scene.traverse(mesh=>{
    if(shared?.districts&&mesh.isMesh&&!mesh.isSkinnedMesh&&!mesh.isBatchedMesh)prepareSphere(mesh.geometry)
    if(!viewSelections.has(mesh))return
    const select=mesh.onBeforeRender
    let prepared
    ranges.set(mesh,(r,s,c,g,m,group)=>{
      select.call(mesh,r,s,c,g,m,group)
      if(g.drawRange.count===0){
        mesh.onAfterRender(r,s,c,g,m,group)
        return false
      }
      prepared=c
      return true
    })
    mesh.onBeforeRender=function(r,s,c,g,m,group){
      if(prepared===c){prepared=null;return}
      select.call(this,r,s,c,g,m,group)
    }
  })
  function dispatch(o,s,c,g,m,group,lights,clipping,id){
    if(s===scene&&!scene.overrideMaterial&&!group){
      const opening=riverWindows.get(c)
      if(opening?.rejects(c,o))return
      const select=ranges.get(o)
      const proxy=rigidDraw(o)
      if(!proxy&&o.isInstancedMesh&&o.material===m&&
        (o.userData.skylineBatch||o.parent?.name==='两坊院门')&&
        o.onBeforeRender===Object3D.prototype.onBeforeRender&&o.onAfterRender===Object3D.prototype.onAfterRender&&
        !m.positionNode&&!m.vertexNode&&!m.geometryNode&&!m.displacementMap&&!o.morphTexture){
        const full=o.count
        const count=nativePrefix(o,c,g,m,true)
        stats.trimmed+=full-count
        if(!count){stats.skipped++;return}
        // Three r185 sizes instance buffers from attribute capacity, but
        // reads mesh.count for draw submission. Restore before another
        // camera, shadow pass or streaming update can observe this trim.
        o.count=count
        try{renderer.renderObject(o,s,c,g,m,group,lights,clipping,id)}
        finally{o.count=full}
        return
      }
      if(o.isMesh&&o.material===m&&(proxy||select||o.onBeforeRender===Object3D.prototype.onBeforeRender)){
        const count=prefix(o,c,g,m,proxy,opening)
        if(proxy)stats.trimmed+=o.count-count
        if(!count){stats.skipped++;return}
        if(proxy)proxy.geometry.instanceCount=count
      }
      if(select&&!select(renderer,s,c,g,m,group)){stats.skipped++;return}
      if(proxy){
        stats.shared++
        if(streamedRigid.has(o))stats.streamed++
        renderer.renderObject(proxy,s,c,proxy.geometry,proxy.material,group,lights,clipping,id)
        return
      }
    }
    renderer.renderObject(o,s,c,g,m,group,lights,clipping,id)
  }
  if(view){
    // SMAA saves and resets renderer state before it requests its inputs.
    // Install on the city pass itself so high quality gets the same path
    // as the direct view, without overriding the shadow or post passes.
    const update=view.updateBefore.bind(view)
    view.updateBefore=frame=>{
      const previous=renderer.getRenderObjectFunction()
      renderer.setRenderObjectFunction(dispatch)
      try{return update(frame)}
      finally{renderer.setRenderObjectFunction(previous)}
    }
  }else renderer.setRenderObjectFunction(dispatch)
  return stats
}

// Small canvas marks (contacts, silhouettes and signs) can trigger a queue
// wait if copied after the first shadow or reflection pass. Upload the
// visible ones before any draw, leaving large and off-camera maps lazy.
export function stageMarks(renderer,scene,camera){
  const textures=new Set()
  camera.updateMatrixWorld()
  const clip=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const view=new Frustum().setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
  const add=m=>{
    const t=m?.map
    if(t?.isCanvasTexture&&t.image?.width*t.image.height<=512*512)textures.add(t)
  }
  scene.traverseVisible(o=>{
    if(!o.isMesh||!camera.layers.test(o.layers))return
    if(!Array.isArray(o.material)&&!o.material?.map?.isCanvasTexture)return
    if(o.frustumCulled&&!view.intersectsObject(o))return
    if(Array.isArray(o.material))o.material.forEach(add)
    else add(o.material)
  })
  for(const t of textures)renderer.initTexture(t)
  return textures.size
}

// During the first draw only, admit a narrow band either side of the
// initial view. The real projection still clips every off-screen triangle.
// Warm static shops and signs only. Never touch actors or streaming cells.
export function prepareTurn(scene,camera){
  camera.updateMatrixWorld()
  const projection=camera.projectionMatrix.clone()
  const clip=new Matrix4().multiplyMatrices(projection,camera.matrixWorldInverse)
  const view=new Frustum().setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
  projection.elements[0]*=.5
  const wide=new Frustum().setFromProjectionMatrix(clip.multiplyMatrices(projection,camera.matrixWorldInverse),
    camera.coordinateSystem,camera.reversedDepth)
  const extra=[]
  for(const group of scene.children){
    if(!group.visible||!['汴京','里坊','细部','市集'].includes(group.name))continue
    for(const mesh of group.children){
      if(!mesh.visible||!mesh.isMesh||!mesh.frustumCulled||mesh.matrixAutoUpdate||
         !camera.layers.test(mesh.layers)||view.intersectsObject(mesh)||!wide.intersectsObject(mesh))continue
      extra.push(mesh)
    }
  }
  return extra
}

// Prebuild the turn fringe in the *actual* main-pass context. Unlike
// rendering a wider view, this cannot change depth or be rejected by
// per-mesh index trimming. Never touch an unseen streaming page.
function quayFinish(o){
  return /^(樊楼·|鱼灯·|匾额·贴金|木作·绢灯)/.test(o.material?.name)
}
export function turnCandidates(scene,camera,allSides=false){
  const left=new Frustum(),right=new Frustum(),centre=new Frustum()
  const rotation=new Matrix4(),view=new Matrix4(),clip=new Matrix4()
  function aim(angle,planes){
    view.copy(camera.matrixWorld).setPosition(0,0,0)
    view.premultiply(rotation.makeRotationY(angle)).copyPosition(camera.matrixWorld).invert()
    planes.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,view),
      camera.coordinateSystem,camera.reversedDepth)
  }
  camera.updateMatrixWorld()
  aim(0,centre);aim(-.4,left);aim(.4,right)
  const out=[]
  scene.traverseVisible(o=>{
    if(!o.isMesh||!o.frustumCulled||!camera.layers.test(o.layers)||o.isSkinnedMesh||
       o.isBatchedMesh||o.morphTargetInfluences||Array.isArray(o.material)||!o.geometry.attributes.position||
       !o.count||o.geometry.indirect||o.userData.skylineBatch)return
    if(allSides&&quayFinish(o)&&!centre.intersectsObject(o)){
      out.push(o)
      return
    }
    if(!['汴京','里坊','细部','市集','chinese-junk-ship'].includes(o.parent.name)&&
        !(o.isInstancedMesh&&streamedRigid.has(o)))return
    if(!centre.intersectsObject(o)&&(allSides||left.intersectsObject(o)||right.intersectsObject(o)))out.push(o)
  })
  return out
}

function warmTurn(renderer,objects,scene,camera,lights,clipping){
  const seen=new Set()
  for(const mesh of objects){
    const o=renderer.rigidDraw(mesh)??mesh,m=o.material
    if(o.isInstancedMesh||m.transparent&&m.side===DoubleSide||!m.visible)continue
    const key=[m.id,o.receiveShadow,...Object.entries(o.geometry.attributes).map(([k,a])=>
      [k,a.array.constructor.name,a.itemSize,a.normalized,!!a.isFloat16BufferAttribute].join(':'))].join('/')
    if(seen.has(key))continue
    seen.add(key)
    renderer._createObjectPipeline(o,m,scene,camera,lights,null,clipping,null)
  }
}

// Following a long jump, use stationary frames to prepare offscreen TSL
// graphs in the real main-pass context. No draws, GPU uploads or changes to
// visibility. Abandon references on movement or when the camera turns.
export function arrivalGraphs(bank){
  const previous=new Matrix4()
  let ready=false,queued=false,objects,index=0,reflected,passes=0,budget=0
  return (renderer,scene,camera,lights,clipping)=>{
    const pose=camera.matrixWorld
    if(!ready||!pose.equals(previous)){
      const a=pose.elements,b=previous.elements
      queued=ready&&Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14])>64
      ready=true
      previous.copy(pose)
      passes=bank?.stats.passes
      objects=reflected=null
      return
    }
    if(queued){
      queued=false
      objects=turnCandidates(scene,camera,true)
      // The first pan along the Bian exposes the painted upper storeys
      // and their reflection together. Prepare these before generic props.
      objects.sort((a,b)=>Number(quayFinish(b))-Number(quayFinish(a)))
      // The mirror has a different render context. Keep its builders
      // separate and only use an actual captured reflection target.
      if(bank&&bank.stats.passes>passes){
        reflected=objects.filter(o=>sharedSurfaces.has(o.material)&&
          (!o.isInstancedMesh||quayFinish(o)&&o.instanceMatrix.usage===StaticDrawUsage&&!o.matrixAutoUpdate))
          .map(object=>({object,material:object.material}))
        budget=48
      }
      index=0
      return
    }
    if(reflected){
      bank.step(reflected)
      if(--budget===0)reflected=null
    }
    if(!objects)return
    const stop=performance.now()+2
    const end=Math.min(index+24,objects.length)
    while(index<end){
      const mesh=objects[index++]
      if(!mesh.parent||!mesh.visible||!mesh.count||mesh.geometry.indirect)continue
      const o=renderer.rigidDraw(mesh)??mesh,m=o.material
      if(o.isInstancedMesh||!sharedSurfaces.has(m)||m.transparent||!m.visible)continue
      const ro=renderer._objects.get(o,m,scene,camera,lights,renderer._currentRenderContext,clipping,null)
      ro.getNodeBuilderState()
      if(performance.now()>=stop)break
    }
    if(index===objects.length)objects=null
  }
}

// Following a jump, the first turn can expose hundreds of meshes behind
// the camera. Prepare only representative graphs, never submit their draws.
export function approachGraphs(bank,geometry){
  let x,z,queue,index,reflected,tick
  return (renderer,scene,camera,lights,clipping)=>{
    const p=camera.matrixWorld.elements
    if(x===undefined||Math.hypot(p[12]-x,p[14]-z)>64){
      const first=x===undefined
      x=p[12];z=p[14]
      queue=reflected=null
      if(first&&!geometry)return
      geometry?.begin(camera)
      const seen=new Set()
      queue=[]
      scene.traverseVisible(o=>{
        if(!o.isMesh||!camera.layers.test(o.layers)||!o.count||!o.frustumCulled||
           o.isSkinnedMesh||o.isBatchedMesh||o.morphTargetInfluences||o.geometry.indirect||
           o.userData.skylineBatch||!o.geometry.attributes.position)return
        const m=o.material
        if(!m.visible||m.transparent||o.isInstancedMesh&&!streamedRigid.has(o))return
        geometry?.offer(o)
        if(first)return
        const key=m.id*4+2*Number(o.receiveShadow)+Number(!!o.isInstancedMesh)
        if(seen.has(key))return
        seen.add(key)
        queue.push({object:o,material:m})
      })
      index=tick=0
      if(first){queue=null;return}
      reflected=queue.slice()
      return
    }
    geometry?.step(renderer,scene,camera,lights,clipping)
    if(!queue)return
    if(++tick>480){queue=reflected=null;return}
    if(bank&&(tick%2===0||index===queue.length)){
      bank.step(reflected)
      return
    }
    const cache=renderer._nodes.nodeBuilderCache,stop=performance.now()+1
    while(index<queue.length&&performance.now()<stop){
      const {object:o,material:m}=queue[index++]
      if(!o.parent||!o.visible||!o.count||o.material!==m||!m.visible||o.geometry.indirect)continue
      const mesh=renderer.rigidDraw(o)??o
      if(mesh.isInstancedMesh)continue
      const ro=renderer._objects.get(mesh,mesh.material,scene,camera,lights,renderer._currentRenderContext,clipping,null)
      const size=cache.size
      ro.getNodeBuilderState()
      if(cache.size>size)break
    }
  }
}
