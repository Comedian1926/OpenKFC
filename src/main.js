import {loadLandmarks} from './landmarks/index.js'
import './game/scroll.css'
import './game/wind.css'
import './game/atlas.css'
import {skySign} from './game/weatherGlyph.js'
import {seasons} from './seasons.js'
import {loadMarketShops} from './architecture/qingshi/shops.js'
import {loadCrowns} from './trees/qingshi.js'
import {clay,newFronts} from './capital/marketStudy.js'
import {loadCityLights} from './lighting/cityLights.js'
import visitLinks from './capital/visitLinks.json'
import cinemaViews from '../scripts/cinema-views.json'
import gardenViews from '../scripts/garden-views.json'
import precinctViews from '../scripts/precinct-views.json'
import rainbowViews from '../scripts/rainbow-views.json'
import enclosureViews from '../scripts/enclosure-views.json'
import banksViews from '../scripts/banks-views.json'
import {sunIndexStats} from './capital/sunIndex.js'
import {viewStats} from './capital/viewIndex.js'
import skylightViews from '../scripts/skylight-views.json'
import kilnViews from '../scripts/kiln-views.json'
import plotViews from '../scripts/plot-views.json'
import workViews from '../scripts/work-views.json'
import denseViews from '../scripts/dense-views.json'
import bendViews from '../scripts/bend-views.json'
import courseViews from '../scripts/course-views.json'
import infillViews from '../scripts/infill-views.json'
import vergesViews from '../scripts/verges-views.json'
import reliefViews from '../scripts/relief-views.json'
import hillsViews from '../scripts/hills-views.json'
import spireViews from '../scripts/spire-views.json'
import wickViews from '../scripts/wick-views.json'
import limeViews from '../scripts/lime-views.json'
import stoopViews from '../scripts/stoop-views.json'
import alleyViews from '../scripts/alley-views.json'
import copseViews from '../scripts/copse-views.json'
import loftViews from '../scripts/loft-views.json'
import lintelViews from '../scripts/lintel-views.json'
import silkViews from '../scripts/silk-views.json'
import centralViews from '../scripts/central-views.json'
import reachViews from '../scripts/reach-views.json'
import joineryViews from '../scripts/joinery-views.json'
import groveViews from '../scripts/grove-views.json'
import {loadWardBounce} from './lighting/wardBounce.js'
import {loadWorkshops} from './capital/workshopStreets.js'
import {loadRowBlender} from './capital/rowBlender.js'
import {loadCourtProps} from './capital/interiors.js'
import {animals} from './animals/index.js'
import {streetFrames} from './simulation/streetFrame.js'
import {createSession,gameplayEnabled} from './game/session.js'
import {interactionTargets} from './game/interaction.js'
import {namedActors} from './game/actors.js'
import {residents} from './market/residents.js'
import {allStreetCasts,streetResidents,faceResidents} from './cast150/streetResidents.js'
import {addresses,crowdEnabled,loadCityLibrary} from './market/cityLibrary.js'
import animalViews from '../scripts/animal-views.json'
import peopleViews from '../scripts/people-views.json'
import {loadSong} from './market/song.js'
import songViews from '../scripts/song-views.json'
import {releaseLibraryModel} from './market/libraryImages.js'
import {createPlayer,loadPlayer} from './player.js'
import {streetBodies} from './market/bodies.js'
import {createMotor} from './character.js'
import {loadYardGates} from './capital/yardKits.js'
import bounceViews from '../scripts/bounce-views.json'
import kerbViews from '../scripts/kerb-views.json'
import rooftopViews from '../scripts/rooftop-views.json'
import groundViews from '../scripts/ground-views.json'
import yardViews from '../scripts/yard-views.json'
import {loadCopse} from './capital/copse.js'
import {loadSkyline} from './capital/skyline.js'
import {loadWallAssets} from './capital/wallAssets.js'
import weatheringViews from '../scripts/weathering-views.json'
import folioViews from '../scripts/folio-views.json'
import {doorstep} from "./capital/doorstep.js"
import atelierViews from '../scripts/atelier-views.json'
import districtViews from '../scripts/ward-views.json'
import wardsViews from '../scripts/wards-views.json'
import palaceViews from '../scripts/palace-views.json'
import capitalViews from '../scripts/capital-views.json'
import bianViews from '../scripts/bian-views.json'
import lanternViews from '../scripts/lantern-views.json'
import crownViews from '../scripts/crown-views.json'
import skyViews from '../scripts/sky-views.json'
import {weatherState,forecasts} from './weather.js'
import courtsViews from '../scripts/courts-views.json'
import depthViews from '../scripts/depth-views.json'
import lanesViews from '../scripts/lanes-views.json'
import eavesViews from '../scripts/eaves-views.json'
import {qualityMode,qualitySettings,frameMeter,resolutionGovernor} from './quality.js'
import {loadWicker} from './market/wicker.js'
import carvingViews from '../scripts/carving-views.json'
import tourViews from '../scripts/tour-views.json'
import breezeViews from '../scripts/breeze-views.json'
import patinaViews from '../scripts/patina-views.json'
import harvestViews from '../scripts/harvest-views.json'
import {loadFanlouProbe,captureFanlouProbe} from './lighting/fanlouProbe.js'
import {loadFanlou} from './architecture/fanlou.js'
import {loadCityProbes} from './lighting/irradiance.js'
import {stageCrossing,stageTextures} from './gpu/preload.js'
import {spawnPipelines} from './gpu/spawnPipelines.js'
import {firstPresentation} from './gpu/firstPresentation.js'
import * as T from 'three'
import BuildingWorker from './loading/buildingWorker.js?worker&inline'
import WardWorker from './loading/wardWorker.js?worker&inline'
import {destinationLoader} from './loading/destination.js'
import {prefetchWards} from './loading/prefetch.js'
import {span as wardSize} from './capital/compounds.js'
import {inlayMaterial,prepareInlay} from './architecture/inlay.js'
import {combineCells} from './loading/residentialCells.js'
import {loadPalace} from './architecture/palaceArchive.js'
import {buildingPacks} from './architecture/buildingArchive.js'
import {SurfaceLoader} from './loading/surfaceLoader.js'
import {buildOverFrames} from './loading/schedule.js'
import {loadTingyu} from './gpu/tingyu.js'
import {cityRecipe} from './city.js'
import {createHorizon,times} from './horizon.js'
import {destinations,bindDistrictFooting} from './layout.js'
import {marketEntry,teaCourt} from './capital/stoneMarketPlan.js'
import {bindBoatCrew} from './capital/boatCrew.js'
import {ferryPassengers} from './capital/ferryPassengers.js'
import {grainPorters} from './capital/grainPorters.js'
import {bridgeNightPitch} from './capital/bridgeNightPitch.js'
import {createTravel} from './travel.js'
import {controls} from './controls.js'
import {lamplight} from './lamplight.js'
import {autumn} from './autumn.js'
import {cityRenderer,cityPass} from './gpu/city.js'
import {installClearDistance} from './gpu/clearDistance.js'
import {frameProfile} from './gpu/frameProfile.js'
import {profilePanel} from './profilePanel.js'

const canvas=document.getElementById('world')
const loading=document.getElementById('loading')
async function start(){
  const params=new URLSearchParams(location.search)
  const tingyu=location.hash==='#tingyu-spz'||params.has('tingyu')
  const marks=[],start=performance.now()
  const stage=name=>{
    marks.push([name,Math.round(performance.now())])
    loading.querySelector('small').textContent='正在入城　·　'+name
  }
  stage('山川舆图')
  const {renderer,gpu,backend,vertexUpload}=await cityRenderer(canvas,params)
  SurfaceLoader.bitmaps=backend==='webgpu'&&params.get('images')!=='legacy'
  const low=qualityMode(params,gpu,matchMedia('(pointer:coarse)').matches)==='low'
  const quality=qualitySettings(params)
  const fast=quality==='performance'
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.info.autoReset=false
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(54,1,.066,2350)
  camera.layers.enable(1)
  let scale=1
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?67:54
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(scale*Math.min(devicePixelRatio,1.8,Math.sqrt((low?960000:3300000)/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
  }
  resize()
  window.addEventListener('resize',resize)
  // An unavailable decorative font can use the CSS fallback. Keep the
  // other loads in the barrier so signs still use their intended faces.
  const fonts=Promise.allSettled([document.fonts.load('700 50px Song','汴京'),document.fonts.load('50px Ink','开封'),document.fonts.load('50px Kai','樓齋')])
  const captureShops=params.has('debug')&&params.has('bakeShops')
  const preload={},log=params.has('debug')?preload:null
  let pipelines=fast?null:spawnPipelines(renderer.backend,low,params,log)
  const streamLight=!params.has('manual')||params.has('streamLight')
  const lampGrid=fast?0:low?256:384
  const staticLights=params.has('liveLights')||params.get('build')==='live'?null:loadCityLights(lampGrid)
  const field=Promise.all([loadCityProbes(!fast),loadWardBounce(streamLight&&!params.has('fullLight'))])
  const baking=params.has('debug')&&params.has('bakeProbe')
  const decode=typeof Worker==='undefined'||params.get('decode')==='main'?null:()=>new BuildingWorker()
  const packs=params.get('build')==='live'?{}:buildingPacks(decode)
  const landmarkRequest=loadLandmarks()
  if(packs.stats&&params.get('palace')!=='live')packs.palace=loadPalace(low,decode,landmarkRequest)
  const people=crowdEnabled(params,location.hash,visitLinks)
  const game=gameplayEnabled(params,location.hash,visitLinks)?createSession():null
  const residentsEnabled=people&&!baking&&!captureShops
  const marketShops=loadMarketShops().catch(error=>{
    console.warn('青石市采用原铺面',error.message)
    return []
  })
  const crowns=loadCrowns().catch(error=>{
    console.warn('青石市采用街坊树木',error.message)
    return []
  })
  const needsCitizens=residentsEnabled||!!game,boats=!baking&&!captureShops
  const avatars=loadPlayer(false)
  const probe=baking?null:loadFanlouProbe()
  const inlay=params.get('textures')==='ktx2'?prepareInlay(renderer):'webp'
  // Decode the two carving maps alongside the building packs. Hand the
  // same material to the city so the first visible carved band reuses them.
  const earlyInlay=renderer.backend.isWebGPUBackend&&!low&&params.get('quality')==='high'&&
    inlay==='webp'&&params.has('stageInlay')&&!params.has('stageCrossing')&&!captureShops
    ?inlayMaterial((texture,key)=>stageTextures(renderer,log,key,[texture])):undefined
  const shared=Promise.all([fonts,createMotor(renderer),avatars,probe,inlay])
  stage('读取城景')
  const grove=loadCopse().then(data=>{
    // This atlas is immutable and needed by the very first terrain pass.
    // Let its copy and mip generation overlap the CPU work on the wards.
    stageTextures(renderer,log,'height',[data.map])
    return data
  })
  const [fanlou,wicker,wallAssets,song,library,courtProps,skylinePages,yardGates,copse,rowBlender,workshops,landmarks]=await Promise.all([
    Promise.resolve(probe).then(loadFanlou),loadWicker(),loadWallAssets(decode,!!packs.stats&&params.get('walls')!=='live'),loadSong(),
    loadCityLibrary(residentsEnabled,undefined,{withPosts:needsCitizens,boats}),
    loadCourtProps(),loadSkyline(),loadYardGates(),grove,
    loadRowBlender().catch(error=>{
      console.warn('Using original street fronts',error)
      return null
    }),loadWorkshops(),landmarkRequest
  ])
  const [,motor,models,reflection,textures]=await shared
  let current=await packs.core
  delete packs.core
  let hits=0
  const archive={landmarks,rowBlender,workshops,streetWorker:decode,tingyu,inlay:earlyInlay,marketShops:await marketShops,crowns:await crowns,get(key,materials){
    const group=current?.get(key,materials)
    if(group)hits++
    return group
  }}
  resize()
  T.DefaultLoadingManager.itemStart('kaifeng-city')
  const assets=new Promise(resolve=>{T.DefaultLoadingManager.onLoad=resolve})
  const multiDraw=false
  const recipe=cityRecipe(scene,low,fanlou,wicker,wallAssets,song,courtProps,skylinePages,yardGates,multiDraw,copse,archive,fast)
  const city=await buildOverFrames(recipe,async name=>{
    stage(name)
    if(name==='城垣与津渡'){
      current?.close?.()
      packs.kits=packs.frontages?.()
      current=await packs.outer
      archive.cells=current?.cells
      archive.lots=current?.lots
      delete packs.outer
    }
    if(name==='宫城殿宇'){
      archive.palace=await packs.palace
      delete packs.palace
    }
    if(name==='店面细部'){
      if(archive.palace){
        packs.stats.palace=archive.palace.cells.stats
        archive.cells=combineCells(archive.cells,archive.palace.cells)
        delete archive.palace
      }
      if(wallAssets.cells){
        packs.stats.walls=wallAssets.cells.stats
        archive.cells=combineCells(archive.cells,wallAssets.cells)
      }
      if(archive.cells&&!location.hash){
        // Overlap default-spawn streaming with the remaining shop and street
        // assembly. Other entry points use the resolved travel pose below.
        const {x,z,pitch,yaw}=destinations[0],preview=camera.clone()
        preview.position.set(x,1.67,z)
        preview.rotation.set(pitch,-yaw,0,'YXZ')
        archive.cells.update(preview,low,times[1].sun)
      }
      current?.close?.()
      current=await packs.kits
      archive.frontages=current
      delete packs.kits
    }
    if(name==='整合街坊'){
      current?.close?.()
      current=null
      delete archive.frontages
    }
  },12,()=>current?.checkpoint?.()??archive.cells?.checkpoint())
  stage('行人与车马')
  const weather=weatherState(city.districts.year)
  const sky=createHorizon(scene,renderer,city.water,low,weather)
  const updateClearDistance=installClearDistance(scene,params)
  const movers=city.movers??[]
  const travel=createTravel(city.solid,motor,movers,city.districts)
  const showPitches=residentsEnabled?bridgeNightPitch(scene,movers,city.marketMaterials):null
  // Comparison links carry a fixed camera index, never arbitrary coordinates.
  const link=location.hash.match(/^#(cinema|garden|course|infill|verges|bend|relief|precinct|rainbow|enclosure|banks|skylight|kiln|plots|work|dense|hills|spire|wick|lime|stoop|alley|copse|loft|lintel|silk|central|reach|joinery|grove|bounce|kerb|rooftop|ground|yard|district|palace|animal|people|song|weathering|folio|atelier|wards|capital|bian|lantern|crown|harvest|patina|breeze|tour|carving|eaves|lanes|depth|courts|sky)-(\d+)$/)
  const routes={cinema:cinemaViews,garden:gardenViews,course:courseViews,infill:infillViews,verges:vergesViews,bend:bendViews,relief:reliefViews,precinct:precinctViews,rainbow:rainbowViews,enclosure:enclosureViews,banks:banksViews,skylight:skylightViews,kiln:kilnViews,plots:plotViews,work:workViews,dense:denseViews,hills:hillsViews,spire:spireViews,wick:wickViews,lime:limeViews,stoop:stoopViews,alley:alleyViews,copse:copseViews,loft:loftViews,lintel:lintelViews,silk:silkViews,central:centralViews,reach:reachViews,joinery:joineryViews,grove:groveViews,bounce:bounceViews,kerb:kerbViews,rooftop:rooftopViews,ground:groundViews,yard:yardViews,district:districtViews,palace:palaceViews,animal:animalViews,people:peopleViews,song:songViews,weathering:weatheringViews,folio:folioViews,atelier:atelierViews,wards:wardsViews,capital:capitalViews,bian:bianViews,lantern:lanternViews,crown:crownViews,sky:skyViews,courts:courtsViews,depth:depthViews,lanes:lanesViews,eaves:eavesViews,carving:carvingViews,tour:tourViews,harvest:harvestViews,patina:patinaViews,breeze:breezeViews}
  const address=location.hash.match(/^#lot-(\d+)$/)
  const fronts=address&&city.structures.map(b=>b.frontage).filter(Boolean)
  const lot=fronts&&fronts.find(b=>b.id===Number(address[1]))
  const approach=new Map([
    ['#canal-landing',[0,-321,Math.PI,.045]],
    ['#west-market',[-390.28,19,Math.PI/2,.035]],
    ['#east-market',[237,-19,Math.PI/2,.035]],
    ['#chen-gate',[1100,-4834,Math.PI,.036]],
    ['#xun-gate',[0,2774,0,.078]],
    ['#south-row',[1,1574,0,.06]],
    ['#north-avenue',[0,-387,Math.PI,.065]],
    ['#north-books',[385.323,-2742.557,-1.617772,.105]],
    ['#north-incense',[1126.670,-3527.775,-1.807074,.105]],
    ['#north-fruit',[404.138,-2859.276,-1.617772,.105]],
    ['#north-cakes',[419.875,-2447.919,-.147258,.105]]
  ]).get(location.hash)
  const shot=approach?{place:0,feet:[approach[0],0,approach[1]],yaw:approach[2],pitch:approach[3]}:
    lot?doorstep(fronts,lot,travel):link && routes[link[1]][Number(link[2])-1]
  let time=shot?.phase ?? (location.hash==='#yu'?3:location.hash==='#bian-film'?0:1)
  const [probes,wardBounce]=await field
  // The requested hour is known now, including direct night and dawn
  // links. Reapplying it in setTime leaves the texture versions unchanged.
  probes.set(time)
  stageTextures(renderer,log,'bounce',fast?[probes.map]:[probes.map,probes.bounce.map])
  if(shot){
    travel.go(shot.place)
    travel.state.p.set(...shot.feet)
    Object.assign(travel.state,{yaw:shot.yaw,pitch:shot.pitch,zoom:shot.zoom??1,flight:!!shot.flight})
  }
  const visitName=visitLinks[location.hash.slice(1)||(game?'dispensary':'')]
  const visitIndex=visitName?destinations.findIndex(d=>d.name===visitName):-1
  if(visitIndex>=0)travel.go(visitIndex)
  if(location.hash==='#stone-market')travel.go(destinations.indexOf(marketEntry))
  if(location.hash==='#market-court'){
    travel.go(destinations.indexOf(marketEntry))
    travel.state.p.x=teaCourt.entryX
    travel.state.yaw=clay||newFronts?Math.PI/2:teaCourt.yaw
  }
  if(location.hash==='#south')travel.go(8)
  if(location.hash==='#fanlou')travel.go(2)
  if(location.hash==='#yu'){
    travel.go(4)
    travel.state.pitch=.09
  }
  if(location.hash==='#tea'){
    travel.state.p.set(-38.2,0,-21.4)
    Object.assign(travel.state,{yaw:-.34,pitch:.156})
  }
  const {state}=travel
  if(tingyu){
    state.p.set(-32,0,21.85)
    Object.assign(state,{yaw:Math.PI,pitch:-.166,zoom:1.28})
  }
  const cast=params.get('cast')
  const showCast=params.get('people')!=='0'&&!baking&&!captureShops&&(!shot||people)
  const inspectCast=showCast&&allStreetCasts.includes(cast)
  if(inspectCast)faceResidents(travel,camera,cast)
  const groups150=showCast?allStreetCasts.map(key=>streetResidents(scene,travel.worldHeight,key,inspectCast&&key===cast)):[]
  if(inspectCast)await groups150.find(group=>group.cast===cast).ready()
  const cells=archive.cells
  if(cells){
    travel.aim(camera)
    cells.update(camera,low,times[shot?.phase??1].sun)
    window.addEventListener('pagehide',e=>{if(!e.persisted)cells.close()})
  }
  let prefetch
  if(typeof Worker!=='undefined'){
    try{
      prefetch=prefetchWards(new WardWorker(),city.districts.pages,wardSize,low)
      prefetch.update(state.p)
      window.addEventListener('pagehide',e=>{if(!e.persisted)prefetch.stop()})
    }catch(error){console.warn('街坊预取不可用，按需生成',error.message)}
  }
  state.thirdPerson=!inspectCast&&(tingyu||!(shot||baking||captureShops||location.hash==='#caravan'))
  let crowd,named,porters,passengers
  const bodies=streetBodies(motor.rapier,travel)
  if(boats)await bindBoatCrew(scene,library)
  if(needsCitizens){
    const {scene:avatar,animations:clips}=library.get('药铺伙计')
    if(game)named=namedActors(game,scene,avatar,clips,library,travel)
    if(residentsEnabled){
      crowd=residents(scene,avatar,clips,library,low,city.districts,addresses,travel.worldHeight,city.structures,bodies)
      passengers=ferryPassengers(scene,city.districts.rainbowFerry,avatar,clips,crowd.roots,low,library)
      porters=grainPorters(scene,city.grain,avatar,clips,library,low,travel.worldHeight)
    }
  }
  const player=await createPlayer(scene,travel,null,models)
  travel.topple=nearby=>nearby?crowd?.toppleNearest(state.p):player.topple()
  // The optional tracking link leaves all ordinary walking starts alone.
  let tracking=location.hash==='#caravan'
  function followWagon(){
    const [horse,wagon]=city.movers
    const x=(horse.x+wagon.x)/2,z=(horse.z+wagon.z)/2
    state.p.set(x+3.9,2.38,-21.47)
    state.yaw=Math.atan2(-3.9,state.p.z-z)
    state.pitch=-Math.atan2(3.05,Math.hypot(3.9,state.p.z-z))
  }
  if(tracking){
    travel.go(8)
    state.flight=true
    followWagon()
    const stop=()=>{
      tracking=false
      for(const event of ['pointerdown','keydown','wheel'])window.removeEventListener(event,stop,true)
    }
    for(const event of ['pointerdown','keydown','wheel'])window.addEventListener(event,stop,true)
  }
  const smoke=autumn(scene,city.structures,weather)
  await wardBounce.prepare?.(state.p)
  probes.wardBounce=wardBounce
  const light=lamplight(scene,lampGrid,probes,city.solid,weather,city.districts.field,true,await staticLights)
  stageTextures(renderer,log,'lamps',fast?[light.map]:[light.lanterns,light.map])
  const antialias=params.get('aa')==='smaa'||(!params.has('aa')&&quality==='high')
  stage('光影与天气')
  const render=cityPass(renderer,scene,camera,city,low,weather,probes,light,antialias,fast,player.walkingRoot)
  library.roster.prepare(render.prepareResidents)
  for(const group of groups150)group.prepare(render.prepareResidents)
  let room
  if(tingyu){
    stage('听雨楼大堂')
    room=await loadTingyu(scene.getObjectByName('主角'))
    scene.add(room.mesh)
  }
  function setSeason(key,instant=false){
    if(!weather.year.set(key,instant))return
    const button=document.getElementById('season')
    button.textContent=seasons[key][0]
    button.setAttribute('aria-label','当前'+button.textContent+'季，切换四季')
    city.water.mesh.forceUpdate=true
  }
  const season=shot?.season??params.get('season')
  setSeason(Object.hasOwn(seasons,season)?season:'autumn',true)
  let previewHour=null
  function setWeather(key,instant=false){
    if(!weather.set(key,instant))return
    if(game)previewHour=game.world.forecast.index
    weatherLabel(key)
  }
  function weatherLabel(key){
    const button=document.getElementById('weather')
    button.querySelector('svg').outerHTML=skySign(key)
    button.querySelector('span').textContent=forecasts[key][0]
    button.setAttribute('aria-label','当前'+forecasts[key][0]+(game?'，查看预报':'，切换天气'))
    city.water.mesh.forceUpdate=true
  }
  if(game)weatherLabel(game.world.forecast.key)
  else setWeather(shot?.weather??(Object.hasOwn(forecasts,params.get('weather'))?params.get('weather'):'clear'),true)
  function setTime(i){
    wardBounce.set(i)
    time=i
    reflection?.set(time)
    city.setHour(time)
    sky.set(time)
    light.set(time)
    city.water.mesh.forceUpdate=true
    if(!game)document.getElementById('period').textContent=times[time].hour
  }
  async function photo(){
    render(scene,time)
    const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    if(!image)throw new Error('Empty image')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(image)
    a.download='汴京留影-'+Date.now()+'.png'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }
  const meter=frameMeter(renderer,low,fast)
  function viewFor({x,z,yaw,pitch,roof}){
    const view=camera.clone()
    view.position.set(x,roof?12:1.67,z)
    view.rotation.set(pitch,-yaw,0,'YXZ')
    view.zoom=1
    view.updateProjectionMatrix()
    const focus=sky.focus.clone()
    if(Math.hypot(x-focus.x,z-focus.z)>47)focus.set(Math.round(x/36)*36,0,Math.round(z/36)*36)
    return [view,low,times[time].sun,focus]
  }
  const navigation=destinationLoader(destinations,viewFor,cells,prefetch,wardBounce)
  const candidate=game&&interactionTargets(game,travel,named.actors,camera)
  const hud=controls(travel,city,time,setTime,photo,weather,setWeather,navigation,setSeason,game,candidate)
  bindDistrictFooting((x,z,axisX,level)=>{
    const {p}=state
    if(p.x!==x||p.z!==z||hud.walk.active||state.lensHeight!=null||
      state.air||state.flight||state.ride||state.swimming||state.ragdoll||state.onPunt||state.ferry)return false
    // p.y 与步行支撑均按当地地形基准计。先核对拱面，再排除横向的栏顶和投盏台。
    if(p.y<=0||Math.abs(p.y-level)>.45)return false
    const middle=travel.height(axisX,z,p.y)
    return middle>0&&Math.abs(p.y-middle)<=.04
  })
  if(game)window.addEventListener('pagehide',e=>{
    if(!e.persisted){named.dispose();game.dispose()}
  })
  const auto=quality==='auto'||fast?resolutionGovernor(low,next=>{
    scale=next
    render.setScale(scale)
    resize()
  },fast):null
  // An opt-in probe can record the normal loop, including the very first
  // controller update. Production frames never allocate a timeline or fence.
  const trace=params.has('debug')?window.__bladeFrameProbe:null
  const profile=frameProfile(renderer,render,{camera,shadow:sky.sun.shadow.camera,mirror:render.reflectionCamera},
    {backend,gpu,quality,low,antialias,three:T.REVISION,manual:params.has('manual'),
      fallbackAdapter:renderer.backend.device?.adapterInfo?.isFallbackAdapter??null})
  const refreshProfile=profilePanel(profile,params)
  let last=performance.now(),elapsed=0
  const fauna=animals(scene,travel.height,low)
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return
    fauna.dispose()
    city.workshops.dispose()
    city.districts.details.dispose()
    city.districts.terraces.dispose()
    city.districts.shopDetails.dispose()
    city.districts.courtDetails.dispose()
    city.districts.neighborhoods.dispose()
    landmarks.dispose()
    for(const group of groups150)group.dispose()
    passengers?.dispose()
    porters?.dispose()
    crowd?.dispose()
    library.roster.dispose()
    models[0].scene.removeFromParent()
    releaseLibraryModel(models[0])
  })
  // A direct animal view should include its subject on the first frame.
  if(link?.[1]==='animal'&&shot?.species)await Promise.all([shot.species,...shot.also??[]].map(fauna.prepare))
  const nextStreetFrame=streetFrames()
  const startOfMove=state.p.clone()
  let previousWorld,wasPlaying=false
  if(game)document.addEventListener('visibilitychange',()=>{wasPlaying=false})
  function frame(now){
    const frameStart=performance.now()
    const external=trace?.(now,state.p,renderer)
    const measure=profile.running&&!document.hidden&&profile.begin(now,frameStart)
    const mark=external&&measure?stage=>{external(stage);measure(stage)}:external||measure||null
    if(!hud.active()&&!document.hidden)auto?.(now-last,render.timings.ms)
    const dt=Math.min(.1,Math.max(0,(now-last)/1000))
    last=now
    elapsed+=dt
    const controlled=!tracking&&!hud.active()&&!hud.walk.active
    const playing=controlled&&!document.hidden&&!navigation.pending
    if(game){
      // Ignore the interval containing a resume, wait or successful import.
      const jumped=previousWorld!==game.world
      if(playing&&wasPlaying&&!jumped)game.advance(dt)
      wasPlaying=playing
      previousWorld=game.world
      const {phase,forecast}=previousWorld
      if(time!==phase)setTime(phase)
      if(jumped||previewHour!==forecast.index)previewHour=null
      if(previewHour===null&&weather.key!==forecast.key)weatherLabel(forecast.key)
      weather.advance(dt,elapsed,previewHour===null?forecast:undefined)
    }else weather.advance(dt,elapsed)
    startOfMove.copy(state.p)
    if(tracking)followWagon()
    else if(!hud.active())hud.move(dt)
    mark?.('controller')
    travel.aim(camera)
    const proposedX=state.p.x,proposedZ=state.p.z
    const street=nextStreetFrame({
      now:elapsed,position:state.p,zoom:state.zoom,camera,time,ride:state.ride,
      quiet:time===3||weather.climate.value.x>.7,
      wet:Math.max(weather.climate.value.x,weather.climate.value.y),
      start:controlled&&!state.flight&&!state.swimming&&!state.ragdoll&&!state.onPunt?startOfMove:null,
      heroFall:player.activeFall()
    })
    const jobs=crowd?.step(street)
    showPitches?.(jobs)
    fauna.step(street,crowd?.roots)
    if(state.p.x!==proposedX||state.p.z!==proposedZ)travel.aim(camera)
    player(dt)
    for(const group of groups150)group.update(state.p,dt)
    state.splash=city.water.swimWake.update(state,elapsed,dt)
    const known=named?.update(dt,camera,playing)
    hud.exchange?.update(playing,!tracking&&!document.hidden&&!navigation.pending&&!hud.walk.active)
    const focus=travel.keys.has('KeyN')&&(known||crowd?.focus(state.p,camera))
    hud.update(elapsed,jobs,known||crowd?.speaker,camera,focus)
    mark?.('actors')
    prefetch?.update(state.p)
    wardBounce.update(state.p)
    sky.update(elapsed,state.p)
    updateClearDistance?.(time,state.p.y,weather.climate.value)
    room?.update(camera,state,times[time],sky.sun,weather.climate.value,light.power.value)
    cells?.update(camera,low,times[time].sun,sky.focus,!hud.active()&&elapsed>.8,now)
    mark?.('stream')
    smoke(elapsed,time)
    city.update(elapsed,state.p,weather.climate.value)
    porters?.update(street,crowd?.roots)
    passengers?.update(street,hud.active()||document.hidden)
    mark?.('city')
    city.cull(camera.position,camera)
    renderer.toneMappingExposure=times[time].gain*probes.adapt(camera.position,dt,city.districts.field)
    renderer.info.reset()
    const shadow=sky.sun.shadow,initial=shadow.needsUpdate&&!shadow.map
    mark?.('cull')
    if(pipelines){
      pipelines.draw(()=>render(scene,time))
      if(pipelines.closed)pipelines=null
    }else render(scene,time)
    // r185 leaves the initial request dirty when allocating the depth
    // texture changes its version. Both views now use the same caster layers.
    // Consume only that allocation request, never a later hour or region change.
    if(initial&&shadow.map?.depthTexture?.version>0&&!shadow.autoUpdate)shadow.needsUpdate=false
    mark?.('submit')
    if(measure){
      profile.end({scale,time,weather:weather.key,position:state.p.toArray(),
        camera:camera.position.toArray(),rotation:camera.quaternion.toArray()})
      refreshProfile(now)
    }
    meter(now,auto?scale:undefined,render.timings.ms,performance.now()-frameStart)
  }
  T.DefaultLoadingManager.itemEnd('kaifeng-city')
  await assets
  if(render.crossing)stageCrossing(renderer,log,render.crossing)
  stage('绘制首帧')
  setTime(time)
  if(location.search.includes('debug')){
    window.__blade={bodies,light,startup:{marks,hits,start,textures,preload,decode:packs.stats,vertexUpload},prefetch,backend,sunIndexStats,travel,scene,camera,renderer,city,walk:hud.walk,setTime,setWeather,setSeason,weather,frame,sky,low,probes,render,reflection}
    window.__blade.viewStats=enabled=>viewStats(renderer,enabled)
    window.__blade.navigationPending=()=>navigation.pending
    window.__blade.profile=profile
    window.__blade.residentReady=async()=>{
      await Promise.all([library.roster.idle(),...groups150.map(g=>g.idle())])
      return {...library.roster.stats,models:library.size,street:groups150.reduce((n,g)=>n+g.count,0)}
    }
    if(game)window.__blade.game=()=>game.inspect()
    if(baking)window.__blade.captureProbe=()=>captureFanlouProbe(scene,renderer)
  }
  if(window.__blade&&new URLSearchParams(location.search).has('manual')){loading.remove();return}
  frame(last)
  loading.remove()
  if(backend==='webgpu'&&!params.has('eagerFrame'))firstPresentation(renderer,frame,travel,()=>tracking||hud.walk.active||hud.active(),log)
  else renderer.setAnimationLoop(frame)
}
start().catch(err=>{
  console.error(err)
  const stage=loading.querySelector('small')?.textContent.split('·').pop().trim()
  const backend=canvas.dataset.backend
  const message=err?.message||err?.type||String(err)
  const safe=new URL(location.href)
  safe.searchParams.set('backend','webgl2')
  safe.searchParams.set('quality','low')
  safe.searchParams.set('decode','main')
  safe.searchParams.set('fullLight','1')
  // Some Chromium versions accept a dictionary, not r185's identity
  // swizzle. A fresh canvas is required to switch away from WebGPU.
  if(backend==='webgpu'&&/swizzle|GPUTexture.*createView|createView.*GPUTexture/i.test(message)&&
     !new URLSearchParams(location.search).has('backend')){
    location.replace(safe.href)
    return
  }
  loading.classList.add('failed')
  const title=document.createElement('h2'),detail=document.createElement('p')
  title.textContent='场景未能载入'
  detail.textContent=(backend==='webgpu'?'WebGPU':backend==='webgl2'?'WebGL 2':'图形初始化')+' · '+stage+'\n'+message.slice(0,320)
  const retry=document.createElement('button'),compat=document.createElement('a')
  retry.id='retryCity'
  retry.textContent='重新加载'
  retry.onclick=()=>location.reload()
  compat.id='compatCity'
  compat.href=safe.href
  compat.textContent='使用 WebGL 2 流畅档'
  loading.replaceChildren(title,detail,retry)
  if(safe.href!==location.href)loading.append(compat)
  if(!backend){
    const hint=document.createElement('p')
    hint.textContent='请在浏览器设置中开启图形加速，重启浏览器后再试。'
    loading.append(hint)
  }
})
