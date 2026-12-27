import {MeshStandardMaterial,SRGBColorSpace} from 'three'
import {SurfaceLoader} from '../loading/surfaceLoader.js'
import {washCells} from './fittedProfiles.js'

// True-scale elevations for each address, painted in metres by
// scripts/bake-southwest-wash.mjs. No per-house shader or runtime bake.
export function washMaterial(ward){
  let map=null
  if(typeof document!=='undefined'){
    const source=ward==='row'?new URL('../surfaces/row-wash.webp',import.meta.url):
      ward==='north'?new URL('../surfaces/north-wash.webp',import.meta.url):
      new URL('../surfaces/southwest-wash.webp',import.meta.url)
    map=new SurfaceLoader().load(source.href)
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
  }
  return new MeshStandardMaterial({name:'巷院·旧粉墙',vertexColors:true,
    map,bumpMap:map,bumpScale:.008,roughness:.94})
}

// Only the outward face gets weathered. The return, soffit and room side
// stay plaster, with no second face across the door or service opening.
export function washPanel(m,{front,ward},side,x,z,w,d,lo,hi,color){
  const cells=washCells[ward],rows=cells.length/2
  const cell=cells.findIndex(p=>p.front===front&&p.side===side)
  if(cell<0)return false
  if(side===2)[x,z]=[-x,-z]
  if(side%2)[x,z,w,d]=[side===1?-z:z,Math.abs(x),d,w]
  m.face(side)
  const u=4+8*(cell%2),v=4*(rows-1-(cell>>1))
  const l=x-w/2,r=x+w/2
  const uv=[(u+l)/16,(v+lo)/(4*rows),(u+r)/16,(v+hi)/(4*rows)]
  return plasterBox(m,x,z,w,d,lo,hi,color,0xffffff,uv)
}

// The caller chooses the wall frame and the area of the paint sheet.
export function plasterBox(m,x,z,w,d,lo,hi,color,tint,uv){
  const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2
  m.quad('wash',tint,[l,lo,b],[r,lo,b],[r,hi,b],[l,hi,b],uv)
  const rear=[l/1.8,lo/1.8,r/1.8,hi/1.8],edge=[0,lo/1.8,d/1.8,hi/1.8]
  m.quad('lime',color,[r,lo,a],[l,lo,a],[l,hi,a],[r,hi,a],rear)
  m.quad('lime',color,[r,lo,b],[r,lo,a],[r,hi,a],[r,hi,b],edge)
  m.quad('lime',color,[l,lo,a],[l,lo,b],[l,hi,b],[l,hi,a],edge)
  m.quad('lime',color,[l,hi,b],[r,hi,b],[r,hi,a],[l,hi,a],[0,0,w/1.8,d/1.8])
  m.quad('lime',color,[l,lo,a],[r,lo,a],[r,lo,b],[l,lo,b],[0,0,w/1.8,d/1.8],.72)
  m.face(0)
  return true
}
