import {extents} from './bearing.js'

// The third-person boom samples every 10 cm. Bucket the immutable parcel
// footprints once per streamed page, preserving page order for tied hits.
// A page can contribute projecting shop signs across either boundary.
const tile=8,margin=2,empty=[]
export function parcelContacts(workshopAt){
  const pages=new WeakMap()
  const key=(i,j)=>i*65536+j
  function build(lots){
    const grid=new Map()
    for(const lot of lots){
      let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity
      function include(o,w=o.w,d=o.d){
        const [dx,dz]=extents(w+margin,d+margin,o.axis)
        left=Math.min(left,o.x-dx);right=Math.max(right,o.x+dx)
        near=Math.min(near,o.z-dz);far=Math.max(far,o.z+dz)
      }
      const roof=lot.roof,edge=roof?.tier??roof
      const pad=lot.trade?2.45:workshopAt?.(lot)?3.1:roof?.passage?.w??(roof?1.15:0)
      include(lot,lot.w+pad,lot.d+pad)
      if(edge)include(lot,roof.side?edge.hd:edge.hw,roof.side?edge.hw:edge.hd)
      if(lot.guard)include(lot,15,15)
      if(lot.service)include(lot.service)
      if(lot.annexes)for(const part of lot.annexes)include(part)
      if(lot.curb)include(lot.curb)
      if(lot.strand){
        include(lot.strand.from)
        include(lot.strand.to)
      }
      if(lot.stoops)for(const part of lot.stoops){
        include(part)
        if(part.parasol)include(part.parasol)
      }
      if(lot.stand)for(const part of lot.stand.parts)include(part)
      if(lot.yard)for(const part of lot.yard)if(part.kind!=='path')include(part)
      if(!Number.isFinite(left+right+near+far))return null
      for(let i=Math.floor(left/tile);i<=Math.floor(right/tile);i++)
        for(let j=Math.floor(near/tile);j<=Math.floor(far/tile);j++){
          const id=key(i,j)
          let list=grid.get(id)
          if(!list)grid.set(id,list=[])
          list.push(lot)
        }
    }
    return grid
  }
  return (lots,x,z,radius)=>{
    if(radius>=margin||!lots.length)return lots
    let grid=pages.get(lots)
    if(grid===undefined){grid=build(lots);pages.set(lots,grid)}
    return grid?grid.get(key(Math.floor(x/tile),Math.floor(z/tile)))??empty:lots
  }
}
