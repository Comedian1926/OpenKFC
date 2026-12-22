import {attribute,positionGeometry,normalView,positionViewDirection,diffuseColor,materialEmissive,
  materialColor,materialRoughness,vec2,vec3,varying,texture,uv,smoothstep,mix} from 'three/tsl'

// NodeMaterial bypasses onBeforeCompile on both WebGPU and its WebGL2
// fallback. Use undeformed mesh coordinates, including during a fall.
export function portraitNodes(source,m){
  const portrait=source.userData.hanfuPortrait
  if(portrait){
    const {atlas,eyeLine,faceScale}=portrait
    const p=varying(positionGeometry)
    const d=p.xy.sub(vec2(0,eyeLine.z)).mul(vec2(faceScale.x,faceScale.y))
    const st=vec2(d.x.clamp(-228,228),d.y).add(vec2(eyeLine.x,eyeLine.y)).div(vec2(1536,1024))
    const skin=texture(atlas,st).rgb.mul(vec3(1.15,1.23,1.26))
    const base=texture(source.map,uv()).rgb
    const front=smoothstep(-.063,-.034,p.z.sub(eyeLine.w))
    const band=smoothstep(-260,-138,d.y).mul(smoothstep(320,411,d.y).oneMinus())
    const cheek=smoothstep(220,292,d.x.abs()).oneMinus()
    const features=smoothstep(204,260,d.x.abs().add(d.y.abs().sub(32).max(0))).oneMinus()
    const mask=front.mul(cheek).mul(band).mul(features.max(smoothstep(.024,.25,base.r)))
    m.colorNode=mix(base,skin,mask)
    m.normalScale.setScalar(0)
  }else if(source.name==='市民·面容'){
    // Match dyed() in market/costume.js. The atlas was baked before the
    // wardrobe reshaped the jaw and enlarged the heads of children.
    const p=varying(attribute('portraitBind','vec3')).mul(1.86).sub(vec3(.106,0,.005))
    const face=smoothstep(.018,.068,p.x).mul(smoothstep(1.665,1.705,p.y).oneMinus())
    const spot=(x,y,w,h)=>{
      const d=vec2(p.z.abs().sub(x).div(w),p.y.sub(y).div(h))
      return d.dot(d).negate().exp().mul(face)
    }
    const eyes=spot(.032,1.611,.016,.006),lips=spot(0,1.542,.025,.009)
    const cheek=spot(.056,1.59,.032,.024)
    const tint=vec3(1).add(cheek.mul(vec3(.105,-.029,-.023))).add(lips.mul(vec3(.057,-.072,-.04)))
    // All portraits share a program key. Resolve the current material's map
    // per draw instead of capturing the first resident's texture in the graph.
    m.colorNode=materialColor.rgb.mul(tint)
    // Keep rain roughness and the city's indirect light. Only the grazing
    // response follows the current skinned normal and viewing direction.
    m.roughnessNode=(m.roughnessNode??materialRoughness).sub(eyes.mul(.37))
      .sub(lips.mul(.105)).sub(cheek.mul(.061)).clamp(.24,.85)
    const grazing=normalView.dot(positionViewDirection).clamp().oneMinus()
    const warmth=diffuseColor.rgb.mul(vec3(.13,.062,.036)).mul(face).mul(grazing.mul(grazing).add(.25))
    m.emissiveNode=(m.emissiveNode??materialEmissive).add(warmth)
  }
}

// The second playable avatar loads after the city's material conversion.
// Its bind pose faces +X. Mask the loose hair over the temples and retain
// the original complexion at the jaw and hairline.
export function travelerFace(map,atlas){
  const p=varying(positionGeometry)
  const d=vec2(p.z.mul(-4560),p.y.sub(.895).mul(-4660))
  const st=d.add(vec2(262,204)).div(vec2(1536,1024))
  const skin=texture(atlas,st).rgb.mul(vec3(.94,.97,1.02))
  const base=texture(map,uv()).rgb
  const edge=smoothstep(103,155,d.x.abs()).oneMinus()
  const band=smoothstep(-150,-69,d.y).mul(smoothstep(192,266,d.y).oneMinus())
  const fringe=smoothstep(85,139,d.x.abs()).mul(smoothstep(.078,.09,p.x))
  const mask=smoothstep(.058,.074,p.x).mul(edge).mul(band).mul(fringe.oneMinus())
  return mix(base,skin,mask.mul(.97))
}
