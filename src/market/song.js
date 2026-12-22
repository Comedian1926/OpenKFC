import {deferHiddenTransforms} from '../capital/fixedLayout.js'
import {dressHorse} from './horse-detail.js'
import {caravan,mobile} from './caravan.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {expand,unpack} from '../loading/archive.js'
import {bindCloth} from '../windCloth.js'

const pi=Math.PI
// Archive records are a padded ASCII stem then a complete GLB (with its
// own length). Keep array-buffer copies independent for the Three loader.
export function records(bytes){
  const data=unpack(bytes),view=new DataView(data.buffer,data.byteOffset,data.byteLength)
  const files=new Map(),text=new TextDecoder()
  for(let i=0;i<data.length;){
    const key=text.decode(data.subarray(i,i+32)).trim()
    i+=32
    const size=view.getUint32(i+8,true)
    if(view.getUint32(i,true)!==0x46546c67||size<20||i+size>data.length||files.has(key))throw Error('Invalid market record '+key)
    files.set(key,data.slice(i,i+size).buffer)
    i+=size
  }
  return files
}
export async function loadSong(){
  const [res,lod]=await Promise.all([fetch(new URL('./song.bin',import.meta.url)),
    fetch(new URL('./stalls.bin',import.meta.url))])
  if(!res.ok)throw Error('汴京市物加载失败')
  const loader=new GLTFLoader(new T.LoadingManager())
  const files=records(await expand(res))
  const library=new Map()
  for(const [id,bytes] of files){
    const asset=await loader.parseAsync(bytes,'')
    asset.scene.traverse(o=>{
      if(!o.isMesh)return
      o.castShadow=o.receiveShadow=true
      if(id.includes('horse')&&o.material.map)o.material.map.anisotropy=4
      const wind=o.userData.wind
      if(wind==='hem')bindCloth(o.geometry,(_,v)=>1-v,.34)
      if(wind==='roof')bindCloth(o.geometry,(u,v)=>Math.sin(pi*u)*Math.sin(pi*v),.18)
      if(wind==='sail')bindCloth(o.geometry,(u,v)=>Math.sin(pi*u)*Math.abs(Math.sin(8*pi*v)),.28)
      if(wind==='pennant')bindCloth(o.geometry,u=>u,1.16)
      if(wind==='mat')bindCloth(o.geometry,(u,v)=>Math.sin(pi*u)*Math.abs(Math.sin(6*pi*v)),.053)
      if(id==='large-red-paper-lantern'){
        const a=bindCloth(o.geometry,(_u,_v,y)=>.69-y,-1).attributes.windBind
        const p=o.geometry.attributes.position
        for(let i=0;i<a.count;i++)a.setZ(i,p.getX(i)).setW(i,p.getZ(i))
        if(o.material.emissive.getHex())o.material.userData.glow=.81
      }
    })
    library.set(id,asset)
  }
  installStallLevels(library,unpack(await expand(lod)))
  return library
}

const stallLevels=new WeakMap()
export function installStallLevels(library,raw){
  const view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),decoder=new TextDecoder()
  const pending=[],pairs=[]
  for(let i=0;i<raw.length;){
    const id=decoder.decode(raw.subarray(i,i+32)).replace(/\0+$/,'')
    const root=library.get(id).scene,meshes=[]
    root.traverse(o=>{if(o.isMesh)meshes.push(o)})
    const mesh=meshes[view.getUint32(i+32,true)],near=mesh.geometry
    const count=view.getUint32(i+40,true)
    if(near.index.count!==view.getUint32(i+36,true)||!count||count%3||i+44+count*2>raw.length)
      throw Error('Stale stall LOD '+id)
    const far=new T.BufferGeometry()
    for(const key in near.attributes)far.setAttribute(key,near.attributes[key])
    far.setIndex(new T.BufferAttribute(new Uint16Array(raw.buffer,raw.byteOffset+i+44,count),1))
    if(!near.boundingSphere)near.computeBoundingSphere()
    far.boundingSphere=near.boundingSphere.clone()
    far.boundingBox=near.boundingBox?.clone()??null
    pending.push({root,mesh,far})
    i+=44+count*2
  }
  // Keep each draw bound to a stable geometry. Swapping geometry on one
  // WebGPU RenderObject can leave the near pass black on a return visit.
  for(const {root,mesh,far} of pending){
    const proxy=mesh.clone(false)
    proxy.geometry=far
    proxy.visible=false
    mesh.parent.add(proxy)
    if(!stallLevels.has(root))stallLevels.set(root,[])
    const pair={mesh,proxy}
    stallLevels.get(root).push(pair)
    pairs.push(pair)
  }
  return pairs
}

// Metres, +Z towards the customer. Positions with a nonzero base sit on
// actual tabletops/rails. Their supporting objects already block movement.
export const pitches=[
  ['cloth-merchants-stall',20,23.25,pi],
  ['pottery-stall',37,23.25,pi],
  ['bakers-awning-stall',14,23.25,pi],
  ['street-food-stall-cart',17,16.08,0],
  ['steamed-dumpling',17.05,16.31,0,.98],
  ['food-stall-stool',15.01,16.77,.21],
  ['large-red-paper-lantern',21.11,22.43,0,1.687],
  ['wicker_basket_02',20.99,22.13,.24,0,1.34],
  ['quaternius-stalls',-59,-22.81,0],
  ['wooden-apple-bucket',-57.17,-21.96,.25],
  ['crate-of-apples',-56.53,-21.82,-.07],
  ['wicker_basket_01',-58,-21.92,.16,0,1.43],
  ['chinese-tea-table',-43,-21.93,0],
  ['chinese-wooden-armchair',-43,-22.89,.09],
  ['chinese-wooden-stool',-42.08,-21.89,-.26],
  ['chinese-folding-screen',-43,-23.61,.055],
  ['chinese-wooden-cabinet',-44.87,-23.33,.35],
  ['chinese-console-table',-45.03,-22.05,pi/2],
  ['celadon-bud-vase',-43.27,-22.18,0,.624],
  ['clay-oil-lamp',-42.71,-22.06,.25,.624],
  ['ceramic_vase_01',-45.03,-22.46,0,.825],
  ['tall-stoneware-vase',-45.03,-21.76,0,.825],
  ['wooden-ladder',-44.08,-23.28,0],
  ['brown-horse',-18.12,-15.86,1.19],
  ['saddled-riding-horse',-21.83,-15.86,1.16],
  ['horse',-15.06,-15.85,-1.14],
  ['wooden-water-tub',-16.59,-15.18,.16],
  ['saddle',-23.325,-15.78,-.14, .794],
  ['covered-freight-wagon',37.475,-17.64,pi/2],
  ['draft-horse',40.31,-17.64,pi/2],
  ['tied-burlap-sack',35.45,-16.02,-.24],
  ['laden-wooden-handcart',26.845,-17.64,pi/2],
  ['donkey',28.33,-17.64,pi/2],
  ['mule',20.13,-17.64,pi/2]
]

export const replacedStall=(x,z)=>pitches.some(([id,a,b])=>id.includes('stall')&&x===a&&z===b)
export function furnishSong(library,{scene,town,obstacle,shade,low}){
  if(!library)return
  const display=new T.Group(),bounds=[],occupied=[]
  display.name='汴京·行旅與百貨'
  scene.add(display)
  deferHiddenTransforms(display)
  const elm=new T.MeshStandardMaterial({color:0x60341d,roughness:.87})
  function timber(x,y,z,w,h,d){
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),elm)
    o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;town.add(o)
  }
  // Saddle rack, tether rail and ladder support.
  timber(-23.325,.75,-15.78,.697,.084,.851)
  for(const s of [-1,1]){
    timber(-23.325,.358,-15.78+s*.326,.094,.716,.098)
    timber(-23.325,.055,-15.78+s*.326,.641,.11,.094)
    timber(-44.08+s*.245,1.467,-23.625,.077,2.934,.084)
  }
  timber(-44.08,2.841,-23.597,.643,.102,.104)
  for(const x of [-22.93,-19.64,-16.55,-13.92]){
    timber(x,.564,-14.67,.134,1.128,.134)
    obstacle(x,-14.67,.134,.134,1.128)
  }
  timber(-18.425,.953,-14.67,9.125,.116,.123)
  obstacle(-18.425,-14.67,9.125,.123,1.01)
  for(const [id,x,z,yaw,y=0,scale=1] of pitches){
    const o=library.get(id).scene
    o.name=id;o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(scale)
    display.add(o)
    o.updateMatrixWorld(true)
    const box=new T.Box3().setFromObject(o,true)
    const moving=mobile.has(id)
    bounds.push({o,box,moving,levels:stallLevels.get(o)})
    if(moving){
      const big=id==='covered-freight-wagon',cart=id==='laden-wooden-handcart'
      shade(0,cart?-.5:0,big?2.68:cart?2.13:1.52,big?4.5:cart?2.31:2.57,o)
      continue
    }
    if(y>0&&id!=='saddle')continue
    const p=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3())
    const height=box.max.y
    occupied.push([p.x,p.z,s.x/2,s.z/2])
    if(id==='quaternius-stalls'){
      // Leave the walk-through gap between the cart and the fruit stand.
      obstacle(x-1.18,z,3.03,1.06,height)
      obstacle(x+1.78,z,1.85,1.06,height)
    }else if(id==='wooden-ladder')obstacle(x,z,.49,.64,height)
    else obstacle(p.x,p.z,s.x,s.z,height)
    shade(p.x,p.z,s.x*1.62,s.z*1.62)
  }
  const horse=library.get('horse'),mixer=new T.AnimationMixer(horse.scene)
  const actions=['Idle','Eating','Idle_Headlow','Idle_2'].map(name=>mixer.clipAction(T.AnimationClip.findByName(horse.animations,name)))
  let current=-1,previous=0
  const traffic=caravan(library,shade)
  const idle=dressHorse(horse.scene,'horse')
  const close=bounds.filter(({o})=>o.name.includes('horse')).map(({o})=>({
    o,hair:o.getObjectByName('mane-and-tail'),eyes:o.getObjectByName('corneas')
  }))
  return {occupied,movers:traffic.solids,
    cull(position,zoom){
      for(const {o,box,moving,levels} of bounds){
        const d=moving?o.position.distanceTo(position)-3:box.distanceToPoint(position)
        o.visible=d<(low?46:76)*zoom+(o.visible?5:0)
        if(o.visible&&levels)for(const {mesh,proxy} of levels){
          proxy.visible=d>(proxy.visible?15:18)*zoom
          mesh.visible=!proxy.visible
        }
      }
      for(const {o,hair,eyes} of close){
        const d=o.position.distanceTo(position)/zoom
        hair.visible=d<(low?11:22)+(hair.visible?2:0)
        eyes.visible=d<(low?8:14)+(eyes.visible?1:0)
      }
    },
    update(t,player,wind=1){
      traffic.update(t,player,wind)
      if(!horse.scene.visible)return
      const index=Math.floor(t/9)%actions.length
      if(index!==current){
        if(current>=0)actions[current].fadeOut(.64)
        actions[index].reset().fadeIn(current<0?0:.64).play()
        current=index
      }
      mixer.update(Math.max(0,Math.min(.1,t-previous)))
      idle.pose(t,0,0,wind)
      previous=t
    }}
}
