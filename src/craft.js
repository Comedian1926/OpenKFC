import {SurfaceLoader} from './loading/surfaceLoader.js'
import {mergeRigid} from './capital/mergeRigid.js'
import {markMerged} from './capital/staticStreams.js'
import {bakeWind,bindCloth} from './windCloth.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const v = (x,y,z) => new T.Vector3(x,y,z)
export const rng = (seed) => () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296)
export const mat = (color, options) => new T.MeshLambertMaterial({color,...options})
export const place = (parent, child,x=0,y=0,z=0,angle=0) => {
  child.position.set(x,y,z)
  child.rotation.y+=angle
  parent.add(child)
  return child
}
const cube = new T.BoxGeometry()
const pole = new T.CylinderGeometry(1,1,1,9)
export function box(parent,m,x,y,z,w,h,d,angle=0) {
  const o=place(parent,new T.Mesh(cube,m),x,y,z,angle)
  o.scale.set(w,h,d)
  return o
}
const up=v(0,1,0)
export function beam(parent,m,a,b,r,rect=false) {
  const diff=b.clone().sub(a)
  const o=new T.Mesh(rect?cube:pole,m)
  o.position.lerpVectors(a,b,.5)
  o.scale.set(r,diff.length(),r)
  o.quaternion.setFromUnitVectors(up,diff.normalize())
  parent.add(o)
  return o
}
export function fabric(parent,m,nu,nv,vertex,weight,length) {
  const geo=new T.PlaneGeometry(1,1,nu,nv)
  const p=geo.attributes.position
  for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++)
    p.setXYZ(j*(nu+1)+i,...vertex(i/nu,j/nv))
  geo.computeVertexNormals()
  if(weight)bindCloth(geo,(u,v)=>weight(u,1-v),length)
  const obj = new T.Mesh(geo,m)
  parent.add(obj)
  return obj
}

export function paint(size,draw) {
  if(typeof document==='undefined')return new T.Texture()
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  draw(canvas.getContext('2d',{willReadFrequently:true}),size)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
}

export function surface(type) {
  const loader=new SurfaceLoader()
  const plank=type==='wood',road=type==='road'
  // The static URLs keep the production bundle limited to the active PBR maps.
  const paths=plank?[
    new URL('./surfaces/planks_brown_10-Diffuse.webp',import.meta.url),
    new URL('./surfaces/planks_brown_10-nor_gl.webp',import.meta.url),
    new URL('./surfaces/planks_brown_10-arm.webp',import.meta.url),
  ]:road?[
    new URL('./surfaces/bian-slate-Diffuse.webp',import.meta.url),
    new URL('./surfaces/bian-slate-nor_gl.webp',import.meta.url),
    new URL('./surfaces/bian-slate-arm.webp',import.meta.url),
  ]:[
    new URL('./surfaces/stone_floor-Diffuse.webp',import.meta.url),
    new URL('./surfaces/stone_floor-nor_gl.webp',import.meta.url),
    new URL('./surfaces/stone_floor-arm.webp',import.meta.url),
  ]
  const [map,normalMap,arm]=paths.map((url,i)=>{
    const texture=loader.load(url.href)
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.anisotropy=i===2?1:4
    return texture
  })
  map.colorSpace=T.SRGBColorSpace
  const amount=plank?.75:road?.91:1
  return new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(amount,amount),
    color:plank?0xdcbba0:road?0xcccccc:0xbfc5c8,aoMap:arm,aoMapIntensity:.83,
    roughnessMap:arm,roughness:plank?.81:road?.94:.92})
}

export function slab(parent,material,x,y,z,w,h,d,repeat=4) {
  const geo=new T.BoxGeometry(w,h,d)
  const {position:p,normal:n,uv}=geo.attributes
  for(let i=0;i<p.count;i++){
    const side=Math.abs(n.getX(i))>.5
    uv.setXY(i,(side?p.getZ(i)+z:p.getX(i)+x)/repeat,
      (Math.abs(n.getY(i))>.5?p.getZ(i)+z:p.getY(i)+y)/repeat)
  }
  return place(parent,new T.Mesh(geo,material),x,y,z)
}

export function shadeTexture(hex='#100c08'){
  return paint(128,(ctx,n)=>{
    const g=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
    g.addColorStop(0,hex);g.addColorStop(.52,hex+'aa');g.addColorStop(1,hex+'00')
    ctx.fillStyle=g;ctx.fillRect(0,0,n,n)
  })
}

// Collapse static pieces locally. Shared prototypes use instancing, unique timber
// assemblies keep their baked vertex colours, UVs and independent cell bounds.
export function bake(root,cellSize=54,archive){
  const baked=new T.Group()
  const parts=new Map()
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!o.isMesh)return
    // A premerged draw occupies the original first contributor's slot.
    // Preserve traversal order, including transparent and coplanar surfaces.
    if(archive?.merged?.has(o)){parts.set(o,o);return}
    if(o.isInstancedMesh||Array.isArray(o.material)){
      const c=o.clone(false)
      o.matrixWorld.decompose(c.position,c.quaternion,c.scale)
      baked.add(c)
      return
    }
    const g=o.geometry,m=o.material, a=o.matrixWorld.elements
    const cell=o.userData.ownBatch?'mesh'+o.id:
      o.userData.sharedCell??o.userData.bridgeCell??(Math.floor(a[12]/cellSize)+','+Math.floor(a[14]/cellSize))
    const id=[cell,m.id,!!g.index,...Object.keys(g.attributes).sort()].join(':')
    if(!parts.has(id)) parts.set(id,new Map())
    const set=parts.get(id)
    if(!set.has(g))set.set(g,[])
    set.get(g).push(o)
  })
  function add(o){
    const m=o.material
    o.castShadow=!m.transparent && !m.isMeshBasicMaterial && !m.userData.noShadow
    o.receiveShadow=!m.transparent
    if(m.userData.depthMaterial) o.customDepthMaterial=m.userData.depthMaterial
    if(o.matrixAutoUpdate)o.updateMatrix()
    o.matrixAutoUpdate=false
    baked.add(o)
  }
  for(const sets of parts.values()){
    if(sets.isMesh){
      baked.add(sets)
      // Traversal cached the temporary palace frame's transform. Before
      // computing the visibility box, evaluate the final world-space draw.
      sets.matrixWorldNeedsUpdate=true
      continue
    }
    const merges=[]
    let m
    for(const [g,meshes] of sets){
      m=meshes[0].material
      // Large reusable room parts can pay for an instance draw with
      // just two neighbours. All regular grid cells keep their old cutoff.
      if(meshes.length>=(meshes[0].userData.sharedCell?2:4)){
        const inst=new T.InstancedMesh(g,m,meshes.length)
        meshes.forEach((o,i)=>inst.setMatrixAt(i,o.matrixWorld))
        inst.computeBoundingSphere()
        add(inst)
      }else merges.push(...meshes)
    }
    if(merges.length===1){
      const obj=new T.Mesh(merges[0].geometry,m)
      merges[0].matrixWorld.decompose(obj.position,obj.quaternion,obj.scale)
      // A sloped rampart has a vertical shear that TRS cannot represent.
      if(merges[0].userData.ownBatch&&!merges[0].matrixAutoUpdate){
        obj.matrix.copy(merges[0].matrixWorld)
        obj.matrixWorldNeedsUpdate=true
        obj.matrixAutoUpdate=false
      }
      add(obj)
    }else if(merges.length){
      const combined=mergeRigid(merges,m.name==='木作·筒瓦')??mergeGeometries(merges.map(o=>{
        const geo=bakeWind(o.geometry.clone().applyMatrix4(o.matrixWorld),o.matrixWorld)
        if(m.name==='木作·筒瓦'){
          // A merged block has an identity model matrix. Preserve each
          // source roof's translation before throwing away its transform.
          const data=new Float32Array(geo.attributes.position.count*2)
          const a=o.matrixWorld.elements
          for(let i=0;i<data.length;i+=2){
            data[i]=a[12]
            data[i+1]=a[14]
          }
          geo.setAttribute('kilnOffset',new T.BufferAttribute(data,2))
        }
        return geo
      }))
      add(new T.Mesh(markMerged(combined),m))
    }
    if(merges.length)archive?.capture?.(merges,baked.children.at(-1))
  }
  return baked
}
