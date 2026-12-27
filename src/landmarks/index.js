import {Group,LoadingManager} from 'three'
import {readBuildings} from '../architecture/buildingArchive.js'
import {finishCityStreams} from '../capital/staticStreams.js'
import {expand} from '../loading/archive.js'
import {SurfaceLoader} from '../loading/surfaceLoader.js'
import {surfaces,grainKind,prepareGrain,applyGrain,applyRelief,reliefSlots} from './surfaces.js'
import {placeBoxes,validateBoxes,placeRoofs,validateRoofs} from './contact.js'
import {fishSites} from '../fish/sites.js'
import {guestSites} from '../guest/sites.js'
import {lotusSites} from '../lotus/sites.js'

// Only the complete silhouette, middle distance model and play contacts
// travel with the city. Close geometry and maps are requested independently.
const sites={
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
      }))
    }
    return cache.get(kind)
  }
  return {
    async apply(group){
      const materials=new Set()
      group.traverse(o=>{if(o.material)materials.add(o.material)})
      await Promise.all([...materials].map(async m=>{
        const kind=grainKind(m.name)
        if(!kind||m.map)return
        applyGrain(m,kind,await get(kind))
      }))
    },
    dispose(){
      for(const request of cache.values())request.then(t=>{t.dispose();t.image?.close?.()},()=>{})
      cache.clear()
    }
  }
}

async function glaze(urls,palette,wallSlots){
  const loader=new SurfaceLoader(new LoadingManager())
  const results=await Promise.allSettled(urls.map(url=>loader.loadAsync(url.href)))
  const [map,normalMap,roughnessMap]=results.map(r=>r.value)
  if(!map){
    normalMap?.dispose()
    roughnessMap?.dispose()
    throw Error('Missing glaze colour')
  }
  applyRelief(palette,wallSlots,map,normalMap,roughnessMap)
  if(!normalMap||!roughnessMap)throw Error('Missing glaze surface map')
}

async function read(url){
  const response=await fetch(url)
  if(!response.ok)throw Error('HTTP '+response.status)
  return readBuildings(await expand(response))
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

async function loadSite(site,grain){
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
  let near,loading,disposed=false,placed=false,distance=Infinity,tier='far',error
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
  async function request(){
    const geometry=read(site.detail).then(data=>{
      const model=bundle(data,'near',palette)
      if(disposed){release(model);return}
      finishCityStreams(model)
      near=model
      root.add(near)
      select()
      return grain.apply(root)
    })
    await Promise.all([geometry.catch(fail),site.glaze&&glaze(site.glaze,palette,site.wallSlots).catch(fail)])
    if(disposed)freeMaps()
  }
  function freeMaps(){
    if(!site.wallSlots)return
    const m=palette[site.wallSlots[0][0]]
    for(const t of [m.map,m.normalMap,m.roughnessMap]){
      t?.dispose()
      t?.image?.close?.()
    }
  }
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
      if(!loading&&distance<site.near*1.44)loading=request()
      select()
    },
    ready:()=>loading,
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
      freeMaps()
      for(const m of Object.values(palette))m.dispose()
    }
  }
}

// Each site can fall back to its existing city building on a failed
// download. No contact is installed until both fallback levels decode.
export async function loadLandmarks(){
  const groups=new Map(),grain=grainLibrary()
  await Promise.all(Object.entries(sites).map(async ([id,site])=>{
    try{groups.set(id,await loadSite(site,grain))}
    catch(err){console.warn(site.title+' 使用原城景',err.message)}
  }))
  return {
    place:(id,...args)=>groups.get(id)?.place(...args)??false,
    glow:(id,strength,coals)=>groups.get(id)?.glow(strength,coals),
    ready:id=>groups.get(id)?.ready(),
    status:id=>groups.get(id)?.status(),
    update(position,zoom=1){for(const group of groups.values())group.update(position,zoom)},
    dispose(){
      for(const group of groups.values())group.dispose()
      grain.dispose()
    }
  }
}
