import {BufferAttribute,BufferGeometry,Group,Mesh,MeshStandardMaterial,SRGBColorSpace} from 'three'
import {expand} from '../loading/archive.js'
import {readBuildings} from '../architecture/buildingArchive.js'
import {SurfaceLoader} from '../loading/surfaceLoader.js'
import {streetFittings} from './sampleStreet.js'

// Relief is in the clay mesh. Adding the distant barrel normal map here
// would cast stripes across every roll. Use a single unlit pigment bake.
export function rowClay(){
  let map=null
  if(typeof document!=='undefined'){
    map=new SurfaceLoader().load(new URL('../surfaces/row-clay.webp',import.meta.url).href)
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
  }
  return new MeshStandardMaterial({name:'横街·瓦与粉墙',vertexColors:true,
    roughness:.92,map,bumpMap:map,bumpScale:.0019})
}

export async function loadRowBlender(){
  const response=await fetch(new URL('./p0-assets/row.bin',import.meta.url))
  if(!response.ok)throw Error('Sample street archive '+response.status)
  return readRowBlender(await expand(response))
}

// KFB2 decodes streams on first access. Do that inside the optional
// asset loader, before the city decides to replace roofs and contacts.
// An older facade-only archive has the same seven names as this one.
export async function readRowBlender(data){
  const archive=await readBuildings(data)
  if(archive.size!==streetFittings.length)throw Error('Incomplete sample street')
  const slots=Object.fromEntries(['wash','timber','room','linen','iron','slate'].map(name=>[name,{name}]))
  const prepared=new Map()
  const range=(a,n)=>Array.isArray(a)&&a.length===2&&
    a.every(v=>Number.isSafeInteger(v)&&v%3===0)&&a[0]>=0&&a[1]>0&&a[0]+a[1]<=n
  for(const {name,models} of streetFittings){
    const group=archive.get(name,slots)
    if(!group?.children.some(p=>p.material===slots.slate&&p.userData.cover))
      throw Error('Missing fitted roof '+name)
    // A pre-loft archive still has seven complete roofs. Its older
    // silhouette cannot safely be paired with the new canopy contacts.
    const leaves=group.children.filter(o=>o.userData.bloom)
    if(leaves.length!==Number(!!models.arbor)||leaves.some(o=>o.material!==slots.linen||o.userData.crest))
      throw Error('Incompatible sample street fittings '+name)
    for(const {geometry:g,userData:{cover,crest}} of group.children){
      const far=g.userData.farIndex,n=g.attributes.position.count
      if(!n||![g.index,far].filter(Boolean).every(i=>i.count%3===0&&i.array.every(x=>x<n))||
          (cover||crest)&&(!range(cover,g.index.count)||!far||!range(crest,far.count)||
          !crest[0]||crest[0]+crest[1]!==far.count))
        throw Error('Invalid sample street mesh '+name)
    }
    prepared.set(name,group)
  }
  return {size:prepared.size,get(name,materials){
    // Consume each prepared group once. A later reload needs fresh
    // indices because streetLevels splits the originals in place.
    const group=prepared.get(name)
    if(!group)return archive.get(name,materials)
    prepared.delete(name)
    for(const part of group.children){
      part.material=materials[part.material.name]
      part.name=part.material.name
    }
    return group
  }}
}

// The house, the middle distance and the distant roof use the same
// vertex attributes. Slice both index runs before the renderer batches.
export function streetLevels(near){
  const mid=new Group(),crest=new Group()
  mid.name=near.name+'·中景'
  crest.name=near.name+'·远脊'
  for(const part of near.children){
    const full=part.geometry,index=full.userData.farIndex
    let reduced=full
    if(index){
      const end=part.userData.crest?.[0]??index.count
      reduced=new BufferGeometry().setIndex(new BufferAttribute(index.array.subarray(0,end),1))
      reduced.attributes=full.attributes
      delete full.userData.farIndex
    }
    const mesh=new Mesh(reduced,part.material)
    if(part.userData.bloom)mesh.userData.bloom=true
    mesh.castShadow=mesh.receiveShadow=true
    mid.add(mesh)
    if(part.userData.crest){
      const [start,count]=part.userData.crest
      // A batched renderer can copy the entire index attribute without
      // respecting drawRange. Hand it just the contiguous tile/wood run.
      const run=index.array.subarray(start,start+count)
      const roof=new BufferGeometry().setIndex(new BufferAttribute(run,1))
      roof.attributes=full.attributes
      crest.add(new Mesh(roof,part.material))
    }
  }
  return {near,mid,crest,cover:true}
}

// Harvest the same meshes as the flower stall, leaving bare canes and
// the pot. The two arrays reuse the warm season's wall and roof batches.
// This takes place once per model, outside the per-frame traversal.
export function streetBatches(levels,batch,interior){
  const kit={}
  for(const key of ['near','mid']){
    const group=levels[key],bloom=group.children.find(o=>o.userData.bloom)
    if(bloom)group.remove(bloom)
    const shell=batch(group,1,true).concat(interior)
    if(bloom){
      bloom.name=group.name+'·藤花'
      kit.winter??={}
      kit.winter[key]=shell
      kit[key]=shell.concat(batch(bloom,1,true))
    }else kit[key]=shell
  }
  return kit
}
