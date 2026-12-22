import {Fn,attribute,materialColor,normalWorld,positionView,smoothstep,uv,vec2,varyingProperty} from 'three/tsl'
import {bakedLayers} from '../architecture/baked.js'

// Opt in at document load. The renderer caches the converted material.
const enabled=new URLSearchParams(globalThis.location?.search).get('tileWeather')==='1'

// addressTint encodes a clay bias in R-B (-.18 to .18), independent of
// the house's brightness. Use it once as a scalar, keeping the authored
// family and instance colours in Three's usual diffuse multiplication.
export function tileResponse(batch,distanceSq,up,facing,v,pigment,base,wet){
  const range=smoothstep(26*26,46*46,distanceSq).mul(smoothstep(105*105,155*155,distanceSq).oneMinus())
  const exposed=range.mul(smoothstep(.28,.72,up))
  const firing=batch.mul(.44).clamp(-.08,.08)
  // Ease the strongest repeating spots in the Cycles scan without
  // blending the clay towards grey or flattening the rolled normal map.
  const fleck=pigment.sub(1).mul(.0625).clamp(-.045,.058)
  const gain=firing.sub(fleck).mul(exposed).add(1)

  // V rises from the eave, 1.92 m per repeat. The dark troughs of the
  // existing eight-lane map hold a longer film on sheltered aspects.
  const foot=smoothstep(0,1.25,v).oneMinus()
  const bed=smoothstep(.11,.43,base).oneMinus()
  const film=foot.mul(.48).add(bed.mul(.32)).add(facing.mul(-.10)).add(.10)
  const finish=firing.mul(.35).add(.026).sub(film.mul(wet).mul(.13))
  return [gain,finish.mul(exposed)]
}

export function tileWeather(source,tint,rough,pigment,wet,active=enabled){
  if(!active||source.name!=='木作·筒瓦'||source.userData.courtFinish||
    !source.vertexColors||!bakedLayers.has(source))return [tint,rough]

  const response=Fn(({geometry,object})=>{
    // Native InstancedMesh and the rigidDraws proxy already transport
    // the same tint. Static districts and hand-rolled shopfronts have
    // neither input. Never use instanceIndex, which changes on repacking.
    const address=geometry.hasAttribute('wardTint')?attribute('wardTint','vec3'):
      object.isInstancedMesh&&object.instanceColor?varyingProperty('vec3','vInstanceColor'):null
    if(!address)return vec2(1,0)
    return vec2(...tileResponse(address.r.sub(address.b),positionView.dot(positionView),
      normalWorld.y,normalWorld.z,uv().y,pigment.g,materialColor.g,wet))
  })()
  return [tint.mul(response.x),rough.add(response.y)]
}
