import {Box3,Group,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {datum} from '../capital/relief.js'

// A proposed slot between two west-side garden walls. Do not place a proxy
// here. A reviewed delivery and its own entrance survey activate the lot.
export const pilotLot={id:'B01',x:-330,z:224.5,side:1,w:9,d:7,entry:[0,0,0]}
const levels=['model.glb','lod1.glb','lod2.glb']
const finite3=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)
export function workshopFrame(lot,collision){
  const {id,x,z,side,entry}=lot
  if(!finite3(entry)||!finite3(collision.entry)||!collision.entry.every((v,i)=>Math.abs(v-entry[i])<.01)||
      ![0,1,2,3].includes(side)||!Number.isFinite(x)||!Number.isFinite(z)||!collision.boxes?.length)
    throw Error(id+' invalid threshold')
  const yaw=side*Math.PI/2,c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw)),y=datum(x,z)
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const contacts=collision.boxes.map(({center,size,roof})=>{
    if(!finite3(center)||!finite3(size)||size.some(v=>v<=0))throw Error(id+' invalid collision')
    const [a,h,b]=center,[w,height,d]=size,[px,pz]=point(a,b)
    const min=h-height/2,top=h+height/2
    if(min<1.9&&top>.24&&Math.abs(a-entry[0])<w/2+.44&&Math.abs(b-entry[2])<d/2+.75)
      throw Error(id+' blocked entry')
    if(roof&&!['eave','rise','wing','hip','hw','hd'].every(k=>Number.isFinite(roof[k])))
      throw Error(id+' incomplete roof profile')
    return {x:px,z:pz,w:(s?d:w)/2,d:(s?w:d)/2,min,h:top,shift:y-datum(px,pz),
      roof:roof&&{...roof,side:!!s},source:id}
  })
  return {point,contacts,y,yaw,entry:point(entry[0],entry[2])}
}

// Use a caller-owned material table. Embedded resources stay owned by this
// asset and are disposed on eviction, never dispose the shared replacements.
function release(model,shared){
  const materials=new Set(),geometry=new Set(),textures=new Set()
  model.traverse(o=>{
    if(!o.isMesh)return
    geometry.add(o.geometry)
    for(const m of [o.material].flat())if(!shared.has(m))materials.add(m)
  })
  for(const m of materials){
    for(const v of Object.values(m))if(v?.isTexture)textures.add(v)
    m.dispose()
  }
  for(const texture of textures){texture.dispose();texture.image?.close?.()}
  for(const g of geometry)g.dispose()
  model.removeFromParent()
}

export async function decodeWorkshop(bytes,lot,shared=new Map(),delivery){
  const loader=new GLTFLoader()
  // Standalone builds must not fetch a glTF's external dependencies.
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength||
      view.getUint32(16,true)!==0x4e4f534a)throw Error(lot.id+' invalid GLB')
  const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+view.getUint32(12,true))))
  if(doc.buffers?.some(asset=>asset.uri)||(!delivery&&doc.images?.some(asset=>asset.uri)))throw Error(lot.id+' external URI')
  // The delivered GLBs retain their original ../Textures references. The
  // verified adapter checks them against the local catalogue and intercepts
  // material creation before GLTFLoader can issue any texture requests.
  delivery?.(loader,doc)
  const data=bytes.byteOffset===0&&bytes.byteLength===bytes.buffer.byteLength?bytes.buffer:
    bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
  const {scene}=await loader.parseAsync(data,'')
  const size=new Box3().setFromObject(scene,true),extent=size.getSize(new Vector3())
  if(![extent.x,extent.y,extent.z].every(n=>Number.isFinite(n)&&n>0)||
    Math.abs(extent.x-lot.w)>2.6||Math.abs(extent.z-lot.d)>2.6||
    Math.abs(size.max.z) > 1.6||Math.abs((size.min.x+size.max.x)/2)>1.1||size.min.y>.22||size.min.y< -1.2){
    release(scene,new Set())
    throw Error(lot.id+' verify metres, street origin and plan')
  }
  const replaced=new Set(),kept=new Set()
  const remap=m=>{
    const replacement=shared.get(m.name)
    if(replacement&&replacement!==m)replaced.add(m)
    else for(const v of Object.values(m))if(v?.isTexture)kept.add(v)
    return replacement??m
  }
  scene.traverse(o=>{
    if(!o.isMesh)return
    o.material=Array.isArray(o.material)?o.material.map(remap):remap(o.material)
    o.castShadow=o.receiveShadow=true
  })
  for(const m of replaced){
    for(const v of Object.values(m))if(v?.isTexture&&!kept.has(v))v.dispose()
    m.dispose()
  }
  return scene
}

// The caller passes reviewed sites only. Commit collision before createTravel.
// Keep the last good level during loading. A late response cannot replace a
// newer request or repopulate an evicted site.
export function workshopStream(scene,sites,read,shared=new Map(),report=console.warn){
  const external=new Set(shared.values()),root=new Group(),contacts=[]
  const entries=sites.map(({lot,collision})=>{
    const frame=workshopFrame(lot,collision)
    contacts.push(...frame.contacts)
    return {lot,frame,current:null,wanted:-1,revision:0}
  })
  const queue=[]
  let busy=0,closed=false
  root.name='外协作坊'
  scene.add(root)
  function flush(){
    while(!closed&&queue.length&&busy<2){
      const {entry,revision,level}=queue.shift()
      if(entry.revision!==revision)continue
      busy++
      const {lot,frame}=entry
      Promise.resolve().then(()=>read(lot.id,levels[level])).then(bytes=>decodeWorkshop(bytes,lot,shared))
        .then(model=>{
          if(closed||entry.revision!==revision){release(model,external);return}
          model.position.set(lot.x,frame.y,lot.z)
          model.rotation.y=frame.yaw
          model.name=lot.id+'/'+levels[level]
          root.add(model)
          if(entry.current)release(entry.current,external)
          entry.current=model
        }).catch(error=>{if(!closed&&entry.revision===revision)report(lot.id,error)})
        .finally(()=>{busy--;flush()})
    }
  }
  function update(p,zoom=1){
    if(closed)return
    for(const e of entries){
      const {lot,frame,wanted}=e
      const d=Math.hypot(p.x-lot.x,p.y-frame.y,p.z-lot.z)/Math.min(zoom,1.5)
      const level=d<(wanted===0?39:33)?0:d<(wanted===1?111:98)?1:d<(wanted===2?462:435)?2:-1
      if(level===wanted)continue
      e.wanted=level
      e.revision++
      if(level>=0)queue.push({entry:e,revision:e.revision,level})
      else if(e.current){release(e.current,external);e.current=null}
    }
    flush()
  }
  function dispose(){
    closed=true
    queue.length=0
    for(const e of entries)if(e.current)release(e.current,external)
    root.removeFromParent()
  }
  return {root,contacts,update,dispose}
}
