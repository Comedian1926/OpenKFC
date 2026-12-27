import trim from './models/daqing/trim.json' with {type:'json'}

export const tabletOffset={y:-1.59,z:1.04}

// Only this hall has a new canopy in the streamed palace. Each range was
// matched against all three vertices of the original triangle at bake time.
// The same draw can also contain neighbouring walls, floors and staircases.
function selectIndices(cuts){
  return indices=>{
    let read=0,write=0
    for(let i=0;i<cuts.length;i+=2){
      if(read!==write)indices.copyWithin(write,read,cuts[i])
      write+=cuts[i]-read
      read=cuts[i+1]
    }
    indices.copyWithin(write,read)
    return indices.subarray(0,write+indices.length-read)
  }
}

export function removeStateRoof(layout,low){
  const {parts,contacts,retired,frame,tablet}=low?trim.low:trim.high
  // The deeper portico needs its sign under the new lintel. Translate
  // the original vertex runs, preserving both the script and shadow LOD.
  for(const [ref,slot,count,start,n] of tablet){
    const part=ref===null?layout.order[frame].items.find(p=>p.slot===slot):
      layout.pages.flatMap(page=>page.parts).find(p=>p.ref===ref)
    if(part?.slot!==slot||part.count!==count)throw Error('State hall inscription changed')
    part.relocate=a=>{
      for(let i=start;i<start+n;i++){
        a.setY(i,a.getY(i)+tabletOffset.y)
        a.setZ(i,a.getZ(i)+tabletOffset.z)
      }
    }
  }
  const excluded=new Set()
  let found=0
  for(const page of layout.pages)for(const p of page.parts){
    if(!Object.hasOwn(parts,p.ref))continue
    const [slot,count,...cuts]=parts[p.ref]
    if(slot!==p.slot||count!==p.index[1])throw Error('State hall geometry changed')
    if(cuts.length===2&&cuts[0]===0&&cuts[1]===count)excluded.add(p.ref)
    else p.selectIndices=selectIndices(cuts)
    found++
  }
  if(found!==Object.keys(parts).length)throw Error('Missing palace panels')
  // Whole high-resolution tile pages no longer need to be inflated.
  layout.pages=layout.pages.filter(page=>!page.parts.every(p=>excluded.has(p.ref)))
  for(const draw of layout.order)if(draw.items)
    draw.items=draw.items.filter(p=>!excluded.has(p.ref))
  const old=layout.collisions.splice(contacts,retired.length)
  if(JSON.stringify(old)!==JSON.stringify(retired))throw Error('State hall contacts changed')
}
