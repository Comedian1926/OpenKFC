import {courtPatina} from './courtPatina.js'
import {texture,uv,vec2,vec3,uniform,mix,smoothstep,positionWorld as p,normalWorld,
  float,diffuseColor,materialColor,materialRoughness,cameraPosition,equirectUV,reflect} from 'three/tsl'
import {bakedLayers} from '../architecture/baked.js'
import {sharedSurface} from '../architecture/sharedSurfaces.js'
import {pavingWeather} from '../paving.js'
import {marketWest,marketEast,marketZ} from '../capital/stoneMarketPlan.js'
import {courtWeight} from './teaCourt.js'
import {tileWeather} from './tileWeather.js'

// Ward kits instance one lamp and timber material across the city. Bound
// paper shades and the light from the broad stone apron to this frontage.
function marketFrontage(){
  const end=p.x.sub(marketWest).min(float(marketEast).sub(p.x))
  const side=p.z.sub(marketZ).abs()
  return smoothstep(-.5,1,end).mul(smoothstep(9,11,side).oneMinus())
}

export function masonry(source,m,wet,climate,sky,air,rings,foot,frame){
  if(frame&&!bakedLayers.has(source)){
    m.colorNode=courtPatina(frame,materialColor.rgb,float(0))
    return
  }
  const wood=source.name==='街铺·髹木',lime=source.name==='街铺·灰泥'
  const landmark=source.name==='樊楼·覆瓦'
  const roof=source.name==='木作·筒瓦'||source.name==='木作·覆瓦'||landmark
  const court=source.userData.courtFinish
  const baked=bakedLayers.get(source)
  const paving=source.userData.streetPaving||source.name==='青石·错缝'
  if(source.userData.fanlouLetters&&source.map){
    // The dark pigment scan measures wear, not the reflectance of gold.
    // World projection keeps the grain continuous across bevel UV seams.
    const plane=p.xy.add(p.z.mul(vec2(.813,.169)))
    const stain=texture(source.map,plane.mul(.884)).g
    const grain=texture(source.map,plane.mul(5.23)).r
    const foil=smoothstep(.057,.128,stain.mul(.67).add(grain.mul(.33)))
    const worn=mix(vec3(.19,.177,.144),vec3(.84,.775,.71),foil)
    m.colorNode=uniform(source.color).mul(worn)
    m.roughnessNode=mix(.84,.49,foil).mul(wet.mul(-.27).add(1))
    m.metalnessNode=mix(.16,.56,foil)
    // The south-facing strokes catch diffuse light returned from the
    // apron. The bevel and lantern-lit night retain their own shading.
    const front=normalWorld.z.max(0)
    const fill=front.mul(sky.night.oneMinus(),.21)
    m.emissiveNode=m.emissiveNode.add(diffuseColor.rgb.mul(fill))
    return
  }
  if(source.name==='木作·绢灯'){
    // Keep the printed ribs and seals. The red channel carries the paper
    // value across the ink pattern, including the dark collars at each end.
    const shade=marketFrontage()
    const paper=materialColor.r.mul(vec3(.96,.88,.73))
    m.colorNode=mix(materialColor.rgb,paper,shade)
    const emission=m.emissiveNode
    m.emissiveNode=mix(emission,emission.r.mul(vec3(.94,.78,.54)),shade)
    return
  }
  const linen=source.name==='青石市·夹缬铺帘'
  if(wood||linen||source.name==='木作·榆木'||source.name==='青石市·磨砖'){
    const skyFill=marketFrontage().mul(sky.night.oneMinus()).mul(smoothstep(3,7,p.y).oneMinus())
    // The open side of the arcade receives more sky than its underside.
    const exposure=normalWorld.z.abs().mul(.56).add(.8)
    const bounce=linen?vec3(.27,.32,.39):source.name==='青石市·磨砖'?vec3(.107,.143,.201):vec3(.16,.205,.254)
    // Light from the open paving reaches the outward-facing wood before
    // falling off under the canopy. Preserve dark feet and beam undersides.
    const side=p.z.sub(marketZ)
    const open=smoothstep(4.9,8.3,side.abs()).oneMinus()
    const facing=normalWorld.z.mul(side.sign().negate()).clamp()
    const spill=open.mul(.78).add(.22).mul(facing.mul(.76).add(.46))
      .mul(smoothstep(-.9,.1,normalWorld.y)).mul(smoothstep(.02,.76,p.y).mul(.67).add(.33))
    const reflected=vec3(.53,.433,.323).mul(spill).add(vec3(.064,.084,.107))
    const local=source.name==='青石市·磨砖'?vec3(.127,.145,.167):reflected
    m.emissiveNode=m.emissiveNode.add(diffuseColor.rgb.mul(mix(bounce.mul(exposure),local,courtWeight(p))).mul(skyFill))
  }
  // Court albedos already contain relief shading. Keep rain and frost without
  // sampling the old pigment pack a second time.
  const plaster=court==='wall'||court==='lime'
  const lacquer=source.name==='樊楼·髹漆'
  if(!lacquer&&!wood&&!lime&&!roof&&!baked&&!paving&&!plaster&&court!=='wood'&&court!=='stone')return
  let tint=materialColor.rgb,rough=materialRoughness
  const frost=climate.y.mul(smoothstep(.35,.88,normalWorld.y))
  if(plaster){
    // Palace walls are instanced unit boxes stretched to spans of up to
    // 42 m. Project in metres across segment boundaries and both facings.
    const along=p.x.add(p.z.mul(.941))
    const wall=vec2(along,p.y)
    const runoff=texture(sharedSurface('wear'),wall.mul(vec2(.107,.047))).bias(2)
    const wash=texture(source.map,wall.mul(vec2(.136,.272)).add(runoff.rg.mul(.37)))
    const footShade=smoothstep(.72,2.14,p.y.add(runoff.r.sub(.32).mul(3.2))).oneMinus()
    const stain=smoothstep(.26,.43,runoff.g)
    tint=uniform(source.color).mul(wash.rgb).mul(stain.mul(.16).add(.92))
      .mul(footShade.mul(-.29).add(1))
  }
  if(court==='wood'||court==='stone'){
    // Keep grain and bevels in their authored direction. Larger changes in
    // finish cross the joins between columns, plinths and adjacent stairs.
    const timber=court==='wood'
    const surface=p.xz.mul(vec2(.141,.174)).add(p.zx.mul(vec2(.056,-.046)))
      .add(p.y.mul(timber?vec2(.013,.086):vec2(.115,.185)))
    const patina=texture(sharedSurface('wear'),surface)
    const worn=smoothstep(.24,.43,patina.g)
    tint=tint.mul(mix(timber?vec3(.86,.81,.79):vec3(.91,.92,.93),
      timber?vec3(1.13,1.19,1.17):vec3(1.1,1.08,1.05),worn))
    rough=rough.add(worn.sub(.5).mul(.13))
  }
  let plasterUV,peeling,runoff
  if(wood||lime){
    // Packed linear data, not albedo. Vertex colours carry the original stain.
    const packed=texture(source.map,uv())
    // Independent projections prevent rain streaks and chipped spots
    // from repeating together along a facade or the next parallel lane.
    const wall=vec2(p.x.add(p.z.mul(.863)),p.y)
    const erosion=sharedSurface('wear')
    const streak=lime?texture(erosion,wall.mul(vec2(.151,.107))).bias(2):
      texture(erosion,wall.mul(vec2(.77,.339)))
    if(frame&&lime)runoff=streak.g.sub(.32).mul(4)
    const chip=texture(erosion,vec2(p.z.sub(p.x.mul(.917)),p.y).mul(vec2(3.21,2.7)))
    const stain=smoothstep(.29,.56,streak.r.mul(.55).add(chip.g.mul(.45)))
    const base=smoothstep(.15,1.15,p.y.add(streak.g.mul(.44))).oneMinus()
    if(lime){
      // Two large chips in the lime bake used to stamp every bay. Warp
      // their outlines with the broad runoff field and suppress them on
      // sheltered patches. The fine crack normal stays on the mesh UVs.
      plasterUV=wall.mul(vec2(.318,.456)).add(p.zx.mul(vec2(.037,-.021)))
        .add(streak.rg.sub(.32).mul(vec2(1.24,1.72)))
      peeling=smoothstep(.305,.407,streak.r.mul(.74).add(chip.b.mul(.26)).add(base.mul(.075)))
    }
    const pigment=wood?mix(vec3(.65,.65,.69),vec3(1.34,1.23,1.16),stain):
      mix(vec3(.95,.91,.82),vec3(.53,.47,.385),stain)
    tint=pigment.mul(packed.r.mul(.78).add(wood?.42:.5)).mul(packed.g.mul(.55).add(.45))
      .mul(base.mul(-.45).add(1)).mul(climate.x.mul(-.23).add(1))
    rough=packed.b.add(stain.mul(.12)).clamp(wood?.32:.63,.98)
    // Cool the exposed fibres and dust the sill with the same mineral
    // colour as the paving. Reuse the runoff and chip channels.
    const apron=marketFrontage()
    const worn=wood?smoothstep(.26,.54,chip.r.add(streak.g.mul(.29))):peeling
    const wear=apron.mul(worn.mul(.66).add(base.mul(.34)))
    tint=tint.mul(mix(vec3(1),wood?vec3(.86,1.13,1.29):vec3(.89,.96,1.08),wear))
    // Pale salt deposits below the rain line. Raised fibres in rubbed
    // lacquer catch highlights across the grain instead of a flat stain.
    const salt=smoothstep(.28,.61,streak.g.add(chip.r.mul(.24))).mul(base)
    const fibres=packed.r.sub(.5).mul(.31).add(1)
    tint=tint.mul(mix(vec3(1),wood?vec3(fibres):vec3(1.24,1.28,1.29),apron.mul(wood?worn:salt)))
    rough=mix(rough,wood?.74:.93,wear.mul(.57))
  }
  if(baked){
    // Preserve the UVs controlling tile joints, carved edges and normals.
    // Only the secondary colour and roughness layer drifts across bays.
    const elm=source.name==='木作·榆木'
    const grain=wood?uv().mul(vec2(1.18,1.36)):elm?uv().yx.mul(vec2(.72,1.31)):
      roof?uv().mul(vec2(1.71,1.32)):uv().mul(1.13)
    const across=p.xz.mul(.071).add(p.zx.mul(vec2(.043,-.051)))
    const st=plasterUV??grain.add(wood||elm?across.mul(vec2(1,.22)):
      roof?across:across.add(p.y.mul(vec2(.038,-.067))))
    const layer=texture(baked.bakedPigment.value,st)
    const pigment=layer.rgb.div(uniform(baked.bakedMean.value)).clamp(.28,1.93)
    const strength=lime?peeling.mul(.53).add(.092):wood?.43:.64
    tint=tint.mul(mix(vec3(1),pigment,strength))
    // sRGB conversion only acts on RGB. Alpha holds linear roughness.
    const grainRoughness=baked.bakedRelief?texture(baked.bakedRelief.value,st).b:layer.a
    rough=mix(rough,grainRoughness,.32)
    if(frame)tint=courtPatina(frame,tint,runoff??pigment.g.sub(1))
    if(roof)[tint,rough]=tileWeather(source,tint,rough,pigment,wet)
    if(elm){
      const age=marketFrontage().mul(smoothstep(.32,.8,grainRoughness))
      tint=tint.mul(mix(vec3(1),vec3(.94,1.09,1.19),age))
      rough=mix(rough,.78,age.mul(.46))
    }
  }
  if(lacquer){
    const rubbed=texture(sharedSurface('wear'),uv().mul(vec2(.8,2.4))).g
    tint=tint.mul(vec3(1.12,.92,.89)).mul(rubbed.mul(.46).add(.85))
    rough=rubbed.mul(.34).add(.41)
  }
  if(roof){
    const kiln=p.xz.mul(.137).add(p.y.mul(.07))
    const age=texture(sharedSurface('wear'),court==='tiles'?kiln.add(p.zx.mul(vec2(.054,-.054))):kiln).g
    const glazed=court==='tiles'||landmark
    const clay=glazed?mix(vec3(.47,.89,.85),vec3(.78,1.18,1.04),age):
      mix(vec3(.45,.52,.65),vec3(.82,.81,.79),age)
    tint=tint.mul(clay).mul(wet.mul(-.34).add(1))
    rough=rough.mul(glazed?.67:.9).add(age.mul(.16))
  }
  if(paving){
    const noise=pavingWeather.get(source.map)
    const pool=texture(noise,p.xz.mul(.094)).r
    const grains=texture(noise,p.xz.mul(.84)),grit=grains.r
    const path=smoothstep(.12,.83,foot)
    const market=source.name==='青石市·磨砖'
    // AO and dry roughness share one ARM fetch. Blend into the existing
    // street before applying the same rain film, dust and wheel polish.
    const court=market?courtWeight(p):null
    if(market&&source.aoMap){
      const arm=texture(source.aoMap)
      m.aoNode=arm.r.sub(1).mul(source.aoMapIntensity).add(1)
      rough=rough.mul(mix(1,arm.g,court.mul(.84)))
    }
    const height=pool.mul(.71).add(grit.mul(.29)).add(wet.mul(market?.17:.36)).sub(path.mul(.24))
    const film=smoothstep(.39,.74,height).mul(smoothstep(0,.38,wet))
    const puddle=smoothstep(.61,.8,height).mul(frost.oneMinus()).mul(film)
    // Keep wet patches registered with transport, even when the road is dry.
    const wear=grit.sub(pool).mul(.13).add(1)
    tint=tint.mul(wear).mul(mix(vec3(.99,1,1.025),vec3(.65,.53,.38),path)).mul(film.mul(-.52).add(1))
    rough=mix(rough,market?.34:.16,film).add(grit.mul(.08))
    if(market){
      // Keep the 150 m apron registered across the six geometry sections.
      // Grit, pebbles and packed soil already share the wet-weather read.
      const edge=p.z.sub(marketZ),side=edge.abs()
      const end=p.x.sub(marketWest).min(float(marketEast).sub(p.x))
      const dust=pool.mul(.74).add(grit.mul(.26))
      const entry=smoothstep(.15,5.2,end.sub(dust.mul(2.6)).add(edge.mul(.39))).oneMinus()
      const shoulder=smoothstep(2.12,3.59,side.add(dust.sub(.53).mul(2.9)))
        .mul(smoothstep(3.16,3.49,side).oneMinus())
      const wheel=edge.add(pool.sub(.5).mul(.41)).abs().sub(.86).abs()
      const track=smoothstep(.04,.215,wheel.add(grit.mul(.054))).oneMinus()
      // Cart traffic drags grit out from the north loading ramp. A much
      // narrower fan follows the steps at the opposite tea counter.
      const apron=edge.lessThan(0).select(p.x.add(528.25).abs(),p.x.add(523.95).abs().mul(1.55))
      const fan=smoothstep(.46,3.8,apron.add(pool.sub(.5).mul(1.85))).oneMinus()
      const silt=smoothstep(1.65,3.57,side.add(fan.mul(1.12)).add(dust.sub(.52).mul(2.54)))
        .mul(smoothstep(3.75,4.95,side).oneMinus()).mul(fan).mul(court)
      const drift=entry.max(shoulder.mul(.86)).max(silt).max(smoothstep(.68,.98,dust).mul(.5))
        .mul(track.mul(-.42).add(1))
      const earth=mix(vec3(.128,.084,.058),vec3(.422,.319,.218),grains.a)
        .mul(grains.g.mul(.88).add(.54)).mul(grains.b.mul(1.4).add(.29))
        .mul(wet.mul(-.51).add(1))
      tint=mix(tint,earth,drift.mul(.92)).mul(track.mul(.12).add(1))
      rough=mix(rough,.91,drift.mul(film.oneMinus())).sub(track.mul(.12))
    }
    if(source.name==='御街·夯土车道'){
      // Dry market approach south of Zhou Bridge. Keep the quay, side
      // pavements and stone thresholds intact. Align the ruts with the
      // displaced mesh and preserve the damp field across its shoulders.
      const bed=texture(noise,p.xz.mul(.317))
      const drift=p.z.mul(.24).sin().mul(.16).add(p.z.mul(.59).sin().mul(.094))
      const wheel=p.x.add(drift).abs().sub(.84).abs()
      const grooves=wheel.min(wheel.sub(.19).abs()).add(grit.sub(.5).mul(.033))
      const ruts=smoothstep(.012,.078,grooves).oneMinus().mul(pool.mul(.54).add(.38))
      // Offset a second sample so the finest aggregate breaks up the larger patches.
      const gritBed=texture(noise,p.zx.mul(1.27).add(.347))
      const quartz=smoothstep(.58,.76,gritBed.b).mul(smoothstep(.35,.7,bed.g))
      const soil=mix(vec3(.087,.048,.025),vec3(.371,.228,.12),smoothstep(.18,.87,bed.a.mul(.61).add(pool.mul(.39))))
        .mul(bed.g.mul(.88).add(.56)).mul(bed.b.mul(1.86).add(.07))
        .mul(gritBed.g.mul(.82).add(.59)).add(quartz.mul(.105))
        .mul(ruts.mul(-.53).add(1)).mul(wet.mul(-.48).add(1))
      tint=soil
      rough=mix(.94,.38,film).sub(ruts.mul(.09))
    }
    const ray=p.sub(cameraPosition)
    const slope=rings.sample(p.xz,ray.length())
    const n=vec3(slope.x.mul(.19),1,slope.y.mul(.19)).normalize()
    const dir=reflect(ray.normalize(),n)
    const skyLight=mix(air,texture(sky.day,equirectUV(dir)).rgb,sky.night.oneMinus().mul(.56))
    const rim=dir.y.clamp().oneMinus().pow(3).mul(.54).add(.075)
    m.emissiveNode=m.emissiveNode.add(skyLight.mul(puddle).mul(rim).mul(path.mul(-.75).add(1)))
  }
  m.colorNode=mix(tint,vec3(.72,.79,.85),frost.mul(.86))
  m.roughnessNode=mix(rough.mul(wet.mul(-.42).add(1)).clamp(.11,1),.94,frost)
}
