import {cameraPosition,diffuseColor,materialColor,materialEmissive,materialRoughness,
  mix,normalView,normalWorld,positionGeometry,positionViewDirection,positionWorld as p,
  reflect,smoothstep,texture,varying,vec2,vec3} from 'three/tsl'
import {sharedSurface} from '../architecture/sharedSurfaces.js'
import {courtWeight,courtPlan} from './teaCourt.js'

// The packed pigment already used by the old kiln finish is in sRGB.
// Keep the throwing lines below the pixel footprint of a distant jar.
function celadon(m,day){
  const amount=courtWeight(p)
  const coord=vec2(p.x.add(p.z.mul(.81)),p.y)
  const ash=texture(sharedSurface('pigment'),coord.mul(vec2(2.73,3.45)))
  const ring=p.y.mul(253).add(ash.r.mul(1.44)).sin()
    .mul(smoothstep(.004,.015,p.y.fwidth()).oneMinus())
  const glaze=ash.g.mul(1.76).add(.87).add(ring.mul(.048)).clamp(.73,1.38)
    .mul(smoothstep(.28,.56,ash.r).mul(-.42).add(1))
  m.colorNode=materialColor.rgb.mul(mix(1,glaze,amount))
  const rough=m.roughnessNode
  m.roughnessNode=mix(rough,rough.add(ash.g.mul(.23)).add(ring.mul(.026)).clamp(.17,.42),amount)
  // A wide band of open sky over a dark counter, with a narrow highlight
  // on the upper shoulder. Use the reflected ray so it follows the viewer.
  const ray=reflect(p.sub(cameraPosition).normalize(),normalWorld)
  const opening=smoothstep(.04,.51,ray.y).mul(smoothstep(.76,.98,ray.y).oneMinus())
  const glint=ray.dot(vec3(-.48,.65,-.589)).clamp().pow(38)
  const cold=vec3(.093,.124,.16).mul(opening.mul(.78).add(glint.mul(2.4)))
  const lip=normalView.dot(positionViewDirection).clamp().oneMinus().pow(3)
  const bounced=diffuseColor.rgb.mul(normalWorld.y.mul(.29).add(.18))
  m.emissiveNode=(m.emissiveNode??materialEmissive).add(cold.add(bounced).add(lip.mul(.069)).mul(amount).mul(day))
}

function cloth(m,hero,day){
  // Bind coordinates keep seams and yarn fixed to the body through skinning.
  const bind=varying(positionGeometry).mul(1.86)
  const here=courtWeight(p)
  const garment=smoothstep(.16,.28,bind.y).mul(smoothstep(1.42,1.52,bind.y).oneMinus())
  const side=bind.z.add(bind.x.mul(.59))
  const yarn=vec2(bind.y,side).mul(1220)
  const threads=yarn.x.sin().mul(yarn.y.cos()).mul(smoothstep(.55,3,yarn.fwidth().length()).oneMinus())
  const hem=bind.z.add(bind.y.sub(1.282).mul(.54)).abs()
  const tape=smoothstep(.036,.065,bind.x).mul(smoothstep(.99,1.03,bind.y))
    .mul(smoothstep(.019,.023,hem).oneMinus())
  const seam=smoothstep(.001,.0035,hem.sub(.015).abs()).oneMinus().mul(tape)
  const angle=bind.z.atan(bind.x)
  const pleat=angle.mul(14).add(bind.y.mul(3.5)).sin().mul(smoothstep(.69,.98,bind.y).oneMinus())
  const grain=threads.mul(.13).add(seam.mul(.38)).add(pleat.mul(.103)).add(1)
  const edge=normalView.dot(positionViewDirection).clamp().oneMinus()
  const light=here.mul(day)
  const sheen=edge.mul(edge).mul(normalWorld.y.mul(.45).add(.56))
  const damp=m.roughnessNode??materialRoughness
  const hair=hero?smoothstep(1.53,1.71,bind.y).mul(smoothstep(.032,.088,bind.x).oneMinus()):null
  m.colorNode=materialColor.rgb.mul(mix(1,grain,here.mul(garment)))
  m.roughnessNode=damp.mul(mix(1,hero?hair.mul(-.29).add(.95):.96,here))
  const clothLight=diffuseColor.rgb.mul(normalWorld.y.mul(.3).add(.34))
    .add(vec3(.072,.087,.11).mul(sheen)).mul(garment)
  const trim=hero?vec3(.066,.081,.104).mul(sheen).mul(hair):vec3(0)
  m.emissiveNode=(m.emissiveNode??materialEmissive).add(clothLight.add(trim).mul(light))
}

export function courtFinish(source,m,sky,sun,climate){
  const name=source.name,hero=source.userData.courtHero
  const day=sky.night.oneMinus().mul(climate.w.mul(-.55).add(1))
  if(name==='木作·青瓷')celadon(m,day)
  if(hero||name==='市民·染衣')cloth(m,hero,day)
  if(name==='枝叶·冠层'){
    const toward=p.sub(cameraPosition).normalize().dot(sun).clamp().pow(4)
    const tip=smoothstep(.14,.83,p.y.mul(.104))
    const through=normalWorld.dot(sun).negate().clamp().mul(.28).add(toward.mul(.81)).add(.19)
    const backlit=diffuseColor.rgb.mul(vec3(1.61,1.45,.72)).mul(through).mul(tip).mul(day)
    m.emissiveNode=materialEmissive.add(backlit.mul(courtPlan(p)))
  }
  if(name==='枝干·老皮'){
    const foot=smoothstep(.07,2.7,p.y)
    const local=courtPlan(p)
    m.colorNode=materialColor.rgb.mul(mix(1,foot.mul(.36).add(.57),local))
    const light=foot.mul(day).mul(local)
    m.emissiveNode=(m.emissiveNode??materialEmissive).add(diffuseColor.rgb.mul(light).mul(.154))
  }
}
