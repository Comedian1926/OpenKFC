import {laneSurface} from './laneSurface.js'
import {arable} from './tilth.js'
import {sectionSize,trackSize,trackRange,trackStep} from '../capital/verges.js'
import {positionView,normalView,positionWorld as p,cameraPosition,texture,vec2,vec3,mix,smoothstep,fract} from 'three/tsl'

// All distances in metres. The land-use atlas covers the whole capital.
// A wrapped 5x5 patch and the half-metre tile share a separate sampler.
export function wardGround(source,soil,delta,sun,night,material,wet,season=vec3(0)){
  const {map,west,north,extent,minerals,roots}=source.userData.landPlan
  const st=p.xz.sub(vec2(west,north)).div(extent)
  const land=texture(map,st)
  const d=cameraPosition.xz.sub(p.xz).length()
  const eye=cameraPosition.sub(p).length()
  const far=smoothstep(44,112,eye)
  const {width,height}=soil.map.image
  const size=vec2(width,height)
  const plotUV=fract(p.xz.div(soil.period)).mul(width).add(vec2(0,1)).div(size)
  const plots=texture(soil.map,plotUV).mul(smoothstep(188,256,d).oneMinus())
  const localUV=delta.mul(2).add(128).clamp(.5,255.5).add(vec2(0,soil.offset)).div(size)
  const close=texture(soil.map,localUV)
  const local=smoothstep(33,54,d).oneMinus()
  const yard=mix(plots.rgb,close.rgb,local)
  const stone=texture(source.map,p.xz.mul(.29)).rgb
  const fleck=texture(minerals,p.xz.mul(.27))
  // Break the alignment of large stains with the repeating paver grid.
  const clods=texture(minerals,p.xz.mul(.016).add(p.zx.mul(vec2(.008,-.008)))).b
  const patch=texture(minerals,p.xz.mul(.0037)).b
  const grain=clods.mul(.78).add(fleck.b.mul(.51)).add(.38)
  const shade=texture(roots,st)
  // R means inside the city. Only G contains the actual streets and lanes.
  const road=smoothstep(.09,.66,land.g.add(clods.sub(.5).mul(.13)))
  const path=yard.b.mul(.82).max(plots.a.mul(far))
  const verge=smoothstep(.11,.72,shade.r.add(yard.g.mul(.79)))
  const soilTone=mix(vec3(.094,.067,.042),vec3(.245,.174,.102),patch)
  const growth=vec3(1).add(vec3(-.19,.16,.19).mul(season.x))
    .add(vec3(-.43,-.03,.03).mul(season.y)).add(vec3(.14,-.22,.12).mul(season.z))
  const garden=mix(vec3(.046,.068,.026),vec3(.138,.156,.054),clods).mul(growth)
  // Separate eave soil, tree basins and compacted earth. Weight the
  // wide patches away from paths so wheel tracks keep their own grain.
  const traffic=road.max(path).max(yard.r)
  const grassBed=smoothstep(.31,.73,patch.mul(.45).add(clods.mul(.53)).add(fleck.b.mul(.12)))
    .mul(traffic.oneMinus(),land.r,land.b.oneMinus(),.84)
  const sunlitGrass=mix(vec3(.098,.127,.044),vec3(.246,.214,.093),patch).mul(growth)
  const dry=mix(vec3(.163,.111,.068),vec3(.336,.245,.163),clods)
  const hardpan=mix(dry,sunlitGrass,grassBed)
  const clay=mix(mix(soilTone,hardpan,land.r),vec3(.265,.186,.116),yard.r.mul(.78))
  const grass=mix(garden,vec3(.265,.204,.085).mul(growth),patch)
  const farm=arable(p.xz,land,clods,fleck.b,wet,grass,season)
  const yardEarth=yard.r.mul(land.r.oneMinus()).mul(.87)
  const court=mix(mix(farm.rgb,clay,land.r.max(yardEarth)),garden,verge.mul(.93))
  const lane=mix(court,vec3(.39,.312,.228),path)
  const ground=lane.mul(grain.mul(.92).add(.109))
  const paving=mix(stone.mul(vec3(.96,.94,.87)),vec3(.432,.386,.314).mul(grain),far.mul(.82))
  const main=mix(paving.mul(vec3(.9,.77,.61)),paving,smoothstep(.57,.97,land.g))
  // Keep the original stone courses in walking range. Cross-fade only
  // after the seams approach a pixel, including directly under a flyer.
  const street=mix(ground,main,road.max(plots.a.mul(far)))
  const courses=stone.mul(vec3(.88,.815,.736)).mul(grain.mul(.24).add(.76)).mul(fleck.g.sub(.28).mul(.17).add(1))
  const underfoot=land.r.mul(smoothstep(20,64,eye).oneMinus())
    .mul(verge.mul(-.66).add(1)).mul(yard.r.mul(-.28).add(1))
    .mul(traffic.max(plots.a).mul(.86).add(.14))
  // In the road atlas the broad shoulder, wheel tracks and gutter are
  // rasterised in street coordinates, including rotated and curved segments.
  const span=sectionSize/2
  const sectionUV=delta.mul(2).add(span).clamp(.5,sectionSize-.5)
    .add(vec2(256,soil.offset)).div(size)
  const section=texture(soil.map,sectionUV)
  const nearRoad=section.r.mul(smoothstep(37,51,delta.length()).oneMinus())
    .mul(smoothstep(48,93,eye).oneMinus())
  const grit=texture(minerals,p.zx.mul(.71).add(p.xz.mul(vec2(.26,-.26))))
  const dust=clods.mul(.42).add(fleck.b.mul(.37)).add(grit.b.mul(.21))
  const clayBed=mix(vec3(.104,.062,.037),vec3(.37,.247,.154),smoothstep(.15,.84,dust))
  const aggregate=fleck.g.sub(.267).mul(1.17).add(grit.g.sub(.267).mul(.69))
    .add(grit.r.sub(.5).mul(.39)).add(1)
  // The broad compacted band persists at distance. Resolve individual
  // wheel rims only while they cover several pixels in the near field.
  const wear=smoothstep(.21,.72,clods.mul(.53).add(fleck.b.mul(.47)))
  const trackUV=delta.div(trackStep).add(trackSize/2).clamp(.5,trackSize-.5)
  const jitter=fleck.b.sub(.5).mul(.091).add(grit.b.sub(.5).mul(.041))
  const breaks=smoothstep(.19,.73,dust)
  const abrasion=grit.g.sub(.267).mul(1.4).add(.86).clamp(.32,1)
  function grooves(column){
    const uv=trackUV.add(vec2(256+column,soil.offset+sectionSize)).div(size)
    const axle=texture(soil.map,uv)
    const offset=axle.rgb.sub(.5).mul(2*trackRange).add(jitter)
    const gap=offset.abs().sub(vec3(.881,.91,.816)).abs()
    const line=gap.x.min(gap.y.add(.014)).min(gap.z.add(.009))
    const side=offset.z.add(.215).sub(fleck.b.mul(.112)).abs().sub(.83).abs()
    const echo=offset.x.add(.154).add(clods.sub(.5).mul(.21)).abs().sub(.862).abs()
    const cut=smoothstep(.004,.056,line).oneMinus()
      .max(smoothstep(.005,.042,side).oneMinus().mul(breaks))
      .max(smoothstep(.003,.048,echo).oneMinus().mul(.61))
    const rim=smoothstep(.006,.035,line.sub(.063).abs()).oneMinus()
    return cut.sub(rim.mul(.28)).mul(smoothstep(.81,1,axle.a))
  }
  const along=grooves(0),across=grooves(trackSize)
  const fine=along.add(across).clamp(-.29,1).mul(smoothstep(8,24,eye).oneMinus())
    .mul(smoothstep(.55,.96,section.g)).mul(wear.mul(.88).add(.33)).mul(abrasion)
  const compact=section.b.mul(wear.mul(.57).add(.36))
  const relief=compact.mul(-.21).sub(fine.mul(.49)).add(1)
  const damp=wet.mul(smoothstep(.3,.73,dust.add(fine.mul(.28)).add(section.a.mul(.22))))
  const gravel=clayBed.mul(aggregate).mul(relief).mul(damp.mul(-.33).add(1))
  const bank=mix(gravel.mul(vec3(.77,.82,.72)),garden,verge.mul(.84))
  const edge=smoothstep(.14,.7,section.g.add(dust.sub(.5).mul(.49)))
  const gravelStrip=smoothstep(.32,.79,section.a.add(fleck.b.mul(.32)))
  const bed=mix(bank,gravel,edge).mul(section.a.mul(-.42).add(1))
    .mul(fleck.g.sub(.267).mul(gravelStrip).mul(1.32).add(1))
  // Derive a view-space slope from the same physical wear and aggregate
  // as the albedo. Keep metric depth and fade subpixel relief at distance.
  const elevation=compact.mul(-.008).sub(fine.mul(.014)).add(aggregate.sub(1).mul(.012))
    .mul(nearRoad).mul(smoothstep(10,33,eye).oneMinus())
    .add(farm.w.mul(road.max(nearRoad).oneMinus()).mul(yard.r.oneMinus()).mul(smoothstep(18,62,eye).oneMinus()))
  material.normalNode=grainNormal(elevation)
  const worn=laneSurface(bed,section,close.b,dust,wear,eye)
  const base=mix(mix(street,courses,underfoot),worn,nearRoad)
  // Broad eave shadows survive beyond the dynamic shadow map. Test the
  // baked height at two positions toward the sun, never across map seams.
  const step=sun.xz.div(extent)
  const h1=texture(roots,st.add(step.mul(4))).g.mul(25.5)
  const h2=texture(roots,st.add(step.mul(9))).g.mul(25.5)
  const shadow=smoothstep(.3,3.2,h1.sub(sun.y.mul(4))).max(smoothstep(.5,3,h2.sub(sun.y.mul(9))).mul(.73))
  const contact=shade.g.mul(4).max(land.b.mul(land.r)).clamp()
  const cover=shadow.mul(night.oneMinus()).mul(.52).max(contact.mul(.51)).mul(far)
  return base.mul(cover.oneMinus()).mul(close.a.mul(local).mul(-.54).add(1))
}

function grainNormal(elevation){
  const dx=positionView.dFdx(),dy=positionView.dFdy()
  const x=dy.cross(normalView),y=normalView.cross(dx),det=dx.dot(x)
  const gradient=x.mul(elevation.dFdx()).add(y.mul(elevation.dFdy()))
  return normalView.sub(gradient.mul(det.sign()).div(det.abs().max(.000001))).normalize()
}

// The channel is cut at -1.09 m across all four rivers. The sand receives
// the existing soil atlas at world scale, separate from the masonry quays.
// A narrow moving wet edge follows the same ground triangles as footsteps.
export function bankSediment(m,minerals,clock,climate,season){
  const fleck=texture(minerals,p.xz.mul(.27))
  const clod=texture(minerals,p.zx.mul(vec2(.046,-.041)).add(p.xz.mul(.018))).b
  const lens=cameraPosition.sub(p).length()
  const variation=clod.sub(.5).mul(.47).add(fleck.b.sub(.5).mul(.19))
  const swell=p.x.mul(.67).add(p.z.mul(.42)).sub(clock.mul(1.57)).sin().mul(.027)
  const level=p.y.add(1.09).sub(swell)
  const wet=smoothstep(.024,.34,level.add(variation.mul(.53))).oneMinus().max(climate.x.mul(.79))
  const turf=smoothstep(.66,1.14,level.add(variation))
  const winter=climate.y.mul(smoothstep(.26,.85,level.add(variation)))
  const patches=smoothstep(.26,.72,clod.add(fleck.b.sub(.5).mul(.76)))
  const reeds=mix(vec3(.134,.129,.048),vec3(.068,.129,.035),season.x.add(season.y))
  const clay=mix(vec3(.117,.076,.05),vec3(.237,.171,.095),patches)
  const earth=mix(clay,reeds,turf.mul(.82))
  const gravel=fleck.g.sub(.267)
  const grains=fleck.r.sub(.5).mul(.19).add(gravel.mul(1.23)).add(variation).add(1)
  const silt=earth.mul(grains).mul(wet.mul(-.56).add(1))
  m.vertexColors=false
  m.colorNode=mix(silt,vec3(.58,.65,.72).mul(grains),winter.mul(.81))
  m.roughnessNode=mix(.914,.27,wet).add(winter.mul(.07))
  const height=gravel.mul(.019).add(fleck.b.mul(.012)).add(fleck.r.mul(.0016))
  m.normalNode=grainNormal(height.mul(smoothstep(12,48,lens).oneMinus()))
}
