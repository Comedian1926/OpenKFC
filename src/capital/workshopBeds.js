import {workshopLots} from '../workshops/addresses.js'
import {datum,pitch} from './relief.js'
import {facing} from './bearing.js'

// Heights are relative to the unshifted lattice. The terrain group sits
// 32 mm below it. Leave at least 4 mm over the soil at the bottom of the
// 25 mm paving joints. Stop a low approach 44 mm below the door at most.
// The existing slab is 215 mm deep, so no extra plinth is needed.
// Reserve 20 microns for Float32 interpolation at the footprint.
const ceiling=.00298,lip=-.01198,slope=.09
const keep=[],cells=new Map(),key=(x,z)=>Math.floor(x/pitch)*1024+Math.floor(z/pitch)
for(const lot of workshopLots){
  if(lot.id==='B36')continue // independent cellar bed
  const [c,s]=facing(lot),{x,z,w,d,entry:[u]}=lot
  const bed={lot,x:x-s*d/2,z:z-c*d/2,w:(s?d:w)/2,d:(s?w:d)/2,
    doorX:x+c*u,doorZ:z-s*u,halfX:s?.12:1.13,halfZ:s?1.13:.12}
  if(['B21','B24','B31'].includes(lot.id))keep.push(bed)
  // All measured tie-ins end within a metre of the slab. Include both
  // sides of cell seams, even when only a corner of the apron crosses.
  for(let i=Math.floor((bed.x-bed.w-1)/pitch);i*pitch<bed.x+bed.w+1;i++)
    for(let j=Math.floor((bed.z-bed.d-1)/pitch);j*pitch<bed.z+bed.d+1;j++){
      const k=key(i*pitch,j*pitch)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(bed)
    }
}

const level=bed=>bed.y??=datum(bed.lot.x,bed.lot.z)
function distance(x,z,a,b,w,d){
  return Math.max(Math.abs(x-a)-w,Math.abs(z-b)-d)
}

// Player support only. Keep datum (also used by addresses, lighting,
// animals and every contact shift) unchanged. On the slab the delivered
// collision ends below the LOD0 flags and boards, which finish at y=0.
export function workshopSupport(x,z,base){
  const row=cells.get(key(x,z))
  if(!row)return
  for(const b of row){
    if(b.lot.id==='B01')continue
    const edge=distance(x,z,b.x,b.z,b.w,b.d)
    if(edge>1)continue
    const h=level(b)-base
    if(edge<=0)return h
    const door=distance(x,z,b.doorX,b.doorZ,b.halfX,b.halfZ)
    return Math.min(h+ceiling+slope*edge,Math.max(0,h+lip-slope*Math.max(0,door)))
  }
}

// Divide an original terrain face by an affine half-space. Interpolate
// the original normals too, so both sides carry the same lighting.
function split(poly,plane){
  const inside=[],outside=[]
  let a=poly.at(-1),da=plane(a)
  for(const b of poly){
    const db=plane(b)
    if(da*db<0){
      const t=da/(da-db),p=a.map((v,i)=>v+(b[i]-v)*t)
      inside.push(p)
      outside.push(p)
    }
    if(db>=0)inside.push(b)
    if(db<=0)outside.push(b)
    a=b
    da=db
  }
  return [inside,outside]
}

// The surface limit is a horizontal rectangle with four sloping returns.
// Intersect all five half-spaces first. If none of this triangle needs
// work, retain the original indices. Otherwise replace only the clipped
// portion by the upper envelope (lower for fill) of those five planes.
function grade(poly,x,z,w,d,h,sign,rate=slope){
  const rise=sign*rate
  const planes=[()=>h,p=>h+rise*(p[0]-x-w),p=>h+rise*(x-p[0]-w),
    p=>h+rise*(p[2]-z-d),p=>h+rise*(z-p[2]-d)]
  const faces=[]
  for(const plane of planes){
    const [inside,outside]=split(poly,p=>sign*(p[1]-plane(p)))
    if(inside.length<3)return
    if(outside.length>=3)faces.push(outside)
    poly=inside
  }
  for(const plane of planes){
    let face=poly
    for(const other of planes)if(other!==plane){
      face=split(face,p=>sign*(plane(p)-other(p)))[0]
      if(face.length<3)break
    }
    if(face.length>=3)faces.push(face.map(p=>[p[0],plane(p),...p.slice(2)]))
  }
  return faces
}

// Two clipped polygons can share only part of an edge. Carry intermediate
// vertices onto the longer edge before Float32 rounding to avoid slivers.
function stitch(face,points){
  const ring=[]
  let a=face.at(-1)
  for(const b of face){
    const u=b[0]-a[0],v=b[2]-a[2],length=u*u+v*v
    const cuts=[]
    for(const p of points){
      const x=p[0]-a[0],z=p[2]-a[2],dot=x*u+z*v
      if(dot>1e-8&&dot<length-1e-8&&Math.abs(x*v-z*u)<1e-8)cuts.push({dot,p})
    }
    for(const {p} of cuts.sort((a,b)=>a.dot-b.dot))ring.push(p)
    ring.push(b)
    a=b
  }
  if(ring.length===face.length)return face
  const centre=face[0].map((_,i)=>face.reduce((sum,p)=>sum+p[i],0)/face.length)
  return [centre,...ring,ring[0]]
}

export function workshopBed(x,z,pos,norm,ids,start){
  const row=cells.get(key(x,z))
  if(!row)return
  const vertex=i=>[pos[i*3],pos[i*3+1],pos[i*3+2],norm[i*3],norm[i*3+1],norm[i*3+2]]
  // Same precision on both axes, even across powers of two. A split
  // point on a lattice diagonal then stays exactly on that diagonal.
  const snap=v=>Math.round(v*4096)/4096
  const points=new Map()
  for(let i=start;i<ids.length;i++){
    const n=ids[i]
    points.set(pos[3*n]+','+pos[3*n+2],n)
  }
  function index(p){
    const a=snap(p[0]),b=snap(p[2]),k=a+','+b
    if(!points.has(k)||Math.abs(pos[3*points.get(k)+1]-p[1])>1e-6){
      points.set(k,pos.length/3)
      pos.push(a,p[1],b)
      norm.push(p[3],p[4],p[5])
    }
    return points.get(k)
  }
  const original=ids.splice(start)
  for(let i=0;i<original.length;i+=3){
    const tri=original.slice(i,i+3)
    let faces=[tri.map(vertex)],changed=false
    function limit(...args){
      faces=faces.flatMap(poly=>{
        const parts=grade(poly,...args)
        if(!parts)return [poly]
        changed=true
        return parts
      })
    }
    for(const b of row){
      const y=level(b)
      // The pilot's 3 mm board joints look down onto a much deeper
      // stone course (-77 mm). Recess under the boards, keeping its
      // full street edge and flat approach. First board starts at 1.5 mm.
      if(b.lot.id==='B01'){
        const inset=.00125,drop=.049
        limit(b.x,b.z,b.w-inset,b.d-inset,y-drop,1,drop/inset)
        continue
      }
      limit(b.x,b.z,b.w,b.d,y+ceiling,1)
      limit(b.doorX,b.doorZ,b.halfX,b.halfZ,y+lip,-1)
    }
    if(!changed){ids.push(...tri);continue}
    const vertices=faces.flat()
    for(const face of faces){
      const indices=stitch(face,vertices).map(index),a=indices[0]
      for(let j=2;j<indices.length;j++){
        const b=indices[j-1],c=indices[j]
        const area=(pos[b*3+2]-pos[a*3+2])*(pos[c*3]-pos[a*3])-
          (pos[b*3]-pos[a*3])*(pos[c*3+2]-pos[a*3+2])
        if(area>0)ids.push(a,b,c)
      }
    }
  }
}

// Most cuts already keep their 4 x 4 group detailed in horizon(). Only
// these uncut groups still miss a threshold or clip a joint after the
// neighbouring fans change. Reuse the fine indices, no new vertices.
export function workshopHorizon(x,z,full,size){
  const step=4*pitch
  for(const {x:a,z:b,w,d} of keep){
    for(let j=Math.floor((b-d-z)/step);j*step<b+d-z;j++)
      for(let i=Math.floor((a-w-x)/step);i*step<a+w-x;i++)
        if(i>=0&&j>=0&&i<size&&j<size)full[j*size+i]=1
  }
}
