import {BufferAttribute,NormalBlending} from 'three'
import {Fn,If,float,materialColor,materialRoughness,positionView,positionWorld as p,
  smoothstep,texture,vec2,vec3,vertexColor} from 'three/tsl'
import {bakedLayers} from '../architecture/baked.js'
import {waters} from '../capital/survey.js'
import {waterAnchor} from '../swimWake.js'

export const quayEnabled=new URLSearchParams(globalThis.location?.search).get('quayFinish')==='1'
const level=waterAnchor-.03
const kinds=new WeakMap(),copies=new WeakMap(),jettyCopies=new WeakMap(),piles=new WeakMap()
const cai=new WeakSet()
if(quayEnabled){
  const {polygon,sections}=waters.find(w=>w.name==='蔡河')
  for(let i=0;i<polygon.length-1;i++)if(i!==sections.length-1)cai.add(polygon[i])
}

// Opaque r185 resets alpha after multiplying vertex RGB. Keep a uniform
// layout even on other channels sharing a merged wall. 1 = no treatment,
// .5 = existing vertex stain, 0 = neutral Cai masonry needing a full wash.
function mask(g){
  const rgb=g.attributes.color
  const rgba=new BufferAttribute(new Float32Array(rgb.count*4),4)
  for(let i=0;i<rgb.count;i++)rgba.setXYZW(i,rgb.getX(i),rgb.getY(i),rgb.getZ(i),1)
  g.setAttribute('color',rgba)
  return rgba
}

// Called inside finishBankWall before static merging. side is supplied
// only for Bian courses and the two Zhou backing slabs.
export function quayWall(mesh,edge,side){
  if(!quayEnabled)return mesh
  kinds.set(mesh.material,'wall')
  const g=mesh.geometry,rgba=mask(g)
  if(side||cai.has(edge)){
    const normal=g.attributes.normal
    for(let i=0;i<normal.count;i++)if(normal.getZ(i)===(side??1))rgba.setW(i,side ? .5 : 0)
  }
  return mesh
}

// The Zhou material is already a dedicated clone of the rotated old elm.
// freightLanding borrows it for the gangway, outside the wet post row.
export function quayTimber(source){
  if(quayEnabled)kinds.set(source,'row')
}

// Record only the round timber, before the separate lashings and braces.
export function quayPile(writer,start){
  if(!quayEnabled)return
  if(!piles.has(writer))piles.set(writer,[])
  piles.get(writer).push([start,writer.indexCount('wood')])
}

// East landing meshes are separate draws already. Preserve the registered
// Cycles layer on each private copy without modifying the city palette.
export function quayLanding(group,art,writer,jetty=false){
  if(!quayEnabled)return
  const cache=jetty?jettyCopies:copies
  const spans=piles.get(writer)
  for(const mesh of group.children){
    const source=mesh.material,wood=source===art.wood
    if(wood ? !spans : (jetty||source!==art.stone))continue
    const g=mesh.geometry,rgba=mask(g)
    if(wood){
      for(const [first,end] of spans)for(let i=first;i<end;i++)rgba.setW(g.index.getX(i),.5)
    }else{
      // Local +Z faces water. Include tread tops, leave the backs dry.
      const n=g.attributes.normal
      for(let i=0;i<n.count;i++)if(n.getZ(i)>.9||n.getY(i)>.9)rgba.setW(i,.5)
    }
    if(!cache.has(source)){
      const copy=source.clone()
      if(bakedLayers.has(source))bakedLayers.set(copy,bakedLayers.get(source))
      kinds.set(copy,jetty?'jetty':wood?'pile':'steps')
      cache.set(source,copy)
    }
    mesh.material=cache.get(source)
  }
}

// Linear factors relative to masonry's existing colour and rain roughness.
// White deposits dry above the capillary front, never on the wood.
export function quayResponse(wood,h,rangeSq,tag,grain,grit){
  const active=smoothstep(.7,.9,tag).oneMinus()
    .mul(smoothstep(16*16,30*30,rangeSq).oneMinus())
    .mul(smoothstep(-.28,-.08,h))
  const d=h.sub(grain.sub(.5).mul(wood ? .13 : .24)).sub(grit.sub(.5).mul(.044))
  const film=smoothstep(.045,wood ? .31 : .27,d).oneMinus().mul(active)
  const damp=smoothstep(.11,wood ? .42 : .5,d).oneMinus().mul(active)
  if(wood)return [film.mul(.17).add(damp.mul(.09)),film.mul(.32),float(0)]
  const neutral=smoothstep(.1,.4,tag).oneMinus()
  const salt=smoothstep(.205,.295,d).mul(smoothstep(.30,.405,d).oneMinus())
    .mul(smoothstep(.4,.72,grain.mul(.74).add(grit.mul(.26)))).mul(active)
  const dark=film.mul(neutral.mul(.21).add(.04)).add(damp.mul(neutral.mul(.10).add(.03)))
  return [dark,film.mul(.24),salt]
}

export function quayFinish(source,m,noise){
  const kind=kinds.get(source)
  if(!kind||!noise||!source.isMeshStandardMaterial||source.transparent||source.alphaTest||
    source.alphaHash||source.alphaToCoverage||source.blending!==NormalBlending||
    source.userData.streetPaving||source.userData.courtFinish)return
  const wood=kind==='row'||kind==='pile'||kind==='jetty'
  let tag=kind==='row'?smoothstep(.13,.17,p.z.abs().sub(11.14).abs()):vertexColor().a
  // Only the two Cai reaches photographed by the gate cameras. The same
  // instanced landing kit serves other rivers. Its landward pair is unmarked.
  if(kind==='jetty')tag=tag.max(smoothstep(6,8,p.x.add(85).abs().min(p.x.sub(62).abs())))
    .max(smoothstep(108,118,p.z.sub(517).abs()))
  const h=p.y.sub(level),rangeSq=positionView.dot(positionView)
  const response=Fn(()=>{
    // Take derivatives before diverging. Both outputs share one filtered
    // read, even where the wall's ordinary PBR textures repeat at a join.
    const st=p.xz.mul(.31).add(p.y.mul(wood?vec2(.047,-.029):vec2(.16,-.23)))
    const dx=st.dFdx().toVar(),dy=st.dFdy().toVar()
    const value=vec3(0).toVar()
    If(tag.lessThan(.9).and(rangeSq.lessThan(30*30)).and(h.greaterThan(-.28)).and(h.lessThan(.65)),()=>{
      const field=texture(noise,st).grad(dx,dy)
      value.assign(vec3(...quayResponse(wood,h,rangeSq,tag,field.r,field.g)))
    })
    return value
  })()
  const dark=response.x,film=response.y,salt=response.z
  let gain=vec3(1).sub(vec3(1,.93,.84).mul(dark))
  if(!wood)gain=gain.add(vec3(.155,.143,.12).mul(salt))
  m.colorNode=(m.colorNode??materialColor.rgb).mul(gain)
  const rough=m.roughnessNode??materialRoughness
  m.roughnessNode=rough.mul(film.oneMinus()).add(rough.oneMinus().mul(salt).mul(.19))
}
