import {attribute,materialColor,mix,smoothstep,varying,vec3,vec4} from 'three/tsl'

// Recolour the authored vertex pigment, before the translucent leaf atlas
// and before instance tint. In particular a red maple needs new green
// reflectance in summer even where its autumn green channel is almost zero.
export function foliageSeason(source,m,season){
  const crown=source.name==='枝叶·冠层'
  const leaf=crown||source.name==='南门大街·近枝'
  const grass=source.name==='城郊秋草'||source.name==='汀岸·芦叶'||source.name==='苇穗'
  if(!leaf&&!grass)return
  if(!source.vertexColors)return
  const pigment=attribute('color','vec3')
  const light=pigment.dot(vec3(.34,.54,.12))
  const original=season.x.add(season.y).add(season.z).oneMinus()
  const opening=mix(pigment,light.mul(vec3(.85,1.25,.37)),.86)
  const full=mix(pigment,light.mul(vec3(.48,1.03,.32)),.91)
  const dry=light.mul(grass?vec3(1.09,.8,.37):vec3(.71,.55,.35))
  const tint=pigment.mul(original).add(opening.mul(season.x)).add(full.mul(season.y)).add(dry.mul(season.z))
  // Thin deciduous sprays according to their baked exposure. The same
  // interpolated alpha is used by the cutout, its reflection and its shadow.
  const keep=leaf&&source.alphaTest>0?smoothstep(.38,.74,light).mul(.88).add(.12):1
  const spring=source.userData.pear?smoothstep(.19,.46,light).mul(.88).add(.12):leaf?.88:1
  const alpha=mix(1,keep,season.z).mul(mix(1,spring,season.x))
  m.vertexColors=false
  m.colorNode=materialColor.mul(varying(vec4(tint,alpha)))
}
