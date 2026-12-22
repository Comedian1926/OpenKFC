import {contactQuery} from './contactQuery.js'

// Only the 12 m broad phase is fixed. Keep live references in solid order,
// including duplicates, for equal-height supports and changing headroom.
export function fixedContactIndex(solid){
  const columns=new Map(),sites=new Set()
  for(const o of solid){
    if(o.source)sites.add(o.source)
    const hw=o.roof?.tier?.hw||o.roof?.hw||0,hd=o.roof?.tier?.hd||o.roof?.hd||0
    const w=Math.max(o.axis?o.w+o.d:o.w,hw,hd)+1
    const d=Math.max(o.axis?o.w+o.d:o.d,hd,hw)+1
    const right=Math.floor((o.x+w)/12),near=Math.floor((o.z-d)/12),far=Math.floor((o.z+d)/12)
    for(let i=Math.floor((o.x-w)/12);i<=right;i++){
      // Separate signed keys avoid both string allocation and a fixed world stride.
      let column=columns.get(i)
      if(!column)columns.set(i,column=new Map())
      for(let j=near;j<=far;j++){
        const cell=column.get(j)
        if(cell)cell.push(o)
        else column.set(j,[o])
      }
    }
  }

  // Consecutive foot, ceiling and camera probes usually share a cell.
  // Always refine with the current position and radius, even on a hit.
  const candidates=contactQuery(),empty=[]
  let lastI,lastJ,cell
  function query(x,z,radius){
    const i=Math.floor(x/12),j=Math.floor(z/12)
    if(i!==lastI||j!==lastJ){
      lastI=i
      lastJ=j
      cell=columns.get(i)?.get(j)??empty
    }
    return candidates(cell,x,z,radius)
  }
  return {sites,query}
}
