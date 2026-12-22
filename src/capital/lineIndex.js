import {walls,holes,parcelHoles} from './survey.js'

// A tile and its 144 m apron are enough even when a kerb lies across a
// streaming seam. Preserve survey order for seeded frontage generation.
export function lineIndex(items,segment=item=>item){
  const buckets=new Map()
  for(const item of items){
    const [x,z,u,v]=segment(item)
    for(let i=Math.floor((Math.min(x,u)-144)/288);i<=Math.floor((Math.max(x,u)+144)/288);i++)
      for(let j=Math.floor((Math.min(z,v)-144)/288);j<=Math.floor((Math.max(z,v)+144)/288);j++){
        const k=i*1024+j
        if(!buckets.has(k))buckets.set(k,[])
        buckets.get(k).push(item)
      }
  }
  return (x,z)=>buckets.get(Math.floor(x/288)*1024+Math.floor(z/288))??[]
}

// Only the two seeded plot builders still need the old lake boundary.
// Keep wall and river segments shared and in survey order in both indexes.
const shared=[
  ...walls.map(w=>[w.x,w.z,...w.point(w.len),12]),
  ...holes.slice(0,-1).flatMap(bank)
]
function bank(loop){
  return loop.map((p,i)=>[...p,...loop[(i+1)%loop.length],5])
}
export const nearbyBarriers=lineIndex([...shared,...bank(holes.at(-1))])
export const plotBarriers=lineIndex([...shared,...bank(parcelHoles.at(-1))])
