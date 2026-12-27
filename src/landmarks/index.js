import {Group,LoadingManager} from 'three'
import {readBuildings} from '../architecture/buildingArchive.js'
import {finishCityStreams} from '../capital/staticStreams.js'
import {expand} from '../loading/archive.js'
import {SurfaceLoader} from '../loading/surfaceLoader.js'
import {surfaces,grainKind,prepareGrain,applyGrain,applyRelief,reliefSlots} from './surfaces.js'
import {placeBoxes,validateBoxes,placeRoofs,validateRoofs} from './contact.js'
import {nearPool} from '../loading/nearPool.js'
import {fishSites} from '../fish/sites.js'
import {guestSites} from '../guest/sites.js'
import {lotusSites} from '../lotus/sites.js'
import second from './second.json' with {type:'json'}

// Only the complete silhouette, middle distance model and play contacts
// travel with the city. Close geometry and maps are requested independently.
const sites={
  ...Object.fromEntries(Object.entries(second).map(([id,site])=>[id,{
    ...site,
    base:new URL(`./models/${id}/base.bin`,import.meta.url),
    detail:new URL(`./models/${id}/near.bin`,import.meta.url)
  }])),
  zhou:{title:'州桥石梁',near:46,mid:125,far:420,height:5,
    base:new URL('./models/zhou/base.bin',import.meta.url),
    detail:new URL('./models/zhou/near.bin',import.meta.url)},
  street:{title:'御街西廊',near:34,mid:84,far:164,height:6,
    base:new URL('./models/street/base.bin',import.meta.url),
    detail:new URL('./models/street/near.bin',import.meta.url)},
  palace:{title:'文德殿前檐',near:54,mid:130,far:240,height:9,
    base:new URL('./models/palace/base.bin',import.meta.url),
    detail:new URL('./models/palace/near.bin',import.meta.url)},
  xuande:{title:'宣德门',near:102,mid:221,far:469,height:25.3,
    base:new URL('./models/xuande/base.bin',import.meta.url),
    detail:new URL('./models/xuande/near.bin',import.meta.url)},
  fanlou:{title:'樊楼',near:57,mid:129,far:409,height:22.35,
    base:new URL('./models/fanlou/base.bin',import.meta.url),
    detail:new URL('./models/fanlou/near.bin',import.meta.url)},
  xiangguo:{title:'大相国寺',near:64,mid:156,far:406,height:14.8,
    base:new URL('./models/xiangguo/base.bin',import.meta.url),
    detail:new URL('./models/xiangguo/near.bin',import.meta.url)},
  daqing:{title:'大庆殿',near:106,mid:228,far:435,height:27.0555,
    base:new URL('./models/daqing/base.bin',import.meta.url),
    detail:new URL('./models/daqing/near.bin',import.meta.url)},
  rainbow:{title:'虹桥',near:75,mid:181,far:493,height:12,
    base:new URL('./models/rainbow/base.bin',import.meta.url),
    detail:new URL('./models/rainbow/near.bin',import.meta.url)},
  quays:{title:'虹桥两岸',near:84,mid:179,far:493,height:10,
    base:new URL('../quays/models/base.bin',import.meta.url),
    detail:new URL('../quays/models/near.bin',import.meta.url)},
  ...Object.fromEntries(Object.entries(fishSites).map(([id,site])=>[site.key,{
    ...site,height:13,
    base:new URL(`../fish/models/${id}/base.bin`,import.meta.url),
    detail:new URL(`../fish/models/${id}/near.bin`,import.meta.url)
  }])),
  ...Object.fromEntries(Object.entries(guestSites).map(([id,site])=>[site.key,{
    ...site,height:19,
    base:new URL(`../guest/models/${id}/base.bin`,import.meta.url),
    detail:new URL(`../guest/models/${id}/near.bin`,import.meta.url)
  }])),
  ...Object.fromEntries(Object.entries(lotusSites).map(([id,site])=>[site.key,{
    ...site,height:15,
    base:new URL(`../lotus/models/${id}/base.bin`,import.meta.url),
    detail:new URL(`../lotus/models/${id}/near.bin`,import.meta.url)
  }])),
  jinming:{title:'金明池',near:77,mid:189,far:435,height:13.315,
    base:new URL('./models/jinming/base.bin',import.meta.url),
    detail:new URL('./models/jinming/near.bin',import.meta.url)},
  // Keep the west corner clear of the original path to the incense room.
  // The tower axis, stairs' rise and floor elevations stay fixed.
  fan:{title:'天清寺繁塔',near:61,mid:178,far:852,height:37.361,interior:17,planScale:.97,
    base:new URL('./models/fan/base.bin',import.meta.url),
    detail:new URL('./models/fan/near.bin',import.meta.url),
    wallSlots:reliefSlots.fan,
    glaze:[
      new URL('./models/fan/votive-color.webp',import.meta.url),
      new URL('./models/fan/votive-normal.webp',import.meta.url),
      new URL('./models/fan/votive-rough.webp',import.meta.url)
    ]},
  iron:{title:'开宝寺铁塔',near:78,mid:204,far:1000,height:55.08,interior:17,
    base:new URL('./models/iron/base.bin',import.meta.url),
    detail:new URL('./models/iron/near.bin',import.meta.url),
    wallSlots:reliefSlots.iron,
    glaze:[
      new URL('./models/iron/glaze-color.webp',import.meta.url),
      new URL('./models/iron/glaze-normal.webp',import.meta.url),
      new URL('./models/iron/glaze-rough.webp',import.meta.url)
    ]}
}

function freeTexture(texture){
  texture?.dispose()
  texture?.image?.close?.()
}

// Pigments are authored in linear vertex colour. Reuse the city's stone
// inclusions and wood grain, scaling each by its measured average so the
// Blender palette still determines the colour across a whole elevation.
function grainLibrary(){
  const files={
    stone:new URL('../surfaces/cycles/stone-color.webp',import.meta.url),
    twill:new URL('../surfaces/cycles/bian-twill-color.webp',import.meta.url),
    lime:new URL('../surfaces/cycles/lime-color.webp',import.meta.url),
    elm:new URL('../surfaces/cycles/elm-color.webp',import.meta.url)
  }
  const cache=new Map()
  function get(kind){
    if(!cache.has(kind)){
      const loader=new SurfaceLoader(new LoadingManager())
      cache.set(kind,loader.loadAsync(files[kind].href).then(tex=>{
        prepareGrain(tex,kind)
        return tex
      },err=>{
        cache.delete(kind)
        throw err
      }))
    }
    return cache.get(kind)
  }
  return {
    async apply(group,signal){
      const materials=new Set()
      group.traverse(o=>{if(o.material)materials.add(o.material)})
      const results=await Promise.allSettled([...materials].map(async m=>{
        const kind=grainKind(m.name)
        if(!kind||m.map)return
        const map=await get(kind)
        if(!signal.aborted)applyGrain(m,kind,map)
      }))
      for(const result of results)if(result.status==='rejected')throw result.reason
    },
    dispose(){
      for(const request of cache.values())request.then(freeTexture,()=>{})
      cache.clear()
    }
  }
}

async function glaze(urls,palette,wallSlots,signal){
  const loader=new SurfaceLoader(new LoadingManager())
  const results=await Promise.allSettled(urls.map(url=>loader.loadAsync(url.href)))
  const [map,normalMap,roughnessMap]=results.map(r=>r.value)
  if(signal.aborted||!map){
    for(const texture of [map,normalMap,roughnessMap])freeTexture(texture)
    if(signal.aborted)return
    throw Error('Missing glaze colour')
  }
  applyRelief(palette,wallSlots,map,normalMap,roughnessMap)
  if(!normalMap||!roughnessMap)throw Error('Missing glaze surface map')
}

async function read(url,signal){
  const response=await fetch(url,{signal})
  if(!response.ok)throw Error('HTTP '+response.status)
  signal?.throwIfAborted()
  const data=await expand(response)
  signal?.throwIfAborted()
  return readBuildings(data)
}

function release(model){
  model?.traverse(o=>o.geometry?.dispose())
}

function bundle(data,level,palette){
  const group=data.get(level,palette)
  if(!group?.children.length)throw Error('Missing level '+level)
  group.visible=false
  return group
}

async function loadSite(site,grain,pool){
  const data=await read(site.base)
  const palette=surfaces()
  const mid=bundle(data,'mid',palette),far=bundle(data,'far',palette)
  const inside=site.interior?bundle(data,'inside',palette):null
  const boxes=validateBoxes(mid.children[0].userData.contacts)
  const roofs=validateRoofs(mid.children[0].userData.roofs??[])
  delete mid.children[0].userData.roofs
  delete mid.children[0].userData.contacts
  const root=new Group()
  if(site.planScale){
    const k=site.planScale
    root.scale.set(k,1,k)
    for(const box of boxes)for(let i=0;i<4;i++)box[i]*=k
  }
  root.name=site.title
  root.add(far,mid)
  if(inside)root.add(inside)
  // The tower walls share materials with mid, far and inside. Restore the
  // original untextured finishes before releasing their detail-only maps.
  const walls=site.wallSlots?.map(([name])=>{
    const m=palette[name]
    return {m,color:m.color.clone(),normalScale:m.normalScale.clone(),roughness:m.roughness}
  })
  let near,disposed=false,placed=false,distance=Infinity,tier='far',error
  far.visible=true
  function fail(err){
    error=String(err.message??err)
    console.warn(site.title,error)
  }
  function select(){
    const active=near&&distance<=site.near*(tier==='near'?1.15:1)?near:
      distance<=site.mid*(tier==='mid'?1.12:1)?mid:far
    tier=active.name
    root.visible=distance<site.far
    far.visible=active===far
    mid.visible=active===mid
    if(near)near.visible=active===near
  }
  async function request(signal,resident){
    error=undefined
    const data=await read(site.detail,signal)
    if(signal.aborted)return
    const model=bundle(data,'near',palette)
    finishCityStreams(model)
    let bytes=0
    model.traverse(o=>{
      if(!o.isMesh)return
      bytes+=o.geometry.index.array.byteLength
      for(const attribute of Object.values(o.geometry.attributes))bytes+=attribute.array.byteLength
    })
    if(!resident(bytes)){release(model);return}
    near=model
    root.add(near)
    select()
    const results=await Promise.allSettled([
      grain.apply(root,signal),
      site.glaze&&glaze(site.glaze,palette,site.wallSlots,signal)
    ])
    for(const result of results)if(result.status==='rejected')throw result.reason
  }
  function evict(){
    near.removeFromParent()
    release(near)
    near=null
    if(!walls)return
    const {map,normalMap,roughnessMap}=walls[0].m
    for(const {m,color,normalScale,roughness} of walls){
      m.map=m.normalMap=m.roughnessMap=null
      m.color.copy(color)
      m.normalScale.copy(normalScale)
      m.roughness=roughness
      m.needsUpdate=true
    }
    for(const texture of [map,normalMap,roughnessMap])freeTexture(texture)
  }
  const detail=pool.track(request,evict,fail)
  return {
    place(scene,obstacle,x,y,z){
      if(placed||disposed)return false
      root.position.set(x,y,z)
      placeBoxes(boxes,x,y,z,obstacle)
      placeRoofs(roofs,x,y,z,obstacle)
      scene.add(root)
      placed=true
      return true
    },
    glow(strength,coals){
      palette.guest_glow.emissiveIntensity=strength
      if(coals!==undefined)palette.lotus_coal.emissiveIntensity=coals
    },
    update(p,zoom){
      if(!placed||disposed)return
      const {x,y,z}=root.position
      const planar=Math.hypot(p.x-x,p.z-z)
      if(inside)inside.visible=planar<site.interior
      distance=Math.hypot(planar,Math.max(0,p.y-y-site.height,y-p.y))/zoom
      detail.update(distance/site.near)
      select()
    },
    ready:detail.ready,
    status(){
      let triangles=0,draws=0
      root.traverseVisible(o=>{
        if(o.isMesh){draws++;triangles+=o.geometry.index.count/3}
      })
      return {placed,tier:root.visible?tier:'hidden',triangles,draws,contacts:boxes.length+roofs.length,error}
    },
    dispose(){
      if(disposed)return
      disposed=true
      root.removeFromParent()
      release(root)
      for(const m of Object.values(palette))m.dispose()
    }
  }
}

// Each site can fall back to its existing city building on a failed
// download. No contact is installed until both fallback levels decode.
export async function loadLandmarks(){
  const groups=new Map(),grain=grainLibrary(),pool=nearPool()
  await Promise.all(Object.entries(sites).map(async ([id,site])=>{
    try{groups.set(id,await loadSite(site,grain,pool))}
    catch(err){console.warn(site.title+' 使用原城景',err.message)}
  }))
  return {
    place:(id,...args)=>groups.get(id)?.place(...args)??false,
    glow:(id,strength,coals)=>groups.get(id)?.glow(strength,coals),
    ready:id=>groups.get(id)?.ready(),
    status:id=>groups.get(id)?.status(),
    stats:pool.stats,
    update(position,zoom=1){
      for(const group of groups.values())group.update(position,zoom)
      pool.update()
    },
    dispose(){
      pool.dispose()
      for(const group of groups.values())group.dispose()
      groups.clear()
      grain.dispose()
    }
  }
}
