import {rampartFinish} from '../capital/rampartFinishNodes.js'
import {caiTrafficWake} from './caiTrafficWake.js'
import {foliageSeason} from './season.js'
import {bianSurface} from './bianSurface.js'
import {raceWake,transitSlope} from './raceWake.js'
import {wardLight} from './wardLight.js'
import {ditchSurface} from './moat.js'
import {reuseTextureChecks} from './textureBindings.js'
import {shareRenderBindings} from './renderBindings.js'
import {bankGraphs} from './bankGraphs.js'
import {byBank} from '../capital/grove.js'
import {fabricPosition} from './fabric.js'
import {fabricSurfaces,retireRigidWind} from '../windCloth.js'
import {boundTimber} from '../capital/passBounds.js'
import {wharfWake,pileGain,shoal} from './quayWater.js'
import {reflectionRange} from './riverWindow.js'
import {waterRange} from '../capital/waterSight.js'
import {clay} from '../capital/marketStudy.js'
import {installClay} from './clay.js'
import {cityBundles} from './cityBundles.js'
import {sharedDraws,sharedSurfaces,canopySurfaces} from './sharedDraw.js'
import {approachGraphs,arrivalGraphs,stageMarks,prepareTurn,turnCandidates,CityRenderer,solidCasters,canopyWind} from './submissions.js'
import {reflectionCadence,gpuTimings} from './cadence.js'
import {wardGround,bankSediment} from './ground.js'
import {pavingWeather} from '../paving.js'
import {atmosphere} from './air.js'
import {skylineVisibility} from './visibility.js'
import {finish} from './finish.js'
import {swimWaves} from './swimWake.js'
import {rainField} from './rain.js'
import {portraitNodes} from './portraits.js'
import {courtFinish} from './courtFinishes.js'
import {courtShadow} from './courtShadow.js'
import {courtProfile} from './courtPatina.js'
import {masonry} from './surfaces.js'
import {quayEnabled,quayFinish} from './quayFinish.js'
import * as T from 'three/webgpu'
import {uniform,vec2,vec3,vec4,float,attribute,uv,texture,texture3D,diffuseColor,materialEmissive,materialRoughness,
  positionWorld,positionLocal,positionGeometry,cameraPosition,cameraWorldMatrix,normalWorld,smoothstep,mix,fract,sin,cos,
  equirectUV,varying,reflector} from 'three/tsl'
import {weatherParticles} from './particles.js'
import {distinguishVertexLayouts,installVertexUpload,trackInstanceBindings,trackWardUploads} from './vertexUpload.js'
import {crossingMaps,turnImages} from './preload.js'
import {workshopSilk} from './workshopSilk.js'
import {turnGeometry} from './turnGeometry.js'

export async function cityRenderer(canvas,params){
  const renderer=new CityRenderer({canvas,antialias:false,trackTimestamp:!params.has('manual')&&(!params.has('quality')||params.get('quality')==='performance'||params.has('gpuTimers')),powerPreference:'high-performance',
    forceWebGL:params.get('backend')==='webgl2'})
  await renderer.init()
  distinguishVertexLayouts(renderer.backend)
  trackInstanceBindings(renderer)
  const native=renderer.backend.isWebGPUBackend
  const backend=native?'webgpu':'webgl2'
  canvas.dataset.backend=backend
  const info=renderer.backend.device?.adapterInfo
  const gl=renderer.backend.gl
  const debug=gl?.getExtension('WEBGL_debug_renderer_info')
  const gpu=native?(info?.isFallbackAdapter?'SwiftShader':[info?.vendor,info?.description].join(' ')):
    gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
  renderer.cityOptions={districts:!params.has('noDistricts'),bundles:!params.has('noBundles'),blocks:!params.has('noBlocks'),warm:!params.has('noWarm')}
  renderer.cityOptions.skyTransition=params.get('skyTransition')==='1'
  renderer.cityOptions.treeTints=native&&!params.has('noTreeTints')
  renderer.cityOptions.stageCrossing=native&&params.get('quality')==='high'&&params.has('stageCrossing')
  renderer.cityOptions.turnImages=native&&params.get('quality')==='high'&&params.has('turnImages')
  renderer.cityOptions.turnGeometry=native&&params.get('quality')==='high'&&!params.has('noTurnGeometry')
  renderer.cityOptions.wardTints=native&&!params.has('noWardTints')
  renderer.cityOptions.bianSurface=!params.has('noBianSurface')
  renderer.cityOptions.rangeLOD=native&&!params.has('fullMirror')
  renderer.cityOptions.seedRiver=native&&!params.has('noRiverSeed')&&!params.has('bankGraphs')&&!params.has('arrivalGraphs')
  renderer.cityOptions.banks=native&&params.has('bankGraphs')
  renderer.cityOptions.arrival=native&&params.has('arrivalGraphs')
  renderer.cityOptions.approach=renderer.cityOptions.seedRiver&&!params.has('noApproach')
  renderer.cityOptions.occlusion=!params.has('noOcclusion')
  renderer.cityOptions.detailSharing=!params.has('noDetailSharing')
  renderer.cityOptions.canopySharing=native&&params.has('canopySharing')
  renderer.cityOptions.reflectionReuse=native&&!params.has('noReflectionReuse')
  renderer.cityOptions.denseRanges=native&&params.get('quality')==='high'&&params.has('denseRanges')&&!params.has('noViewIndex')
  renderer.cityOptions.noViewIndex=native&&params.has('noViewIndex')
  renderer.cityOptions.stockFacing=params.has('stockFacing')
  // R112/R113 remain opt-in. Neither improved both directions of the quay.
  if(native&&!params.has('stockGroups')){
    if(params.has('sharedGroups'))renderer.cityOptions.renderBindings=shareRenderBindings(renderer)
    else if(params.has('textureGroups'))renderer.cityOptions.renderBindings=reuseTextureChecks(renderer)
  }
  const vertexUpload=native&&!params.has('stockUploads')?installVertexUpload(renderer.backend,!params.has('wideIndices'),!params.has('mappedUploads')):null
  if(vertexUpload)vertexUpload.wards=trackWardUploads(renderer.backend)
  return {renderer,backend,gpu,vertexUpload}
}

function basic(old){
  const m=new T.MeshBasicNodeMaterial({side:old.side,transparent:old.transparent,depthWrite:old.depthWrite,
    blending:old.blending,fog:false})
  m.uniforms=old.uniforms
  m.name=old.name
  return m
}
function billboard(p,offset){
  return p.add(cameraWorldMatrix.mul(vec4(offset,0,0)).xyz)
}

// The same scene and node graphs run on both backends. Preserve the uniform
// objects written by the river simulation and the time-of-day controller.
export function cityPass(renderer,scene,camera,city,low,weather,probes,light,antialias=false,fast=false,walkingRoot){
  if(clay)installClay(renderer.library)
  const walker=courtShadow()
  const season=uniform(weather.year.weights)
  const clock=uniform(0),climate=uniform(weather.climate.value),power=uniform(0)
  const air=uniform(scene.fog.color)
  const particles=weatherParticles(renderer,scene,low,clock,climate)
  const rings=rainField(renderer,low,clock,climate)
  const skyAir=atmosphere(low,clock,climate,air,uniform(camera.position))
  let minerals,skyMaps,riverMirror,sunDir,weatherMap,reflections
  const updates=[]
  const scalar=u=>{
    const x=uniform(u.value)
    updates.push(()=>{x.value=u.value})
    return x
  }
  const p=positionWorld
  const water=city.water.mesh
  scene.traverse(o=>{
    if(quayEnabled&&!weatherMap&&o.material?.userData?.streetPaving)weatherMap=pavingWeather.get(o.material.map)
    if(o.material?.userData?.landPlan)minerals=o.material.userData.landPlan.minerals
    if(!o.material?.isShaderMaterial)return
    const old=o.material,u=old.uniforms,m=basic(old)
    if(o===water){
      o.onBeforeRender=()=>{}
      const eye=cameraPosition.sub(p).normalize()
      // Spectrum and rain normals use unsigned RG in [0,1]. Bound their
      // combined slope for the CPU reflection footprint, including gusts.
      const chopGain=.72,fineGain=.46,windGain=.21,calm=.072,rainGain=.19
      const trail=city.water.swimWake
      const wake=swimWaves(trail,p.xz,clock,updates)
      // The lake and the Rainbow Bridge are more than 8 km apart.
      // Even coinciding race wakes peak at .058, below the pile bound.
      const slopeLimit=()=>pileGain+transitSlope+(trail.active(clock.value)?.22:0)+.5*((1+chopGain+fineGain)*(windGain*u.wind.value+calm)+rainGain*climate.value.x)
      const spectrum=u.spectrum.value
      const wind=scalar(u.wind)
      const margin=varying(attribute('riverMargin','vec2'))
      const current=smoothstep(.09,4.2,margin.x.min(margin.y))
      // Cross-fade two short trajectories. An absolute clock multiplied
      // by a varying bank speed would stretch a calm ripple into a line.
      const stream=varying(attribute('riverCurrent','vec2'))
      const drift=stream.mul(current).mul(.118*8/10.4)
      const phase=clock.mul(.125).fract()
      const primary=p.xz.div(10.4).sub(clock.mul(vec2(.025,.039)))
      const wave=t=>texture(spectrum,primary.sub(drift.mul(t))).rgb
      const longWave=mix(wave(phase),wave(phase.add(.5).fract()),phase.mul(2).sub(1).abs()).sub(.5)
      const long=longWave.rg
      const chop=texture(spectrum,p.zx.div(4.7).add(clock.mul(vec2(.038,.017)))).rg.sub(.5)
      const fine=texture(spectrum,p.xz.div(1.75).add(clock.mul(vec2(-.037,.068)))).rg.sub(.5)
      const bian=bianSurface(renderer.cityOptions?.bianSurface!==false,{
        p:p.xz,stream,margin,longWave,chop,fine,clock,tracks:city.traffic.tracks
      })
      const ripples=rings.sample(p.xz,cameraPosition.sub(p).length())
      const pile=wharfWake(p.xz,clock,cameraPosition.sub(p).length())
      const boats=raceWake(p.xz,clock,city.race.tracks)
        .add(bian.transit)
        .add(caiTrafficWake(p.xz,clock,city.cai.tracks,city.grain.tracks))
      const slope=pile.xy.add(boats.xy).add(long.add(bian.chop.mul(chopGain)).add(bian.fine.mul(fineGain)).mul(wind.mul(windGain).add(calm))).add(ripples.xy.mul(rainGain)).add(wake.xy.clamp(-.22,.22))
      const n=vec3(slope.x,1,slope.y).normalize()
      // A moving sky highlight keeps the wave field and weather without
      // a second scene submission in the performance preset.
      let reflection
      if(fast){
        const skyRay=eye.negate().reflect(n)
        const sky=scene.getObjectByName('薄云').material.uniforms
        const cloud=texture(sky.day.value,equirectUV(skyRay)).rgb
        const daylight=scalar(sky.night).oneMinus().mul(climate.w.mul(-.7).add(1))
        reflection=mix(uniform(u.sky.value),cloud,daylight.mul(.38)).mul(skyRay.y.clamp().mul(.48).add(.52))
      }else{
        const mirror=reflector({target:o,resolutionScale:low?.34:.62,bounces:false,depth:true})
        riverMirror=mirror
        // The CPU crop and shader must agree even on a reused reflection.
        const horizon=uniform(waterRange)
        if(renderer.cityOptions?.rangeLOD){
          renderer.cityOptions.mirrorRange=horizon
          updates.push(()=>{horizon.value=reflectionRange(camera,renderer.domElement.height)})
        }
        reflections=reflectionCadence(mirror,camera,water,low,slopeLimit,renderer.cityOptions)
        // Project a point on the water and the current reflected eye into
        // the cached oblique view. For a hit H = surface - t * origin in
        // homogeneous coordinates, solve H.z / H.w = sampled device depth.
        const surface=uniform(reflections.clip).mul(vec4(p,1))
        const origin=uniform(reflections.eye)
        const project=q=>q.xy.div(q.w.max(.001)).mul(vec2(.5,-.5)).add(.5)
        const depth=mirror.getDepthNode()
        depth.uvNode=project(surface).clamp(.002,.998)
        const t=depth.mul(surface.w).sub(surface.z).div(depth.mul(origin.w).sub(origin.z).max(.001)).clamp()
        const coord=project(surface.sub(origin.mul(t)))
        const edge=coord.min(coord.oneMinus())
        const coverage=smoothstep(-.012,0,edge.x.min(edge.y))
        const reach=cameraPosition.sub(p).length()
        mirror.uvNode=coord.add(bian.bend(slope,t,reach).mul(vec2(.12,.34))).clamp(.002,.998)
        const distanceFade=smoothstep(horizon.mul(.7),horizon,reach).oneMinus()
        reflection=mix(uniform(u.sky.value),mirror.rgb,climate.x.mul(-.31).add(.81).mul(coverage).mul(distanceFade))
      }
      const spec=bian.glint(n.dot(eye.add(uniform(u.sunset.value)).normalize()).clamp().pow(170))
      const fresnel=bian.fresnel(n.dot(eye).clamp().oneMinus().pow(3).mul(.68).add(.19))
      const volume=shoal(uniform(u.body.value),margin,longWave.z,scalar(u.daylight),eye.y)
      m.colorNode=mix(volume,reflection,fresnel).mul(pile.z.oneMinus())
        .mul(slope.y.add(1)).add(air.mul(wake.z.add(boats.z)).mul(.86)).add(air.mul(ripples.z).mul(.21)).add(vec3(2.8,2.1,1.45).mul(spec).mul(scalar(u.gleam)))
      m.fog=true
    }else if(u.day){
      skyMaps={day:u.day.value,night:scalar(u.night)}
      const dir=positionGeometry.normalize()
      const st=equirectUV(dir).add(vec2(clock.mul(.0009),0))
      const high=uniform(u.high.value),haze=uniform(u.low.value)
      const clouds=mix(texture(u.day.value,st).rgb,texture(u.evening.value,st).rgb,smoothstep(1,2,scalar(u.phase)))
      sunDir=uniform(u.sun.value)
      const sun=dir.dot(sunDir).clamp()
      const sky=mix(haze,high,smoothstep(0,.61,dir.y))
      const lit=sky.mul(.62).add(clouds.mul(.78))
      const transition=renderer.cityOptions?.skyTransition?sunDir:null
      m.colorNode=mix(air,mix(skyAir.clouds(dir,lit,sun,skyMaps.night,uniform(u.cloud.value),transition),high,skyMaps.night.mul(.94)),smoothstep(0,.135,dir.y).mul(climate.w.mul(-.62).add(1)))
      m.positionNode=positionGeometry.normalize().mul(2310).add(cameraPosition)
    }else if(u.woodland){
      const offset=positionGeometry.sub(cameraPosition),d=offset.length().max(.001),tail=d.sub(1260).max(0)
      m.positionNode=cameraPosition.add(offset.div(d).mul(d.min(1260).add(tail.mul(1010).div(tail.add(1010)))))
      // Only the lower belt of this panorama contains trees. Mirror it
      // across oblique world axes and use it for variation, never sky colour.
      const q=positionGeometry
      const woods=st=>{
        const fold=fract(st.mul(.5)).mul(2).sub(1).abs().oneMinus()
        return texture(u.woodland.value,vec2(fold.x,fold.y.mul(.236).add(.014))).g
      }
      const grain=woods(vec2(q.x.add(q.z.mul(.54)),q.z.mul(.6).sub(q.y.mul(1.4))).div(vec2(396,48)))
      const grove=woods(vec2(q.z.sub(q.x.mul(.42)),q.y.add(q.z.mul(.23))).div(vec2(837,121)).add(.26))
      const sun=uniform(u.sun.value),phase=scalar(u.phase)
      const normal=normalWorld.mul(normalWorld.y.lessThan(0).select(-1,1))
      const slope=smoothstep(.48,.95,normal.y.add(grain.sub(.5).mul(.18)))
      const base=mix(vec3(.13,.107,.095),vec3(.042,.083,.067),slope)
      const snow=climate.y.mul(slope).mul(smoothstep(0,146,q.y.add(grove.mul(56))))
      const terrain=mix(base,vec3(.72,.78,.83),snow)
        .mul(normal.dot(sun).clamp().mul(.84).add(.37)).mul(grain.add(grove).mul(.52).add(.64))
        .mul(phase.equal(3).select(.095,1))
      // Use true distance before depth compression. Let the foothills
      // disappear into exactly the same air colour as the city and sky.
      const rim=offset.normalize().dot(sun).clamp().pow(6)
      const veil=smoothstep(0,d.mul(.012).add(39),q.y.mul(grove.mul(.5).add(.84)))
      const strength=climate.w.mul(-.66).add(1).mul(climate.z.oneMinus()).mul(veil)
      const haze=smoothstep(520,7700,d).mul(.48).add(.22)
      const light=vec3(.072,.024,.009).mul(phase.equal(2).select(1,0)).mul(rim)
      m.colorNode=mix(air,mix(terrain,air.add(light),haze),strength)
    }else if(u.soft){
      const a=attribute('anchor','vec4'),seed=attribute('seed','vec2')
      const h=fract(seed.y.add(clock.mul(.091).div(a.w)))
      const drift=vec3(h.mul(h).mul(-4),h.mul(8),seed.x.sub(.5).mul(h)).mul(a.w)
      m.positionNode=billboard(a.xyz.add(drift),positionGeometry.xy.mul(a.w.mul(h.mul(4).add(2))))
      m.colorNode=uniform(u.tint.value)
      m.opacityNode=texture(u.soft.value,uv()).a.mul(varying(sin(h.mul(Math.PI)))).mul(.078)
    }else if(u.gain&&u.t){
      const a=attribute('lantern','vec4'),cycle=fract(a.z.add(clock.mul(.006)))
      const at=vec3(a.x.sub(cycle.mul(12)),cycle.mul(cycle).mul(54).add(13),a.y.add(cycle.mul(4)))
      const glow=old.blending===T.AdditiveBlending
      m.positionNode=glow?billboard(at,positionGeometry.xy.mul(3.5)):at.add(positionGeometry.mul(a.w))
      m.colorNode=vec3(3.4,.88,.16)
      m.opacityNode=scalar(u.gain).mul(varying(sin(cycle.mul(Math.PI)))).mul(glow?uv().sub(.5).length().mul(-12).exp():1)
    }else throw Error('Missing TSL material for '+o.name+' '+Object.keys(u))
    o.material=m
  })
  const ward=probes.wardBounce
  const wardUV=p.xz.sub(uniform(ward.center)).div(432).add(.5).clamp(.005,.995).mul(.5)
  const bounce=texture(ward.map,wardUV)
  const local=texture3D(probes.map,p.xzy.add(vec3(128,112,0)).div(vec3(256,224,20)))
  const centre=smoothstep(95,115,p.xz.abs().max(p.zx.abs()).x).oneMinus()
  const baseLight=mix(vec3(1,.81,.6).mul(bounce.gba.dot(uniform(ward.sun))).mul(.42),local.rgb.mul(local.rgb).mul(1.18),centre)
  const lightField=texture(light.map,p.xz.mul(vec2(1/256,-1/256)).add(.5))
  const lamp=lightField.r.mul(centre).mul(power)
  const field=city.districts.field
  const delta=p.xz.sub(uniform(field.center))
  const marks=texture(field.map,delta.div(128).add(.5).mul(vec2(1,.25)))
  const near=smoothstep(48,64,delta.abs().x.max(delta.abs().y)).oneMinus()
  const warm=lamp.add(marks.r.mul(near).mul(power))
  // Performance mode already uses the city probes and lamp pools alone.
  // Avoid even constructing bindings for volumes that are not resident.
  const amber=vec3(1,.44,.14)
  let reflected
  if(fast)reflected=baseLight.add(amber.mul(warm))
  else{
    const volume=texture3D(light.lanterns,vec3(p.xz.div(256).add(.5),p.y.mul(1.5).add(1).clamp(.5,25.5).div(26)))
    const glow=warm.add(volume.r.mul(centre).mul(power).mul(1.4))
    // Use the original XYZ layout. The vertical thirds encode inward, upper
    // and lower normals, sampled at texel centres to prevent band bleeding.
    const coord=p.add(normalWorld.mul(.205)).add(vec3(16,0,-34)).div(vec3(32,32,64))
    const st=coord.clamp(vec3(.00521,.00521,.00261),vec3(.99479,.328125,.99739))
    const side=texture3D(probes.bounce.map,st).rgb
    const vertical=texture3D(probes.bounce.map,st.add(vec3(0,normalWorld.y.greaterThan(0).select(float(1/3),float(2/3)),0))).rgb
    const street=mix(side.mul(side),vertical.mul(vertical),normalWorld.y.mul(normalWorld.y))
    const edge=vec3(16,10.6667,32).sub(p.sub(vec3(0,0,66)).abs())
    const lit=mix(baseLight,street.mul(1.81),smoothstep(.05,2.8,edge.x.min(edge.y).min(edge.z)).mul(.78))
    reflected=lit.add(amber.mul(glow))
  }
  const exposure=smoothstep(-.83,-.18,p.y.add(2.11).sub(lightField.b.mul(51))).max(centre.oneMinus())
  const localWard=wardLight(field,delta,marks,near,power)
  const wet=climate.x.mul(normalWorld.y.clamp()).mul(exposure)
  const shelteredWet=wet.mul(localWard.sheltered.oneMinus())
  const foot=lightField.g.mul(centre).max(marks.g.mul(near))
  // Node IDs enter the Three.js material program key. Build the common
  // subgraphs once per city. Material accessors still resolve each object's
  // own colour, maps, emission and roughness at draw time.
  const bounceLight=diffuseColor.rgb.mul(reflected)
  const ordinary=materialEmissive.add(bounceLight)
  const lantern=materialEmissive.mul(power.mul(1.6).add(.16)).add(bounceLight)
  const underRoof=ordinary.add(diffuseColor.rgb.mul(localWard.light))
  const rainRoughness=wetness=>materialRoughness.mul(wetness.mul(-.56).add(1)).max(.09)
  const roofRoughness=rainRoughness(shelteredWet),outdoorRoughness=rainRoughness(wet)
  const flex=uv().y.mul(.04).mul(climate.x.add(1))
  const leaf=canopyWind(positionLocal.add(vec3(sin(clock.mul(2).add(positionLocal.x)).mul(flex),0,0)))
  const cache=new WeakMap()
  // CPU submission reuse is independent of the performance preset's
  // lighting, reflection and distance settings. Include auto on high detail.
  const reuse=fast||(!low&&renderer.cityOptions?.detailSharing)
  const sharing=reuse?sharedDraws(renderer,camera):null
  const crossing=renderer.cityOptions?.stageCrossing?new Set():null
  const images=!clay&&renderer.cityOptions?.turnImages?turnImages(renderer):null
  let fabric
  function convert(source,frame){
    if(!source||source.isNodeMaterial||!source.isMeshStandardMaterial&&!source.isMeshLambertMaterial)return source
    const key=frame??source
    if(cache.has(key))return cache.get(key)
    if(!clay&&crossing)crossingMaps(source,crossing)
    images?.add(source)
    const m=renderer.library.fromMaterial(source)
    cache.set(key,m)
    if(source.userData.orchard)weather.year.bind(m,source.userData.orchard)
    if(!clay)foliageSeason(source,m,season)
    const wardReceiver=source.userData.wardSurface||source.userData.landPlan||
      source.userData.courtFinish==='stone'||source.userData.courtFinish==='wood'||source.userData.courtStone
    const rain=wardReceiver?shelteredWet:wet
    if(!clay&&source.userData.wardTiles){
      // Roof courses have UVs offset by whole repeats. Other faces
      // keep their baked colour and zero UVs within the same draw.
      const tile=texture(source.userData.wardTiles,uv()).rgb
      m.colorNode=mix(vec3(1),tile.mul(1.45),smoothstep(0,1,uv().x))
    }
    if(!clay&&source.userData.landPlan){
      // Farm height contributes to the perturbed normal. Sampling that
      // normal for rain inside arable's conditional would emit the normal
      // assignment *inside* the farmland branch and leave city streets unlit.
      const runoff=climate.x.mul(exposure).mul(localWard.sheltered.oneMinus())
      m.colorNode=wardGround(source,field.soil,delta,sunDir,skyMaps.night,m,runoff,season)
    }
    if(source.name==='窗台·藤叶'||source.name==='枝叶·冠层'){
      m.positionNode=leaf
      if(sharing&&!clay&&!source.userData.pear&&source.name==='枝叶·冠层'&&source.alphaTest>0&&!source.transparent&&
         source.isMeshLambertMaterial&&source.map&&!source.alphaMap&&!source.alphaHash&&
         source.side===T.DoubleSide&&renderer.cityOptions?.canopySharing)canopySurfaces.add(m)
    }
    if(clay){
      if(!source.transparent&&!source.alphaTest)solidCasters.add(m)
      if(source.userData.streetPaving)weatherMap??=pavingWeather.get(source.map)
    }else if(!source.transparent&&!source.alphaTest){
      m.emissiveNode=source.userData.glow?lantern:wardReceiver?underRoof:ordinary
      if(source.userData.arcade){
        // Model broad skylight returned by the stone apron into the recessed
        // fascia. Preserve the lacquer albedo, carved lettering and baked AO.
        const outside=normalWorld.xz.length().mul(.72).add(.28)
        const noon=smoothstep(-.05,.45,sunDir.y)
        const strength=source.userData.arcade==='sign'?.64:.19
        m.emissiveNode=ordinary.add(diffuseColor.rgb.mul(outside,noon,strength))
      }
      if(source.userData.blades){
        // Backlit individual leaves use the market's two-sided transmission.
        const eye=cameraPosition.sub(positionWorld).normalize()
        const rim=eye.dot(sunDir).negate().clamp().pow(3)
        const scatter=normalWorld.y.abs().mul(.26).add(rim.mul(.68)).add(.19)
        const day=smoothstep(-.05,.32,sunDir.y)
        m.emissiveNode=ordinary.add(diffuseColor.rgb.mul(vec3(.72,1,.51),scatter,day))
      }
      if(source.userData.landPlan){
        const base=m.colorNode??texture(source.map,uv()).rgb
        const damp=rain.mul(.28).add(marks.g.mul(near).mul(.33))
        m.colorNode=mix(base.mul(damp.oneMinus()),vec3(.72,.79,.85),climate.y.mul(.68))
      }
      if(source.isMeshStandardMaterial)m.roughnessNode=wardReceiver?roofRoughness:outdoorRoughness
      if(source.userData.moat||source.userData.irrigation||source.userData.pond)
        ditchSurface(m,clock,wet,sunDir,!source.userData.moat,source.userData.wheel)
      if(source.userData.streetPaving)weatherMap??=pavingWeather.get(source.map)
      masonry(source,m,rain,climate,skyMaps,air,rings,foot,frame)
      if(quayEnabled)quayFinish(source,m,weatherMap)
      rampartFinish(source,m)
      if(source.userData.alluvial&&minerals)bankSediment(m,minerals,clock,climate,season)
      portraitNodes(source,m)
      solidCasters.add(m)
      if(sharing)sharedSurfaces.add(m)
    }
    if(!clay)courtFinish(source,m,skyMaps,sunDir,climate)
    if(!m.positionNode&&fabricSurfaces.has(source)){
      fabric??=fabricPosition(city.cloth.useField(),clock,climate)
      m.positionNode=fabric
    }
    if(source.name==='青石市·磨砖')m.receivedShadowNode=walker.receive
    return m
  }
  function prepareMaterials(root){
    retireRigidWind(root,o=>{
      if(o.material)o.material=Array.isArray(o.material)?o.material.map(m=>convert(m)):convert(o.material,clay?null:courtProfile(o))
      if(o.geometry?.attributes.windBind)boundTimber(o)
    })
  }
  prepareMaterials(scene)
  // The local PBR pool publishes additional materials after the initial pass.
  city.workshops?.prepare(clay?convert:workshopSilk(convert,sunDir,skyMaps.night,climate,localWard.sheltered))
  if(sharing&&riverMirror){
    // The river renders inside the main pass. Keep the reflected view's
    // bindings independent and retain its own per-object window tests.
    sharing.reflection=sharedDraws(renderer,riverMirror.reflector.getVirtualCamera(camera),true)
  }
  if(sharing?.reflection&&(renderer.cityOptions?.seedRiver||renderer.cityOptions?.banks||renderer.cityOptions?.arrival)){
    const mirror=sharing.reflection
    mirror.bank=bankGraphs(renderer,scene,mirror.camera)
    let previous=0
    if(renderer.cityOptions.seedRiver)sharing.prepareBank=list=>{
      const dry=reflections.skyFrames>previous
      previous=reflections.skyFrames
      mirror.bank.approach(list,dry)
    }
    if(renderer.cityOptions.banks)sharing.prepareBank=list=>{
      const dry=reflections.skyFrames>previous
      previous=reflections.skyFrames
      if(dry&&camera.position.y<10&&byBank(camera.position.x,camera.position.z,100))mirror.bank.step(list)
    }
  }
  const geometry=sharing&&renderer.cityOptions?.turnGeometry?turnGeometry():null
  if(sharing&&renderer.cityOptions?.arrival)sharing.arrival=arrivalGraphs(sharing.reflection?.bank)
  else if(sharing&&renderer.cityOptions?.approach)sharing.arrival=approachGraphs(sharing.reflection?.bank,geometry)
  if(sharing&&renderer.cityOptions?.bundles){
    sharing.bundles=cityBundles(renderer,camera)
    const mirror=sharing.reflection
    if(mirror)mirror.bundles=cityBundles(renderer,mirror.camera,sharing.bundles)
  }
  const timings=gpuTimings(renderer)
  const visibility=skylineVisibility(renderer,scene,camera,riverMirror,low)
  const pipeline=finish(renderer,scene,camera,low,climate,skyAir,sunDir,weatherMap,antialias,fast,sharing)
  let first=true
  function draw(){
    clock.value=weather.clock.value
    power.value=light.power.value
    for(const f of updates)f()
    particles.update(camera)
    rings.update()
    visibility?.update()
    // The current paving shader uses SSR, not the water reflector.
    // A zero-length water draw still triggers a full scene traversal.
    if(water.geometry.drawRange.count===0)water.visible=false
    if(!water.visible)reflections?.invalidate()
    // The shadow, reflected and main views share the same simulation step.
    // Propagate actors, foliage and streamed transforms once before all three.
    scene.updateMatrixWorld()
    walker.update(walkingRoot?.(),sunDir.value)
    let fringe
    if(first){
      if(renderer.backend.isWebGPUBackend){
        if(sharing&&renderer.cityOptions?.warm)sharing.warm=turnCandidates(scene,camera)
        else if(fast)fringe=prepareTurn(scene,camera)
        draw.submissions.marks=stageMarks(renderer,scene,camera)
      }
      first=false
    }
    images?.step()
    const automatic=scene.matrixWorldAutoUpdate
    scene.matrixWorldAutoUpdate=false
    if(fringe)for(const mesh of fringe)mesh.frustumCulled=false
    sharing?.begin()
    sharing?.reflection?.begin()
    renderer.sharedDraws=sharing
    try{pipeline.render()}finally{
      renderer.sharedDraws=null
      sharing?.reflection?.end()
      sharing?.end()
      if(fringe)for(const mesh of fringe)mesh.frustumCulled=true
      scene.matrixWorldAutoUpdate=automatic
    }
    timings.sample()
  }
  draw.submissions=pipeline.submissions
  draw.prepareResidents=prepareMaterials
  draw.crossing=crossing
  draw.submissions.turnImages=images?.stats
  draw.submissions.turnGeometry=geometry?.stats
  draw.submissions.bank=sharing?.reflection?.bank?.stats
  draw.submissions.bundles=sharing?.bundles?.stats
  draw.submissions.reflectedBundles=sharing?.reflection?.bundles?.stats
  draw.submissions.uniforms=sharing?.stats
  draw.submissions.reflectedUniforms=sharing?.reflection?.stats
  draw.setScale=scale=>{
    pipeline.scaleLighting?.(scale)
    reflections?.setReduced(scale<=.8)
  }
  draw.timings=timings
  draw.reflectionCamera=riverMirror?.reflector.getVirtualCamera(camera)
  draw.reflections=reflections??{updates:0,reused:0,reprojected:0,window:null}
  draw.visibility=visibility
  draw.particles=particles
  return draw
}
