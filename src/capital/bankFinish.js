import {quayWall} from '../gpu/quayFinish.js'
import {zhouBankRelief} from './zhouBankRelief.js'
import {BufferAttribute,BufferGeometry,MathUtils} from 'three'
import {waterAnchor} from '../swimWake.js'
import {waters} from './survey.js'

const level=waterAnchor-.03
const {polygon,sections}=waters.find(w=>w.name==='汴河')
const courses=new Map(),finishes=new WeakMap()
const stained=new WeakSet()
const {sin,cos}=Math
const {smoothstep}=MathUtils

// Trace the two banks separately, in polygon order. A gap filled with
// alluvium still advances the stone courses on the other side of the gap.
for(const first of [0,sections.length]){
  let station=first?17:0,previous
  for(let i=first;i<first+sections.length-1;i++){
    const [x,z]=polygon[i],[a,b]=polygon[i+1]
    const length=Math.hypot(a-x,b-z),u=(a-x)/length,v=(b-z)/length
    // Both faces meet 0.15 * tan(turn / 2) m before/after the mitre.
    if(previous)station-=.3*(previous.u*v-previous.v*u)/(1+previous.u*u+previous.v*v)
    previous={x,z,station,u,v}
    courses.set(polygon[i],previous)
    station+=length
  }
}

// Metres above mean water. The shaded (north-facing) stones stay green
// higher up the wall. Long pools, individual seeps and ochre washouts
// have different pitches and continue through the survey cuts.
function exposure(x,z,north){
  const shade=.5+.5*north
  const pool=sin(.067*x+.113*z)+.54*cos(.32*x-.21*z)
  const drip=sin(1.27*x+.93*z+pool)+.61*sin(.67*z-2.49*x)
  const seep=smoothstep(drip+.61*pool,-.4,1.6)
  const mud=smoothstep(sin(.163*x-.33*z)+.58*cos(.81*x+.54*z),-.65,1)
  const moss=smoothstep(pool*.53+seep+.87*shade,.57,1.91)
  const rise=.149+.056*shade+.034*pool+.126*seep+.022*drip
  return {rise,mud,moss,seep,drip}
}

// Linear multipliers, leaving the photographed albedo and its relief
// visible even under the dark olive film. Salt dries just above the wash.
function pigment({rise,mud,moss,seep,drip},h){
  const d=h-rise
  const wet=1-smoothstep(d,-.074,.116)
  const damp=1-smoothstep(d,.02,.39+.24*seep)
  const silt=mud*damp*(1-.71*wet)
  const green=moss*(1-smoothstep(d,.11,.46+.29*seep))
  const salt=(1-smoothstep(Math.abs(d-.083),0,.093))*(1-green)*(.27+.73*mud)
  const grain=.92+.047*drip-.086*seep+.043*sin(4*drip+13*h)
  const base=grain*(1-.25*damp-.44*wet)
  return [
    base*(1-.5*green+.16*silt)+.25*salt,
    base*(1-.08*green-.055*silt+.11*wet)+.205*salt,
    base*(.96-.5*green-.31*silt+.095*wet)+.143*salt
  ].map(v=>Math.min(1,v))
}

function finish(source){
  let material=finishes.get(source)
  if(!material){
    material=source.clone()
    material.name='水岸·旧砌'
    material.vertexColors=true
    finishes.set(source,material)
  }
  return material
}

// Wrap the slab returned by craft.slab, before static merging. Pass the
// original polygon vertex for terrain and omit it for the Zhou backing.
// The other channels share the same draw layout with a neutral multiplier.
export function finishBankWall(mesh,edge){
  if(stained.has(mesh.geometry))return mesh
  const g=mesh.geometry,{width,height,depth}=g.parameters
  const course=courses.get(edge)
  mesh.material=finish(mesh.material)
  if(edge&&!course){
    g.setAttribute('color',new BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3))
    stained.add(g)
    return quayWall(mesh,edge)
  }
  const at=course?mesh.parent.position:mesh.position
  const side=course?1:-Math.sign(at.z)
  const u=course?.u??1,v=course?.v??0
  const mid=course?course.station+(at.x-course.x)*u+(at.z-course.z)*v:at.x
  const y=mesh.position.y,half=Math.fround(width/2),top=Math.fround(height/2)
  const face=side*Math.fround(depth/2)
  const pitch=course&&Math.abs(at.x)<470 ? .78 : 2.48
  const count=Math.ceil(width/pitch)
  // Retain five hard faces exactly. Only the face looking into the river
  // needs samples between corners. Reuse its four original corner slots.
  // Only the east-running north bank looks toward +Z here.
  const relief=side===1&&u===1&&v===0
    ? zhouBankRelief(at.x,at.z+face,half,y-top,y+top,level) : null
  const rows=7,vertices=20+(count+1)*rows+(relief?.vertices.length??0)
  const wall=new BufferGeometry()
  for(const [name,a] of Object.entries(g.attributes)){
    const data=new Float32Array(vertices*a.itemSize)
    data.set(a.array)
    wall.setAttribute(name,new BufferAttribute(data,a.itemSize))
  }
  wall.setAttribute('color',new BufferAttribute(new Float32Array(vertices*3).fill(1),3))
  const {position,normal,uv,color}=wall.attributes
  const Index=relief&&vertices>65535?Uint32Array:Uint16Array
  const indices=new Index(30+count*(rows-1)*6+(relief?.indices.length??0))
  let cursor=0,next=24
  const corners=[]
  for(let i=0;i<24;i++)if(normal.getZ(i)===side)corners.push(i)
  for(const i of g.index.array)if(normal.getZ(i)!==side)indices[cursor++]=i
  // The repeat scale comes from the slab (3 m on the bank, 5 m on
  // the backing). Keep U near zero for distant sections. Offset by an
  // integer number of tiles so all four PBR inputs agree at a join.
  const scale=1/Math.round(width/Math.abs(uv.getX(corners[1])-uv.getX(corners[0])))
  const origin=Math.floor(mid*scale)
  // Continue the same bowed bed joints over the carved stone.
  function stoneUV(k,s,altitude){
    const along=s+.193*sin(.56*s)+.05*sin(1.47*s+.73*altitude)
    const bed=altitude+.009*sin(.83*s+4.4*altitude)+.012*cos(.158*s)
    uv.setXY(k,along*scale-origin,bed*scale)
  }
  const previous=[]
  for(let i=0;i<=count;i++){
    const a=half*(2*i/count-1),s=mid+a
    const x=at.x+u*a-v*face,z=at.z+v*a+u*face
    const stain=exposure(x,z,-side*u)
    if(!i||i===count){
      for(let k=0;k<24;k++)if(normal.getX(k)*a>0)
        color.setXYZ(k,...pigment(stain,y+position.getY(k)-level))
    }
    const h=stain.rise
    const heights=[-top,level-y,level-y+.68*h,level-y+h+.083,
      level-y+h+.19,level-y+.76+.057*stain.drip,top]
    let below,leftBelow
    for(let j=0;j<rows;j++){
      const b=heights[j],altitude=y+b
      const corner=(i===0||i===count)&&(j===0||j===rows-1)
      const k=corner?corners.find(t=>position.getX(t)*a>0&&position.getY(t)*b>0):next++
      position.setXYZ(k,a,b,face)
      normal.setXYZ(k,0,0,side)
      stoneUV(k,s,altitude)
      color.setXYZ(k,...pigment(stain,altitude-level))
      const left=previous[j]
      if(i&&j){
        if(side>0)indices.set([leftBelow,below,k,leftBelow,k,left],cursor)
        else indices.set([leftBelow,k,below,leftBelow,left,k],cursor)
        cursor+=6
      }
      leftBelow=left
      below=previous[j]=k
    }
  }
  if(relief){
    const first=next
    for(const [x,altitude,d,nx,ny,nz,gain] of relief.vertices){
      const k=next++,a=x-at.x
      position.setXYZ(k,a,altitude-y,face+d)
      normal.setXYZ(k,nx,ny,nz)
      stoneUV(k,mid+a,altitude)
      const [r,g,b]=pigment(exposure(x,at.z+face,-1),altitude-level)
      color.setXYZ(k,r*gain,g*gain,b*gain)
    }
    for(const i of relief.indices)indices[cursor++]=first+i
  }
  wall.setIndex(new BufferAttribute(indices,1))
  mesh.geometry=wall
  stained.add(wall)
  return quayWall(mesh,edge,side)
}

// East landing and gate-office meshWriter groups, after placement.
// Keep all tread cuts, atlas coordinates, baked corner shade and LODs.
export function finishBankSteps(group,stone){
  const c=cos(group.rotation.y),s=sin(group.rotation.y)
  for(const mesh of group.children){
    if(mesh.material!==stone||stained.has(mesh.geometry))continue
    stained.add(mesh.geometry)
    const {position:p,color}=mesh.geometry.attributes
    for(let i=0;i<p.count;i++){
      const h=p.getY(i)+group.position.y-level
      if(h>=.9)continue
      const x=group.position.x+c*p.getX(i)+s*p.getZ(i)
      const z=group.position.z-s*p.getX(i)+c*p.getZ(i)
      const [r,g,b]=pigment(exposure(x,z,-c),h)
      // Lower treads already use the kit's dark wet stone.
      const amount=.64*(1-smoothstep(h,.68,.9))
      color.setXYZ(i,color.getX(i)*(1+amount*(r-1)),color.getY(i)*(1+amount*(g-1)),color.getZ(i)*(1+amount*(b-1)))
    }
  }
  return group
}
